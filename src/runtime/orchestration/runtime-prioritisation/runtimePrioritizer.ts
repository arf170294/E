/**
 * ORCHESTRATION RUNTIME PRIORITISER
 * Adjusts task priorities dynamically depending on execution deadlines
 * and governance status, steering high-risk operations to the fast-lane.
 */

import { OrchestrationTaskQueue, QueuedTask } from '../task-queue-management/taskQueue';

export class OrchestrationRuntimePrioritizer {
  private static instance: OrchestrationRuntimePrioritizer;
  private queue = OrchestrationTaskQueue.getInstance();

  private constructor() {}

  static getInstance(): OrchestrationRuntimePrioritizer {
    if (!OrchestrationRuntimePrioritizer.instance) {
      OrchestrationRuntimePrioritizer.instance = new OrchestrationRuntimePrioritizer();
    }
    return OrchestrationRuntimePrioritizer.instance;
  }

  /**
   * Scans the waiting list and upgrades tasks in pressure state.
   */
  accelerateHighRiskTasks(): void {
    const tasks = this.queue.getTasks();
    tasks.forEach(task => {
      // Elevate security, compliance, or human approval tasks to critical
      const desc = task.title.toLowerCase();
      const highRisk = desc.includes('quarantine') || desc.includes('veto') || desc.includes('compliance') || desc.includes('mitigate');

      if (highRisk && task.status === 'pending') {
        task.priority = 'critical';
      }
    });
  }
}
