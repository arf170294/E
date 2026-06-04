export interface ReputationScorecard {
  agentId: string;
  reliabilityScore: number; // 0 to 100
  totalExecutions: number;
  successfulCount: number;
  hallucinationsFlagged: number;
  performanceRank: 'Alpha' | 'Beta' | 'Standard' | 'Restricted_Access';
}

export class AgentPerformanceReputationEngine {
  private static instance: AgentPerformanceReputationEngine;
  private scores: Map<string, ReputationScorecard> = new Map();

  private constructor() {
    this.initialiseScorecards();
  }

  static getInstance(): AgentPerformanceReputationEngine {
    if (!AgentPerformanceReputationEngine.instance) {
      AgentPerformanceReputationEngine.instance = new AgentPerformanceReputationEngine();
    }
    return AgentPerformanceReputationEngine.instance;
  }

  private initialiseScorecards() {
    const list: ReputationScorecard[] = [
      { agentId: 'PlannerWorker', reliabilityScore: 97, totalExecutions: 24, successfulCount: 23, hallucinationsFlagged: 0, performanceRank: 'Alpha' },
      { agentId: 'BackendWorker', reliabilityScore: 92, totalExecutions: 18, successfulCount: 16, hallucinationsFlagged: 1, performanceRank: 'Alpha' },
      { agentId: 'FrontendWorker', reliabilityScore: 89, totalExecutions: 31, successfulCount: 28, hallucinationsFlagged: 2, performanceRank: 'Beta' },
      { agentId: 'QAWorker', reliabilityScore: 99, totalExecutions: 45, successfulCount: 45, hallucinationsFlagged: 0, performanceRank: 'Alpha' },
      { agentId: 'GovernanceWorker', reliabilityScore: 100, totalExecutions: 12, successfulCount: 12, hallucinationsFlagged: 0, performanceRank: 'Alpha' }
    ];

    list.forEach(s => this.scores.set(s.agentId, s));
  }

  getScorecard(agentId: string): ReputationScorecard {
    const defaultScore: ReputationScorecard = {
      agentId,
      reliabilityScore: 85,
      totalExecutions: 0,
      successfulCount: 0,
      hallucinationsFlagged: 0,
      performanceRank: 'Standard'
    };
    return this.scores.get(agentId) || defaultScore;
  }

  getAllScorecards(): ReputationScorecard[] {
    return Array.from(this.scores.values());
  }

  recordExecution(agentId: string, success: boolean, hallucinationFlagged = false) {
    const score = this.getScorecard(agentId);
    score.totalExecutions += 1;
    if (success) score.successfulCount += 1;
    if (hallucinationFlagged) score.hallucinationsFlagged += 1;

    // Recalculate rating with simple linear formula
    const baseSuccessRate = (score.successfulCount / score.totalExecutions) * 100;
    const penaltyRatio = (score.hallucinationsFlagged / score.totalExecutions) * 40;
    score.reliabilityScore = Math.max(0, Math.floor(baseSuccessRate - penaltyRatio));

    if (score.reliabilityScore >= 95) score.performanceRank = 'Alpha';
    else if (score.reliabilityScore >= 85) score.performanceRank = 'Beta';
    else if (score.reliabilityScore >= 70) score.performanceRank = 'Standard';
    else score.performanceRank = 'Restricted_Access';

    this.scores.set(agentId, score);
  }
}

export const agentPerformanceReputationEngine = AgentPerformanceReputationEngine.getInstance();
