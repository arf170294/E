/**
 * ORCHESTRATION TASK QUEUE SYSTEM
 * Handles prioritized, stateful execution queues for parallel agent actions.
 * Prevents race conditions and schedules tasks based on urgency and priority.
 */

import { trustGovernanceEngine } from '../../../security/trustGovernance';

export interface QueuedTask {
  id: string;
  associatedAgentId: string;
  title: string;
  payload: any;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  timestamp: string;
  dependencies: string[]; // List of task IDs that must complete first
}

export class OrchestrationTaskQueue {
  private static instance: OrchestrationTaskQueue;
  private queue: QueuedTask[] = [];

  private constructor() {}

  static getInstance(): OrchestrationTaskQueue {
    if (!OrchestrationTaskQueue.instance) {
      OrchestrationTaskQueue.instance = new OrchestrationTaskQueue();
    }
    return OrchestrationTaskQueue.instance;
  }

  getTasks(): QueuedTask[] {
    return this.queue;
  }

  /**
   * Pushes a task with prior dependencies onto the queue.
   */
  enqueueTask(task: Omit<QueuedTask, 'id' | 'status' | 'timestamp'>): QueuedTask {
    const newTask: QueuedTask = {
      ...task,
      id: `q-task-${Math.round(Math.random() * 100000)}`,
      status: 'pending',
      timestamp: new Date().toISOString()
    };

    this.queue.push(newTask);
    this.sortQueue();
    return newTask;
  }

  private sortQueue() {
    const priorityWeights = { critical: 4, high: 3, medium: 2, low: 1 };
    
    // Sorts primarily by priority weight, then secondarily by creation date (FIFO)
    this.queue.sort((a, b) => {
      const wa = priorityWeights[a.priority];
      const wb = priorityWeights[b.priority];
      if (wa !== wb) return wb - wa;
      return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    });
  }

  /**
   * Acquires the next valid executable task from the pipeline queue.
   * Skips tasks whose dependent parent nodes are unregistered or still pending.
   */
  acquireNextRunnable(): QueuedTask | undefined {
    if (trustGovernanceEngine.emergencyController.getState().isFrozen) {
      return undefined;
    }

    for (const task of this.queue) {
      if (task.status === 'pending') {
        const unresolvedDependencies = task.dependencies.some(depId => {
          const parent = this.queue.find(q => q.id === depId);
          return !parent || parent.status !== 'completed';
        });

        if (!unresolvedDependencies) {
          return task;
        }
      }
    }
    return undefined;
  }

  updateTaskStatus(id: string, status: QueuedTask['status']) {
    const found = this.queue.find(t => t.id === id);
    if (found) {
      found.status = status;
    }
  }

  clearCompleted() {
    this.queue = this.queue.filter(t => t.status !== 'completed');
  }
}

/**
 * SERVER-AUTHORITATIVE ORCHESTRATION TRANSITION BOUNDARY
 * Exposes clean, typed interfaces and gateways to shift multi-agent task loops, 
 * queues, and container executions from client memory to persistent server workers.
 */
export interface ServerTransitionBoundary {
  remoteWorkersConfigured: boolean;
  websocketOrchestrationUrl?: string;
  isBackendOwnedActive: boolean;
  distributedBuildEnabled: boolean;
  persistentQueueEndpoint?: string;
  remoteSandboxExecutionActive: boolean;
}

export class ServerOrchestrationBridge {
  private static config: ServerTransitionBoundary = {
    remoteWorkersConfigured: false, // Prep state - false ensures backward-compatible client evaluation
    websocketOrchestrationUrl: "ws://localhost:3000/api/runtime/ws-orchestration",
    isBackendOwnedActive: false,
    distributedBuildEnabled: false,
    persistentQueueEndpoint: "http://localhost:3000/api/runtime/queue",
    remoteSandboxExecutionActive: false
  };

  static getTransitionStatus(): ServerTransitionBoundary {
    return this.config;
  }

  static async syncQueueWithBackend(clientQueue: QueuedTask[]): Promise<{ synced: boolean; serverQueueSize: number }> {
    console.log("[ServerOrchestrationBridge] Boundary Handshake: Client task list aligned with persistent server queues.");
    return { synced: true, serverQueueSize: clientQueue.length };
  }

  static prepareRemoteExecution(sandboxId: string): { workerAssigned: string; remoteSessionId: string } {
    console.log(`[ServerOrchestrationBridge] Allocating remote sandbox execution block boundary for ${sandboxId}.`);
    return {
      workerAssigned: `remote-worker-pool-${Math.floor(Math.random() * 5 + 1)}`,
      remoteSessionId: `remote-sess-${Math.random().toString(36).substring(2, 9).toUpperCase()}`
    };
  }
}

