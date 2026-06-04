/**
 * INTENT ANALYSIS ENGINE
 * Dynamically evaluates runtime components, active fields, entities,
 * and semantic contexts to discover the exact functional intent of the application.
 */

import { RuntimeComponentNode } from '../runtime-graph/runtimeGraph';
import { OperationalEntity } from '../runtime-models/runtimeModels';
import { SystemIntentType } from '../runtime-models/intentModels';

export class IntentAnalyzer {
  /**
   * Infers system-wide functional intent by traversing the visual runtime graph
   * and looking for entity identifiers and component semantic structures.
   */
  static analyzeIntent(rootNode: RuntimeComponentNode, entities: OperationalEntity[]): {
    intent: SystemIntentType;
    confidence: number;
    explanation: string;
  } {
    // 1. Gather all titles, descriptions, and types in the component tree
    const textContexts: string[] = [];
    const componentTypes: string[] = [];
    const bindings: string[] = [];

    const traverse = (node: RuntimeComponentNode) => {
      textContexts.push((node.title || '').toLowerCase());
      if (node.description) textContexts.push(node.description.toLowerCase());
      componentTypes.push(node.type);
      if (node.workflowMapping) {
        if (node.workflowMapping.targetAction) textContexts.push(node.workflowMapping.targetAction.toLowerCase());
        if (node.workflowMapping.connectorBinding) textContexts.push(node.workflowMapping.connectorBinding.toLowerCase());
        bindings.push(node.workflowMapping.intent);
      }
      node.children?.forEach(traverse);
    };
    traverse(rootNode);

    // 2. Gather entity names & descriptions
    const entityNames = entities.map(e => e.name.toLowerCase());
    const entityIdList = entities.map(e => e.id.toLowerCase());

    // 3. Score matching criteria
    let crmScore = 0;
    let bookingScore = 0;
    let posScore = 0;
    let analyticsScore = 0;
    let logisticsScore = 0;
    let supportScore = 0;
    let adminScore = 0;
    let workflowAutomationScore = 0;

    // Entity lists
    if (entityIdList.includes('ent-customer') || entityNames.includes('customer') || textContexts.some(t => t.includes('customer') || t.includes('lead') || t.includes('contact'))) {
      crmScore += 3;
    }
    if (entityIdList.includes('ent-appointment') || entityNames.includes('appointment') || textContexts.some(t => t.includes('appointment') || t.includes('booking') || t.includes('reservation') || t.includes('calendar') || t.includes('schedule'))) {
      bookingScore += 3;
    }
    if (entityIdList.includes('ent-invoice') || entityIdList.includes('ent-product') || entityNames.includes('invoice') || entityNames.includes('product') || entityNames.includes('stripe') || textContexts.some(t => t.includes('invoice') || t.includes('checkout') || t.includes('stripe') || t.includes('pos') || t.includes('payment') || t.includes('price') || t.includes('sale') || t.includes('tax'))) {
      posScore += 3;
    }
    if (entityIdList.includes('ent-analytics') || entityNames.includes('analytics') || textContexts.some(t => t.includes('analytics') || t.includes('telemetry') || t.includes('metric') || t.includes('dashboard') || t.includes('chart') || t.includes('report') || t.includes('usage') || t.includes('performance'))) {
      analyticsScore += 2;
    }
    if (textContexts.some(t => t.includes('shipping') || t.includes('carrier') || t.includes('truck') || t.includes('delivery') || t.includes('fulfillment') || t.includes('inventory') || t.includes('logistics') || t.includes('route') || t.includes('dispatch'))) {
      logisticsScore += 3;
    }
    if (entityIdList.includes('ent-ticket') || entityNames.includes('ticket') || textContexts.some(t => t.includes('ticket') || t.includes('support') || t.includes('issue') || t.includes('incident') || t.includes('helpdesk') || t.includes('escalate'))) {
      supportScore += 3;
    }
    if (entityIdList.includes('ent-staff') || textContexts.some(t => t.includes('admin') || t.includes('governance') || t.includes('audit') || t.includes('role') || t.includes('setting') || t.includes('permission') || t.includes('access')) || componentTypes.includes('sidebar')) {
      adminScore += 1.5;
    }
    if (entityIdList.includes('ent-workflow') || entityNames.includes('workflow') || textContexts.some(t => t.includes('workflow') || t.includes('pipeline') || t.includes('automating') || t.includes('trigger') || t.includes('webhook') || t.includes('orchestrator') || t.includes('consens') || t.includes('state machine'))) {
      workflowAutomationScore += 3;
    }

    // Boost based on workflowMappings
    if (bindings.includes('crm')) crmScore += 4;
    if (bindings.includes('booking')) bookingScore += 4;
    if (bindings.includes('pos')) posScore += 4;
    if (bindings.includes('analytics')) analyticsScore += 4;
    if (bindings.includes('admin')) adminScore += 4;

    // Component counts
    const chartCount = componentTypes.filter(c => c === 'chart').length;
    if (chartCount > 0) analyticsScore += chartCount * 1.5;
    const formCount = componentTypes.filter(c => c === 'form').length;
    if (formCount > 0) {
      posScore += 0.5 * formCount;
      crmScore += 0.5 * formCount;
    }

    // Determine highest score
    const scores = [
      { key: 'crm' as const, val: crmScore, desc: 'Customer Relationship Core' },
      { key: 'booking' as const, val: bookingScore, desc: 'Smart Booking & Scheduling Portal' },
      { key: 'pos' as const, val: posScore, desc: 'Point of Sale / Touch-Checkout Engine' },
      { key: 'analytics' as const, val: analyticsScore, desc: 'Telemetry Analytics Dashboard' },
      { key: 'logistics' as const, val: logisticsScore, desc: 'Fulfillment & Logistics Handler' },
      { key: 'support' as const, val: supportScore, desc: 'Triage & Support Ticket Manager' },
      { key: 'admin' as const, val: adminScore, desc: 'System Audit & Role Admin Workspace' },
      { key: 'workflow_automation' as const, val: workflowAutomationScore, desc: 'State Machine & Workflow Automator' }
    ];

    scores.sort((a, b) => b.val - a.val);

    const match = scores[0];
    if (match.val <= 1) {
      return {
        intent: 'unknown',
        confidence: 0.2,
        explanation: 'Indeterminate functional taxonomy. Defaulting to general orchestration patterns.'
      };
    }

    // Math function to bound confidence between 0.5 and 0.98
    const maxPoss = 14;
    const confidence = Math.min(0.98, Math.max(0.5, match.val / maxPoss));

    return {
      intent: match.key,
      confidence,
      explanation: `Identified system as a ${match.desc} through keyword evaluation, active operational datasets (${entities.map(e => e.name).join(', ')}), and UI action contexts.`
    };
  }
}
