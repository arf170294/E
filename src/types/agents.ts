import { UserRole } from './auth';

export type AgentStatus = 'Draft' | 'Testing' | 'Sandbox' | 'Review' | 'Review Pending' | 'Approved' | 'Operational' | 'Hibernating' | 'Offline';
export type AIProviderMode = 'OpenSource' | 'OpenAI' | 'Claude' | 'LegacyDisabledProvider' | 'DeepSeek' | 'Custom';
export type ExecutionMode = 'CPU' | 'GPU' | 'Quantized' | 'Standard';

export interface AgentGovernanceState {
  status: AgentStatus;
  isSandbox: boolean;
  promotionRequestedAt?: number;
  promotionReviewerId?: string;
  approvedAt?: number;
  approvedBy?: string;
  lifecycleStage?: 'Draft' | 'Testing' | 'Locked' | 'Operational';
  allowOperationalWorkflows: boolean;
  roleBoundaries: string[];
  operationalConstraints: string[];
  restrictedDomains: string[];
  hallucinationSafeguards: {
    preventApiInvention: boolean;
    preventWorkflowFabrication: boolean;
    strictAIGrounding: boolean;
    allowUncertaintyAcknowledgement: boolean;
  };
}

export interface Agent {
  id: string;
  name: string;
  assignedSystem: string;
  modelId: string;
  runtimeProvider: string;
  role: UserRole;
  toolsAccess: string[];
  memoryMode: 'Short-term' | 'Long-term' | 'Persistent';
  status: AgentStatus;
  orchestrationStatus: 'Active' | 'Queued' | 'Idle';
  governance: AgentGovernanceState;
  providerMode: AIProviderMode;
  executionMode: ExecutionMode;
  provider?: string;
  model?: string;
  capabilities?: string[];
}

export type CodingAgentRole = 
  | 'planner' 
  | 'architect' 
  | 'frontend specialist' 
  | 'backend developer' 
  | 'database engineer' 
  | 'devops engineer' 
  | 'coder' 
  | 'reviewer' 
  | 'tester' 
  | 'QA engineer' 
  | 'debugger' 
  | 'documentation' 
  | 'researcher';

export type ProductivityAgentType = 'document' | 'spreadsheet' | 'presentation' | 'design';
