import { DecomposedTask, TaskStatus } from './types';
import { persistentTaskQueue } from './PersistentTaskQueue';

export interface WorkflowCheckpoint {
  checkpointId: string;
  timestamp: string;
  tasksSnapshot: string; // stringified JSON
}

export class LongRunningWorkflowEngine {
  private static instance: LongRunningWorkflowEngine;
  private checkpoints: WorkflowCheckpoint[] = [];

  private constructor() {}

  static getInstance(): LongRunningWorkflowEngine {
    if (!LongRunningWorkflowEngine.instance) {
      LongRunningWorkflowEngine.instance = new LongRunningWorkflowEngine();
    }
    return LongRunningWorkflowEngine.instance;
  }

  /**
   * Commits current task execution state into a persistent checkpoint bucket.
   */
  captureCheckpoint(name: string): WorkflowCheckpoint {
    const cp: WorkflowCheckpoint = {
      checkpointId: `chk-${Math.round(Math.random() * 900000 + 100000)}`,
      timestamp: new Date().toISOString(),
      tasksSnapshot: JSON.stringify(persistentTaskQueue.getTasks())
    };
    
    this.checkpoints.push(cp);
    return cp;
  }

  /**
   * Restores a checkpoint to recover from fatal runtime disasters.
   */
  restoreCheckpoint(checkpointId: string): boolean {
    const cp = this.checkpoints.find(c => c.checkpointId === checkpointId);
    if (!cp) return false;

    try {
      const restored = JSON.parse(cp.tasksSnapshot);
      persistentTaskQueue.setTasks(restored);
      return true;
    } catch {
      return false;
    }
  }

  getCheckpoints(): WorkflowCheckpoint[] {
    return this.checkpoints;
  }

  clearCheckpoints() {
    this.checkpoints = [];
  }
}
export const longRunningWorkflowEngine = LongRunningWorkflowEngine.getInstance();
