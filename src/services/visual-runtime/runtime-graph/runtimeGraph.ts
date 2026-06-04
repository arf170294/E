/**
 * VISUAL RUNTIME - SEMANTIC RUNTIME COMPONENT GRAPH
 * Structures designs into a nested operational node tree rather than flat JSX dumps.
 * Supports interactive orchestration mapping, responsive layout rules, and connector validation.
 */

export interface ResponsiveBehavior {
  hidden?: boolean;
  columns?: number;
  placement?: 'drawer' | 'bottom' | 'stacked' | 'rail' | 'grid' | 'left' | 'double_rail' | 'inline';
}

export interface OrchestrationHooks {
  onLoad?: string;
  onClick?: string;
  onStateChange?: string;
}

export interface WorkflowActionBinding {
  intent: 'booking' | 'crm' | 'pos' | 'analytics' | 'admin' | 'none';
  targetAction?: string;
  connectorBinding?: string; // External service proxy e.g. CRM Sync, Stripe Checkout
  aiActionEnabled?: boolean;
  aiActionPrompt?: string;
}

export interface EntityMappingBinding {
  entityId: string;
  operationsAllowed: ('create' | 'read' | 'update' | 'delete')[];
  dataPersistenceStrategy?: string;
  boundFields?: string[];
}

export interface RuntimeComponentNode {
  id: string;
  type: 
    | 'dashboard'
    | 'workspace'
    | 'navigation'
    | 'sidebar'
    | 'card'
    | 'form'
    | 'table'
    | 'chart'
    | 'workflow_section'
    | 'cta_zone'
    | 'modal'
    | 'mobile_navigation';
  title: string;
  description?: string;
  children?: RuntimeComponentNode[];
  
  // Responsive Understanding
  responsiveConfig?: {
    mobile?: ResponsiveBehavior;
    tablet?: ResponsiveBehavior;
    desktop?: ResponsiveBehavior;
  };
  
  // Orchestration & Connection Hooks
  orchestrationHooks?: OrchestrationHooks;
  workflowMapping?: WorkflowActionBinding;
  entityMapping?: EntityMappingBinding;
  
  // Deployment Verification
  validationStatus?: 'pass' | 'warning' | 'fail';
  validationMessage?: string;
}

export class RuntimeGraphManager {
  private static STORAGE_KEY = "edya_semantic_runtime_graphs";

  /**
   * Generates a template graph based on operational intents (such as Dashboard, CRM, POS)
   */
  static generateWorkflowGraph(intent: 'booking' | 'crm' | 'pos' | 'analytics' | 'admin'): RuntimeComponentNode {
    const rootId = `graph-${Math.random().toString(36).substr(2, 5)}`;
    
    switch (intent) {
      case 'crm':
        return {
          id: rootId,
          type: 'dashboard',
          title: 'Customer Relationship Core Workspace',
          description: 'High-density operational runtime managing customer life cycles.',
          responsiveConfig: {
            mobile: { placement: 'stacked' },
            desktop: { placement: 'grid', columns: 12 }
          },
          children: [
            {
              id: `${rootId}-side`,
              type: 'sidebar',
              title: 'CRM Double-Rail Drawer',
              description: 'Navigation system mapped dynamically into mobile off-canvas sheet.',
              responsiveConfig: {
                mobile: { placement: 'drawer', hidden: false },
                desktop: { placement: 'double_rail' }
              },
              orchestrationHooks: {
                onClick: "dispatchToggleSidebar();"
              }
            },
            {
              id: `${rootId}-work`,
              type: 'workspace',
              title: 'Primary Contact Matrix',
              children: [
                {
                  id: `${rootId}-chart`,
                  type: 'chart',
                  title: 'Lead Conversion Funnel Chart',
                  description: 'Dynamic funnel chart reflecting real-time pipeline status.',
                  responsiveConfig: {
                    mobile: { columns: 1 },
                    desktop: { columns: 4 }
                  },
                  workflowMapping: {
                    intent: 'crm',
                    targetAction: 'RELOAD_PIPELINE',
                    aiActionEnabled: true,
                    aiActionPrompt: 'Analyse funnel bottlenecks and draft recommendations'
                  }
                },
                {
                  id: `${rootId}-tbl`,
                  type: 'table',
                  title: 'Active Accounts Ledger',
                  description: 'Direct live synchronisation feed linked to customer database.',
                  responsiveConfig: {
                    mobile: { hidden: true }, // hidden on narrow mobile frames
                    desktop: { columns: 8 }
                  },
                  workflowMapping: {
                    intent: 'crm',
                    targetAction: 'SYNC_ACCOUNTS',
                    connectorBinding: 'CRM_Database_Connector_V3'
                  },
                  entityMapping: {
                    entityId: 'ent-customer',
                    operationsAllowed: ['create', 'read', 'update', 'delete'],
                    dataPersistenceStrategy: 'LOCAL_PERSISTENT'
                  }
                }
              ]
            }
          ]
        };

      case 'pos':
        return {
          id: rootId,
          type: 'dashboard',
          title: 'Point of Sale Fast-Checkout',
          description: 'Optimised touch-friendly UI canvas with low negative spacing.',
          responsiveConfig: {
            mobile: { placement: 'stacked' },
            desktop: { placement: 'grid', columns: 12 }
          },
          children: [
            {
              id: `${rootId}-nav`,
              type: 'navigation',
              title: 'Touch-Optimised Header rail',
              responsiveConfig: {
                mobile: { placement: 'inline' }
              }
            },
            {
              id: `${rootId}-work`,
              type: 'workspace',
              title: 'Checkout Queue Workspace',
              children: [
                {
                  id: `${rootId}-grid`,
                  type: 'card',
                  title: 'Quick Select Items Grid',
                  responsiveConfig: {
                    mobile: { columns: 2 },
                    desktop: { columns: 8 }
                  }
                },
                {
                  id: `${rootId}-form`,
                  type: 'form',
                  title: 'Order Ledger Entry & Payment Form',
                  responsiveConfig: {
                    mobile: { columns: 1 },
                    desktop: { columns: 4 }
                  },
                  workflowMapping: {
                    intent: 'pos',
                    targetAction: 'TRIGGER_STRIPE_PAYMENT',
                    connectorBinding: 'Stripe_POS_Terminal_Client',
                    aiActionEnabled: false
                  },
                  entityMapping: {
                    entityId: 'ent-invoice',
                    operationsAllowed: ['create', 'read'],
                    dataPersistenceStrategy: 'CONNECTOR_DIRECT'
                  }
                }
              ]
            }
          ]
        };

      case 'booking':
        return {
          id: rootId,
          type: 'dashboard',
          title: 'Smart Scheduling & Booking portal',
          children: [
            {
              id: `${rootId}-side`,
              type: 'sidebar',
              title: 'Calendar Navigation Linkset',
              responsiveConfig: {
                mobile: { placement: 'drawer' }
              }
            },
            {
              id: `${rootId}-work`,
              type: 'workspace',
              title: 'Schedule Booking Grid',
              children: [
                {
                  id: `${rootId}-form`,
                  type: 'form',
                  title: 'Reservation Detail Form',
                  workflowMapping: {
                    intent: 'booking',
                    targetAction: 'CREATE_RESERVATION',
                    connectorBinding: 'External_Calendar_Integration_v2'
                  }
                },
                {
                  id: `${rootId}-modal`,
                  type: 'modal',
                  title: 'Confirmation popup',
                  description: 'Workflow-triggered lightbox overlays.'
                }
              ]
            }
          ]
        };

      // Fallback standard Dashboard / Analytics
      default:
        return {
          id: rootId,
          type: 'dashboard',
          title: 'System telemetry and Analytics centre',
          description: 'Platform metrics visual telemetry console.',
          children: [
            {
              id: `${rootId}-side`,
              type: 'sidebar',
              title: 'Primary system rail',
              responsiveConfig: {
                mobile: { placement: 'drawer' },
                desktop: { placement: 'left' }
              }
            },
            {
              id: `${rootId}-work`,
              type: 'workspace',
              title: 'Main Analytics Core panel',
              children: [
                {
                  id: `${rootId}-stats`,
                  type: 'card',
                  title: 'Key Metrics Grid',
                  responsiveConfig: {
                    mobile: { columns: 2 },
                    desktop: { columns: 12 }
                  }
                },
                {
                  id: `${rootId}-chart`,
                  type: 'chart',
                  title: 'Resource Telemetry Chart',
                  workflowMapping: {
                    intent: 'analytics',
                    targetAction: 'REFRESH_TELEMETRY',
                    aiActionEnabled: true,
                    aiActionPrompt: 'Describe scaling patterns in natural language dashboard annotations.'
                  }
                }
              ]
            }
          ]
        };
    }
  }

