import { DecomposedTask } from './types';

export interface ApprovalRequest {
  id: string;
  taskId: string;
  title: string;
  requestedAction: string;
  category: 'deployment' | 'infrastructure_change' | 'database_migration' | 'file_deletion' | 'spending_threshold' | 'policy_override';
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  riskScore: number; // 0 to 100
}

export class HumanApprovalOrchestrator {
  private static instance: HumanApprovalOrchestrator;
  private approvals: ApprovalRequest[] = [];

  private constructor() {
    // Seed initial demo/regulatory approval requests
    this.approvals = [
      {
        id: 'appr-301',
        taskId: 't-governance-05',
        title: 'Production Cluster Schema Migration',
        requestedAction: 'ALTER TABLE users ADD COLUMN residency_status VARCHAR(64)',
        category: 'database_migration',
        status: 'pending',
        requestedAt: new Date(Date.now() - 3600000).toISOString(),
        riskScore: 75
      },
      {
        id: 'appr-302',
        taskId: 't-deploy-02',
        title: 'Scale GPU Inference Workers Pool',
        requestedAction: 'npx cloud-run scale-instances count=16',
        category: 'infrastructure_change',
        status: 'approved',
        requestedAt: new Date(Date.now() - 7200000).toISOString(),
        decidedAt: new Date(Date.now() - 7100000).toISOString(),
        decidedBy: 'super_admin@edya.ai',
        riskScore: 40
      }
    ];
  }

  static getInstance(): HumanApprovalOrchestrator {
    if (!HumanApprovalOrchestrator.instance) {
      HumanApprovalOrchestrator.instance = new HumanApprovalOrchestrator();
    }
    return HumanApprovalOrchestrator.instance;
  }

  getPendingApprovals(): ApprovalRequest[] {
    return this.approvals.filter(a => a.status === 'pending');
  }

  getAllApprovals(): ApprovalRequest[] {
    return this.approvals;
  }

  createApprovalRequest(
    taskId: string,
    title: string,
    action: string,
    category: ApprovalRequest['category'],
    riskScore: number
  ): ApprovalRequest {
    const request: ApprovalRequest = {
      id: `appr-${Math.floor(Math.random() * 90000 + 10000)}`,
      taskId,
      title,
      requestedAction: action,
      category,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      riskScore
    };

    this.approvals.push(request);
    return request;
  }

  decide(id: string, decision: 'approved' | 'rejected', operator: string): boolean {
    const req = this.approvals.find(a => a.id === id);
    if (!req) return false;

    req.status = decision;
    req.decidedAt = new Date().toISOString();
    req.decidedBy = operator;
    return true;
  }
}

export const humanApprovalOrchestrator = HumanApprovalOrchestrator.getInstance();
