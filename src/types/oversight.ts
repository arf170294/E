import { UserRole } from './auth';

export type ModerationSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface RetentionPolicy {
  id: string;
  name: string;
  dataType: 'chats' | 'prompts' | 'moderation_events' | 'oversight_logs' | 'audit_trails';
  retentionDays: number;
  action: 'archival' | 'deletion';
  legalHold: boolean;
  status: 'active' | 'scheduled' | 'paused';
  createdAt: number;
  lastRunAt?: number;
}

export interface UserRiskScore {
  userId: string;
  score: number; // 0-100
  level: 'Normal' | 'Elevated' | 'High Risk' | 'Critical';
  factors: {
    flaggedPrompts: number;
    escalationCount: number;
    bypassAttempts: number;
    suspiciousActivity: number;
  };
  lastUpdated: number;
}

export interface SystemEvent {
  id: string;
  timestamp: number;
  type: 'PROMPT' | 'BUILD' | 'DEPLOYMENT' | 'MODERATION' | 'OVERSIGHT_ACCESS' | 'APPROVAL' | 'GOVERNANCE_ACTION' | 'SECURITY_INCIDENT';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  principalId: string; // User or Agent
  principalName: string;
  projectId?: string;
  organizationId?: string;
  tenantId?: string;
  action: string;
  metadata: {
    modelId?: string;
    agentId?: string;
    toolId?: string;
    workflowId?: string;
    ipAddress?: string;
    [key: string]: any;
  };
}

export interface SystemApprovalRequest {
  id: string;
  type: 'DEPLOYMENT' | 'SENSITIVE_AUTOMATION' | 'FINANCIAL' | 'DESTRUCTIVE_ACTION';
  status: 'pending' | 'approved' | 'rejected' | 'bypassed';
  requestedBy: string;
  requestedAt: number;
  projectId: string;
  actionDetails: any;
  requiredRoles: string[];
  approverId?: string;
  approvedAt?: number;
  notes?: string;
}

export interface ForensicSnapshot {
  id: string;
  timestamp: number;
  reason: string;
  capturedBy: string;
  entityType: 'PROJECT' | 'CONVERSATION' | 'WORKFLOW';
  entityId: string;
  dataHash: string; // Integrity verification
  payload: any;
}

export type ProjectClassification = 'Public' | 'Internal' | 'Confidential' | 'Restricted' | 'Critical';

export interface SecurityAlert {
  id: string;
  timestamp: number;
  type: 'CRITICAL_MODERATION' | 'PROMPT_INJECTION' | 'CREDENTIAL_EXPOSURE' | 'GOVERNANCE_BYPASS' | 'SUSPICIOUS_AUTOMATION';
  severity: ModerationSeverity;
  sourceId: string; // user id or agent id
  sourceName: string;
  projectId?: string;
  projectName?: string;
  description: string;
  status: 'new' | 'investigating' | 'acknowledged' | 'resolved';
  metadata?: any;
}

export interface ModerationCase {
  id: string;
  title: string;
  status: 'open' | 'investigating' | 'resolved' | 'archived';
  severity: ModerationSeverity;
  assignedTo?: string; // auditor id
  events: ModerationEvent[];
  notes: {
    id: string;
    authorId: string;
    authorName: string;
    text: string;
    timestamp: number;
  }[];
  projectId: string;
  projectName: string;
  createdAt: number;
  resolvedAt?: number;
}

export type ModerationCategory = 
  | 'violence' 
  | 'self_harm' 
  | 'hate_extremism' 
  | 'illegal_activity' 
  | 'financial_fraud' 
  | 'prompt_injection' 
  | 'credential_harvesting' 
  | 'malware_abuse' 
  | 'data_exfiltration' 
  | 'toxicity' 
  | 'harassment' 
  | 'sexual_exploitation' 
  | 'child_safety' 
  | 'insider_threat' 
  | 'system_override' 
  | 'governance_bypass';

export interface ModerationEvent {
  id: string;
  timestamp: number;
  userId: string;
  userName: string;
  userRole: UserRole;
  targetId: string; // chat ID, build ID, etc.
  targetType: 'chat' | 'build_prompt' | 'agent_instruction' | 'team_chat' | 'shared_prompt';
  category: ModerationCategory;
  severity: ModerationSeverity;
  content: string; // The specific content that triggered the flag
  fullContentPreview: string;
  projectId?: string;
  projectName?: string;
  caseId?: string;
  status: 'pending' | 'resolved' | 'dismissed' | 'in_case';
  resolutionNote?: string;
  resolvedBy?: string;
  resolvedAt?: number;
}

export interface OversightAccessLog {
  id: string;
  timestamp: number;
  auditorId: string;
  auditorName: string;
  auditorRole: UserRole;
  targetUserId: string;
  targetUserName: string;
  targetItemId: string; // Chat or Prompt ID
  itemType: 'chat' | 'prompt';
  accessReason: string;
}

export interface ThreatIncident {
  id: string;
  timestamp: number;
  type: 'POLICY_VIOLATION' | 'ATTEMPTED_BYPASS' | 'DATA_LEAK' | 'MALICIOUS_GEN';
  severity: ModerationSeverity;
  sourceUserId: string;
  sourceUserName: string;
  description: string;
  projectId?: string;
  status: 'active' | 'investigating' | 'contained' | 'resolved';
}
