/**
 * THE TRANSPARENT GOVERNANCE ADAPTER FACADE
 * Delegates all policy checks, security events, configurations, and core evaluations
 * directly to the Central Canonical Owner: coreGovernanceService.
 * Prevents parallel policy enforcement and eliminates split-brain drift.
 */

import { 
  Agent, 
  AgentStatus, 
  AgentGovernanceConfig, 
  AIProviderMode, 
  ExecutionMode, 
  User, 
  AnalysisHistoryEntry, 
  GovernanceRegion, 
  Project, 
  Chat,
  OversightAccessLog, 
  ModerationEvent, 
  RetentionPolicy, 
  UserRiskScore, 
  SecurityAlert, 
  ModerationCase, 
  SystemEvent,
  SystemApprovalRequest,
  ForensicSnapshot
} from "../types";
import { persistenceService } from "./persistenceService";
import { analyticsService } from "./analyticsService";
import { coreGovernanceService } from "./coreGovernanceService";
import { coreGovernanceWatcher } from "./governanceWatcherService";

class GovernanceService {
  private APPROVAL_REQUESTS_KEY = 'edya_approval_requests';
  private OVERSIGHT_LOGS_KEY = 'edya_oversight_logs';

  // Delegate Config directly to Canonical Engine
  async getGovernanceConfig(): Promise<AgentGovernanceConfig> {
    return await coreGovernanceService.getGovernanceConfig();
  }

  async updateGovernanceConfig(config: AgentGovernanceConfig, user?: User): Promise<void> {
    // Flows through the authoritative enforcer
    if (user) {
      await coreGovernanceService.updateGovernanceConfig(config, user);
      await coreGovernanceWatcher.triggerSecurityChangeAlert(user, 'AgentGovernanceConfig', 'modified', 'HIGH', {
        module: 'GovernanceService'
      });
    } else {
      await coreGovernanceService.updateGovernanceConfig(config);
    }
  }

  // Delegate Event Timeline
  async logSystemEvent(event: Omit<SystemEvent, 'id' | 'timestamp'>): Promise<void> {
    await coreGovernanceService.logSystemEvent(event);
  }

  async getSystemEvents(filters?: { projectId?: string, type?: string }): Promise<SystemEvent[]> {
    return await coreGovernanceService.getSystemEvents(filters);
  }

  // Delegate Approvals Flow
  async requestApproval(request: Omit<SystemApprovalRequest, 'id' | 'requestedAt' | 'status'>): Promise<SystemApprovalRequest> {
    const fullRequest: SystemApprovalRequest = {
      ...request,
      id: `appr-${Date.now()}`,
      requestedAt: Date.now(),
      status: 'pending'
    };
    
    const requests = await persistenceService.getUIState<SystemApprovalRequest[]>(this.APPROVAL_REQUESTS_KEY) || [];
    requests.unshift(fullRequest);
    await persistenceService.saveUIState(this.APPROVAL_REQUESTS_KEY, requests);
    
    await coreGovernanceService.logSystemEvent({
      type: 'APPROVAL',
      severity: 'INFO',
      principalId: request.requestedBy,
      principalName: 'System Principal',
      projectId: request.projectId,
      action: `Requested ${request.type} approval`,
      metadata: request.actionDetails
    });

    return fullRequest;
  }

  async getApprovalRequests(projectId?: string): Promise<SystemApprovalRequest[]> {
    const requests = await persistenceService.getUIState<SystemApprovalRequest[]>(this.APPROVAL_REQUESTS_KEY) || [];
    if (projectId) return requests.filter(r => r.projectId === projectId);
    return requests;
  }

  // Forensic Snapshots delegation
  async captureForensicSnapshot(snapshot: Omit<ForensicSnapshot, 'id' | 'timestamp' | 'dataHash'>): Promise<ForensicSnapshot> {
    return await coreGovernanceService.captureForensicSnapshot(snapshot);
  }

  async getForensicSnapshots(entityId?: string): Promise<ForensicSnapshot[]> {
    return await coreGovernanceService.getForensicSnapshots(entityId);
  }

