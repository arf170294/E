import { autonomousExecutionLockManager } from './AutonomousExecutionLockManager';
import { realtimeExecutionStream } from './RealtimeExecutionStream';

export interface TimeoutWarning {
  level: 'info' | 'warning' | 'critical';
  message: string;
  timestamp: string;
}

export class AutonomousExecutionTimeoutGovernor {
  private static instance: AutonomousExecutionTimeoutGovernor;
  
  // Conf threshold targets
  private maxActiveRuntimeSeconds = 180; // 3 minutes total budget
  private maxInactivitySeconds = 45;     // 45 seconds of absolute silence
  private warnings: TimeoutWarning[] = [];

  private constructor() {
    if (typeof setInterval !== 'undefined') {
      setInterval(() => {
        this.evaluateRunningLocks();
      }, 3000);
    }
  }

  public static getInstance(): AutonomousExecutionTimeoutGovernor {
    if (!AutonomousExecutionTimeoutGovernor.instance) {
      AutonomousExecutionTimeoutGovernor.instance = new AutonomousExecutionTimeoutGovernor();
    }
    return AutonomousExecutionTimeoutGovernor.instance;
  }

  public getWarnings(): TimeoutWarning[] {
    return this.warnings;
  }

  public clearWarnings(): void {
    this.warnings = [];
  }

  /**
   * Evaluates active locks continuously, issuing alerts or force-killing stale workflows
   */
  public evaluateRunningLocks(): void {
    const activeLock = autonomousExecutionLockManager.getActiveLock();
    if (!activeLock) {
      this.clearWarnings();
      return;
    }

    const nowMs = Date.now();
    const startedMs = new Date(activeLock.startedAt).getTime();
    const updatedMs = new Date(activeLock.updatedAt).getTime();

    const elapsedSeconds = Math.round((nowMs - startedMs) / 1000);
    const inactiveSeconds = Math.round((nowMs - updatedMs) / 1000);

    // Update lease duration
    activeLock.elapsedSeconds = elapsedSeconds;

    // 1. Check cumulative timeout limit (absolute maximum runtime)
    if (elapsedSeconds >= this.maxActiveRuntimeSeconds) {
      this.triggerSafeTermination(
        activeLock.sessionId,
        `TIMEOUT EXCEEDED: Autonomous orchestration exceeded maximum safe duration budget of ${this.maxActiveRuntimeSeconds}s.`
      );
      return;
    }

    // 2. Check inactivity threshold
    if (inactiveSeconds >= this.maxInactivitySeconds) {
      this.triggerSafeTermination(
        activeLock.sessionId,
        `STALE WORKFLOW: Deactivated due to inactivity of ${inactiveSeconds}s (Threshold: ${this.maxInactivitySeconds}s).`
      );
      return;
    }

    // 3. Issue early warnings
    const remainingTime = this.maxActiveRuntimeSeconds - elapsedSeconds;
    
    this.clearWarnings();

    if (inactiveSeconds >= this.maxInactivitySeconds - 15) {
      this.warnings.push({
        level: 'warning',
        message: 'Autonomous workflow appears inactive.',
        timestamp: new Date().toISOString()
      });
    }

    if (remainingTime <= 30) {
      this.warnings.push({
        level: 'critical',
        message: 'Execution timeout approaching. Safe deallocation procedures armed.',
        timestamp: new Date().toISOString()
      });
    }

    if (inactiveSeconds >= this.maxInactivitySeconds - 25 && inactiveSeconds < this.maxInactivitySeconds - 15) {
      this.warnings.push({
        level: 'info',
        message: 'Stale autonomous session detected. Awaiting progress heartbeat.',
        timestamp: new Date().toISOString()
      });
    }

    // Broadcast active warnings to SSE Client feed
    if (this.warnings.length > 0) {
      realtimeExecutionStream.broadcastEvent(
        'TimeoutGovernor',
        'warning',
        `HEALTH CHECK WARNING: ${this.warnings[this.warnings.length - 1].message}`
      );
    }
  }

  /**
   * Safely terminates any stuck autonomous workflows, frees locks, and recovers system memory
   */
  public triggerSafeTermination(sessionId: string, reasonMarkdown: string): void {
    realtimeExecutionStream.broadcastEvent(
      'TimeoutGovernor',
      'error',
      `FORCE TERMINATION TRIGGERED: ${reasonMarkdown}`
    );

    // Release and scrub
    autonomousExecutionLockManager.releaseLockBySession(sessionId, 'super_admin');
    this.clearWarnings();
  }

  /**
   * Helper to set custom timeouts (for admin configuration flexibility)
   */
  public updateParams(maxActiveSec: number, maxInactiveSec: number): void {
    this.maxActiveRuntimeSeconds = maxActiveSec;
    this.maxInactivitySeconds = maxInactiveSec;
    
    realtimeExecutionStream.broadcastEvent(
      'TimeoutGovernor',
      'governance',
      `TIMEOUT CONSTANTS MODIFIED: Max Runtime = ${maxActiveSec}s, Max Silence = ${maxInactiveSec}s`
    );
  }

  public getParams() {
    return {
      maxActiveRuntimeSeconds: this.maxActiveRuntimeSeconds,
      maxInactivitySeconds: this.maxInactivitySeconds
    };
  }
}

export const autonomousExecutionTimeoutGovernor = AutonomousExecutionTimeoutGovernor.getInstance();
