import { DbMetadata, UserRole } from './auth';
import { Attachment } from './files';
import { ActivityLog } from './notifications';
import { GovernanceRegion } from './governance';
import { ProductivityAgentType } from './agents';
import { ProjectClassification } from './oversight';

export type ConnectorTrustLevel = 'Public' | 'Verified' | 'Internal' | 'Restricted';

export interface Connector {
  id: string;
  name: string;
  type: string;
  status: 'Connected' | 'Error' | 'Disconnected' | string;
  lastSync?: string;
  healthStatus?: 'Healthy' | 'Degraded' | 'Down' | string;
  description?: string;
  isConfigured?: boolean;
  logo?: string;
  rbacVisibility?: string[];
  authType?: string;
  category?: string;
  governance?: any;
  trustLevel?: ConnectorTrustLevel;
  isInternalOnly?: boolean;
  isOrganisationScoped?: boolean;
  organisationScope?: string[];
}

export type SkillTrustLevel = 'Public' | 'Verified' | 'Internal' | 'Restricted';

export interface Skill {
  id: string;
  name: string;
  type: string;
  status: 'Running' | 'Stopped' | 'Error' | 'installed' | string;
  usage?: string;
  runtime?: string;
  description?: string;
  isEnabled?: boolean;
  rbacVisibility?: string[];
  version?: string;
  author?: string;
  category?: string;
  permissions?: string[];
  trustLevel?: SkillTrustLevel;
  isInternalOnly?: boolean;
  isOrganisationScoped?: boolean;
  organisationScope?: string[];
  linkedEmail?: string;
  governance?: any;
  isFavourite?: boolean;
  isHidden?: boolean;
  capabilities?: string[];
  supportedApps?: string[];
}

export interface Server {
  id: string;
  name: string;
  type: string;
  status: 'Online' | 'Offline' | 'Warning' | 'Healthy' | 'Down' | string;
  load: string;
  region: string;
  environment?: string;
  totalRequests?: number;
  endpoint?: string;
  tokensIn?: number;
  tokensOut?: number;
  gpuUtilisation?: string;
  memoryUtilisation?: string;
  activeAgents?: number;
  activeModels?: number;
  queueLoad?: string;
  uptime?: string;
  latency?: string;
  failedRequests?: number;
  nodeType?: string;
}

export type CodingWorkflowType = 'feature' | 'bugfix' | 'refactor' | 'documentation' | 'feature development' | 'bug fixing' | 'refactoring';

export interface CodingWorkflow {
  id: string;
  name: string;
  type: CodingWorkflowType;
  status: 'active' | 'completed' | 'paused' | string;
  progress: number;
  tasks: string[];
  assignedAgent: string;
  executionState?: any;
  assignedRepositories?: string[];
  assignedWorkspaces?: string[];
  assignedAgentIds?: string[];
  isolatedExecution?: boolean;
  executionSandbox?: boolean;
  reviewState?: any;
  deploymentReadiness?: any;
  auditLogging?: boolean;
  healthState?: any;
  lastActivity?: string | number;
  configVersionId?: string;
  assignedRuntimes?: string[];
  humanApprovalRequired?: boolean;
  assignedOrchestrationIds?: string[];
  approvalState?: any;
  protectedBranchSupport?: boolean;
  rollbackSupport?: boolean;
}

export interface CodingTask {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked' | 'planning' | string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  estimate: string;
  projectId: string;
  workflowType?: string;
  humanApprovalRequired?: boolean;
  assignedAgents?: string[];
  configVersionId?: string;
  createdAt?: string | number;
  updatedAt?: string | number;
  history?: any[];
  approvals?: any[];
  approvalStatus?: string;
  reviewStatus?: string;
  readinessState?: string;
}

export interface CodingExecutionLog {
  id: string;
  taskId: string;
  timestamp: number;
  message: string;
  status: 'success' | 'failure' | 'in_progress';
}

export interface Dataset {
  id: string;
  name: string;
  type: string;
  size: string;
  records: number;
  status: 'Indexing' | 'Active' | 'Error';
  storageLocation?: string;
  assignedAgents?: string[];
  assignedModels?: string[];
  ingestionState?: any;
  evaluationState?: any;
  trainingReadiness?: any;
  lastUpdated?: string;
}

export interface Workspace {
  id: string;
  name: string;
  type: string;
  activeProjects: number;
  usage: string;
  health: 'Stable' | 'Critical';
  category?: string;
  assignedAgents?: string[];
  assignedInfrastructure?: string[];
  assignedOrchestrationIds?: string[];
  isolationLevel?: string;
  securityScope?: string;
  healthState?: any;
  deploymentState?: any;
}

export type CommunicationType = 'Email' | 'Slack' | 'Teams' | 'Discord' | 'Internal' | 'direct messaging' | 'orchestration events' | 'runtime alerts' | 'human approval requests' | 'escalation alerts';

