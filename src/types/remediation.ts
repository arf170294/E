export type RemediationStatus = 'PENDING' | 'APPROVED' | 'POSTPONED' | 'REJECTED' | 'EXECUTED' | 'FAILED' | 'ROLLED_BACK' | 'EXECUTING' | 'VALIDATING';

export type RiskClassification = 'LOW' | 'HIGH';

export interface RemediationImpact {
  performance: string;
  websocket: string;
  memory: string;
  stability: string;
  orchestration?: string;
  dependency?: string;
  lifecycle?: string;
}

export interface SimulationChecks {
  compile: boolean;
  dependency: boolean;
  runtimeLifecycle: boolean;
  orchestrationContinuity: boolean;
  websocketIntegrity: boolean;
  renderStability: boolean;
  sessionIsolation: boolean;
  executionLock: boolean;
}

export interface SimulationResult {
  status: 'PASSED' | 'FAILED' | 'PENDING';
  checks: SimulationChecks;
  logs: string[];
  simulatedAt?: number;
}

export interface RollbackSnapshot {
  id: string;
  proposalId: string;
  timestamp: number;
  checkpointName: string;
  snapshotState: {
    runtimeState: string;
    restorationCheckpoints: string[];
    dependencyState: Record<string, string>;
    orchestrationState: string;
  };
}

export interface RemediationProposal {
  id: string;
  title: string;
  issue: string;
  status: RemediationStatus;
  confidence: number; // Percentage (e.g. 94)
  timestamp: number;
  affectedFiles: string[];
  affectedSystems: string[];
  proposedFix: string; // The side-by-side or code explanation / details
  originalCode?: string; // For side-by-side diffing
  modifiedCode?: string; // For side-by-side diffing
  riskClassification: RiskClassification;
  rollbackStrategy: string;
  estimatedImpact: RemediationImpact;
  simulationResult: SimulationResult;
  rollbackSnapshotId?: string;
  creatorWorkspaceId?: string; // ID of the workspace/project
  isFalsePositive?: boolean;
  falsePositiveFeedback?: string;
}

export interface RemediationHistoryEntry {
  id: string;
  proposalId: string;
  title: string;
  status: 'APPROVED' | 'REJECTED' | 'ROLLED_BACK' | 'EXECUTED';
  userEmail: string;
  timestamp: number;
  snapshotCreated: boolean;
  executionLogs: string[];
  anomalyRecovered: string; // Issue title
  riskClass: RiskClassification;
}

// ==========================================
// EDYA PHASE 3 TYPES (SAFE SELF-MAINTENANCE)
// ==========================================

export interface SafetyMetrics {
  memoryUsageMb: number;
  cpuLoadPercent: number;
  queueDepth: number;
  websocketStreamsCount: number;
  renderCyclesPerSecond: number;
  executionLocksCount: number;
}

export interface ExecutionSafetyGateResult {
  passed: boolean;
  reasons: string[];
  metrics: SafetyMetrics;
  gateTimestamp: number;
}

export interface LiveExecutionStage {
  stageName: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  startedAt?: number;
  completedAt?: number;
  details: string;
}

export interface LiveExecutionProgress {
  proposalId: string;
  currentStage: string;
  rollbackProtectionActive: boolean;
  validationPassed: boolean;
  metricSpikesDetected: boolean;
  stages: LiveExecutionStage[];
  logs: string[];
}

export interface QualityScore {
  overallScore: number; // 0-100
  fixSuccessRate: number; // 0-100
  rollbackFrequency: number; // 0-100
  runtimeImprovementPercent: number;
  performanceImprovementPercent: number;
  falsePositiveRate: number; // 0-100
  userApprovalSatisfaction: number; // 0-100
}

export interface OperationalDecisionPoint {
  contextId: string;
  timestamp: number;
  actionTaken: 'REMEDIATE' | 'ROLLBACK' | 'ESC_REVIEW' | 'LEARN' | 'BLOCK';
  reasoning: string;
  confidenceWeight: number;
}

export interface LearningRecommendation {
  id: string;
  timestamp: number;
  targetSystem: string;
  originalAnomalyPattern: string;
  refinedConfidenceModifier: number; // +5, -10 etc
  suggestedSafetyBoundaryValue: string;
  verifiedSuccessfulPattern: boolean;
}

export interface RecoveryPlaybook {
  id: string;
  name: string;
  triggerCondition: string;
  steps: string[];
  autoExecuteEnabled: boolean;
}

export interface SafetyAuditLogEntry {
  id: string;
  timestamp: number;
  eventType: 'DETECTION' | 'PROPOSAL_GEN' | 'SIMULATE_PASS' | 'SIMULATE_FAIL' | 'APPROVAL' | 'SAFETY_GATE_PASS' | 'SAFETY_GATE_FAIL' | 'EXECUTION_START' | 'EXECUTION_FAIL' | 'EXECUTION_SUCCESS' | 'AUTO_ROLLBACK' | 'HEALTH_RESTORED' | 'PLAYBOOK_TRIGGER';
  proposalId?: string;
  userEmail?: string;
  message: string;
  systemImpacted: string;
  criticality: 'INFO' | 'WARNING' | 'CRITICAL';
}

