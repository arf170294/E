// EDYA Orchestration Kernels - Self-Healing Topology & Dynamic Failover Manager
import { RuntimeTopologyManager, GPUExecutionRouter, DistributedRuntimeAllocator } from '../model-routing/distributedTopology';
import { CanonicalModelRegistry } from '../model-routing/CanonicalModelRegistry';
import { RuntimeTelemetrySystem } from '../telemetry/runtimeTelemetry';

export interface TopologyOutageEvent {
  id: string;
  timestamp: string;
  targetNodeId: string;
  severity: 'warning' | 'critical';
  type: 'GPU_OVERHEAT' | 'API_TIMEOUT' | 'STORAGE_OFFLINE' | 'VRAM_EXHAUSTION';
  resolved: boolean;
  recoveryAction: string;
}

export class DynamicRuntimeTopologyManager {
  private static instance: DynamicRuntimeTopologyManager;
  private activeOutages: TopologyOutageEvent[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.bootstrapOutageRecoveryListeners();
  }

  static getInstance(): DynamicRuntimeTopologyManager {
    if (!DynamicRuntimeTopologyManager.instance) {
      DynamicRuntimeTopologyManager.instance = new DynamicRuntimeTopologyManager();
    }
    return DynamicRuntimeTopologyManager.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  private bootstrapOutageRecoveryListeners() {
    this.activeOutages = [
      {
        id: 'outage-01',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        targetNodeId: 'gpu-rtx-4090',
        severity: 'warning',
        type: 'GPU_OVERHEAT',
        resolved: false,
        recoveryAction: 'Throttled concurrent workflows; routing overflow to Kubernetes Dynamic Worker Pool.'
      }
    ];
  }

  getActiveOutages(): TopologyOutageEvent[] {
    return this.activeOutages;
  }

  /**
   * Triggers an outage, automatically self-healing associated routes and rebalancing pools.
   */
  triggerOutageSimulation(nodeId: string, type: 'GPU_OVERHEAT' | 'API_TIMEOUT' | 'STORAGE_OFFLINE' | 'VRAM_EXHAUSTION') {
    const isCritical = type === 'API_TIMEOUT' || type === 'STORAGE_OFFLINE';
    const outage: TopologyOutageEvent = {
      id: `outage-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      targetNodeId: nodeId,
      severity: isCritical ? 'critical' : 'warning',
      type,
      resolved: false,
      recoveryAction: 'Initiating self-healing routing protocol...'
    };

    this.activeOutages.push(outage);
    this.executeSelfHealingRouting(outage);
    this.notify();
  }

  /**
   * Resolves a target outage, restoring previous optimal topologies.
   */
  resolveOutage(outageId: string) {
    const outage = this.activeOutages.find(o => o.id === outageId);
    if (outage) {
      outage.resolved = true;
      outage.recoveryAction = 'Node successfully re-joined primary cluster pool. Normal active topologies restored.';
      
      // Log restoration telemetry
      try {
        RuntimeTelemetrySystem.getInstance().logTrace({
          sourceAgent: 'TopologySelfHealer',
          targetId: outage.targetNodeId,
          action: 'NODE_RESTORATION',
          latencyMs: 100,
          status: 'success',
          payloadSummary: `Node successfully re-joined primary cluster pool. Outage Resolved: ${outage.type}`
        });
      } catch (err) {
        // Telemetry fallback
      }

      this.notify();
    }
  }

  /**
   * Implements self-healing orchestration to transition routes off damaged hardware.
   */
  private executeSelfHealingRouting(outage: TopologyOutageEvent) {
    const gpuRouter = GPUExecutionRouter.getInstance();
    const targetNode = gpuRouter.getExecutionNodes().find(n => n.id === outage.targetNodeId);
    
    if (targetNode) {
      // 1. Drain problematic node
      gpuRouter.mutateGPUStats(outage.targetNodeId, { status: 'Draining' });
    }

    // 2. Locate backup nodes
    const backupNodes = gpuRouter.getExecutionNodes().filter(n => n.id !== outage.targetNodeId && n.status !== 'Draining');
    const idealBackup = backupNodes.find(n => n.status === 'Idle' || n.status === 'Executing') || backupNodes[0];

    if (idealBackup) {
      outage.recoveryAction = `Drained workload on "${outage.targetNodeId}". Successfully rerouted active inferencing tasks to "${idealBackup.name}" with zero system downtime.`;
      
      // Update global topology manager to perform runtime overrides safely
      try {
        const topoMgr = RuntimeTopologyManager.getInstance();
        const activeOverrides = { ...topoMgr.getOverrides() };
        
        Object.entries(activeOverrides).forEach(([agentId, data]) => {
          if (data.executionNodeId === outage.targetNodeId) {
            topoMgr.overrideLink(agentId, data.modelId, data.storageNodeId, idealBackup.id);
          }
        });

        // Trigger dynamic rebuilding of physical pathways
        DistributedRuntimeAllocator.getInstance().rebuildLinks();
        
        // Push telemetry audit traces
        RuntimeTelemetrySystem.getInstance().logTrace({
          sourceAgent: 'TopologySelfHealer',
          targetId: idealBackup.id,
          action: 'SELF_HEAL_REROUTE',
          latencyMs: 1200,
          status: 'warning',
          payloadSummary: `Workloads on drained node ${outage.targetNodeId} rerouted to ${idealBackup.name} due to ${outage.type}.`
        });
      } catch (err) {
        console.error('Self-healing override compilation error:', err);
      }
    } else {
      outage.recoveryAction = 'Self-healing failed: No backup nodes found in the local cluster execution pools.';
    }
  }
}
