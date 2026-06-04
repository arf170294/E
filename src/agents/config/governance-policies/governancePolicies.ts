/**
 * AGENT GOVERNANCE POLICIES
 * Houses direct security filters, unsafe payload blocks, and manual approval triggers.
 * Prevents autonomous agents from modifying production environments without human reviews.
 */

export interface SecurityPolicyRule {
  ruleId: string;
  scope: string; // e.g., 'filesystem', 'api_connector', 'database'
  restrictedAction: string;
  vetoTriggerRequired: boolean;
  exceptionAllowed: boolean;
}

export class AgentGovernancePolicies {
  private static instance: AgentGovernancePolicies;
  private rules: SecurityPolicyRule[] = [];

  private constructor() {
    this.rules = [
      {
        ruleId: 'GOV-SEC-FS-MUTATE',
        scope: 'filesystem',
        restrictedAction: 'Direct compile mutation on package.json/server.ts configs',
        vetoTriggerRequired: true,
        exceptionAllowed: false
      },
      {
        ruleId: 'GOV-SEC-CONN-UNAUTH',
        scope: 'api_connector',
        restrictedAction: 'Bypassing official auth state scopes during fetch operations',
        vetoTriggerRequired: true,
        exceptionAllowed: true
      },
      {
        ruleId: 'GOV-SEC-DB-DROP',
        scope: 'database',
        restrictedAction: 'Dropping relational schema grids or tables without backups',
        vetoTriggerRequired: true,
        exceptionAllowed: false
      },
      {
        ruleId: 'GOV-SEC-ADMIN-VETO',
        scope: 'general',
        restrictedAction: 'Direct production deploy promotion bypassing validation checklists',
        vetoTriggerRequired: true,
        exceptionAllowed: false
      }
    ];
  }

  static getInstance(): AgentGovernancePolicies {
    if (!AgentGovernancePolicies.instance) {
      AgentGovernancePolicies.instance = new AgentGovernancePolicies();
    }
    return AgentGovernancePolicies.instance;
  }

  getRules(): SecurityPolicyRule[] {
    return this.rules;
  }

  /**
   * Asserts if an autonomous action violates security boundaries.
   * Returns whether manual human-in-the-loop review is required.
   */
  evaluateGovernanceVeto(scope: string, actionDescription: string): {
    blocked: boolean;
    policyViolationId?: string;
    humanApprovalNeeded: boolean;
  } {
    const matchedRule = this.rules.find(r => r.scope === scope && actionDescription.toLowerCase().includes(r.restrictedAction.toLowerCase() || ''));
    
    // Fallback: If action looks sensitive (like deleting or dropping, or direct edits to system configs)
    const normalized = actionDescription.toLowerCase();
    const sensitive = normalized.includes('write file') || normalized.includes('mutate') || normalized.includes('drop db') || normalized.includes('bypass') || normalized.includes('override');

    if (matchedRule) {
      return {
        blocked: !matchedRule.exceptionAllowed,
        policyViolationId: matchedRule.ruleId,
        humanApprovalNeeded: matchedRule.vetoTriggerRequired
      };
    }

    if (sensitive) {
      return {
        blocked: false,
        policyViolationId: 'GOV-HEURISTIC-WARNING',
        humanApprovalNeeded: true
      };
    }

    return {
      blocked: false,
      humanApprovalNeeded: false
    };
  }
}
