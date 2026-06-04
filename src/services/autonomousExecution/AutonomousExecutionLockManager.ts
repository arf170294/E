import { UserRole } from '../../types/auth';
import { autonomousExecutionOrchestrator } from './AutonomousExecutionOrchestrator';
import { persistentTaskQueue } from './PersistentTaskQueue';
import { executionMemoryManager } from './ExecutionMemoryManager';
import { realtimeExecutionStream } from './RealtimeExecutionStream';

export interface AutonomousSessionLock {
  sessionId: string;
  goalId: string;
  ownerId: string;
  ownerRole: UserRole;
  ownerName: string;
  ownerEmail: string;
  goalMarkdown: string;
  startedAt: string;
  updatedAt: string;
  status: 'active' | 'suspended' | 'completed' | 'failed' | 'cancelled';
  elapsedSeconds: number;
  queueCount: number;
}

export class AutonomousExecutionLockManager {
  private static instance: AutonomousExecutionLockManager;
  private locks: Map<string, AutonomousSessionLock> = new Map();
  private pendingQueue: { id: string; user: any; goal: string; createdAt: string }[] = [];

  private constructor() {
    // Start a periodic background routine to check for / release abandoned locks
    if (typeof setInterval !== 'undefined') {
      setInterval(() => {
        this.reconcileAbandonedLocks();
      }, 5000);
    }
  }

  public static getInstance(): AutonomousExecutionLockManager {
    if (!AutonomousExecutionLockManager.instance) {
      AutonomousExecutionLockManager.instance = new AutonomousExecutionLockManager();
    }
    return AutonomousExecutionLockManager.instance;
  }

  /**
   * Evaluates role-aware permissions and checks whether a user is allowed to spawn an autonomous session.
   * Throws an error containing the exact requested message if blocked.
   */
  public acquireLock(
    user: { id: string; role: UserRole; name: string; email: string },
    goalId: string,
    goalMarkdown: string
  ): AutonomousSessionLock {
    const isSuperAdmin = user.role === 'super_admin';

    // Check if there is already an active dynamic session
    const activeLock = this.getActiveLock();

    if (activeLock && !isSuperAdmin) {
      // Non-admin users are strictly blocked from starting parallel sessions.
      throw new Error(
        `An autonomous workflow is already active. You may continue using Guided Mode across other EDYA Engine sessions, but additional autonomous workflows cannot start until the current task: - completes - stops OR - fails.`
      );
    }

    // Creating new lock
    const sessionId = `unlock-${Math.round(Math.random() * 900000 + 100000)}`;
    const newLock: AutonomousSessionLock = {
      sessionId,
      goalId,
      ownerId: user.id,
      ownerRole: user.role,
      ownerName: user.name,
      ownerEmail: user.email,
      goalMarkdown,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'active',
      elapsedSeconds: 0,
      queueCount: persistentTaskQueue.getTasks().length || 1,
    };

    this.locks.set(sessionId, newLock);
    
    // Log the acquire lock inside Event Streams
    realtimeExecutionStream.broadcastEvent(
      'SecurityWorker',
      'governance',
      `AUTONOMOUS LOCK ACQUIRED: Created lease [${sessionId}] for occupant role [${user.role.toUpperCase()}]`
    );

    return newLock;
  }

  /**
   * Safely releases/stops the given autonomous workflow lease.
   */
  public releaseLockBySession(sessionId: string, operatorRole: UserRole): boolean {
    const lock = this.locks.get(sessionId);
    if (!lock) return false;

    lock.status = 'cancelled';
    lock.updatedAt = new Date().toISOString();
    
    this.executeSafeCleanupAndUnlock();

    realtimeExecutionStream.broadcastEvent(
      'SecurityWorker',
      'governance',
      `AUTONOMOUS LOCK RELEASED: Disposed lease [${sessionId}] by user role [${operatorRole.toUpperCase()}]`
    );

    return true;
  }

  /**
   * releases all currently active locks manually (e.g., if administrator clears it or user triggers global cancel)
   */
  public releaseAllActiveLocks(operatorRole: UserRole): void {
    for (const [id, lock] of this.locks.entries()) {
      if (lock.status === 'active') {
        lock.status = 'cancelled';
        lock.updatedAt = new Date().toISOString();
      }
    }
    this.executeSafeCleanupAndUnlock();
    realtimeExecutionStream.broadcastEvent(
      'SecurityWorker',
      'governance',
      `ALL ACTIVE AUTONOMOUS LOCKS RELEASED: Triggered by system override for operator [${operatorRole.toUpperCase()}]`
    );
  }

