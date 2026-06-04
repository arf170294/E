export type SystemModeState = 'Assist' | 'Semi-Autonomous' | 'Autonomous' | 'Restricted';

export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'governance_hold' | 'rolled_back';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface DecomposedTask {
  id: string;
  associatedAgentId: string;
  title: string;
  payload: any;
  priority: TaskPriority;
  status: TaskStatus;
  timestamp: string;
  dependencies: string[]; // List of task IDs that must complete first
  actionType: 'plan' | 'code_frontend' | 'code_backend' | 'governance_audit' | 'qa_test' | 'deploy-recovery';
  assignedModel: string;
  errorMessage?: string;
  variablesScope: Record<string, any>;
  artifacts?: Array<{
    name: string;
    path: string;
    type: string;
    hash: string;
  }>;
}

export interface TraceEvent {
  id: string;
  timestamp: string;
  source: string;
  type: 'lifecycle' | 'collaboration' | 'tool_execution' | 'validation' | 'governance' | 'error' | 'success';
  message: string;
  payload?: any;
}

export interface AgentBudget {
  tokensUsed: number;
  tokensLimit: number;
  costSpentDol: number;
  costLimitDol: number;
  isThrottled: boolean;
}

export interface CollaboratorAgent {
  id: string;
  name: string;
  role: 'Planner' | 'Frontend' | 'Backend' | 'QA_Auditor' | 'Governance_Officer' | 'Security_Enforcer';
  modelPreference: string;
  autonomyLevel: number; // 0.0 to 1.0
  activeTasks: string[];
  status: 'idle' | 'thinking' | 'writing_code' | 'testing' | 'recovering';
}

export interface AutonomousWorkflowState {
  goalId: string;
  goalMarkdown: string;
  tasks: DecomposedTask[];
  activeAgent: string | null;
  mode: SystemModeState;
  events: TraceEvent[];
  startedAt: string;
  completedAt?: string;
  budget: AgentBudget;
}
