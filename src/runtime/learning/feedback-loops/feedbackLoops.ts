/**
 * FEEDBACK LOOPS UNIT
 * Synthesizes successes, failures, routing, patterns, and dynamic calibrations.
 * Enforces safety: learning loops NEVER autonomously mutate production rules or override sandbox permissions.
 */

import { SuccessHistoryRegistry } from '../success-history/successHistory';
import { FailureAnalysisEngine } from '../failure-analysis/failureAnalysis';
import { ModelFeedbackRouterEvaluator } from '../routing-feedback/routingFeedback';
import { RuntimePatternScouter } from '../runtime-patterns/runtimePatterns';
import { OrchestrationLearningAdapter } from '../orchestration-learning/orchestrationLearning';

export interface ComprehensiveLearningSummary {
  timestamp: string;
  totalSuccessCount: number;
  totalFailureCount: number;
  overallMaturityRating: 'Initiating' | 'Discovered' | 'Adaptive' | 'Ironclad';
  detectedPattern: string;
  recommendedRemedy: string;
  concurrencyCap: number;
  backoffDelayMs: number;
}

export class GovernanceAuditedLearningLoop {
  private static instance: GovernanceAuditedLearningLoop;
  
  private successReg = SuccessHistoryRegistry.getInstance();
  private failureReg = FailureAnalysisEngine.getInstance();
  private routerEvaluator = ModelFeedbackRouterEvaluator.getInstance();
  private patternScouter = RuntimePatternScouter.getInstance();
  private learningAdapter = OrchestrationLearningAdapter.getInstance();

  static getInstance(): GovernanceAuditedLearningLoop {
    if (!GovernanceAuditedLearningLoop.instance) {
      GovernanceAuditedLearningLoop.instance = new GovernanceAuditedLearningLoop();
    }
    return GovernanceAuditedLearningLoop.instance;
  }

  generateMaturitySummary(): ComprehensiveLearningSummary {
    const totalSuccessCount = this.successReg.getLogs().length;
    const totalFailureCount = this.failureReg.getFailures().length;

    // Determine maturity rating
    let overallMaturityRating: ComprehensiveLearningSummary['overallMaturityRating'] = 'Initiating';
    if (totalSuccessCount > 10) overallMaturityRating = 'Discovered';
    if (totalSuccessCount > 30) overallMaturityRating = 'Adaptive';
    if (totalSuccessCount > 50 && totalFailureCount === 0) overallMaturityRating = 'Ironclad';

    const patternResult = this.patternScouter.detectPatterns();
    const calibrations = this.learningAdapter.getCalibratedParameters();

    return {
      timestamp: new Date().toISOString(),
      totalSuccessCount,
      totalFailureCount,
      overallMaturityRating,
      detectedPattern: patternResult.patternDetected ? patternResult.type : 'none',
      recommendedRemedy: patternResult.remedy,
      concurrencyCap: calibrations.adaptiveConcurrencyCpuLimit,
      backoffDelayMs: calibrations.refinedRetryCooldownMs
    };
  }
}
