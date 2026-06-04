export interface GraphNode {
  id: string;
  label: string;
  type: 'agent' | 'taskId' | 'artifact' | 'blueprint' | 'dependency' | 'system_node';
}

export interface GraphEdge {
  source: string;
  target: string;
  relation: 'collaborates_with' | 'depends_on' | 'produces' | 'validates' | 'configures';
}

export class KnowledgeGraphMemory {
  private static instance: KnowledgeGraphMemory;
  private nodes: GraphNode[] = [];
  private edges: GraphEdge[] = [];

  private constructor() {
    this.initialiseBaseTopology();
  }

  static getInstance(): KnowledgeGraphMemory {
    if (!KnowledgeGraphMemory.instance) {
      KnowledgeGraphMemory.instance = new KnowledgeGraphMemory();
    }
    return KnowledgeGraphMemory.instance;
  }

  private initialiseBaseTopology() {
    // Scaffold initial platform layout node relationships
    this.nodes = [
      { id: 'PlannerWorker', label: 'Architect & Planner Enclave', type: 'agent' },
      { id: 'BackendWorker', label: 'Backend Builder', type: 'agent' },
      { id: 'FrontendWorker', label: 'Frontend Builder', type: 'agent' },
      { id: 'QAWorker', label: 'AST Guard Scanner', type: 'agent' },
      { id: 'GovernanceWorker', label: 'Governance Officer', type: 'agent' },
      { id: 'sys-core', label: 'EDYA Micro-Kernel Runtime', type: 'system_node' }
    ];

    this.edges = [
      { source: 'PlannerWorker', target: 'sys-core', relation: 'configures' },
      { source: 'BackendWorker', target: 'PlannerWorker', relation: 'collaborates_with' },
      { source: 'FrontendWorker', target: 'PlannerWorker', relation: 'collaborates_with' },
      { source: 'QAWorker', target: 'FrontendWorker', relation: 'validates' },
      { source: 'QAWorker', target: 'BackendWorker', relation: 'validates' },
      { source: 'GovernanceWorker', target: 'sys-core', relation: 'validates' }
    ];
  }

  addNode(node: GraphNode) {
    if (!this.nodes.some(n => n.id === node.id)) {
      this.nodes.push(node);
    }
  }

  addEdge(edge: GraphEdge) {
    if (!this.edges.some(e => e.source === edge.source && e.target === edge.target && e.relation === edge.relation)) {
      this.edges.push(edge);
    }
  }

  getNodes(): GraphNode[] {
    return this.nodes;
  }

  getEdges(): GraphEdge[] {
    return this.edges;
  }

  findShortestPathRelations(startId: string, endId: string): GraphEdge[] {
    // Quick relationship discovery trace
    return this.edges.filter(e => e.source === startId || e.target === startId);
  }
}

export const knowledgeGraphMemory = KnowledgeGraphMemory.getInstance();
