import { UserRole } from './auth';
import { ViewType } from './workspace';
import { Attachment } from './files';

export type ActivityType = 
  | 'project' 
  | 'workflow' 
  | 'approval' 
  | 'submission' 
  | 'execution' 
  | 'repository' 
  | 'user_invite' 
  | 'user_accept' 
  | 'role_change' 
  | 'access_revocation' 
  | 'commit' 
  | 'lifecycle';

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  details: string;
  timestamp: number;
  projectId?: string;
  type: ActivityType;
  metadata?: any;
}

export type NotificationType = 
  | 'workflow_submission' 
  | 'review_request' 
  | 'approval' 
  | 'commit_readiness' 
  | 'repository_update' 
  | 'security_warning' 
  | 'project_update' 
  | 'workflow_state_change' 
  | 'workflow_blocked' 
  | 'team_message' 
  | 'feedback'
  | 'system'
  | 'update'
  | 'rollback_event';

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'unread' | 'read' | 'archived';
  timestamp: number;
  projectId?: string;
  workflowId?: string;
  link?: string;
  metadata?: any;
}

export interface ExternalChatSyncLog {
  id: string;
  timestamp: number;
  projectId: string;
  projectName: string;
  spaceId: string;
  type: string;
  status: 'success' | 'failed' | 'filtered';
  reason?: string;
  details: string;
}

export type ObservabilityCategory = 'Runtime' | 'Security' | 'Governance' | 'Audit' | 'Performance' | 'Infrastructure' | 'Agent' | 'Model' | 'System' | 'agents' | 'models' | 'queues' | 'runtimes';

export interface ObservabilityLog {
  id: string;
  timestamp: string | number;
  category: ObservabilityCategory;
  level?: 'info' | 'warn' | 'error' | 'fatal' | 'critical';
  source?: string;
  message?: string;
  target?: string;
  projectName?: string;
  metadata?: any;
  event?: string;
  status?: string;
  latency?: number;
  tokenUsage?: number | { prompt: number | any; completion: number | any };
}

export interface ObservabilityMetrics {
  activeAgents: number;
  totalTokens?: number;
  avgLatencyMs?: number | string;
  failureRate: number | string;
  totalRequests?: number;
  totalTokensIn?: number | string;
  totalTokensOut?: number | string;
  avgLatency?: number | string;
  uptime?: string;
}

export interface OperationalMetrics {
  timestamp: number;
  workflowStarts: number;
  workflowSuccesses: number;
  workflowFailures: number;
  avgLatency: number;
  avgReviewDelay: number;
  totalSubmissions: number;
  totalApprovals: number;
  retrievalUsage: number;
  apiRequests: number;
  apiFailures: number;
  recoveryEvents: number;
  frictionEvents: number;
}

export interface OperationalSummary {
  activeProjects: number;
  activeWorkflows: number;
  bottlenecks: string[];
  lastUpdate: number;
  healthScore: number;
}

export interface OperationalError {
  code: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
  domain: 'network' | 'logic' | 'security' | 'database';
  recoverable: boolean;
  recoveryAction?: string;
  metadata?: any;
}

export interface FeedbackEntry {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userRole?: UserRole;
  category: 'Bug Report' | 'Feature Request' | 'Build Feedback' | 'Chat Feedback' | 'UI/UX Feedback' | 'Other';
  text: string;
  rating?: number;
  status: 'pending' | 'reviewed' | 'resolved';
  timestamp: number;
  metadata: {
    view: ViewType;
    projectId?: string;
    chatId?: string;
    buildId?: string;
    browser?: string;
    platform?: string;
    version?: string;
  };
  attachments?: Attachment[];
}
