import { ExtensibleAgentRegistry } from '../../../agents/diagnostics/agentRegistry';
import { OrchestrationTopologyEngine } from '../../../hub/runtime-monitoring/orchestrationTopology';

export interface OrchestrationNode {
  id: string;
  label: string;
  type: 'agent' | 'database' | 'gateway' | 'executor' | 'gpu-pool';
  modelId?: string;
  status: 'active' | 'inactive' | 'queued' | 'sandboxed' | 'failed' | 'idle' | 'error';
  executionType?: 'cloud' | 'local-edge';
  gpuPoolId?: string;
}

export interface OrchestrationEdge {
  source: string;
  target: string;
  type: string;
}

export class RuntimeOrchestrationGraph {
  private static instance: RuntimeOrchestrationGraph;
  private nodes: Map<string, OrchestrationNode> = new Map();
  private edges: OrchestrationEdge[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.rebuildGraphFromRegistry();
    // Watch registry changes to self-heal/rebuild
    ExtensibleAgentRegistry.getInstance().onChange(() => {
      this.rebuildGraphFromRegistry();
    });
  }

  static getInstance(): RuntimeOrchestrationGraph {
    if (!RuntimeOrchestrationGraph.instance) {
      RuntimeOrchestrationGraph.instance = new RuntimeOrchestrationGraph();
    }
    return RuntimeOrchestrationGraph.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  notify() {
    this.listeners.forEach(l => l());
  }

  rebuildGraphFromRegistry() {
    const agents = ExtensibleAgentRegistry.getInstance().getAgents();
    this.nodes.clear();
    this.edges = [];

    // Add standard system nodes
    this.nodes.set('sys-gateway', { id: 'sys-gateway', label: 'Ingress Gateway', type: 'gateway', status: 'active' });
    this.nodes.set('db-firestore', { id: 'db-firestore', label: 'Firestore DB Node', type: 'database', status: 'active' });

    agents.forEach(agent => {
      const statusMap: Record<string, any> = {
        'inactive': 'idle',
        'active': 'active',
        'sandboxed': 'sandboxed',
        'failed': 'error',
        'queued': 'queued'
      };
      
      this.nodes.set(agent.id, {
        id: agent.id,
        label: agent.name,
        type: 'agent',
        modelId: agent.modelRouting?.selectedModel,
        status: statusMap[agent.status] || 'active',
        executionType: agent.modelRouting?.executionType,
        gpuPoolId: agent.gpuExecutionPool
      });

      // Simple graph topology edges
      this.edges.push({ source: 'sys-gateway', target: agent.id, type: 'trigger' });
      this.edges.push({ source: agent.id, target: 'db-firestore', type: 'read-write' });

      // If gpuPool is selected, connect agent to gpuPool node
      if (agent.gpuExecutionPool) {
        const poolId = agent.gpuExecutionPool;
        if (!this.nodes.has(poolId)) {
          this.nodes.set(poolId, {
            id: poolId,
            label: `GPU Pool: ${poolId.replace('pool-', '').toUpperCase()}`,
            type: 'gpu-pool',
            status: 'active'
          });
        }
        this.edges.push({ source: agent.id, target: poolId, type: 'compute' });
      }
    });

    this.notify();
  }

  getNodes(): OrchestrationNode[] {
    return Array.from(this.nodes.values());
  }

  getEdges(): OrchestrationEdge[] {
    return [...this.edges];
  }

  persistAgentRuntimeChange(agentId: string, modelId: string, executionType: 'cloud' | 'local-edge', gpuPoolId?: string) {
    const registry = ExtensibleAgentRegistry.getInstance();
    const agent = registry.getAgents().find(a => a.id === agentId);
    if (agent) {
      registry.updateAgentRouting(agentId, {
        selectedModel: modelId,
        executionType
      });
      registry.updateAgentDetails(agentId, {
        gpuExecutionPool: gpuPoolId
      });

      // Force graph rebuild
      this.rebuildGraphFromRegistry();

      // Sync into monitoring OrchestrationTopologyEngine
      const nodeStatus = agent.status === 'inactive' ? 'idle' : agent.status === 'failed' ? 'error' : 'active';
      OrchestrationTopologyEngine.getInstance().updateNodeRuntimeState(agentId, {
        label: `${agent.name} Runtime`,
        status: nodeStatus
      });
    }
  }
}
