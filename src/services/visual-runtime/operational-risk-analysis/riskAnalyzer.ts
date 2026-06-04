/**
 * OPERATIONAL RISK DETECTION
 * Analyzes active workflows, action bindings, and connectors to surface
 * dangerous automation, governance gaps, and unapproved state mutations.
 */

import { SystemIntentType } from '../runtime-models/intentModels';
import { OperationalRiskReport } from '../runtime-models/executionModels';

export class RiskAnalyzer {
  /**
   * Scans a compiled layout specification for risky behavioral rules.
   */
  static analyzeOperationalRisks(intent: SystemIntentType, hasApprovalComponent: boolean): OperationalRiskReport[] {
    const reports: OperationalRiskReport[] = [];

    // Rule 1: Dangerous Automation
    if (intent === 'booking' && !hasApprovalComponent) {
      reports.push({
        id: "risk-auto-approve",
        riskCategory: "dangerous_automation",
        criticality: "warning",
        title: "Unsupervised Auto-Approve Booking",
        description: "New reservation slots are registered on calendar endpoints automatically without manual staff triage or review steps.",
        mitigationAction: "Insert an intermediate review queue view with explicit approve/deny button bindings."
      });
    }

    // Rule 2: Unsafe Financial Actions
    if (intent === 'pos') {
      reports.push({
        id: "risk-no-receipt-cap",
        riskCategory: "unsafe_finance_action",
        criticality: "alert",
        title: "Unconstrained Charge Thresholds",
        description: "POS cart checkout relies on client-side state total prices. There are no server-side price validity constraint tallies.",
        mitigationAction: "Deploy server-side cryptographic item price verification before relaying payloads to Stripe."
      });
    }

    // Rule 3: Governance & Security Audit Gaps
    reports.push({
      id: "risk-no-audit-ledger",
      riskCategory: "governance_breach",
      criticality: "warning",
      title: "Missing Permanent Action Audit Ledger",
      description: "Direct modifications on local state variables are saved without pushing security traces to persistent audit databases.",
      mitigationAction: "Route user actions through an active consensus log recorder."
    });

    // Rule 4: Permission Conflicts
    if (intent === 'admin') {
      reports.push({
        id: "risk-rbac-weakness",
        riskCategory: "governance_breach",
        criticality: "alert",
        title: "Flat Permission Privilege Structuring",
        description: "The user sidebar permits direct updates to general cloud properties without verifying high-level RBAC role privileges.",
        mitigationAction: "Enforce multi-tenant access token scopes prior to rendering setup modules."
      });
    }

    return reports;
  }
}
