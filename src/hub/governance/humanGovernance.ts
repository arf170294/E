/**
 * HUMAN-IN-THE-LOOP GOVERNANCE SYSTEM
 * Provides rigorous checkpoint gates, escalation trees, live emergency overrides,
 * rollback confirmations, and manual orchestration controllers.
 */

export interface ApprovalRequest {
  id: string;
  title: string;
  sourceAgent: string;
  targetEnv: string;
  requestType: 'vulnerability_patch' | 'schema_migration' | 'connector_promotion' | 'caching_refactor';
  status: 'pending' | 'approved' | 'rejected' | 'escalated';
  riskScore: number; // e.g., 78
  timestamp: string;
  details: string;
  approversMatched: string[];
}

export interface EscalationTicket {
  id: string;
  approvalRequestId: string;
  assignedTeam: 'SecOps' | 'SRE Team' | 'Compliance Review Board';
  urgency: 'medium' | 'high' | 'critical';
  escalationReason: string;
  resolutionNotes?: string;
}

export class HumanGovernanceManager {
  private static instance: HumanGovernanceManager;
  private approvals: ApprovalRequest[] = [];
  private escalations: EscalationTicket[] = [];
  private emergencyStopActive: boolean = false;
  private overrideLogs: string[] = [];

  private constructor() {
    this.bootstrapGovernanceState();
  }

  static getInstance(): HumanGovernanceManager {
    if (!HumanGovernanceManager.instance) {
      HumanGovernanceManager.instance = new HumanGovernanceManager();
    }
    return HumanGovernanceManager.instance;
  }

  private bootstrapGovernanceState() {
    this.approvals = [
      {
        id: 'appr-01',
        title: 'Promote Hubspot OpenAPI Connector Schema to Production',
        sourceAgent: 'DeploymentAgent',
        targetEnv: 'production_globally',
        requestType: 'connector_promotion',
        status: 'pending',
        riskScore: 65,
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        details: 'DeploymentAgent requested auto-binding whitelists for Hubspot webhook client endpoints.',
        approversMatched: ['areefr3hman@gmail.com']
      },
      {
        id: 'appr-02',
        title: 'Emergency Hotfix Rollback: Firebase OAuth Config Schema',
        sourceAgent: 'ValidationAgent',
        targetEnv: 'staging_sandbox',
        requestType: 'vulnerability_patch',
        status: 'approved',
        riskScore: 24,
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
        details: 'Self-healing routine identified authentication drift. Rollback of sandbox container v2.2.0-beta1 approved manually.',
        approversMatched: ['areefr3hman@gmail.com', 'SRE-Oncall-Lead']
      }
    ];

    this.escalations = [
      {
        id: 'esc-901',
        approvalRequestId: 'appr-01',
        assignedTeam: 'Compliance Review Board',
        urgency: 'high',
        escalationReason: 'Automated policy scan found missing SOC2 credentials whitelists on target domain.'
      }
    ];

    this.overrideLogs = [
      `[${new Date(Date.now() - 3600000 * 12).toLocaleTimeString()}] Audit: Manual Override executed on wf-booking-slot mapping.`,
      `[${new Date(Date.now() - 3600000 * 10).toLocaleTimeString()}] Audit: Staging rollback approved. Emergency Stop system tested compliant.`
    ];
  }

  getApprovals(): ApprovalRequest[] {
    return this.approvals;
  }

  getEscalations(): EscalationTicket[] {
    return this.escalations;
  }

  isEmergencyStopActive(): boolean {
    return this.emergencyStopActive;
  }

  getOverrideLogs(): string[] {
    return this.overrideLogs;
  }

  setEmergencyStop(active: boolean) {
    this.emergencyStopActive = active;
    const timeStr = new Date().toLocaleTimeString();
    this.overrideLogs.unshift(`[${timeStr}] EMERGENCY STOP PROTOCOL: ${active ? 'ENGAGED BY USER.' : 'DISENGAGED BY USER.'}`);
  }

  submitApprovalRequest(req: Omit<ApprovalRequest, 'id' | 'timestamp' | 'status'>): ApprovalRequest {
    const newReq: ApprovalRequest = {
      ...req,
      id: `appr-${Math.round(Math.random() * 100000)}`,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    this.approvals.unshift(newReq);
    return newReq;
  }

  approveRequest(id: string, approver: string) {
    const req = this.approvals.find(r => r.id === id);
    if (req) {
      req.status = 'approved';
      if (!req.approversMatched.includes(approver)) {
        req.approversMatched.push(approver);
      }
      this.overrideLogs.unshift(`[${new Date().toLocaleTimeString()}] Approval checkpoint cleared: '${req.title}' by ${approver}.`);
    }
  }

  rejectRequest(id: string, approver: string) {
    const req = this.approvals.find(r => r.id === id);
    if (req) {
      req.status = 'rejected';
      this.overrideLogs.unshift(`[${new Date().toLocaleTimeString()}] Approval REJECTED: '${req.title}' by ${approver}.`);
    }
  }

  escalateRequest(id: string, reason: string) {
    const req = this.approvals.find(r => r.id === id);
    if (req) {
      req.status = 'escalated';
      const ticket: EscalationTicket = {
        id: `esc-${Math.round(Math.random() * 100000)}`,
        approvalRequestId: id,
        assignedTeam: req.riskScore > 75 ? 'SecOps' : 'Compliance Review Board',
        urgency: req.riskScore > 75 ? 'critical' : 'high',
        escalationReason: reason
      };
      this.escalations.unshift(ticket);
      this.overrideLogs.unshift(`[${new Date().toLocaleTimeString()}] Ticket escalated to ${ticket.assignedTeam}: reason '${reason}'.`);
    }
  }

  injectManualOverride(actionName: string, notes: string) {
    const timeStr = new Date().toLocaleTimeString();
    this.overrideLogs.unshift(`[${timeStr}] Manual orchestration override triggered: '${actionName}'. Details: ${notes}`);
  }

  clear() {
    this.approvals = [];
    this.escalations = [];
    this.overrideLogs = [];
    this.emergencyStopActive = false;
  }
}
