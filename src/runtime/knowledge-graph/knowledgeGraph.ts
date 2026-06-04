/**
 * RUNTIME KNOWLEDGE GRAPH SYSTEM
 * Encapsulates structural elements of the active workspace (workflows, connectors,
 * deployments, governance policies, incidents) into a logical graph of operational nodes.
 */

export type KnowledgeNodeType = 
  | 'workflow' 
  | 'connector' 
  | 'entity' 
  | 'deployment' 
  | 'governance_policy' 
  | 'incident'
  | 'agent_domain';

export interface KnowledgeNode {
  id: string;
  type: KnowledgeNodeType;
  title: string;
  status: 'active' | 'degraded' | 'critical' | 'stable' | 'pending';
  properties: Record<string, any>;
}

export interface KnowledgeEdge {
  id: string;
  sourceId: string;
  targetId: string;
  relationType: string; // e.g. "routes_via", "validates", "manages_state", "blocks_promotion", "monitors"
  severity: 'low' | 'medium' | 'high';
}

export class RuntimeKnowledgeGraph {
  private static instance: RuntimeKnowledgeGraph;
  private nodes: Map<string, KnowledgeNode> = new Map();
  private edges: Set<KnowledgeEdge> = new Set();

  private constructor() {
    this.bootstrapSeedData();
  }

  static getInstance(): RuntimeKnowledgeGraph {
    if (!RuntimeKnowledgeGraph.instance) {
      RuntimeKnowledgeGraph.instance = new RuntimeKnowledgeGraph();
    }
    return RuntimeKnowledgeGraph.instance;
  }

  private bootstrapSeedData() {
    // 1. Workflows
    this.addNode({ id: 'wf-crm-lead', type: 'workflow', title: 'Inbound CRM Lead Intake Flow', status: 'stable', properties: { stepCount: 4, authRequired: true } });
    this.addNode({ id: 'wf-stripe-purchase', type: 'workflow', title: 'Stripe Instant POS Purchase', status: 'stable', properties: { stepCount: 5, authRequired: true } });
    this.addNode({ id: 'wf-booking-slot', type: 'workflow', title: 'Calendar Slot Booking System', status: 'active', properties: { stepCount: 3, authRequired: false } });

    // 2. Connectors
    this.addNode({ id: 'conn-hubspot', type: 'connector', title: 'Hubspot OpenAPI Gateway', status: 'stable', properties: { retryMode: 'exponential', latencyMs: 120 } });
    this.addNode({ id: 'conn-stripe', type: 'connector', title: 'Stripe POS Terminal Webhook', status: 'stable', properties: { retryMode: 'immediate', latencyMs: 85 } });
    this.addNode({ id: 'conn-gcal', type: 'connector', title: 'External Calendar Sync v4 API', status: 'degraded', properties: { retryMode: 'exponential', latencyMs: 420 } });

    // 3. Governance Policies
    this.addNode({ id: 'gov-rbac-sandbox', type: 'governance_policy', title: 'Dual-Approval Sandbox Promotion Gate', status: 'active', properties: { rolesAllowed: ['Administrator', 'Auditor'] } });
    this.addNode({ id: 'gov-data-encryption', type: 'governance_policy', title: 'At-Rest Customer Data Sanitation Policy', status: 'active', properties: { encryptionAlgorithm: 'AES-256-GCM' } });

    // 4. Deployments
    this.addNode({ id: 'dep-sandbox-latest', type: 'deployment', title: 'EDYA Isolated Sandbox Revisions Container', status: 'stable', properties: { containerId: 'srv-sandbox-241', version: 'v2.4.0' } });

    // 5. Incidents
    this.addNode({ id: 'inc-042', type: 'incident', title: 'External Calendar API Rate-Limit Ripple', status: 'pending', properties: { errorCode: 429, affectedWorkflow: 'wf-booking-slot' } });

    // 6. Relationships (Edges)
    this.addEdge({ id: 'e-1', sourceId: 'wf-crm-lead', targetId: 'conn-hubspot', relationType: 'routes_via', severity: 'low' });
    this.addEdge({ id: 'e-2', sourceId: 'wf-stripe-purchase', targetId: 'conn-stripe', relationType: 'routes_via', severity: 'low' });
    this.addEdge({ id: 'e-3', sourceId: 'wf-booking-slot', targetId: 'conn-gcal', relationType: 'routes_via', severity: 'high' });
    this.addEdge({ id: 'e-4', sourceId: 'dep-sandbox-latest', targetId: 'gov-rbac-sandbox', relationType: 'validates_against', severity: 'medium' });
    this.addEdge({ id: 'e-5', sourceId: 'inc-042', targetId: 'conn-gcal', relationType: 'caused_degradation', severity: 'high' });
    this.addEdge({ id: 'e-6', sourceId: 'wf-booking-slot', targetId: 'inc-042', relationType: 'affected_by', severity: 'high' });
  }

  getNodes(): KnowledgeNode[] {
    return Array.from(this.nodes.values());
  }

  getEdges(): KnowledgeEdge[] {
    return Array.from(this.edges);
  }

  addNode(node: KnowledgeNode) {
    this.nodes.set(node.id, node);
  }

  addEdge(edge: KnowledgeEdge) {
    this.edges.add(edge);
  }

  deleteNode(id: string) {
    this.nodes.delete(id);
    this.edges.forEach(edge => {
      if (edge.sourceId === id || edge.targetId === id) {
        this.edges.delete(edge);
      }
    });
  }

  updateNodeStatus(id: string, status: KnowledgeNode['status']) {
    const node = this.nodes.get(id);
    if (node) {
      node.status = status;
    }
  }

  clear() {
    this.nodes.clear();
    this.edges.clear();
  }
}
