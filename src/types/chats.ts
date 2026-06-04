import { Attachment } from './files';
import { UserRole, DbMetadata } from './auth';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'sys' | 'ok';
  text: string;
  ts?: number;
  attachments?: Attachment[];
  suggestionType?: 'skill_studio';
  recommendedAgents?: any[];
  suggestEngineTransition?: boolean;
  isMaintenanceAlert?: boolean;
  maintenanceType?: 'cleanup' | 'bugs';
  maintenanceDetails?: {
    riskScore: number;
    affectedFiles: string[];
    affectedSystems?: string[];
    rollbackPlan: string;
    dependencyImpact?: string;
  };
  isOrchestratedSession?: boolean;
  orchestrationSession?: any;
  capabilitiesUsed?: {
    id: string;
    name: string;
    type: 'app' | 'agent' | 'file';
    actionTaken: string;
  }[];
}

export interface Chat {
  id: string;
  type: 'edya_chat' | 'edya_build';
  title: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  messages: ChatMessage[];
  genCode: string;
  timestamp: number;
  appCount: number;
  isProject?: boolean;
  isArchived?: boolean;
  isPinned?: boolean;
  activeBuildId?: string;
  linkedProjectId?: string;
  createdAt?: string;
  modelId?: string;
  runtimeId?: string;
  tokensIn?: number;
  tokensOut?: number;
  memberIds?: string[];
  attachments?: Attachment[];
  metadata?: {
    latency?: number;
    completionTime?: number;
    usage?: 'conversational' | 'coding' | 'orchestration';
  };
  _db?: DbMetadata;
}
