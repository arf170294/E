import { DetectionAnomaly, DetectionSeverity, OperationalRiskLevel } from './types';

export class OperationalConfidenceEngine {
  /**
   * Builds an enriched DetectionAnomaly block with calculated confidence, severity, false-positive probability, and explanation metrics.
   */
  public static evaluateAnomaly(params: {
    id: string;
    agentName: string;
    category: string;
    title: string;
    description: string;
    affectedSystems: string[];
    rawSignals: {
      uncertaintyFactor: number; // 0.0 to 1.0 (higher means less confident)
      severitySignal: 'info' | 'warning' | 'error' | 'critical';
      contextStrength: number; // 0 to 10
      reoccurrences: number;
    };
    whyItMatters: string;
    potentialImpact: string[];
  }): DetectionAnomaly {
    // 1. Confidence score computation (base is context strength, reduced by uncertainty factor)
    const baseConfidence = (params.rawSignals.contextStrength / 10) * 100;
    const penalty = params.rawSignals.uncertaintyFactor * 30;
    const confidenceScore = Math.max(10, Math.min(100, Math.round(baseConfidence - penalty)));

    // 2. Likelihood of false positive is inverse of confidence with context weight
    const likelihoodOfFalsePositive = Math.round((1 - (confidenceScore / 100)) * 100 * 0.8);

    // 3. Classify risk level based on severity signal and systems affected count
    let riskLevel: OperationalRiskLevel = 'LOW';
    if (params.rawSignals.severitySignal === 'critical') {
      riskLevel = 'CRITICAL';
    } else if (params.rawSignals.severitySignal === 'error' || params.affectedSystems.length >= 3) {
      riskLevel = 'HIGH';
    } else if (params.rawSignals.severitySignal === 'warning') {
      riskLevel = 'MEDIUM';
    }

    // 4. Determine Workspace-Local vs Admin scope
    // Public Scope is allowed for: build instability, dependency conflicts, memory pressure, preview issues, runtime warnings, cleanup opportunities.
    const lowerCategory = params.category.toLowerCase();
    const isWorkspaceLocal = 
      lowerCategory.includes('build') ||
      lowerCategory.includes('dependency') ||
      lowerCategory.includes('memory') ||
      lowerCategory.includes('preview') ||
      lowerCategory.includes('cleanup') ||
      lowerCategory.includes('remediation') ||
      lowerCategory.includes('warning');

    // 5. Build dynamic explanation reasoning
    const confidenceReasoning = `Derived with an active Signal Confidence of ${confidenceScore}% from context observation strength (${params.rawSignals.contextStrength}/10) and low signal volatility (${Math.round((1 - params.rawSignals.uncertaintyFactor) * 100)}%). False-positive risk evaluated at ${likelihoodOfFalsePositive}%.`;

    const explanation = `The operational system "${params.agentName}" captured runtime signals in [${params.affectedSystems.join(', ')}] indicating a potential ${riskLevel.toLowerCase()} risk anomaly. Specifically, ${params.description}.`;

    return {
      id: params.id,
      agentName: params.agentName,
      category: params.category,
      title: params.title,
      description: params.description,
      explanation,
      whyItMatters: params.whyItMatters,
      potentialImpact: params.potentialImpact,
      affectedSystems: params.affectedSystems,
      confidenceScore,
      confidenceReasoning,
      riskLevel,
      severity: params.rawSignals.severitySignal,
      likelihoodOfFalsePositive,
      timestamp: new Date().toISOString(),
      isWorkspaceLocal
    };
  }
}
