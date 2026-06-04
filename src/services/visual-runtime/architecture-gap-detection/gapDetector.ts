/**
 * ARCHITECTURE GAP DETECTION ENGINE
 * Compares the active functional visual runtime node graph with the inferred system goals,
 * identifying deficient layouts, missing integrations, or missing verification popups.
 */

import { RuntimeComponentNode } from '../runtime-graph/runtimeGraph';
import { SystemIntentType, ArchitectureGap } from '../runtime-models/intentModels';

export class GapDetector {
  /**
   * Scans a component node tree for specific structural or behavioral deficits
   * based on the target system operational intent.
   */
  static detectGaps(rootNode: RuntimeComponentNode, intent: SystemIntentType): ArchitectureGap[] {
    const gaps: ArchitectureGap[] = [];

    // 1. Gather component types and properties in tree
    const componentTypes: string[] = [];
    const titlesAndDescs: string[] = [];
    let hasConnectorMap = false;

    const traverse = (node: RuntimeComponentNode) => {
      componentTypes.push(node.type);
      if (node.title) titlesAndDescs.push(node.title.toLowerCase());
      if (node.description) titlesAndDescs.push(node.description.toLowerCase());
      if (node.workflowMapping?.connectorBinding) {
        hasConnectorMap = true;
      }
      node.children?.forEach(traverse);
    };
    traverse(rootNode);

    // 2. Perform intent-specific rule evaluation
    switch (intent) {
      case 'crm':
        // A CRM needs analytics/reports
        if (!componentTypes.includes('chart')) {
          gaps.push({
            id: "gap-crm-analytics",
            systemType: "Analytics & Performance Funnel",
            criticality: "medium",
            reason: "The Customer Relationship database is operating without lead conversion charts or visual pipeline performance funnel metrics.",
            suggestedComponentType: "chart"
          });
        }
        // A CRM needs an entry/creation form
        if (!componentTypes.includes('form') && !componentTypes.includes('modal')) {
          gaps.push({
            id: "gap-crm-intake",
            systemType: "Lead Intake System",
            criticality: "high",
            reason: "Active accounts table lacks a dedicated Customer / Lead Registration input form to handle off-canvas prospect additions.",
            suggestedComponentType: "form"
          });
        }
        break;

      case 'booking':
        // A booking platform needs a calendar integration
        const hasCalendar = titlesAndDescs.some(t => t.includes('calendar') || t.includes('schedule') || t.includes('gcal'));
        if (!hasCalendar) {
          gaps.push({
            id: "gap-booking-calendar",
            systemType: "External Calendar Core Integration",
            criticality: "critical",
            reason: "Application represents booking intent but lacks a direct calendar slot synchronization engine with External Workspace APIs.",
            suggestedComponentType: "form"
          });
        }
        // Needs a confirmation modal/lightbox
        if (!componentTypes.includes('modal')) {
          gaps.push({
            id: "gap-booking-confirmation",
            systemType: "Confirmation & Double-Signoff Panel",
            criticality: "high",
            reason: "Slots cannot be double-checked before lock-in because there are no visual reservation confirmation overlays or modal components configured.",
            suggestedComponentType: "modal"
          });
        }
        break;

      case 'pos':
        // POS needs Stripe terminal link
        const hasStripe = titlesAndDescs.some(t => t.includes('stripe') || t.includes('pay') || t.includes('checkout'));
        if (!hasStripe || !hasConnectorMap) {
          gaps.push({
            id: "gap-pos-stripe",
            systemType: "Stripe Online POS Gateway",
            criticality: "critical",
            reason: "Fast-checkout point-of-sale layout lists products but operates without an active Stripe API payment webhook check.",
            suggestedComponentType: "form"
          });
        }
        // POS needs list of items / sales journal
        if (!componentTypes.includes('table')) {
          gaps.push({
            id: "gap-pos-ledger",
            systemType: "Active Transaction Sales Ledger",
            criticality: "high",
            reason: "Touch screen grids are unbound. The order requires a line-item transaction table to compile current cart pricing metrics.",
            suggestedComponentType: "table"
          });
        }
        break;

      case 'analytics':
        // Analytics needs metrics boxes / cards
        const cardCount = componentTypes.filter(c => c === 'card').length;
        if (cardCount < 2) {
          gaps.push({
            id: "gap-analytics-cards",
            systemType: "Key Performance Metric Cards",
            criticality: "medium",
            reason: "Log charts are ungrounded. We recommend adding high-frequency performance threshold cards to display real-time API latency values.",
            suggestedComponentType: "card"
          });
        }
        // Analytics needs export log features
        const hasExport = titlesAndDescs.some(t => t.includes('export') || t.includes('download') || t.includes('report') || t.includes('excel'));
        if (!hasExport) {
          gaps.push({
            id: "gap-analytics-export",
            systemType: "Audit Report Exporter",
            criticality: "low",
            reason: "Compliance dashboard has no direct transaction download triggers. Missing downloadable PDF/Excel data export buttons.",
            suggestedComponentType: "cta_zone"
          });
        }
        break;

      case 'logistics':
        // Logistics needs inventory maps
        const hasMap = titlesAndDescs.some(t => t.includes('map') || t.includes('coordinate') || t.includes('route') || t.includes('gps'));
        if (!hasMap) {
          gaps.push({
            id: "gap-logistics-map",
            systemType: "Geospatial Routing Vector Panel",
            criticality: "high",
            reason: "Transit schedules are being configured without a map view, leaving carrier coordinates and location metrics unbound.",
            suggestedComponentType: "card"
          });
        }
        break;

      case 'support':
        // Support needs a ticket grid/table
        if (!componentTypes.includes('table') && !componentTypes.includes('workspace')) {
          gaps.push({
            id: "gap-support-table",
            systemType: "Support Incident Priority Triage Grid",
            criticality: "high",
            reason: "Tickets support portal is missing an incidents table or triage grid to organize SLAs by ticket priorities.",
            suggestedComponentType: "table"
          });
        }
        break;

      default:
        break;
    }

    // 3. Global Structural Rules
    // Navigation is standard across layouts
    if (!componentTypes.includes('navigation') && !componentTypes.includes('sidebar')) {
      gaps.push({
        id: "gap-global-nav",
        systemType: "Global Navigation Control Banner",
        criticality: "medium",
        reason: "Workspace operates in layout isolation. A side double-rail or header linkset is suggested to toggle modular views.",
        suggestedComponentType: "navigation"
      });
    }

    return gaps;
  }
}
