/**
 * VISUAL RUNTIME - SEMANTIC ANALYSER
 * Parses visual design schemas and translates them into an active, operational Runtime Component Graph.
 * Infers semantic intent (CRM, POS, Booking, etc.) and populates responsive placement rules.
 */

import { DesignSchema, DesignScreen } from "../../../types/design";
import { RuntimeComponentNode, RuntimeGraphManager } from "../runtime-graph/runtimeGraph";
import { ComponentClassifier } from "../component-classification/componentClassifier";

export interface SemanticPayload {
  detectedIntent: 'crm' | 'pos' | 'booking' | 'analytics' | 'admin';
  intentConfidence: number;
  runtimeGraph: RuntimeComponentNode;
  activeClarifications: string[];
}

export class SemanticAnalyser {
  /**
   * Evaluates design description context and labels to extract operational intents
   */
  static inferOperationalIntent(schema: DesignSchema): { intent: SemanticPayload['detectedIntent']; confidence: number } {
    const textContext = `${schema.project} ${schema.description} ${schema.screens.map(s => s.name).join(' ')}`.toLowerCase();

    if (textContext.includes('crm') || textContext.includes('customer') || textContext.includes('lead') || textContext.includes('contact')) {
      return { intent: 'crm', confidence: 0.94 };
    }
    if (textContext.includes('pos') || textContext.includes('checkout') || textContext.includes('sales') || textContext.includes('payment') || textContext.includes('register')) {
      return { intent: 'pos', confidence: 0.91 };
    }
    if (textContext.includes('booking') || textContext.includes('appointment') || textContext.includes('schedule') || textContext.includes('reserve') || textContext.includes('calendar')) {
      return { intent: 'booking', confidence: 0.89 };
    }
    if (textContext.includes('admin') || textContext.includes('portal') || textContext.includes('setting') || textContext.includes('user management')) {
      return { intent: 'admin', confidence: 0.85 };
    }

    return { intent: 'analytics', confidence: 0.8 };
  }

  /**
   * Generates interactive clarification options that the AI platform uses to refine design behaviors
   */
  static getClarifyingQuestions(intent: SemanticPayload['detectedIntent']): string[] {
    switch (intent) {
      case 'crm':
        return [
          "Should clicking a contact record load details in an off-canvas drawer or trigger an overlay popup?",
          "Would you like this funnel chart to live-stream telemetry from your HubSpot or Salesforce integration?",
          "Should clicking 'Send Email' trigger a standard nodemailer route or spin up an autonomous AI writer?"
        ];
      case 'pos':
        return [
          "Should checkout barcodes be scanned dynamically using device cameras inside standard inputs?",
          "Should order state persist to local indexDB registers or sync back to visual POS databases?",
          "Should clicking card items instantly trigger cart summation calculations or load quantities selector modals?"
        ];
      case 'booking':
        return [
          "Would you like reservations to instantly bind workflows to Gmail templates and External Calendar channels?",
          "Should users verify identity using SMS triggers before unlocking appointment slots?",
          "Does this table component require inline row editing or high-density calendar layouts?"
        ];
      case 'admin':
        return [
          "Should clicking user roles trigger a permission audit or load logs directly in the workspace?",
          "Do you want to enable automatic database encryption checks before compiling this table?",
          "Should the navigation display custom access rules governed by active user groups?"
        ];
      default:
        return [
          "Should clicking line metrics plot secondary forecast charts alongside current trends?",
          "Would you like historical exports to download raw csv spreadsheets or compile PDF telemetry summaries?",
          "Do you want to establish visual alerts when metrics move outside normal standard deviations?"
        ];
    }
  }

  /**
   * Performs deep semantic analysis to compile raw schemas into highly structured Runtime Component Graphs
   */
  static analyzeDesignWorkspace(schema: DesignSchema): SemanticPayload {
    const { intent, confidence } = this.inferOperationalIntent(schema);
    
    // Auto-assemble composite runtime tree nodes
    const rootId = `runtime-root-${schema.project.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    
    // Assemble layout framework components
    const childrenNodes: RuntimeComponentNode[] = [];

    // 1. Detect Navigation / Header intents
    const hasNavHint = schema.navigation.items.length > 0;
    if (hasNavHint) {
      childrenNodes.push({
        id: `${rootId}-primary-nav`,
        type: 'navigation',
        title: 'Universal System Navigation Header',
        description: 'Responsive upper layout tier supporting collapsible tab paths.',
        responsiveConfig: {
          mobile: { placement: 'bottom' }, // tab-bar sticky
          desktop: { placement: 'inline' }
        }
      });
    }

    // 2. Classify structural sidebars
    const hasSidebarLayout = schema.screens.some(s => s.layout.includes('sidebar'));
    childrenNodes.push({
      id: `${rootId}-drawer-sidebar`,
      type: 'sidebar',
      title: `${schema.project} Navigation Sidebar Drawer`,
      description: 'Collapsible desktop sidebar mapped seamlessly to off-canvas mobile drawers.',
      responsiveConfig: {
        mobile: { placement: 'drawer', hidden: false },
        desktop: { placement: 'left' }
      },
      orchestrationHooks: {
        onClick: "dispatchToggleSidebar();"
      }
    });

    // 3. Assemble primary layout workspace panel
    const workspaceChildren: RuntimeComponentNode[] = [];

    // Map screen components to our semantic classifier
    schema.screens.forEach((screen, sIdx) => {
      screen.components.forEach((comp, cIdx) => {
        const payloadStr = `${comp.title || ''} ${comp.type}`;
        const classification = ComponentClassifier.classifyComponent(payloadStr, 400, 200);

        workspaceChildren.push({
          id: `${rootId}-comp-${sIdx}-${cIdx}`,
          type: classification.category as any,
          title: comp.title || `${classification.category.replace('_', ' ').toUpperCase()} Node`,
          description: classification.suggestedAction,
          responsiveConfig: {
            mobile: { columns: 12 },
            desktop: { columns: classification.category === 'sidebar' ? 3 : 6 }
          },
          workflowMapping: {
            intent,
            targetAction: `TRIGGER_${classification.category.toUpperCase()}_ACTION`,
            aiActionEnabled: classification.interactiveComplexity === 'High',
            aiActionPrompt: `Generate contextually compliant ${classification.category} guidelines for the user workspace.`
          }
        });
      });
    });

    // Standardize children structures
    childrenNodes.push({
      id: `${rootId}-workspace`,
      type: 'workspace',
      title: 'Active Content Workspace Stage',
      description: 'Flexible layout orchestration panel holding main components.',
      responsiveConfig: {
        mobile: { placement: 'stacked' },
        desktop: { placement: 'grid', columns: 12 }
      },
      children: workspaceChildren
    });

    const runtimeGraph: RuntimeComponentNode = {
      id: rootId,
      type: 'dashboard',
      title: `${schema.project} Operational Runtime Hub`,
      description: schema.description,
      children: childrenNodes,
      workflowMapping: {
        intent,
        aiActionEnabled: true
      }
    };

    // Audit and set compliance markers
    RuntimeGraphManager.validateGraph(runtimeGraph);

    return {
      detectedIntent: intent,
      intentConfidence: confidence,
      runtimeGraph,
      activeClarifications: this.getClarifyingQuestions(intent)
    };
  }
}
