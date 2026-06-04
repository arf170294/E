/**
 * ORCHESTRATION DYNAMIC TOPOLOGY PROVIDER
 * Models real-time workflow dependencies, agent coordination loops, sandboxed execution histories, and deployment topology data.
 */

export interface TopologyNode {
  id: string;
  label: string;
  type: 'agent' | 'connector' | 'sandbox' | 'gateway';
  status: 'active' | 'idle' | 'warning' | 'error';
  agentId?: string;
  loadPercent: number;
}

export interface TopologyLink {
  source: string;
  target: string;
  label: string;
  latencyMs: number;
  status: 'normal' | 'congested' | 'failed';
}

export interface SandboxExecutionStep {
  tick: number;
  timestamp: string;
  action: string;
  evaluatedBy: string;
  isSafe: boolean;
  exceptionCaught?: string;
}

export class OrchestrationTopologyEngine {
  private static instance: OrchestrationTopologyEngine;
  private nodes: TopologyNode[] = [];
  private links: TopologyLink[] = [];
  private sandboxTraces: SandboxExecutionStep[] = [];
  private sandboxRamLimit: number = 8192;
  private sandboxVramLimit: number = 12;
  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): OrchestrationTopologyEngine {
    if (!OrchestrationTopologyEngine.instance) {
      OrchestrationTopologyEngine.instance = new OrchestrationTopologyEngine();
    }
    return OrchestrationTopologyEngine.instance;
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  private saveToStorage() {
    try {
      localStorage.setItem('edya_orchestration_topology_nodes', JSON.stringify(this.nodes));
      localStorage.setItem('edya_orchestration_topology_links', JSON.stringify(this.links));
      localStorage.setItem('edya_orchestration_topology_traces', JSON.stringify(this.sandboxTraces));
    } catch (e) {
      console.error('Failed to save orchestration topology.', e);
    }
  }

  private loadFromStorage() {
    try {
      const storedNodes = localStorage.getItem('edya_orchestration_topology_nodes');
      const storedLinks = localStorage.getItem('edya_orchestration_topology_links');
      const storedTraces = localStorage.getItem('edya_orchestration_topology_traces');

      if (storedNodes && storedLinks) {
        this.nodes = JSON.parse(storedNodes);
        this.links = JSON.parse(storedLinks);
        this.sandboxTraces = storedTraces ? JSON.parse(storedTraces) : [];
      } else {
        this.bootstrapTopology();
      }
    } catch (e) {
      console.error('Error loading orchestration topology', e);
      this.bootstrapTopology();
    }
  }

  setSandboxRamLimit(ramLimit: number) {
    this.sandboxRamLimit = ramLimit;
    this.notify();
  }

  getSandboxRamLimit(): number {
    return this.sandboxRamLimit;
  }

  setSandboxVramLimit(vramLimit: number) {
    this.sandboxVramLimit = vramLimit;
    this.notify();
  }

  getSandboxVramLimit(): number {
    return this.sandboxVramLimit;
  }

  private bootstrapTopology() {
    this.nodes = [
      { id: 'gate', label: 'API Ingress Gateway', type: 'gateway', status: 'active', loadPercent: 12 },
      { id: 'planner', label: 'Planner Agent Node', type: 'agent', status: 'active', agentId: 'planner-agent', loadPercent: 42 },
      { id: 'workflow', label: 'Workflow Router Node', type: 'agent', status: 'active', agentId: 'workflow-agent', loadPercent: 65 },
      { id: 'sandbox-cont', label: 'Isolated Container Sandbox', type: 'sandbox', status: 'active', loadPercent: 18 },
      { id: 'stripe-conn', label: 'Stripe API Connector', type: 'connector', status: 'active', loadPercent: 5 },
      { id: 'gcal-conn', label: 'External Suite API Connector', type: 'connector', status: 'warning', loadPercent: 45 },
      { id: 'validation', label: 'Validation Auditor Node', type: 'agent', status: 'active', agentId: 'validation-agent', loadPercent: 40 }
    ];

    this.links = [
      { source: 'gate', target: 'planner', label: 'Dispatch Intention', latencyMs: 22, status: 'normal' },
      { source: 'planner', target: 'workflow', label: 'Milestone Execution Chain', latencyMs: 45, status: 'normal' },
      { source: 'workflow', target: 'sandbox-cont', label: 'Sandbox Isolation Compile', latencyMs: 120, status: 'normal' },
      { source: 'sandbox-cont', target: 'validation', label: 'Schema Signature Audit', latencyMs: 65, status: 'normal' },
      { source: 'validation', target: 'stripe-conn', label: 'Secure Transaction Call', latencyMs: 145, status: 'normal' },
      { source: 'validation', target: 'gcal-conn', label: 'Token Exchange Handshake', latencyMs: 420, status: 'congested' }
    ];

    this.sandboxTraces = [
      {
        tick: 1,
        timestamp: new Date(Date.now() - 60000).toISOString(),
        action: 'Boot virtual Sandbox container environment (Tenant namespace: default)',
        evaluatedBy: 'Build/Synthesis Agent',
        isSafe: true
      },
      {
        tick: 2,
        timestamp: new Date(Date.now() - 45000).toISOString(),
        action: 'Compile generated route JSX schema within AST validator',
        evaluatedBy: 'Code Reviewer Agent',
        isSafe: true
      },
      {
        tick: 3,
        timestamp: new Date(Date.now() - 30000).toISOString(),
        action: 'Assess network bounds permission check for External Calendar API',
        evaluatedBy: 'Validation Agent',
        isSafe: true
      },
      {
        tick: 4,
        timestamp: new Date(Date.now() - 15000).toISOString(),
        action: 'Intercept unauthorized write file system call on root directory',
        evaluatedBy: 'Governance Agent',
        isSafe: false,
        exceptionCaught: 'RULE_VETO: Modifying package.json manually was prevented.'
      }
    ];
    this.saveToStorage();
  }

  getNodes(): TopologyNode[] {
    return this.nodes;
  }

  getLinks(): TopologyLink[] {
    return this.links;
  }

  getSandboxTraces(): SandboxExecutionStep[] {
    return this.sandboxTraces;
  }

  addSandboxTrace(trace: Omit<SandboxExecutionStep, 'tick' | 'timestamp'>): SandboxExecutionStep {
    const nextTick = this.sandboxTraces.length + 1;
    const newTrace: SandboxExecutionStep = {
      ...trace,
      tick: nextTick,
      timestamp: new Date().toISOString()
    };
    this.sandboxTraces.push(newTrace);
    this.saveToStorage();
    this.notify();
    return newTrace;
  }

  updateNodeRuntimeState(agentIdOrNodeId: string, updates: Partial<TopologyNode>) {
    // Attempt matching by agentId first, then by id
    let node = this.nodes.find(n => n.agentId === agentIdOrNodeId || n.id === agentIdOrNodeId);
    if (!node) {
      // If none matches, let's create a dynamic node for this agent to keep the graph and directory live!
      const id = agentIdOrNodeId;
      const label = updates.label || `${agentIdOrNodeId.toUpperCase()} Node`;
      const type = updates.type || 'agent';
      const status = updates.status || 'active';
      const loadPercent = updates.loadPercent ?? 20;
      node = { id, label, type, status, agentId: agentIdOrNodeId, loadPercent };
      this.nodes.push(node);
      
      // Also wire a dynamic topology link to gateway or workgroup
      this.links.push({
        source: 'gate',
        target: id,
        label: 'Dynamic Thread',
        latencyMs: 15,
        status: status === 'error' ? 'failed' : 'normal'
      });
    } else {
      Object.assign(node, updates);
    }
    
    this.saveToStorage();
    this.notify();
  }
}
