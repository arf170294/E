export type AgentType = 
  | 'Design'
  | 'Interactive Runtime'
  | 'Visualization'
  | 'Runtime'
  | 'Governance'
  | 'Deployment'
  | 'Spreadsheet'
  | 'Document'
  | 'Presentation';

export interface AgentInfo {
  type: AgentType;
  name: string;
  avatar: string;
  role: string;
}

export type TaskStatus = 'pending' | 'active' | 'completed' | 'failed' | 'modified';

export interface AutonomousTask {
  id: string;
  title: string;
  description: string;
  assignedAgents: AgentType[];
  status: TaskStatus;
  progress: number; // 0 to 100
  logs: string[];
  checkpointTitle?: string;
  generatedCodePreview?: string;
  requiresReview?: boolean; // Human Approval Checkpoint
  isCheckpoint?: boolean; // Visual differentiator
  approved?: boolean;
  modifiedCode?: string;
}

export interface EngineTimelineStep {
  id: string;
  title: string;
  status: 'idle' | 'running' | 'completed' | 'failed';
  timestamp?: number;
  description: string;
}

export interface AutonomousEngineState {
  currentGoal: string;
  isDecomposing: boolean;
  isExecuting: boolean;
  tasks: AutonomousTask[];
  currentStepIndex: number;
  activeTimelineSteps: EngineTimelineStep[];
}
