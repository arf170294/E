import { DecomposedTask } from './types';
import { recursiveExecutionGuard } from './RecursiveExecutionGuard';
import { agentPerformanceReputationEngine } from './AgentPerformanceReputationEngine';

export interface TrustScoreBreakdown {
  compositeScore: number; // 0 to 100
  reliabilityRating: number;
  orchestrationStability: number;
  validationConfidence: number;
  memoryIntegrityScore: number;
  safetyLevel: 'GUARANTEED' | 'EVALUATED' | 'RISK_WARN' | 'COMPROMISED';
}

export class ExecutionTrustScoringEngine {
  private static instance: ExecutionTrustScoringEngine;

  private constructor() {}

  static getInstance(): ExecutionTrustScoringEngine {
    if (!ExecutionTrustScoringEngine.instance) {
      ExecutionTrustScoringEngine.instance = new ExecutionTrustScoringEngine();
    }
    return ExecutionTrustScoringEngine.instance;
  }

  evaluateTrust(task: DecomposedTask): TrustScoreBreakdown {
    const card = agentPerformanceReputationEngine.getScorecard(task.associatedAgentId);
    
    const reliabilityRating = card.reliabilityScore;
    const orchestrationStability = 95 - (task.dependencies.length * 5); // more deps slightly lowers predictable stability
    const validationConfidence = card.hallucinationsFlagged > 0 ? 82 : 98;
    const memoryIntegrityScore = 95;

    const compositeScore = Math.floor(
      (reliabilityRating + orchestrationStability + validationConfidence + memoryIntegrityScore) / 4
    );

    let safetyLevel: TrustScoreBreakdown['safetyLevel'] = 'EVALUATED';
    if (compositeScore >= 92) {
      safetyLevel = 'GUARANTEED';
    } else if (compositeScore < 75) {
      safetyLevel = 'RISK_WARN';
    } else if (compositeScore < 50) {
      safetyLevel = 'COMPROMISED';
    }

    return {
      compositeScore,
      reliabilityRating,
      orchestrationStability,
      validationConfidence,
      memoryIntegrityScore,
      safetyLevel
    };
  }
}

export const executionTrustScoringEngine = ExecutionTrustScoringEngine.getInstance();
