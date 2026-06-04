import { UserRole } from './auth';
import { Agent, AIProviderMode, ExecutionMode, AgentGovernanceState } from './agents';

export type GovernanceRegion = 'UK' | 'EU' | 'Local' | 'Global';
export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type SecurityStatus = 'pending_validation' | 'pending_scan' | 'quarantined' | 'approved' | 'rejected' | 'flagged' | 'not_scanned';

export interface EngineeringConfig {
  agentConfigs: any[];
  approvalPolicies: any[];
  infrastructureSnapshotId?: string;
  modelRouting?: any;
  orchestrationRules?: string[];
  repositoryPolicies?: any[];
  executionSafeguards?: string[];
  workflowTemplates?: string[];
  runtimeAssignments?: any;
  sandboxRules?: any;
  engineeringPermissions?: any;
  deploymentTarget?: string;
  minReviewers?: number;
}

export interface ConfigVersion {
  id: string;
  name?: string;
  version?: string;
  description?: string;
  timestamp?: number;
  status?: 'draft' | 'active' | 'archived' | 'pending' | string;
  config?: EngineeringConfig;
  createdBy?: string;
  createdAt?: string | number;
}

export interface AgentGovernanceConfig {
  mandatorySandbox: boolean;
  defaultProvider: AIProviderMode;
  defaultExecutionMode: ExecutionMode;
  allowExternalProviders: boolean;
  requireApprovalForPromotion: boolean;
  regionPreference: GovernanceRegion;
  strictGroundedExecution: boolean;
  preventHallucination: boolean;
  auditAwareOrchestration: boolean;
}

export type SecretCategory = 'API keys' | 'Cloud Credentials' | 'Database' | 'SSH Keys' | 'OAuth' | 'Other' | 'database credentials' | 'GitHub tokens' | string;

export interface Secret {
  id: string;
  name: string;
  type: SecretCategory;
  status: 'Active' | 'Revoked' | 'Expired' | string;
  lastRotated?: string | number;
  rotationState: 'Current' | 'Needs Rotation' | 'Rotating' | string;
  auditStatus: 'Clean' | 'Warning' | 'High Risk' | string;
  accessScope: string;
  expirationDate: string;
  encryptionState: string;
  masked: boolean;
  approvalRequired: boolean;
  assignedSystems?: string[];
  assignedAgents?: string[];
}

export type PolicyCategory = 'Security' | 'Operational' | 'Governance' | 'Ethics' | 'Legal' | 'Compliance';
export type EnforcementScope = 'Global' | 'Project' | 'Agent' | 'Workflow';
export type PolicyValidationStatus = 'Valid' | 'Warning' | 'Violation' | 'Not Evaluated';

export interface ValidationStatus {
  isDeploymentReady: boolean;
  environment: string;
  stage: 'ga' | 'rc' | 'beta' | 'alpha';
  boundaryChecks: {
    secretsIsolated: boolean;
    rbacEnforced: boolean;
    networkRestricted: boolean;
    governanceActive: boolean;
    stageIsolationActive: boolean;
  };
  warnings: string[];
}

export interface GovernancePolicy extends GlobalPolicy {
  category: PolicyCategory;
  level?: 'advisory' | 'mandatory' | 'critical' | 'Critical' | 'High' | 'Medium' | 'Low' | string;
}

export interface AnalysisHistoryEntry {
  id: string;
  projectId: string;
  timestamp: number;
  title?: string;
  type: 'image' | 'document' | 'website' | 'code' | 'screenshot' | string;
  result?: string;
  chatId?: string;
  sourceName?: string;
  sourceUrl?: string;
  previewUrl?: string;
  runtimeId?: string;
  metadata?: any;
}

export interface ApprovalWorkflow {
  id: string;
  name: string;
  category: string;
  mode: string;
  assignedReviewers: string[];
  scope: string;
  riskLevel: RiskLevel;
  status: 'Active' | 'Paused' | 'Inactive';
  lastApplied?: string;
}

export interface ApprovalRequest {
  id: string;
  workflowId: string;
  workflowName: string;
  category: string;
  description: string;
  requesterId: string;
  requesterName: string;
  reviewerIds: string[];
  status: 'Pending' | 'Approved' | 'Rejected' | 'Escalated' | 'Rolled Back';
  executionRisk: RiskLevel;
  timestamp: string;
  auditTrail: string[];
  canRollback: boolean;
}

export interface GlobalPolicy {
  id: string;
  name: string;
  category: string;
  scope: string;
  assignedSystems: string[];
  assignedAgents: string[];
  approvalRequirements: string;
  escalationRules: string;
  violationCount: number;
  description: string;
  severity: RiskLevel;
  auditState: 'Clean' | 'Warning' | 'Audited';
  status: 'Active' | 'Inactive';
  isActive: boolean;
  lastEvaluated: string;
}

export interface WorkforceProject {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'archived';
  accentColor?: string;
  agents: Agent[];
  retrievalSources: any[];
  runtimeProfiles: any[];
  internalServices?: any[];
  simulations: any[];
  refinements: {
    prompts: string[];
    retrievalRules: string[];
    escalationLogic: string;
    operationalBoundaries: string[];
  };
  approvalConfig: {
    requireReview: boolean;
    sandboxMandatory: boolean;
  };
}

export interface AIRetrievalSource {
  id: string;
  projectId: string;
  name: string;
  type: 'documentation' | 'policy' | 'workflow' | 'dataset';
  status: 'indexed' | 'pending' | 'error';
  lastSyncedAt: number;
  rbacScope: UserRole[];
}

export interface AIRuntimeProfile {
  id: string;
  name: string;
  mode: ExecutionMode;
  provider: AIProviderMode;
  isSandboxed: boolean;
  resourceLimits: {
    cpu?: string;
    memory?: string;
    gpu?: string;
  };
}

export interface InternalRuntimeService {
  id: string;
  name: string;
  type: 'libreoffice' | 'visual-runtime' | 'orchestrator' | 'utility';
  status: 'Operational' | 'Hibernating' | 'Offline';
  visibility: UserRole[];
  capabilities: string[];
  lastUsedAt?: string;
}
