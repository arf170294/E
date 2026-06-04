/**
 * DEPENDENCY RESOLUTION ENGINE
 * Evaluates the task graph to assert topological sorted execution pathways,
 * prevent cyclic loops, and identify runnable tasks.
 */

import { TaskGraphRegistry, TaskGraphNode } from '../task-graph/taskGraph';

export class DependencyResolutionEngine {
  private static instance: DependencyResolutionEngine;
  private taskRegistry = TaskGraphRegistry.getInstance();

  private constructor() {}

  static getInstance(): DependencyResolutionEngine {
    if (!DependencyResolutionEngine.instance) {
      DependencyResolutionEngine.instance = new DependencyResolutionEngine();
    }
    return DependencyResolutionEngine.instance;
  }

  /**
   * Retrieves all tasks that are currently "runnable".
   * A task is runnable if its current status is 'pending' OR 'blocked' AND all its dependencies have 'completed' status.
   */
  getRunnableTasks(): TaskGraphNode[] {
    const allTasks = this.taskRegistry.getTasks();
    const runnable: TaskGraphNode[] = [];

    for (const t of allTasks) {
      if (t.status !== 'pending' && t.status !== 'blocked') {
        continue;
      }

      let allDepsSatisfied = true;
      for (const depId of t.dependencies) {
        const depTask = this.taskRegistry.getTask(depId);
        if (!depTask || depTask.status !== 'completed') {
          allDepsSatisfied = false;
          break;
        }
      }

      if (allDepsSatisfied) {
        runnable.push(t);
      }
    }

    // Sort by priority so Critical/High tasks run first
    const priorityWeights: Record<string, number> = {
      critical: 4,
      high: 3,
      normal: 2,
      low: 1
    };

    return runnable.sort((a, b) => priorityWeights[b.priority] - priorityWeights[a.priority]);
  }

  /**
   * Scans the task graph for invalid circular references using Depth-First Search (DFS).
   */
  detectCircularDependencies(): { hasCycle: boolean; cyclePath?: string[] } {
    const tasks = this.taskRegistry.getTasks();
    const visited: Record<string, 'unvisited' | 'visiting' | 'visited'> = {};

    for (const t of tasks) {
      visited[t.id] = 'unvisited';
    }

    const recStack: string[] = [];

    const dfs = (nodeId: string): boolean => {
      visited[nodeId] = 'visiting';
      recStack.push(nodeId);

      const nodeTask = this.taskRegistry.getTask(nodeId);
      if (nodeTask) {
        for (const depId of nodeTask.dependencies) {
          if (visited[depId] === 'visiting') {
            const startIdx = recStack.indexOf(depId);
            const cycle = recStack.slice(startIdx);
            cycle.push(depId);
            return true;
          } else if (visited[depId] === 'unvisited') {
            if (dfs(depId)) {
              return true;
            }
          }
        }
      }

      recStack.pop();
      visited[nodeId] = 'visited';
      return false;
    };

    for (const t of tasks) {
      if (visited[t.id] === 'unvisited') {
        if (dfs(t.id)) {
          return { hasCycle: true, cyclePath: recStack };
        }
      }
    }

    return { hasCycle: false };
  }
}
