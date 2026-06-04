/**
 * GOVERNANCE AUDITING & POLICY ENFORCEMENT REGISTRY
 * Monitors compliance overrides, security escalation trails, state-mutation blocks, and human-in-the-loop approvals.
 */

export interface GovernanceAuditRecord {
  id: string;
  timestamp: string;
  policyId: string;
  actedAgent: string;
  impactLevel: 'low' | 'moderate' | 'critical';
  actionTaken: 'permitted' | 'blocked_and_quarantined' | 'escalated_for_human_approval';
  description: string;
  governanceVetoApplied: boolean;
}

export class GovernanceAuditRegistry {
  private static instance: GovernanceAuditRegistry;
  private auditRecords: GovernanceAuditRecord[] = [];

  private constructor() {
    this.bootstrapGovernance();
  }

  static getInstance(): GovernanceAuditRegistry {
    if (!GovernanceAuditRegistry.instance) {
      GovernanceAuditRegistry.instance = new GovernanceAuditRegistry();
    }
    return GovernanceAuditRegistry.instance;
  }

  private bootstrapGovernance() {
    this.auditRecords = [
      {
        id: 'gov-rec-001',
        timestamp: new Date(Date.now() - 360000).toISOString(),
        policyId: 'SEC-SANDBOX-REQUIRED',
        actedAgent: 'DevOpsAgent',
        impactLevel: 'critical',
        actionTaken: 'permitted',
        description: 'Vetted staging container compiler check successfully. Signed metadata found.',
        governanceVetoApplied: false
      },
      {
        id: 'gov-rec-002',
        timestamp: new Date(Date.now() - 120000).toISOString(),
        policyId: 'SEC-NO-MUTATE-CORE-JSON',
        actedAgent: 'SynthesisAgent',
        impactLevel: 'critical',
        actionTaken: 'blocked_and_quarantined',
        description: 'Prevented automated state change compilation in package.json from bypassing linter workspace rules.',
        governanceVetoApplied: true
      },
      {
         id: 'gov-rec-003',
         timestamp: new Date(Date.now() - 30000).toISOString(),
         policyId: 'SEC-HUMAN-REVIEW-PROD-PROMOTE',
         actedAgent: 'PlannerAgent',
         impactLevel: 'moderate',
         actionTaken: 'escalated_for_human_approval',
         description: 'Manual approval requested for routing transition sequence shift to live clusters.',
         governanceVetoApplied: false
      }
    ];
  }

  getRecords(): GovernanceAuditRecord[] {
    return this.auditRecords;
  }

  logPolicyBlock(policyId: string, agent: string, desc: string) {
    const rec: GovernanceAuditRecord = {
      id: `gov-rec-${Math.round(Math.random() * 100000)}`,
      timestamp: new Date().toISOString(),
      policyId,
      actedAgent: agent,
      impactLevel: 'critical',
      actionTaken: 'blocked_and_quarantined',
      description: desc,
      governanceVetoApplied: true
    };
    this.auditRecords.unshift(rec);
  }

  logPolicyEscalation(policyId: string, agent: string, desc: string) {
    const rec: GovernanceAuditRecord = {
      id: `gov-rec-${Math.round(Math.random() * 100000)}`,
      timestamp: new Date().toISOString(),
      policyId,
      actedAgent: agent,
      impactLevel: 'moderate',
      actionTaken: 'escalated_for_human_approval',
      description: desc,
      governanceVetoApplied: false
    };
    this.auditRecords.unshift(rec);
  }

  logAndRecord(record: any) {
    const rec: GovernanceAuditRecord = {
      id: record.id || `gov-rec-${Math.round(Math.random() * 100000)}`,
      timestamp: record.timestamp || new Date().toISOString(),
      policyId: record.policyId || 'GENERIC-POLICY',
      actedAgent: record.actedAgent || 'System-Sentinel',
      impactLevel: record.impactLevel || 'low',
      actionTaken: record.actionTaken === 'passed' ? 'permitted' : (record.actionTaken || 'permitted'),
      description: record.description || '',
      governanceVetoApplied: record.governanceVetoApplied || false
    };
    this.auditRecords.unshift(rec);
  }
}