export interface CommunicationChannel {
  id: string;
  name: string;
  type: CommunicationType;
  status: 'Synced' | 'Error' | string;
  direction?: 'Bilateral' | 'Unidirectional';
  assignedAgents?: string[];
  assignedWorkspaces?: string[];
  messageCount?: number;
  healthState?: any;
  securityState?: any;
  priorityRouting?: string | boolean;
  rateLimiting?: any;
  auditLogging?: boolean;
  notificationRules?: any;
  lastEventAt?: string | number;
  isolationMode?: boolean;
}

export interface ProductivityTask {
  id: string;
  projectId: string;
  userId?: string;
  agentType: ProductivityAgentType;
  status: 'pending' | 'completed' | 'failed' | 'executing';
  title: string;
  outputFormat: string;
  timestamp: number;
  outputUrl?: string;
}

export interface ProjectTask {
  id: string;
  title: string;
  deadline: string;
  note: string;
  done: boolean;
  notified?: boolean;
}

export interface ProjectMessage {
  user: string;
  text: string;
  ts: number;
  attachments?: Attachment[];
}

export interface Submission {
  id: string;
  projectId: string;
  code: string;
  submittedBy: string;
  userName: string;
  timestamp: number;
  status: 'pending' | 'approved' | 'rejected';
  securityStatus?: string;
  securityResult?: any;
  note?: string;
  workflowId?: string; // Linked edya_build workflow
}

export interface ExternalIntegration {
  id: string;
  projectId: string;
  type: 'libreoffice' | 'external_design' | 'visual_runtime_design' | 'external_doc';
  title: string;
  url: string;
  addedAt: number;
  addedBy: string;
}

export interface ExternalChatIntegration {
  spaceId: string;
  spaceName: string;
  linkedAt: number;
  linkedBy: string;
  enabledSyncs: string[];
  routingRules: {
    restrictToProjectOnly: boolean;
    rbacAware: boolean;
    assignmentAware: boolean;
  };
}

export interface Project {
  id: string;
  name: string;
  description: string;
  classification?: ProjectClassification;
  organizationId?: string;
  tenantId?: string;
  type: string;
  status: 'active' | 'review' | 'approved' | 'commit_ready' | 'committed' | 'rolled_back' | 'archived' | 'Planning' | 'In Progress' | 'Review' | string;
  deadline?: string;
  members: number;
  memberIds?: string[];
  workflowIds?: string[];
  repositoryIds?: string[];
  messages: ProjectMessage[];
  submissions?: Submission[];
  notes?: string[];
  architectureRefs?: string[];
  attachments?: Attachment[];
  history?: ActivityLog[];
  analysisHistory?: any[];
  governancePreference?: {
    regionPreference: GovernanceRegion;
    dataIsolationActive: boolean;
    strictRbacEnforced: boolean;
  };
  archived?: boolean;
  ownerId?: string;
  responsibleAdmin?: string; // Governance accountability layers
  isSandbox?: boolean; // Lightweight temporary sandbox exception check
  isTriagePending?: boolean;
  isFeedbackPlaceholder?: boolean; 
  sourceFeedbackId?: string;
  externalIntegrations?: ExternalIntegration[];
  externalChatIntegration?: ExternalChatIntegration;
  emoji?: string;
  lastUpdated?: string | number;
  developmentAccessScope?: 'Full Workspace' | 'Limited Workspace' | 'Read Only' | 'Review Only';
  developmentModules?: string[];
  collaboratorConfigs?: ProjectCollaborator[];
  _db?: DbMetadata;
  linkedRepositoryId?: string;
  linkedRepositoryUrl?: string;
  linkedBy?: string;
  linkedAt?: string;
  isLocked?: boolean;
  ownerType?: 'personal' | 'organisation';
}

export interface ProjectCollaborator {
  email: string;
  role: string;
  workspaceAccessLevel: 'Full Workspace' | 'Limited Workspace' | 'Read Only' | 'Review Only';
  modulePermissions: string[];
  runtimeVisibility: 'All' | 'Scoped' | 'None';
  reviewAuthority: boolean;
}

export interface CodingProject {
  id: string;
  name: string;
  description: string;
  classification?: ProjectClassification;
  organizationId?: string;
  tenantId?: string;
  repositoryIds: string[];
  workspaceId: string;
  workflowIds: string[];
  status: 'active' | 'archived' | 'completed';
  createdAt: string;
  ownerId: string;
  memberIds?: string[];
  externalIntegrations?: ExternalIntegration[];
}

export interface Repository {
  id: string;
  name: string;
  url: string;
  branch: string;
  status: 'Healthy' | 'Syncing' | 'Error';
  lastSyncAt: string;
  _db?: DbMetadata;
}
