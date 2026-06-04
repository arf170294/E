/**
 * GOVERNANCE AGENT
 * Safety warden. Reviews compliance risk parameters, audits automation rules,
 * prevents wild mutations, and communicates metrics directly to EDYA Hub.
 */

import { RiskAnalyzer } from '../services/visual-runtime/operational-risk-analysis/riskAnalyzer';
import { SharedRuntimeContext, PersistentAgentMemory } from './sharedContext';

export class GovernanceAgent {
  static agentName = "GovernanceAgent";
  static role = "SLA Policy & Compliance Auditor";
  static focusScope = "Dangerous Automations, RBAC Governance, Transaction Safety";

  /**
   * Performs critical scan for risky automated state transitions, ensuring
   * they are reported only through governed channels.
   */
  static monitorOperationalRisks(context: SharedRuntimeContext): {
    approved: boolean;
    activeViolationsCount: number;
    governanceNotices: string[];
  } {
    const memory = PersistentAgentMemory.getMemory();
    const intent = context.activeIntent;

    // Check if we have manually verified buttons or approval pages in tree
    let hasApprovalBlock = false;
    const checkNodes = (node: any) => {
      const titleLower = (node.title || '').toLowerCase();
      if (titleLower.includes('approve') || titleLower.includes('confirm') || titleLower.includes('review')) {
        hasApprovalBlock = true;
      }
      node.children?.forEach(checkNodes);
    };
    checkNodes(context.rootNode);

    const risks = RiskAnalyzer.analyzeOperationalRisks(intent, hasApprovalBlock);
    context.governanceRisks = risks;

    const governanceNotices: string[] = [];
    const isApproved = risks.length === 0;

    if (risks.length > 0) {
      risks.forEach(r => {
        governanceNotices.push(`[SLA ALERT - ${r.criticality.toUpperCase()}] ${r.title}: ${r.description}`);
      });

      memory.addLog({
        agentName: this.agentName,
        category: "governance_audit",
        eventDescription: `Audit completed. Flagged ${risks.length} compliance anomalies needing EDYA Hub review.`,
        diagnosedAnomalies: risks.map(r => `${r.title} (${r.criticality.toUpperCase()})`),
        suggestedRemedy: "Inject mandatory human sign-off steps into event paths prior to execution.",
        outcomeStatus: "submitted_for_approval"
      });
    } else {
      memory.addLog({
        agentName: this.agentName,
        category: "governance_audit",
        eventDescription: "Completed governance audit. No dangerous automation loops or missing approval flows found in current layout state.",
        diagnosedAnomalies: [],
        suggestedRemedy: "No remedial adjustments necessary.",
        outcomeStatus: "recorded"
      });
    }

    return {
      approved: isApproved,
      activeViolationsCount: risks.length,
      governanceNotices
    };
  }
}