  /**
   * Internal mechanism to handle the termination sequence Safely (WebSocket disconnects / stop command)
   */
  private executeSafeCleanupAndUnlock(): void {
    // 1. Suspend / Stop active Orchestration Tick processes
    autonomousExecutionOrchestrator.suspendWorkflow();

    // 2. Cleanup queue queues
    persistentTaskQueue.clearQueue();

    // 3. Clear transient local variables in Sandbox and Execution Contexts
    executionMemoryManager.clear();

    // 4. Force state to update on active Orchestrator
    const activeState = autonomousExecutionOrchestrator.getState();
    if (activeState) {
      activeState.completedAt = new Date().toISOString();
      activeState.activeAgent = null;
    }
  }

  /**
   * Recovers/Re-establishes lock state after workspace or websocket disruptions.
   */
  public recoverLockState(sessionId: string): AutonomousSessionLock | null {
    const lock = this.locks.get(sessionId);
    if (lock && lock.status === 'active') {
      lock.updatedAt = new Date().toISOString();
      realtimeExecutionStream.broadcastEvent(
        'SecurityWorker',
        'lifecycle',
        `RECOVERY SUCCESS: Re-bound runtime lease [${sessionId}] following system interruption.`
      );
      return lock;
    }
    return null;
  }

  /**
   * Background sweep that auto-releases abandoned locks (e.g. idle after 5 minutes with zero telemetry commits)
   */
  private reconcileAbandonedLocks(): void {
    const idleLimitMs = 5 * 60 * 1000; // 5 minutes
    const now = Date.now();

    for (const [id, lock] of this.locks.entries()) {
      if (lock.status === 'active') {
        const lastUpdateMs = new Date(lock.updatedAt).getTime();
        
        // Track running elapsed duration
        const startTimeMs = new Date(lock.startedAt).getTime();
        lock.elapsedSeconds = Math.round((now - startTimeMs) / 1000);
        lock.queueCount = persistentTaskQueue.getTasks().length;

        if (now - lastUpdateMs > idleLimitMs) {
          lock.status = 'failed';
          lock.updatedAt = new Date().toISOString();
          
          this.executeSafeCleanupAndUnlock();

          realtimeExecutionStream.broadcastEvent(
            'SecurityWorker',
            'error',
            `ABANDONED LOCK DETECTED: Deallocated lease [${id}] because no heartbeat was reported for 5 minutes.`
          );
        }
      }
    }
  }

  /**
   * Fetches the unique active lock, if any exists.
   */
  public getActiveLock(): AutonomousSessionLock | null {
    for (const lock of this.locks.values()) {
      if (lock.status === 'active') {
        return lock;
      }
    }
    return null;
  }

  /**
   * Returns all recorded leases.
   */
  public getLocksArray(): AutonomousSessionLock[] {
    return Array.from(this.locks.values());
  }

  /**
   * Heartbeat to confirm connection and refresh the lock.
   */
  public heartbeat(sessionId: string): boolean {
    const lock = this.locks.get(sessionId);
    if (lock && lock.status === 'active') {
      lock.updatedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  /**
   * Queues the upcoming autonomous task safely so it runs automatically when the current one releases or completes.
   */
  public queueNextTask(user: any, goal: string): { id: string; user: any; goal: string; createdAt: string } {
    const nextGoal = {
      id: `queued-goal-${Math.round(Math.random() * 900000 + 100000)}`,
      user,
      goal,
      createdAt: new Date().toISOString()
    };
    this.pendingQueue.push(nextGoal);

    realtimeExecutionStream.broadcastEvent(
      'SecurityWorker',
      'governance',
      `AUTONOMOUS OBJECTIVE QUEUED: User role [${user.role.toUpperCase()}] registered the next workflow in queue slot #${this.pendingQueue.length}`
    );

    return nextGoal;
  }

  public getPendingQueue() {
    return this.pendingQueue;
  }

  public clearPendingQueue() {
    this.pendingQueue = [];
  }

  /**
   * Automatically executes the next queued task if present.
   */
  public triggerNextQueuedTask(): boolean {
    if (this.pendingQueue.length === 0) return false;
    const nextTask = this.pendingQueue.shift()!;
    
    realtimeExecutionStream.broadcastEvent(
      'SecurityWorker',
      'governance',
      `NEXT WORKFLOW AUTOMATIC START: Popping queued goal "${nextTask.goal.slice(0, 30)}..." for ${nextTask.user.name}`
    );

    try {
      this.acquireLock(nextTask.user, nextTask.id, nextTask.goal);
      autonomousExecutionOrchestrator.startAutonomousGoal(nextTask.goal, 'Autonomous');
      return true;
    } catch (e) {
      console.error("[Autonomous Lock Manager] Failed auto-dispatching next task:", e);
      return false;
    }
  }
}

export const autonomousExecutionLockManager = AutonomousExecutionLockManager.getInstance();
