/**
 * RUNTIME STRATEGY & MULTI-AGENT FOUNDATION
 * Formulates tactical optimizations, workflow guidance, and API integrations.
 * Separates intelligence disciplines into localized instructions for future specialized execution sub-agents.
 */

import { SystemIntentType, RuntimeRecommendation } from '../runtime-models/intentModels';
import { OperationalEntity } from '../runtime-models/runtimeModels';

export interface SpecializedAgentDirective {
  agentName: string;
  role: string;
  focusScope: string;
  operationalDirective: string;
  expectedDeliverableCode: string;
}

export interface SystemStrategyPlan {
  recommendations: RuntimeRecommendation[];
  agentDirectives: SpecializedAgentDirective[];
  optimisationScore: number; // Percentage rating e.g. 74
}

export class RuntimeStrategist {
  /**
   * Plans the runtime optimization strategy, compiling recommendations
   * and scoping tasks for specialized agent structures.
   */
  static formulateStrategy(intent: SystemIntentType, entities: OperationalEntity[]): SystemStrategyPlan {
    const recommendations: RuntimeRecommendation[] = [];

    const hasCustomers = entities.some(e => e.id === 'ent-customer');
    const hasTickets = entities.some(e => e.id === 'ent-ticket');
    const hasInvoices = entities.some(e => e.id === 'ent-invoice');
    const hasWorkflows = entities.some(e => e.id === 'ent-workflow');

    // 1. Build Operational Recommendations based on Intent and Entities
    // Recommendations category: 'workflow' | 'orchestration' | 'connector' | 'optimization' | 'governance'
    
    // Workflow Recommendations
    if (intent === 'booking') {
      recommendations.push({
        id: "rec-wf-grace",
        category: "workflow",
        title: "Deploy Reschedule Grace-Period Timer",
        description: "Enforce scheduling cancellation boundaries by locking down rescheduling within 12 hours of the active slot.",
        impact: "high"
      });
    } else if (intent === 'pos') {
      recommendations.push({
        id: "rec-wf-receipt",
        category: "workflow",
        title: "Automate Invoice SKU Stock Deduction",
        description: "Trigger on-checkout decrement signals to decrease matching product item quantites inside the central supply matrix.",
        impact: "high"
      });
    } else if (hasWorkflows) {
      recommendations.push({
        id: "rec-wf-con",
        category: "workflow",
        title: "Inject Consensus Milestone Dual Sign-off",
        description: "Deploy secondary reviewer validation constraints to handle state check-offs for transaction thresholds of over $500.",
        impact: "medium"
      });
    }

    // Orchestration Recommendations
    if (hasCustomers && hasTickets) {
      recommendations.push({
        id: "rec-orch-triage",
        category: "orchestration",
        title: "Bind Contact Form to Auto-Triage Stream",
        description: "Configure callback listeners on Contact submissions to analyse text content for urgent keywords and flag corresponding support tickets.",
        impact: "medium"
      });
    } else {
      recommendations.push({
        id: "rec-orch-sync",
        category: "orchestration",
        title: "Establish Persistent Local Storage Auto-Commit",
        description: "Schedule auto-sync intervals at a high-priority rate (every 10 seconds) to guard local data fields against network latency.",
        impact: "high"
      });
    }

    // Connector Recommendations
    if (intent === 'booking' || intent === 'crm') {
      recommendations.push({
        id: "rec-conn-gcal",
        category: "connector",
        title: "Bind Calendar Forms to External Workspace API v2",
        description: "Provision oauth credentials settings to trigger real-time External Calendar sync and insert reservation details directly.",
        impact: "high"
      });
    } else if (intent === 'pos') {
      recommendations.push({
        id: "rec-conn-stripe",
        category: "connector",
        title: "Inject Stripe Secure Token Checkout Relay",
        description: "Configure secure server-side API proxy route endpoints calling standard Stripe Checkout APIs to mask access tokens.",
        impact: "high"
      });
    } else {
      recommendations.push({
        id: "rec-conn-custom",
        category: "connector",
        title: "Standardize JSON Webhook Callback Gateway",
        description: "Inject uniform callback request structures with SHA-256 header validation to connect external platforms safely.",
        impact: "medium"
      });
    }

    // Optimization Recommendations
    if (intent === 'analytics' || entities.some(e => e.id === 'ent-analytics')) {
      recommendations.push({
        id: "rec-opt-perf",
        category: "optimization",
        title: "Deploy In-Memory Cache Throttling Buffer",
        description: "Throttle analytics records trace dispatch speed down to 30 second batches. Limits redundant component renders.",
        impact: "high"
      });
    } else {
      recommendations.push({
        id: "rec-opt-comp",
        category: "optimization",
        title: "Modularize Render Blocks on Deep Nested Trees",
        description: "Avoid generic App.tsx deep component tree updates. Extract tables and forms into standalone memoized sub-view states.",
        impact: "medium"
      });
    }

    // Governance Recommendations
    recommendations.push({
      id: "rec-gov-sandbox",
      category: "governance",
      title: "Activate Sandbox Rule Evaluation Scope",
      description: "Ensure all newly synthesized action codes compile within iframe sandboxed constraints and don't dump secure window scopes.",
      impact: "high"
    });

    if (hasCustomers) {
      recommendations.push({
        id: "rec-gov-pii",
        category: "governance",
        title: "Mask Customer PII inside Support Logs",
        description: "Filter out standard email string patterns and telephone metrics from logging databases automatically to comply with compliance audits.",
        impact: "high"
      });
    }

    // 2. Define specialized sub-agent directives (Multi-Agent Foundation Decoupling)
    const agentDirectives: SpecializedAgentDirective[] = [
      {
        agentName: "UI Generation Agent",
        role: "Visual Interface Architect",
        focusScope: "Responsive Layouts, Typography Pairings, Theme Aesthetics",
        operationalDirective: "Generate visually polished frontend components styled strictly with Inter display typography and CSS variables. Support comfortable density modes, dynamic touch targets, and motion animations.",
        expectedDeliverableCode: "Standardized React functional components with named exports, Tailwind wrappers, and explicit unique DOM IDs."
      },
      {
        agentName: "Workflow Synthesis Agent",
        role: "State Machine Composer",
        focusScope: "Event Flow, Transition Sequences, Process Automation",
        operationalDirective: "Assemble automated state pipelines and asynchronous workflows. Map actions such as triggers, delay loops, consensus validation steps, and state rollbacks.",
        expectedDeliverableCode: "JSON state chart structures with explicit callback binding hooks and transition conditions."
      },
      {
        agentName: "Runtime Optimisation Agent",
        role: "Telemetry Tuning Specialist",
        focusScope: "Cache Strategy, Throttle Buffering, Memory Management",
        operationalDirective: "Diagnose application render performance. Introduce memoized component layers, index telemetry data structures, schedule batch-synced memory dumps, and throttle redundant state shifts.",
        expectedDeliverableCode: "Strict dependency hook implementations, debounced event handlers, and IM memory buffer controllers."
      },
      {
        agentName: "Connector Strategy Agent",
        role: "Integration Endpoint Broker",
        focusScope: "API Schemas, Token Audits, Webhook Proxies",
        operationalDirective: "Verify external target tool schemas. Handle secure API requests server-side, configure External Calendar and Stripe Checkout payload layouts, and audit credential configurations.",
        expectedDeliverableCode: "Safe node proxy route handlers and dynamic endpoint configurations."
      },
      {
        agentName: "Governance Agent",
        role: "Compliance & Security Auditor",
        focusScope: "Iframe Sandbox, PII Masking, Consensus Loggers",
        operationalDirective: "Inspect system setups to flag sandbox breaches. Run string filters to mask credit card scopes and email markers, and compile cryptographic compliance logs.",
        expectedDeliverableCode: "Security filter middleware structures, regex sanitizers, and RBAC privilege validators."
      }
    ];

    // Estimate score (e.g. 100 minus penalty for missing indicators, base 80)
    let baseScore = 80;
    if (intent === 'unknown') baseScore -= 20;
    if (entities.length === 0) baseScore -= 15;
    if (recommendations.length > 5) baseScore -= 10;
    const optimisationScore = Math.min(100, Math.max(30, baseScore));

    return {
      recommendations,
      agentDirectives,
      optimisationScore
    };
  }
}
