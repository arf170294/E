/**
 * ADAPTIVE ROUTING FEEDBACK
 * Evaluates model performance dynamically and adjusts Routing preferences.
 * If model A consistently triggers lint errors, switches future tasks to model B.
 */

import { SuccessHistoryRegistry } from '../success-history/successHistory';
import { FailureAnalysisEngine } from '../failure-analysis/failureAnalysis';

export interface ModelTelemetryAgg {
  modelName: string;
  reliabilityScore: number; // 0.0 - 1.0
  averageLatencyMs: number;
}

export class ModelFeedbackRouterEvaluator {
  private static instance: ModelFeedbackRouterEvaluator;
  private successHistory = SuccessHistoryRegistry.getInstance();
  private failureAnalysis = FailureAnalysisEngine.getInstance();

  static getInstance(): ModelFeedbackRouterEvaluator {
    if (!ModelFeedbackRouterEvaluator.instance) {
      ModelFeedbackRouterEvaluator.instance = new ModelFeedbackRouterEvaluator();
    }
    return ModelFeedbackRouterEvaluator.instance;
  }

  evaluateAndRoute(agentId: string, baseCapabilityNeeded: string): {
    recommendedModel: string;
    score: number;
    reason: string;
  } {
    const successLogs = this.successHistory.getLogs();
    const failureLogs = this.failureAnalysis.getFailures();

    // Default heuristics
    let recommendedModel = 'meta/llama-3.1-70b-instruct';
    let baseScore = 0.95;
    let reason = "Using defaults high SLA speed model.";

    if (baseCapabilityNeeded.includes('reasoning')) {
      recommendedModel = 'llama-3.3-70b';
      baseScore = 0.98;
      reason = "Routing to advanced reasoning profile based on capacity requirements.";
    }

    // Check historical success rates to tweak decision
    const models = ['llama-3.3-70b', 'meta/llama-3.1-70b-instruct', 'gemma-2-9b-it', 'deepseek-coder-6.7b'];
    
    let bestModel = recommendedModel;
    let maxScore = 0.0;

    models.forEach(m => {
      const successes = successLogs.filter(l => l.assignedModel === m && l.agentId === agentId).length;
      const failures = failureLogs.filter(f => f.associatedModel === m && f.agentId === agentId).length;
      
      const score = (successes + 1) / (successes + failures + 1); // laplace smoothed success rate
      if (score > maxScore) {
        maxScore = score;
        bestModel = m;
      }
    });

    if (bestModel !== recommendedModel && maxScore > 0.8) {
      reason = `Dynamic routing override: ${bestModel} selected due to higher historical success rate (${Math.round(maxScore * 100)}%) inside ${agentId}.`;
      recommendedModel = bestModel;
      baseScore = maxScore;
    }

    return {
      recommendedModel,
      score: baseScore,
      reason
    };
  }
}
