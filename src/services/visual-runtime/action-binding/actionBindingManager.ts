/**
 * RUNTIME ACTION BINDING SYSTEM
 * Connects semantic components (buttons, links, form inputs) to logical operational events
 * without bloating App.tsx. Fully isolated within sandbox targets.
 */

export interface RuntimeAction {
  id: string;
  name: string;
  type: 'API_CALL' | 'WORKFLOW_TRIGGER' | 'AI_ACTION' | 'CONNECTOR_SYNC' | 'STATE_MUTATION' | 'LIGHTBOX_OPEN';
  description: string;
  payloadTemplate: string;
  targetNodeId: string;
  securityLvl: 'Standard' | 'Elevated' | 'Restricted';
}

export class ActionBindingManager {
  private static STORAGE_KEY = "edya_runtime_action_bindings";

  /**
   * Automatically recommends proper operational actions for structural components based on label and node type
   */
  static detectSemanticActions(nodeId: string, nodeType: string, title: string): RuntimeAction[] {
    const normTitle = title.toLowerCase();
    const actions: RuntimeAction[] = [];

    if (nodeType === 'form') {
      if (normTitle.includes('booking') || normTitle.includes('reservation') || normTitle.includes('appointment')) {
        actions.push({
          id: `act-${Math.random().toString(36).substr(2, 5)}`,
          name: "Schedule Calendar Reservation",
          type: "WORKFLOW_TRIGGER",
          description: "Initiates calendar lock check and blocks slot via external_calendar_v2 link.",
          payloadTemplate: JSON.stringify({ name: "{{input.name}}", time: "{{input.dateTime}}", notes: "{{input.notes}}" }, null, 2),
          targetNodeId: nodeId,
          securityLvl: "Standard"
        });
      } else if (normTitle.includes('checkout') || normTitle.includes('payment') || normTitle.includes('pay')) {
        actions.push({
          id: `act-${Math.random().toString(36).substr(2, 5)}`,
          name: "Stripe Fast Terminal Charge",
          type: "CONNECTOR_SYNC",
          description: "Triggers Stripe Terminal credit processing and updates register stats.",
          payloadTemplate: JSON.stringify({ amount: "{{payment.amount}}", currency: "USD", reference: "{{order.id}}" }, null, 2),
          targetNodeId: nodeId,
          securityLvl: "Restricted"
        });
      } else {
        actions.push({
          id: `act-${Math.random().toString(36).substr(2, 5)}`,
          name: "Submit Database Entry Data",
          type: "STATE_MUTATION",
          description: "Aggregates form input elements into live sandbox context store.",
          payloadTemplate: JSON.stringify({ formFields: "{{fields}}" }, null, 2),
          targetNodeId: nodeId,
          securityLvl: "Standard"
        });
      }
    }

    if (nodeType === 'cta_zone' || nodeType === 'card' || nodeType === 'navigation') {
      if (normTitle.includes('sync') || normTitle.includes('update') || normTitle.includes('reload')) {
        actions.push({
          id: `act-${Math.random().toString(36).substr(2, 5)}`,
          name: "Trigger CRM Pipeline Refresh",
          type: "CONNECTOR_SYNC",
          description: "Performs full sync reload query over Hubspot and Active Leads tables.",
          payloadTemplate: JSON.stringify({ forceUpdate: true, range: "last_30_days" }, null, 2),
          targetNodeId: nodeId,
          securityLvl: "Elevated"
        });
      } else if (normTitle.includes('ai') || normTitle.includes('analyse') || normTitle.includes('summarize')) {
        actions.push({
          id: `act-${Math.random().toString(36).substr(2, 5)}`,
          name: "AI Insights Annotation",
          type: "AI_ACTION",
          description: "Leverages cloud server models to parse table records and output annotations.",
          payloadTemplate: JSON.stringify({ model: "llama-3.1-8b", prompt: "Explain conversion hurdles" }, null, 2),
          targetNodeId: nodeId,
          securityLvl: "Standard"
        });
      } else {
        actions.push({
          id: `act-${Math.random().toString(36).substr(2, 5)}`,
          name: "Open Lightbox Overlay Panel",
          type: "LIGHTBOX_OPEN",
          description: "Applies sliding overlay widget inside the sandboxed view.",
          payloadTemplate: JSON.stringify({ active: true, screenId: "detailed_statistics" }, null, 2),
          targetNodeId: nodeId,
          securityLvl: "Standard"
        });
      }
    }

    return actions;
  }
}
