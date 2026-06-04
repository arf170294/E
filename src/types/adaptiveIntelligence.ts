/**
 * EDYA PHASE 4 — ADAPTIVE OPERATIONAL INTELLIGENCE TYPES
 */

export interface LearningTrendPoint {
  timestamp: number;
  detectionsCount: number;
  remediationsCount: number;
  successRate: number;
  falsePositiveCount: number;
  trustScore: number;
}

export interface FalsePositiveRule {
  id: string;
  anomalyTitle: string;
  agentName: string;
  reason: string;
  silencedCount: number;
  lastSilencedAt: number;
  isCustomSafePattern: boolean;
}

export interface PredictedRisk {
  id: string;
  system: string;
  riskType: 'memory_saturation' | 'websocket_instability' | 'queue_overload' | 'preview_instability' | 'orchestration_degradation' | 'execution_timeout';
  probability: number; // 0 to 100
  timeToImpactMinutes: number;
  confidenceScore: number;
  triggerCondition: string;
  recommendation: string;
}

export interface WorkspaceLearningProfile {
  workspaceId: string;
  preferredMaintenanceMode: 'proactive' | 'interactive' | 'conservative';
  ignoredWarningCategories: string[];
  approvedRemediationPatterns: string[];
  orchestrationComplexityRating: 'low' | 'medium' | 'high';
  customSensitivityBias: number; // multiplier e.g. 1.0
  learningCyclesCount: number;
  lastUpdated: number;
}

export interface ExplainabilityRecord {
  id: string;
  timestamp: number;
  type: 'DETECTION' | 'SUCCESSFUL_FIX' | 'ROLLBACK' | 'FALSE_POSITIVE';
  targetElement: string;
  reasoning: string;
  telemetrySnapshot: Record<string, any>;
  lessonsLearned: string[];
}

export interface IntelligentMaintenanceTask {
  id: string;
  proposalId: string;
  scheduledTime: number;
  urgency: 'routine' | 'urgent' | 'immediate';
  status: 'scheduled' | 'executed' | 'postponed' | 'cancelled';
  backoffWindowSec: number;
  rationale: string;
}

export interface AdaptiveIntelligenceOverview {
  globalConfidenceBias: number;
  alertsReducedCount: number;
  confidenceScore: number;
  systemTrustScore: number;
  learningHistoryLength: number;
  activeFalsePositiveRules: number;
  predictedRisks: PredictedRisk[];
}
