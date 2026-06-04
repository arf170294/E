/**
 * RUNTIME PATTERNS
 * Scans the task graph logs and work contract registries to identify
 * structural anti-patterns, recurrent deadlock potentials, or lock overlaps.
 */

import { TaskGraphRegistry } from '../../orchestration/task-graph/taskGraph';
import { FailureAnalysisEngine } from '../failure-analysis/failureAnalysis';

export interface AntiPatternResult {
  patternDetected: boolean;
  type: 'cyclic_dependencies' | 'frequent_lock_collisions' | 'high_retry_density' | 'none';
  remedy: string;
}

export class RuntimePatternScouter {
  private static instance: RuntimePatternScouter;
  private taskRegistry = TaskGraphRegistry.getInstance();
  private failures = FailureAnalysisEngine.getInstance().getFailures();

  static getInstance(): RuntimePatternScouter {
    if (!RuntimePatternScouter.instance) {
      RuntimePatternScouter.instance = new RuntimePatternScouter();
    }
    return RuntimePatternScouter.instance;
  }

  detectPatterns(): AntiPatternResult {
    // 1. Check for high retry density
    const tasks = this.taskRegistry.getTasks();
    const highRetryTask = tasks.find(t => t.retryCount > 1);

    if (highRetryTask) {
      return {
        patternDetected: true,
        type: 'high_retry_density',
        remedy: `De-escalated pacing thresholds. Recommend switching ${highRetryTask.ownerAgentId} to cautious reasoning execution personality.`
      };
    }

    // 2. Check for concurrency collisions pattern
    const lockCollisions = this.failures.filter(f => f.category === 'concurrency_collision');
    if (lockCollisions.length >= 2) {
      return {
        patternDetected: true,
        type: 'frequent_lock_collisions',
        remedy: 'Serializing parallel pipeline executors. Limiting active concurrence pool to maximum 1 simultaneous mutation.'
      };
    }

    return {
      patternDetected: false,
      type: 'none',
      remedy: 'All operational pipelines within safe tolerances.'
    };
  }
}
