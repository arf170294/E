/**
 * RUNTIME SCENARIO LIBRARY
 * Outlines the operational parameters, requirements, agent allocations,
 * and semantic descriptors for enterprise-grade live testing scenarios.
 */

export interface TestScenarioProfile {
  id: string;
  name: string;
  category: 'CRM' | 'BOOKING' | 'POS' | 'ANALYTICS' | 'ADMIN' | 'WORKFLOW' | 'CONNECTORS' | 'REALTIME';
  complexity: 'low' | 'medium' | 'high' | 'critical';
  expectedAgentsCount: number;
  expectedTokenCostGwei: number;
  specText: string;
  requiredInterfaces: string[];
  targetSlaLatencySeconds: number;
}

export class ScenarioLibraryRegistry {
  private static instance: ScenarioLibraryRegistry;
  private scenarios: Map<string, TestScenarioProfile> = new Map();

  private constructor() {
    this.bootstrapScenarioTemplates();
  }

  static getInstance(): ScenarioLibraryRegistry {
    if (!ScenarioLibraryRegistry.instance) {
      ScenarioLibraryRegistry.instance = new ScenarioLibraryRegistry();
    }
    return ScenarioLibraryRegistry.instance;
  }

  private bootstrapScenarioTemplates() {
    // 1. CRM
    this.scenarios.set('crm-enterprise', {
      id: 'crm-enterprise',
      name: 'Dynamic Enterprise Sales Pipeline CRM',
      category: 'CRM',
      complexity: 'high',
      expectedAgentsCount: 4,
      expectedTokenCostGwei: 8500,
      specText: 'Generate full-stack contact manager, lead funnel tracking widget, and automated HubSpot integrations sandbox synced with operational telemetry.',
      requiredInterfaces: ['IContactService', 'ILeadPipeline', 'ISyncAdapter'],
      targetSlaLatencySeconds: 15
    });

    // 2. Booking Platform
    this.scenarios.set('booking-platform', {
      id: 'booking-platform',
      name: 'High-Concurrency Medical Appointment Booking',
      category: 'BOOKING',
      complexity: 'high',
      expectedAgentsCount: 5,
      expectedTokenCostGwei: 11000,
      specText: 'Implement calendar booking state with conflict resolution, calendar sync connectors, SMS reminder hooks simulation, and local storage cache.',
      requiredInterfaces: ['ICalendarProvider', 'ISlotLockingManager', 'INotificationGateway'],
      targetSlaLatencySeconds: 12
    });

    // 3. POS System
    this.scenarios.set('pos-system', {
      id: 'pos-system',
      name: 'Omnichannel POS Checkout Terminal',
      category: 'POS',
      complexity: 'medium',
      expectedAgentsCount: 3,
      expectedTokenCostGwei: 4200,
      specText: 'Synthesize terminal cashier view, local offline barcode scanning, transaction rollbacks, Stripe secure integration proxy, and receipts generator.',
      requiredInterfaces: ['ITransactionLog', 'IBarcodeScanner', 'IPaymentProcessor'],
      targetSlaLatencySeconds: 8
    });

    // 4. Analytics Dashboard
    this.scenarios.set('analytics-dashboard', {
      id: 'analytics-dashboard',
      name: 'Real-Time Heuristics SaaS Dashboard',
      category: 'ANALYTICS',
      complexity: 'medium',
      expectedAgentsCount: 3,
      expectedTokenCostGwei: 6100,
      specText: 'Render D3 data visualization charts, memory consumption indexes, query optimizer monitors, and telemetry analytics reporting exports.',
      requiredInterfaces: ['IHeuristicsDataProvider', 'IChartRenderer', 'IReportGenerator'],
      targetSlaLatencySeconds: 9
    });

    // 5. Admin Portal
    this.scenarios.set('admin-portal', {
      id: 'admin-portal',
      name: 'Unified Operational RBAC Admin Portal',
      category: 'ADMIN',
      complexity: 'low',
      expectedAgentsCount: 2,
      expectedTokenCostGwei: 2800,
      specText: 'Build access control management lists, secure session routing guards, log viewers, and virtual container reset controls panels.',
      requiredInterfaces: ['IRbacManager', 'ISessionGuard', 'ILogAuditor'],
      targetSlaLatencySeconds: 6
    });

    // 6. Workflow Orchestration
    this.scenarios.set('workflow-orchestration', {
      id: 'workflow-orchestration',
      name: 'Multi-Agent Cascading Task Orchestrator',
      category: 'WORKFLOW',
      complexity: 'critical',
      expectedAgentsCount: 6,
      expectedTokenCostGwei: 18500,
      specText: 'Set asynchronous execution tracks, recursive planning validation dependencies, error recovery retries, and high-priority escalation triggers.',
      requiredInterfaces: ['IDispatchQueue', 'IPriorityScheduler', 'IDependencyResolver'],
      targetSlaLatencySeconds: 22
    });

    // 7. Connector-Heavy System
    this.scenarios.set('connector-heavy', {
      id: 'connector-heavy',
      name: 'SaaS Integration Gateway (Stripe + HubSpot + Calendly)',
      category: 'CONNECTORS',
      complexity: 'medium',
      expectedAgentsCount: 4,
      expectedTokenCostGwei: 9200,
      specText: 'Implement parallel OAuth flow proxies, rate-limiter 429 backing policies, active JWT token rotators, and webhook retry triggers.',
      requiredInterfaces: ['IOauthClientProxy', 'IRateLimiter', 'IWebhookEmitter'],
      targetSlaLatencySeconds: 14
    });

    // 8. Real-Time Coordination
    this.scenarios.set('realtime-coordination', {
      id: 'realtime-coordination',
      name: 'Cooperative Multi-User Canvas Editing Mode',
      category: 'REALTIME',
      complexity: 'critical',
      expectedAgentsCount: 5,
      expectedTokenCostGwei: 14500,
      specText: 'Develop websocket broadcast pipeline, state resolution algorithms, cursor mapping vectors, and sandboxed event replay tracks.',
      requiredInterfaces: ['ISocketHub', 'IDiffEngine', 'IVectorStage'],
      targetSlaLatencySeconds: 18
    });
  }

  getScenario(id: string): TestScenarioProfile | undefined {
    return this.scenarios.get(id);
  }

  getScenarios(): TestScenarioProfile[] {
    return Array.from(this.scenarios.values());
  }
}
