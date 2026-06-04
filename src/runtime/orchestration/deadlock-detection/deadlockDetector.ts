/**
 * ORCHESTRATION DEADLOCK DETECTOR
 * Runs graph cycle assays across prioritized agent dependency structures.
 * If A depends on B and B depends on A, breaks the cycle by pruning the lock.
 */

import { OrchestrationTaskQueue, QueuedTask } from '../task-queue-management/taskQueue';

export interface DeadlockBreakout {
  detectedCycle: string[]; // List of task IDs involved in the loop
  actionTaken: string;
  timestamp: string;
}

export class OrchestrationDeadlockDetector {
  private static instance: OrchestrationDeadlockDetector;
  private queue = OrchestrationTaskQueue.getInstance();
  private breakouts: DeadlockBreakout[] = [];

  private constructor() {}

  static getInstance(): OrchestrationDeadlockDetector {
    if (!OrchestrationDeadlockDetector.instance) {
      OrchestrationDeadlockDetector.instance = new OrchestrationDeadlockDetector();
    }
    return OrchestrationDeadlockDetector.instance;
  }

  getBreakouts(): DeadlockBreakout[] {
    return this.breakouts;
  }

  /**
   * Scans tasks dependency array for topological cycles.
   */
  scavengeCycles(): DeadlockBreakout[] {
    const tasks = this.queue.getTasks();
    const visited: Record<string, 'visiting' | 'visited'> = {};
    const cycleBreaks: DeadlockBreakout[] = [];

    const dfs = (taskId: string, path: string[]): boolean => {
      if (visited[taskId] === 'visiting') {
        // Cycle detected!
        const cycleIndex = path.indexOf(taskId);
        const cycle = path.slice(cycleIndex);
        cycle.push(taskId);

        // Break the cycle by pruning dependencies of the starting node
        const target = tasks.find(t => t.id === taskId);
        if (target) {
          target.dependencies = []; // Break links
          const log: DeadlockBreakout = {
            detectedCycle: cycle,
            actionTaken: `Pruned dependencies on task '${target.id}' to break cyclic deadlocks.`,
            timestamp: new Date().toISOString()
          };
          this.breakouts.unshift(log);
          cycleBreaks.push(log);
        }
        return true;
      }

      if (visited[taskId] === 'visited') return false;

      visited[taskId] = 'visiting';
      path.push(taskId);

      const task = tasks.find(t => t.id === taskId);
      if (task) {
        for (const depId of task.dependencies) {
          if (dfs(depId, [...path])) {
            return true;
          }
        }
      }

      visited[taskId] = 'visited';
      return false;
    };

    tasks.forEach(t => {
      if (!visited[t.id]) {
        dfs(t.id, []);
      }
    });

    return cycleBreaks;
  }
}
