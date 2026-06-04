import { DecomposedTask } from './types';

export class PriorityExecutionScheduler {
  private static instance: PriorityExecutionScheduler;

  private constructor() {}

  static getInstance(): PriorityExecutionScheduler {
    if (!PriorityExecutionScheduler.instance) {
      PriorityExecutionScheduler.instance = new PriorityExecutionScheduler();
    }
    return PriorityExecutionScheduler.instance;
  }

  /**
   * Prioritizes tasks dynamically, optimizing GPU resources and preempting other tasks for critical items.
   */
  schedule(tasks: DecomposedTask[]): DecomposedTask[] {
    const priorityValues = {
      critical: 4,
      high: 3,
      medium: 2,
      low: 1
    };

    return [...tasks].sort((a, b) => {
      // Direct critical interrupt sort
      const valA = priorityValues[a.priority] || 2;
      const valB = priorityValues[b.priority] || 2;

      if (valA !== valB) {
        return valB - valA; // High priority runs first
      }

      // If priority is equivalent, evaluate dependencies. Task with fewer unfulfilled dependencies goes first
      const depLenA = a.dependencies.length;
      const depLenB = b.dependencies.length;

      if (depLenA !== depLenB) {
        return depLenA - depLenB; // Fewer dependencies first
      }

      // Default chronological baseline
      return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    });
  }

  /**
   * Determines if a task can preempt a currently running task based on priority levels.
   */
  shouldPreempt(runningPriority: DecomposedTask['priority'], incomingPriority: DecomposedTask['priority']): boolean {
    if (incomingPriority === 'critical' && runningPriority !== 'critical') {
      return true;
    }
    if (incomingPriority === 'high' && ['low', 'medium'].includes(runningPriority)) {
      return true;
    }
    return false;
  }
}

export const priorityExecutionScheduler = PriorityExecutionScheduler.getInstance();
