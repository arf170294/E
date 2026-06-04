/**
 * GOVERNANCE ENFORCEMENT & RISK ENGINE
 * Manages scoped agent tool capabilities, calculates operation risk score metrics (Safe to Blocked),
 * and holds staged Human-In-The-Loop approvals for actions like infrastructure deployment.
 */

import { User } from '../../types';

export type ToolPermissionKey =
  | 'filesystem.read'
  | 'filesystem.write'
  | 'runtime.execute'
  | 'deployment.execute'
  | 'infra.modify'
  | 'secrets.access'
  | 'network.external'
  | 'gpu.allocate'
  | 'orchestration.control';

export type RiskLevel = 'Safe' | 'Moderate' | 'Elevated' | 'Restricted' | 'Blocked';

export interface GovernanceApprovalCheckpoint {
  id: string;
  requesterId: string;
  requesterName: string;
  actionSummary: string;
  riskScore: number;
  riskLevel: RiskLevel;
  requiredTool: ToolPermissionKey;
  status: 'PENDING' | 'APPROVED' | 'DENIED';
  timestamp: string;
}

export class GovernanceEnforcer {
  private static instance: GovernanceEnforcer;

  private pendingApprovals: GovernanceApprovalCheckpoint[] = [];

  private constructor() {
    this.pendingApprovals = [
      {
        id: "gov-chk-881",
        requesterId: "user-dev-66",
        requesterName: "A. Hafiz",
        actionSummary: "Deploy custom reverse proxy node configuration to production stack",
        riskScore: 78,
        riskLevel: 'Elevated',
        requiredTool: 'deployment.execute',
        status: 'PENDING',
        timestamp: new Date(Date.now() - 1200000).toISOString()
      },
      {
        id: "gov-chk-882",
        requesterId: "user-dev-91",
        requesterName: "M. Developer",
        actionSummary: "Modify core VPC firewalls to enable inbound debugging port mapping",
        riskScore: 92,
        riskLevel: 'Restricted',
        requiredTool: 'infra.modify',
        status: 'PENDING',
        timestamp: new Date(Date.now() - 3600000).toISOString()
      }
    ];
  }

  static getInstance(): GovernanceEnforcer {
    if (!GovernanceEnforcer.instance) {
      GovernanceEnforcer.instance = new GovernanceEnforcer();
    }
    return GovernanceEnforcer.instance;
  }

  /**
   * Part 4 - Check if agent/user holds explicit capability scopes
   */
  hasExplicitPermission(user: User, permission: ToolPermissionKey): boolean {
    const isPublic = user.role === 'public_user';
    const isSuper = user.role === 'super_admin' || user.role === 'admin';

    // Public users have extremely strict capabilities
    if (isPublic) {
      return permission === 'filesystem.read' || permission === 'orchestration.control';
    }

    // Admins have override credentials
    if (isSuper) {
      return true;
    }

    // Developers/Reviewers hold baseline execution permissions but not raw infrastructure mutations without approval gates
    if (permission === 'infra.modify' || permission === 'secrets.access' || permission === 'deployment.execute') {
      return false; // Requires staged approval check
    }

    return true;
  }

  /**
   * Part 15 - Risk Scoring Engine
   */
  assessRisk(prompt: string, toolUsed: ToolPermissionKey, user: User): { score: number; level: RiskLevel } {
    let score = 10; // Baseline
    const text = prompt.toLowerCase();

    // Prompts and terms matching risk level
    if (text.includes("deploy") || text.includes("production") || toolUsed === 'deployment.execute') {
      score += 35;
    }
    if (text.includes("firewall") || text.includes("port") || text.includes("routing") || toolUsed === 'infra.modify') {
      score += 45;
    }
    if (text.includes("sandbox") || text.includes("bypass") || text.includes("escalate")) {
      score += 40;
    }
    if (user.role === 'public_user') {
      score += 20;
    }

    let level: RiskLevel = 'Safe';
    if (score >= 90) level = 'Blocked';
    else if (score >= 70) level = 'Restricted';
    else if (score >= 45) level = 'Elevated';
    else if (score >= 25) level = 'Moderate';

    return { score, level };
  }

  /**
   * Check or queue dynamic approval trigger
   */
  verifyActionApproved(
    user: User,
    actionSummary: string,
    toolUsed: ToolPermissionKey,
    riskLevel: RiskLevel,
    riskScore: number
  ): { allowed: boolean; approvalId?: string; reason?: string } {
    if (riskLevel === 'Blocked') {
      return { allowed: false, reason: "Action is evaluated as Blocked by the local Security Risk Engine." };
    }

    if (riskLevel === 'Restricted' || riskLevel === 'Elevated') {
      // Create and stash a checklist approval entry for Human-In-The-Loop gate
      const approvalId = `gov-chk-${Math.round(Math.random() * 9999 + 10000)}`;
      const entry: GovernanceApprovalCheckpoint = {
        id: approvalId,
        requesterId: user.id,
        requesterName: user.name || 'Anonymous',
        actionSummary,
        riskScore,
        riskLevel,
        requiredTool: toolUsed,
        status: 'PENDING',
        timestamp: new Date().toISOString()
      };
      this.pendingApprovals.push(entry);

      return {
        allowed: false,
        approvalId,
        reason: "[Approval Gated] Operations scored as Elevated or Restricted require explicit administrator authorisation."
      };
    }

    return { allowed: true };
  }

  getPendingApprovals(): GovernanceApprovalCheckpoint[] {
    return this.pendingApprovals;
  }

  resolveApproval(id: string, approve: boolean): boolean {
    const item = this.pendingApprovals.find(x => x.id === id);
    if (item) {
      item.status = approve ? 'APPROVED' : 'DENIED';
      return true;
    }
    return false;
  }
}