  // PII Redaction/Masking UTILITIES
  maskSensitiveData(content: string, type: 'PII' | 'SECRET' | 'CREDENTIAL'): string {
    if (type === 'CREDENTIAL') return '****[REDACTED_CREDENTIAL]****';
    if (type === 'SECRET') return '****[SECRET_MASKED]****';
    return content.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_MASKED]');
  }

  // Moderated logs and alerts
  async recordModerationEvent(event: ModerationEvent): Promise<void> {
    await coreGovernanceService.recordModerationEvent(event);
  }

  async getModerationEvents(projectId?: string): Promise<ModerationEvent[]> {
    return await coreGovernanceService.getModerationEvents(projectId);
  }

  // Oversight actions
  async logOversightAccess(log: OversightAccessLog): Promise<void> {
    const logs = await this.getOversightLogs();
    logs.unshift(log);
    await persistenceService.saveUIState(this.OVERSIGHT_LOGS_KEY, logs.slice(0, 1000));
  }

  async getOversightLogs(projectId?: string): Promise<OversightAccessLog[]> {
    return await persistenceService.getUIState<OversightAccessLog[]>(this.OVERSIGHT_LOGS_KEY) || [];
  }

  async getOversightChats(currentUser: User, projectId?: string): Promise<Chat[]> {
    const allChats = await persistenceService.listEntities<Chat>('chats');
    const projects = await persistenceService.listAllProjects();
    
    return allChats.filter(chat => {
      if (projectId && chat.linkedProjectId !== projectId) return false;

      // Handle builds according to the BUILD VISIBILITY MATRIX
      if (chat.type === 'edya_build') {
        if (currentUser.role === 'super_admin') {
          return true; // Super Admin can see all builds
        }
        if (currentUser.role === 'admin') {
          // Team Builds and Assigned Project Builds for Admin
          const assignedProjectIds = projects
            .filter(p => p.memberIds?.includes(currentUser.id) || p.ownerId === currentUser.id || p.responsibleAdmin === currentUser.id)
            .map(p => p.id);
          
          if (chat.userId === currentUser.id) return true;
          if (chat.linkedProjectId && assignedProjectIds.includes(chat.linkedProjectId)) return true;
          if (chat.memberIds?.includes(currentUser.id)) return true;
          return false;
        }
        if (currentUser.role === 'developer' || currentUser.role === 'reviewer') {
          const assignedProjectIds = projects
            .filter(p => p.memberIds?.includes(currentUser.id) || p.ownerId === currentUser.id)
            .map(p => p.id);
          
          if (chat.userId === currentUser.id) return true;
          if (chat.linkedProjectId && assignedProjectIds.includes(chat.linkedProjectId)) return true;
          if (chat.memberIds?.includes(currentUser.id)) return true;
          return false;
        }
        // Public User / System User: Own builds only
        return chat.userId === currentUser.id;
      }

      // Standard chats: keep existing logic exactly to not touch chat/prompt visibility
      if (currentUser.role === 'super_admin') {
        return chat.userId !== currentUser.id && chat.userRole !== 'super_admin';
      }
      if (currentUser.role === 'admin') {
        const targetRole = chat.userRole;
        return targetRole === 'developer' || targetRole === 'reviewer' || targetRole === 'public_user';
      }
      return false;
    });
  }

  // Multimodal analytics
  async recordAnalysis(entry: Omit<AnalysisHistoryEntry, 'id' | 'timestamp'>): Promise<void> {
    const project = await persistenceService.getProject(entry.projectId);
    if (!project) return;

    const fullEntry: AnalysisHistoryEntry = {
      ...entry,
      id: `an-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now()
    };

    if (!project.analysisHistory) project.analysisHistory = [];
    project.analysisHistory.unshift(fullEntry);
    
    if (project.analysisHistory.length > 50) {
      project.analysisHistory = project.analysisHistory.slice(0, 50);
    }

    await persistenceService.saveProject(project);
    await analyticsService.trackEvent('apiRequests');
  }

  async getEffectiveRegion(project?: Project): Promise<GovernanceRegion> {
    if (project?.governancePreference?.regionPreference) {
      return project.governancePreference.regionPreference;
    }
    const config = await this.getGovernanceConfig();
    return config.regionPreference || 'Global';
  }

  // Sandbox Promotion Workflows
  async requestPromotion(agentId: string, user: User): Promise<Agent> {
    const agents = await persistenceService.listEntities<Agent>('agents');
    const agent = agents.find(a => a.id === agentId);

    if (!agent) throw new Error("Agent not found");
    if (agent.status !== 'Sandbox') throw new Error("Agent must be in Sandbox mode to request promotion");

    agent.status = 'Review';
    agent.governance.status = 'Review';
    agent.governance.promotionRequestedAt = Date.now();

    await persistenceService.saveNotification({
      id: `n-gov-${Date.now()}`,
      userId: 'all_admins', 
      title: 'Agent Promotion Requested',
      message: `Agent ${agent.name} is requesting promotion to Operational mode.`,
      type: 'review_request',
      priority: 'high',
      status: 'unread',
      timestamp: Date.now()
    });

    await coreGovernanceService.logSystemEvent({
      type: 'GOVERNANCE_ACTION',
      severity: 'INFO',
      principalId: user.id,
      principalName: user.name,
      action: `Requested Sandbox-to-Operational promotion for agent: ${agent.name}`,
      metadata: { agentId, previousStatus: 'Sandbox', currentStatus: 'Review' }
    });

    await persistenceService.saveEntities('agents', agents);
    return agent;
  }

  async approvePromotion(agentId: string, reviewer: User): Promise<Agent> {
    const agents = await persistenceService.listEntities<Agent>('agents');
    const agent = agents.find(a => a.id === agentId);

    if (!agent) throw new Error("Agent not found");
    if (reviewer.role !== 'admin' && reviewer.role !== 'super_admin') {
      throw new Error("Insufficient permissions to approve agent promotion");
    }

    agent.status = 'Operational';
    agent.governance.status = 'Operational';
    agent.governance.isSandbox = false;
    agent.governance.approvedAt = Date.now();
    agent.governance.approvedBy = reviewer.id;
    agent.governance.allowOperationalWorkflows = true;

    await coreGovernanceService.logSystemEvent({
      type: 'GOVERNANCE_ACTION',
      severity: 'INFO',
      principalId: reviewer.id,
      principalName: reviewer.name,
      action: `Approved promotion for agent ${agent.name} to Operational mode.`,
      metadata: { agentId, approvedBy: reviewer.id, updatedStatus: 'Operational' }
    });

    await persistenceService.saveEntities('agents', agents);
    return agent;
  }

  // Static Compliance Listings
  async getComplianceReports() {
    return [
      { id: 'rep-001', name: 'SOC2 Operational Control Audit', status: 'Passed', date: '2024-05-10', score: '98%' },
      { id: 'rep-002', name: 'GDPR Data Residency Verification', status: 'Passed', date: '2024-05-12', score: '100%' },
      { id: 'rep-003', name: 'RAG Pipeline Leakage Assessment', status: 'In Progress', date: '2024-05-15', score: 'N/A' },
      { id: 'rep-004', name: 'RBAC Integrity Scan', status: 'Passed', date: '2024-05-18', score: '100%' }
    ];
  }

  async getSecurityEvents() {
    return [
      { id: 'evt-001', event: 'Token Replay Attempt', severity: 'HIGH', user: 'guest_user_99', timestamp: Date.now() - 3600000, status: 'Blocked' },
      { id: 'evt-002', event: 'Provider API Key Leak Detect', severity: 'CRITICAL', user: 'system_monitor', timestamp: Date.now() - 7200000, status: 'Rotated' },
      { id: 'evt-003', event: 'Unusual Workspace Export', severity: 'MEDIUM', user: 'dev_user_alpha', timestamp: Date.now() - 86400000, status: 'Flagged' },
      { id: 'evt-004', event: 'Prompt Injection Pattern', severity: 'HIGH', user: 'public_anon_1', timestamp: Date.now() - 43200000, status: 'Sanitized' }
    ];
  }

  async getApprovalHistory() {
    return [
      { id: 'ap-001', action: 'Agent Promotion', item: 'FinanceBot v2', requester: 'Developer Sigma', approver: 'Admin X', timestamp: Date.now() - 172800000, status: 'Approved' },
      { id: 'ap-002', action: 'Secret Creation', item: 'STRIPE_LIVE_KEY', requester: 'Admin Y', approver: 'Super Admin', timestamp: Date.now() - 259200000, status: 'Approved' },
      { id: 'ap-003', action: 'Data Policy Update', item: 'Retention Policy 2.0', requester: 'Reviewer Omega', approver: 'Global Governance', timestamp: Date.now() - 432000000, status: 'Approved' }
    ];
  }

  async configureExecution(agentId: string, provider: AIProviderMode, mode: ExecutionMode): Promise<Agent> {
    const agents = await persistenceService.listEntities<Agent>('agents');
    const agent = agents.find(a => a.id === agentId);

    if (!agent) throw new Error("Agent not found");
    
    agent.providerMode = provider;
    agent.executionMode = mode;

    await persistenceService.saveEntities('agents', agents);
    return agent;
  }

  // Delegated Retention policies
  async getRetentionPolicies(): Promise<RetentionPolicy[]> {
    return await coreGovernanceService.getRetentionPolicies();
  }

  async updateRetentionPolicy(policy: RetentionPolicy): Promise<void> {
    await coreGovernanceService.updateRetentionPolicy(policy);
  }

  // Delegated Risk scores
  async getUserRiskScore(userId: string): Promise<UserRiskScore> {
    return await coreGovernanceService.getUserRiskScore(userId);
  }

  async getAllRiskScores(): Promise<UserRiskScore[]> {
    return await coreGovernanceService.getAllRiskScores();
  }

  // Delegated Moderation Cases
  async getModerationCases(projectId?: string): Promise<ModerationCase[]> {
    return await coreGovernanceService.getModerationCases(projectId);
  }

  async createModerationCase(event: ModerationEvent): Promise<ModerationCase> {
    return await coreGovernanceService.createModerationCase(event);
  }

  async updateModerationCase(caseId: string, updates: Partial<ModerationCase>): Promise<void> {
    await coreGovernanceService.updateModerationCase(caseId, updates);
  }

  // Delegated Security Alerts
  async getSecurityAlerts(projectId?: string): Promise<SecurityAlert[]> {
    return await coreGovernanceService.getSecurityAlerts(projectId);
  }

  async recordSecurityAlert(alert: SecurityAlert): Promise<void> {
    await coreGovernanceService.recordSecurityAlert(alert);
  }

  async createSecurityAlert(alert: SecurityAlert): Promise<void> {
    await coreGovernanceService.recordSecurityAlert(alert);
  }

  async resolveAlert(alertId: string): Promise<void> {
    await coreGovernanceService.resolveAlert(alertId);
  }

  async listAllBuilds(currentUser: User): Promise<Chat[]> {
    if (currentUser.role !== 'super_admin') {
      throw new Error(`Unauthorized: Role '${currentUser.role}' is not permitted to execute global build queries.`);
    }
    return await persistenceService.listAllBuilds(currentUser);
  }

  async searchOversightData(query: string, user: User, projectId?: string) {
    const chats = await this.getOversightChats(user, projectId);
    const lowerQuery = query.toLowerCase();
    
    if (query.length < 3) return [];

    const projects = await persistenceService.listAllProjects();

    return chats.filter(c => {
      const proj = projects.find(p => p.id === c.linkedProjectId);
      const projName = proj ? proj.name.toLowerCase() : "";
      
      return c.title.toLowerCase().includes(lowerQuery) || 
        (c.userName && c.userName.toLowerCase().includes(lowerQuery)) ||
        projName.includes(lowerQuery) ||
        c.messages.some(m => m.text.toLowerCase().includes(lowerQuery));
    });
  }
}

export const governanceService = new GovernanceService();