  /**
   * Run deployment security validation routines over the entire composite graph
   */
  static validateGraph(node: RuntimeComponentNode): { pass: boolean; errors: string[] } {
    const errors: string[] = [];
    
    const visit = (curr: RuntimeComponentNode) => {
      // Rule 1: Validate active orchestration action syntax does not breach container isolations
      if (curr.orchestrationHooks) {
        const hooks = JSON.stringify(curr.orchestrationHooks);
        if (hooks.includes("window.top") || hooks.includes("localStorage.clear") || hooks.includes("cookie")) {
          errors.push(`[Security Check Error] Forbidden browser scope escape found in component hooks of '${curr.title}'`);
          curr.validationStatus = 'fail';
          curr.validationMessage = "Scope escape detected.";
        }
      }

      // Rule 2: Warn if AI actions are set with empty guidelines
      if (curr.workflowMapping?.aiActionEnabled && !curr.workflowMapping.aiActionPrompt) {
        errors.push(`[Conflict Warning] AI action enablement on '${curr.title}' requires dynamic intent instructions helper context.`);
        curr.validationStatus = 'warning';
        curr.validationMessage = "Missing AI instruction payload context.";
      }

      // Rule 3: Form nodes must declare corresponding bindings if mapped to pos/crm workflows
      if (curr.type === 'form' && curr.workflowMapping?.intent !== 'none' && !curr.workflowMapping?.connectorBinding) {
        errors.push(`[Integration Warning] Input Form '${curr.title}' under active ${curr.workflowMapping?.intent} intent has unbound connector schemas.`);
        curr.validationStatus = 'warning';
        curr.validationMessage = "Telemetry form unbound.";
      }

      if (!curr.validationStatus) {
        curr.validationStatus = 'pass';
      }

      curr.children?.forEach(visit);
    };

    visit(node);
    return {
      pass: !errors.some(e => e.includes("Security Check Error")),
      errors
    };
  }

  /**
   * Safe JSON Graph Deep copy with editing capabilities
   */
  static updateNodeTitleInGraph(root: RuntimeComponentNode, id: string, newTitle: string): RuntimeComponentNode {
    const fresh = JSON.parse(JSON.stringify(root)) as RuntimeComponentNode;
    
    const visit = (curr: RuntimeComponentNode): boolean => {
      if (curr.id === id) {
        curr.title = newTitle;
        return true;
      }
      if (curr.children) {
        for (const child of curr.children) {
          if (visit(child)) return true;
        }
      }
      return false;
    };

    visit(fresh);
    return fresh;
  }
}
