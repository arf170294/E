import { RuntimeKnowledgeGraph } from '../knowledge-graph/knowledgeGraph';

/**
 * SHARED RUNTIME CONTEXT SYSTEM
 * Maintains current operational state telemetry, tracking failure modes, workspace latency, 
 * simulated exceptions, and agent boundaries.
 */

export interface TelemetryMetrics {
  averageResponseMs: number;
  totalErrorsDetected: number;
  activeIncidentsCount: number;
  unresolvedGapsCount: number;
  governanceComplianceScore: number; // e.g. 100%
}

export class RuntimeContextManager {
  private static instance: RuntimeContextManager;
  private currentFailureMode: string = 'none';
  private currentIntent: string = 'booking';

  private constructor() {}

  static getInstance(): RuntimeContextManager {
    if (!RuntimeContextManager.instance) {
      RuntimeContextManager.instance = new RuntimeContextManager();
    }
    return RuntimeContextManager.instance;
  }

  setFailureMode(mode: string) {
    this.currentFailureMode = mode;
    // Sync to Knowledge Graph
    const graph = RuntimeKnowledgeGraph.getInstance();
    const gcalNode = graph.getNodes().find(n => n.id === 'conn-gcal');
    if (gcalNode) {
      if (mode !== 'none') {
        gcalNode.status = 'critical';
      } else {
        gcalNode.status = 'stable';
      }
    }
  }

  getFailureMode(): string {
    return this.currentFailureMode;
  }

  setIntent(intent: string) {
    this.currentIntent = intent;
  }

  getIntent(): string {
    return this.currentIntent;
  }

  getMetrics(): TelemetryMetrics {
    const graph = RuntimeKnowledgeGraph.getInstance();
    const nodes = graph.getNodes();
    
    const activeIncidentsCount = nodes.filter(n => n.type === 'incident' && n.status === 'pending').length;
    const degradedCount = nodes.filter(n => n.status === 'degraded' || n.status === 'critical').length;
    const governancePolicyCount = nodes.filter(n => n.type === 'governance_policy').length;

    // Dynamic metrics calculation
    const baseLatency = this.currentFailureMode === 'timeout' ? 5000 : this.currentFailureMode !== 'none' ? 850 : 154;
    const totalErrorsDetected = this.currentFailureMode !== 'none' ? 4 : 0;

    let governanceComplianceScore = 100;
    if (degradedCount > 0) governanceComplianceScore -= 15;
    if (activeIncidentsCount > 0) governanceComplianceScore -= 20;
    if (governancePolicyCount === 0) governanceComplianceScore = 50;

    return {
      averageResponseMs: baseLatency,
      totalErrorsDetected,
      activeIncidentsCount,
      unresolvedGapsCount: degradedCount,
      governanceComplianceScore: Math.max(0, governanceComplianceScore)
    };
  }
}
