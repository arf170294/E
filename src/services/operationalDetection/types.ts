export type OperationalRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type DetectionSeverity = 'info' | 'warning' | 'error' | 'critical';

export interface DetectionAnomaly {
  id: string;
  agentName: string;
  category: string; // e.g. 'architecture', 'orchestration', 'performance', 'security'
  title: string;
  description: string;
  explanation: string;
  whyItMatters: string;
  potentialImpact: string[];
  affectedSystems: string[];
  confidenceScore: number; // 0 to 100
  confidenceReasoning: string;
  riskLevel: OperationalRiskLevel;
  severity: DetectionSeverity;
  likelihoodOfFalsePositive: number; // 0 to 100
  timestamp: string;
  isWorkspaceLocal: boolean; // public vs admin scope
  ignoreUntil?: string; // timestamp for snooze/postpone
  ignored?: boolean;
}

export interface HealthMetrics {
  runtimeStability: number; // 0-100
  memoryGovernance: number; // 0-100
  orchestrationConsistency: number; // 0-100
  dependencyHealth: number; // 0-100
  websocketStability: number; // 0-100
  cleanupDebt: number; // 0-100 (0 is perfect, 100 is high debt)
  previewStability: number; // 0-100
  executionReliability: number; // 0-100
  overallScore: number; // 0-100
}

export type DetectionEventListener = (detections: DetectionAnomaly[]) => void;
export type HealthEventListener = (score: HealthMetrics) => void;
