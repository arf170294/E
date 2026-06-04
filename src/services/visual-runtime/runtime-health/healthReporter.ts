/**
 * RUNTIME HEALTH STATUS ENGINE
 * Computes deep operational scores (completeness, safety, stability)
 * and issues self-healing recovery recommendations.
 */

import { SystemIntentType } from '../runtime-models/intentModels';
import { RuntimeHealthMatrix, RecoveryRecommendation } from '../runtime-models/executionModels';

export class HealthReporter {
  /**
   * Evaluates active parameters to compile a comprehensive system status card.
   */
  static evaluateHealth(
    intent: SystemIntentType,
    discoveredIssuesCount: number,
    risksCount: number,
    hasConnector: boolean
  ): { health: RuntimeHealthMatrix; recommendations: RecoveryRecommendation[] } {
    
    // Compute component scores
    let workflowIntegrityScore = 95 - (discoveredIssuesCount * 12);
    let connectorStabilityScore = hasConnector ? 90 : 40;
    let orchestrationReliabilityScore = 88 - (discoveredIssuesCount * 5);
    let runtimeCompletenessScore = intent !== 'unknown' ? 92 : 55;
    let operationalSafetyScore = 100 - (risksCount * 18);

    // Limit scores
    workflowIntegrityScore = Math.max(25, Math.min(100, workflowIntegrityScore));
    connectorStabilityScore = Math.max(30, Math.min(100, connectorStabilityScore));
    orchestrationReliabilityScore = Math.max(40, Math.min(100, orchestrationReliabilityScore));
    runtimeCompletenessScore = Math.max(30, Math.min(100, runtimeCompletenessScore));
    operationalSafetyScore = Math.max(20, Math.min(100, operationalSafetyScore));

    const overallHealthScore = Math.round(
      (workflowIntegrityScore + connectorStabilityScore + orchestrationReliabilityScore + runtimeCompletenessScore + operationalSafetyScore) / 5
    );

    const health: RuntimeHealthMatrix = {
      workflowIntegrityScore,
      connectorStabilityScore,
      orchestrationReliabilityScore,
      runtimeCompletenessScore,
      operationalSafetyScore,
      overallHealthScore
    };

    // Formulate Self-Healing Recommendations
    const recommendations: RecoveryRecommendation[] = [];

    if (!hasConnector) {
      recommendations.push({
        id: "healing-offline-fallback",
        title: "Activate State Cache Fallback",
        triggerCondition: "Target API Connector returns 502/504 Bad Gateway signals",
        remedyAction: "Store event states in the local Sandbox Cache store, then retry syncing automatically when the gateway is reachable.",
        effort: "low"
      });
    } else {
      recommendations.push({
        id: "healing-decay-renewal",
        title: "Incremental Authorisation Renewal",
        triggerCondition: "Stale auth tokens trigger 401 Unauthorized exceptions",
        remedyAction: "Automatively trigger oauth client renewal queries server-side to recover session states.",
        effort: "medium"
      });
    }

    if (discoveredIssuesCount > 0) {
      recommendations.push({
        id: "healing-retry-decay",
        title: "Exponential Backoff Policy",
        triggerCondition: "Network requests crash or timeout consecutively",
        remedyAction: "Deploy a 3-tier decay timer (Delay: 1000ms, 4000ms, 9000ms) with randomized jitter adjustments to prevent endpoint overload.",
        effort: "low"
      });
    }

    if (risksCount > 0) {
      recommendations.push({
        id: "healing-strict-val",
        title: "Dual Content Form Sanity Check",
        triggerCondition: "Automated transaction trigger meets high-value threshold",
        remedyAction: "Deploy mandatory fields validations in components, filtering out control brackets prior to relaying payloads.",
        effort: "low"
      });
    }

    return { health, recommendations };
  }
}
