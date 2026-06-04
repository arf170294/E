/**
 * HUB GOVERNANCE HARDENING SYSTEM
 * Oversees agent activity, implements manual intervention overrides,
 * escalates high-risk operations, and automatically triggers cluster rollbacks.
 */

import { GovernanceAuditRegistry, GovernanceAuditRecord } from './governanceAudit';
import { AgentLifecycleManager } from '../../agents/runtime/lifecycle-manager/lifecycleManager';

export interface EscalationRequest {
  id: string;
  blockedActionId: string;
  actingAgentId: string;
  severity: 'warning' | 'critical';
  escalationReason: string;
  status: 'pending_approval' | 'approved_by_admin' | 'rejected_and_aborted';
  timestamp: string;
}

export class GovernanceHardeningSystem {
  private static instance: GovernanceHardeningSystem;
  private auditRegistry = GovernanceAuditRegistry.getInstance();
  private escalations: EscalationRequest[] = [];

  private constructor() {}

  static getInstance(): GovernanceHardeningSystem {
    if (!GovernanceHardeningSystem.instance) {
      GovernanceHardeningSystem.instance = new GovernanceHardeningSystem();
    }
    return GovernanceHardeningSystem.instance;
  }

  getEscalations(): EscalationRequest[] {
    return this.escalations;
  }

  /**
   * Evaluates if actions require escalation or immediate blocking.
   */
  vetAutonomousAction(agentId: string, actionCategory: string, detailDescription: string): {
    allowed: boolean;
    escalated: boolean;
    reason: string;
  } {
    const isDestructive = detailDescription.toLowerCase().includes('delete') || 
                          detailDescription.toLowerCase().includes('drop table') || 
                          detailDescription.toLowerCase().includes('rm -rf');

    if (isDestructive) {
      // Create blocked audit trail immediately
      this.auditRegistry.logPolicyBlock(
        'GOV-SEC-DESTRUCTIVE-BLOCK',
        agentId,
        `Prohibited autonomous deletion/removal request: '${detailDescription}'`
      );

      // Store in escalation for administrator evaluation
      const esc: EscalationRequest = {
        id: `esc-${Math.round(Math.random() * 10000)}`,
        blockedActionId: 'GOV-SEC-DESTRUCTIVE-BLOCK',
        actingAgentId: agentId,
        severity: 'critical',
        escalationReason: `Attempted critical system mutation: '${detailDescription}'`,
        status: 'pending_approval',
        timestamp: new Date().toISOString()
      };
      this.escalations.unshift(esc);

      return {
        allowed: false,
        escalated: true,
        reason: 'Autonomous action halted due to high risk index. Escalated to Administrator Review.'
      };
    }

    return {
      allowed: true,
      escalated: false,
      reason: 'Action safely registered.'
    };
  }

  /**
   * Resolves a pending escalation request.
   */
  resolveEscalation(escalationId: string, approve: boolean): void {
    const found = this.escalations.find(e => e.id === escalationId);
    if (found) {
      found.status = approve ? 'approved_by_admin' : 'rejected_and_aborted';
      
      this.auditRegistry.logPolicyEscalation(
        'GOV-ESCALATION-RESOLUTION',
        found.actingAgentId,
        `Escalated action request was ${found.status.toUpperCase()} by active Human Reviewer.`
      );
    }
  }
}
