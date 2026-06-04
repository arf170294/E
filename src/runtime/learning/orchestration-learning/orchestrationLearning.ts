/**
 * ORCHESTRATION LEARNING
 * Learns from live telemetry to dynamically change task queue pacing,
 * scale concurrency slots, and calibrate retry cooldown windows.
 */

import { SuccessHistoryRegistry } from '../success-history/successHistory';
import { FailureAnalysisEngine } from '../failure-analysis/failureAnalysis';

export interface DynamicOrchestrationCalibrations {
  adaptiveConcurrencyCpuLimit: number;
  refinedRetryCooldownMs: number;
  suggestedPacingLevel: 'relaxed-speed' | 'strict-cooldown';
}

export class OrchestrationLearningAdapter {
  private static instance: OrchestrationLearningAdapter;
  private successHistory = SuccessHistoryRegistry.getInstance();
  private failures = FailureAnalysisEngine.getInstance();

  static getInstance(): OrchestrationLearningAdapter {
    if (!OrchestrationLearningAdapter.instance) {
      OrchestrationLearningAdapter.instance = new OrchestrationLearningAdapter();
    }
    return OrchestrationLearningAdapter.instance;
  }

  getCalibratedParameters(): DynamicOrchestrationCalibrations {
    const successCount = this.successHistory.getLogs().length;
    const failuresCount = this.failures.getFailures().length;

    // Start with default configurations
    let adaptiveConcurrencyCpuLimit = 4;
    let refinedRetryCooldownMs = 2000;
    let suggestedPacingLevel: 'relaxed-speed' | 'strict-cooldown' = 'relaxed-speed';

    // If failures density increases relative to successes, decelerate the system pace.
    if (failuresCount > 0 && (successCount / failuresCount) < 5) {
      adaptiveConcurrencyCpuLimit = 1; // force single worker execution
      refinedRetryCooldownMs = 5000; // slow down retry loops
      suggestedPacingLevel = 'strict-cooldown';
    } else if (successCount > 20) {
      // System is running highly maturely with successful steps
      adaptiveConcurrencyCpuLimit = 8;
      refinedRetryCooldownMs = 500;
    }

    return {
      adaptiveConcurrencyCpuLimit,
      refinedRetryCooldownMs,
      suggestedPacingLevel
    };
  }
}
