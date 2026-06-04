import { ExtensibleAgentRegistry, DynamicAgent } from '../../agents/diagnostics/agentRegistry';
import { RuntimeProviderPolicyManager } from './provider-routing/providerPolicyManager';
import { DistributedRuntimeAllocator } from './distributedTopology';
import { OrchestrationTopologyEngine } from '../../hub/runtime-monitoring/orchestrationTopology';
import { RuntimeTelemetrySystem } from '../telemetry/runtimeTelemetry';

// ============================================================================
// 1. LIVE RUNTIME HEARTBEAT SYSTEM
// ============================================================================

export type RuntimeStateName = 
  | 'HEALTHY'
  | 'DEGRADED'
  | 'RECOVERING'
  | 'STALLED'
  | 'QUARANTINED'
  | 'FAILED'
  | 'OFFLINE'
  | 'FALLBACK ACTIVE';

export interface HeartbeatMetrics {
  agentId: string;
  lastTick: string;
  lastResponse: string;
  providerLatencyMs: number;
  gpuAvailability: boolean;
  gpuPoolId: string;
  memoryPressurePercent: number;
  queueSaturation: number;
  crashStateCount: number;
  fallbackActivations: number;
  websocketHealth: 'connected' | 'reconnecting' | 'disconnected';
  executionBacklog: number;
  heartbeatTimeoutSec: number;
  status: RuntimeStateName;
}

export class ProviderHealthTracker {
  private static instance: ProviderHealthTracker;
  private providerHealths: Record<string, { status: 'healthy' | 'unstable' | 'down'; latency: number; errorRate: number }> = {};

  private constructor() {
    this.providerHealths = {
      'p-openai': { status: 'healthy', latency: 130, errorRate: 0.01 },
      'p2': { status: 'healthy', latency: 180, errorRate: 0.02 }, // OpenAI
      'p3': { status: 'healthy', latency: 165, errorRate: 0.01 }, // Anthropic
      'nvidia': { status: 'healthy', latency: 80, errorRate: 0.00 }, // NVIDIA Local
      'ollama': { status: 'healthy', latency: 95, errorRate: 0.03 }, // Ollama
      'vllm': { status: 'healthy', latency: 50, errorRate: 0.01 }   // vLLM
    };
  }

  static getInstance(): ProviderHealthTracker {
    if (!ProviderHealthTracker.instance) {
      ProviderHealthTracker.instance = new ProviderHealthTracker();
    }
    return ProviderHealthTracker.instance;
  }

  getHealth(providerId: string) {
    return this.providerHealths[providerId] || { status: 'healthy', latency: 150, errorRate: 0.02 };
  }

  reportError(providerId: string) {
    const orig = this.getHealth(providerId);
    orig.errorRate = Math.min(1, orig.errorRate + 0.1);
    if (orig.errorRate > 0.4) {
      orig.status = 'unstable';
    }
    if (orig.errorRate > 0.7) {
      orig.status = 'down';
    }
  }

  heal(providerId: string) {
    this.providerHealths[providerId] = { status: 'healthy', latency: 110, errorRate: 0.01 };
  }
}

export class GPUHealthObserver {
  private static instance: GPUHealthObserver;
  private poolStats: Record<string, { totalVramGb: number; allocatedVramGb: number; temperatureC: number; fanSpeedPercent: number }> = {};

  private constructor() {
    this.poolStats = {
      'pool-dgx-h100': { totalVramGb: 640, allocatedVramGb: 480, temperatureC: 68, fanSpeedPercent: 74 },
      'pool-rtx-4090-local': { totalVramGb: 96, allocatedVramGb: 48, temperatureC: 55, fanSpeedPercent: 60 },
      'pool-a100-cloud': { totalVramGb: 320, allocatedVramGb: 160, temperatureC: 62, fanSpeedPercent: 65 }
    };
  }

  static getInstance(): GPUHealthObserver {
    if (!GPUHealthObserver.instance) {
      GPUHealthObserver.instance = new GPUHealthObserver();
    }
    return GPUHealthObserver.instance;
  }

  getObserverStats(poolId: string) {
    return this.poolStats[poolId] || { totalVramGb: 80, allocatedVramGb: 20, temperatureC: 45, fanSpeedPercent: 50 };
  }

  allocateVram(poolId: string, amountGb: number) {
    const stats = this.getObserverStats(poolId);
    stats.allocatedVramGb = Math.min(stats.totalVramGb, stats.allocatedVramGb + amountGb);
  }

  deallocateVram(poolId: string, amountGb: number) {
    const stats = this.getObserverStats(poolId);
    stats.allocatedVramGb = Math.max(0, stats.allocatedVramGb - amountGb);
  }
}

export class RuntimeFailureDetector {
  private static instance: RuntimeFailureDetector;
  private constructor() {}

  static getInstance(): RuntimeFailureDetector {
    if (!RuntimeFailureDetector.instance) {
      RuntimeFailureDetector.instance = new RuntimeFailureDetector();
    }
    return RuntimeFailureDetector.instance;
  }

  isCrashImminent(metrics: HeartbeatMetrics): boolean {
    if (metrics.memoryPressurePercent > 95 && metrics.queueSaturation > 8) return true;
    if (metrics.websocketHealth === 'disconnected' && metrics.executionBacklog > 15) return true;
    return false;
  }
}

export class RuntimeHeartbeatManager {
  private static instance: RuntimeHeartbeatManager;
  private heartbeats: Map<string, HeartbeatMetrics> = new Map();
  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadFromStorage();
    this.startHeartbeatCycle();
  }

  static getInstance(): RuntimeHeartbeatManager {
    if (!RuntimeHeartbeatManager.instance) {
      RuntimeHeartbeatManager.instance = new RuntimeHeartbeatManager();
    }
    return RuntimeHeartbeatManager.instance;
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

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('edya4_runtime_heartbeats');
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.entries(parsed).forEach(([agentId, metrics]) => {
          this.heartbeats.set(agentId, metrics as HeartbeatMetrics);
        });
      } else {
        this.bootstrapHeartbeats();
      }
    } catch (e) {
      this.bootstrapHeartbeats();
    }
  }

  private saveToStorage() {
    try {
      const obj = Object.fromEntries(this.heartbeats.entries());
      localStorage.setItem('edya4_runtime_heartbeats', JSON.stringify(obj));
    } catch (e) {
      console.error('Failed to save heartbeats', e);
    }
  }

  bootstrapHeartbeats() {
    const registry = ExtensibleAgentRegistry.getInstance();
    registry.getAgents().forEach(agent => {
      this.heartbeats.set(agent.id, {
        agentId: agent.id,
        lastTick: new Date().toISOString(),
        lastResponse: new Date(Date.now() - 5000).toISOString(),
        providerLatencyMs: 120 + Math.round(Math.random() * 40),
        gpuAvailability: agent.gpuExecutionPool ? true : false,
        gpuPoolId: agent.gpuExecutionPool || 'pool-dgx-h100',
        memoryPressurePercent: 25 + Math.round(Math.random() * 20),
        queueSaturation: 0,
        crashStateCount: 0,
        fallbackActivations: 0,
        websocketHealth: 'connected',
        executionBacklog: 0,
        heartbeatTimeoutSec: 10,
        status: 'HEALTHY'
      });
    });
    this.saveToStorage();
    this.notify();
  }

  getAllHeartbeats(): HeartbeatMetrics[] {
    return Array.from(this.heartbeats.values());
  }

  getHeartbeat(agentId: string): HeartbeatMetrics {
    if (!this.heartbeats.has(agentId)) {
      const defaultState: HeartbeatMetrics = {
        agentId,
        lastTick: new Date().toISOString(),
        lastResponse: new Date().toISOString(),
        providerLatencyMs: 130,
        gpuAvailability: true,
        gpuPoolId: 'pool-dgx-h100',
        memoryPressurePercent: 30,
        queueSaturation: 0,
        crashStateCount: 0,
        fallbackActivations: 0,
        websocketHealth: 'connected',
        executionBacklog: 0,
        heartbeatTimeoutSec: 10,
        status: 'HEALTHY'
      };
      this.heartbeats.set(agentId, defaultState);
      this.saveToStorage();
    }
    return this.heartbeats.get(agentId)!;
  }

  triggerTick(agentId: string, latencyMs?: number, isFallbackActive?: boolean) {
    const metric = this.getHeartbeat(agentId);
    metric.lastTick = new Date().toISOString();
    metric.lastResponse = new Date().toISOString();
    metric.providerLatencyMs = latencyMs ?? (110 + Math.round(Math.random() * 30));
    metric.websocketHealth = 'connected';
    metric.executionBacklog = Math.max(0, metric.executionBacklog - 1);

    if (isFallbackActive) {
      metric.fallbackActivations += 1;
      metric.status = 'FALLBACK ACTIVE';
    } else {
      metric.status = 'HEALTHY';
    }

    this.saveToStorage();
    this.notify();
  }

  reportDegradation(agentId: string, errString: string) {
    const metric = this.getHeartbeat(agentId);
    metric.crashStateCount += 1;
    metric.memoryPressurePercent = Math.min(99, metric.memoryPressurePercent + 20);
    metric.status = 'DEGRADED';
    
    // Log trace
    RuntimeTelemetrySystem.getInstance().logTrace({
      sourceAgent: agentId,
      targetId: 'heartbeat-monitor',
      action: 'heartbeat_degraded',
      latencyMs: metric.providerLatencyMs,
      status: 'error',
      payloadSummary: `Liveness degradation caught: ${errString}. Relaying fallback failovers.`
    });

    this.saveToStorage();
    this.notify();
    
    // Auto Recover
    RuntimeRecoveryCoordinator.getInstance().orchestrateRecovery(agentId);
  }

  forceQuarantine(agentId: string) {
    const metric = this.getHeartbeat(agentId);
    metric.status = 'QUARANTINED';
    metric.websocketHealth = 'disconnected';
    metric.queueSaturation = 0;
    
    RuntimeTelemetrySystem.getInstance().logTrace({
      sourceAgent: agentId,
      targetId: 'anomaly-controller',
      action: 'nuclear_quarantine',
      latencyMs: 0,
      status: 'success',
      payloadSummary: `Agent quarantine applied. Cleared thread state registers.`
    });

    this.saveToStorage();
    this.notify();
  }

  private startHeartbeatCycle() {
    setInterval(() => {
      this.heartbeats.forEach((metric, agentId) => {
        // Dynamic simulated drift to make liveness graph feel live and true!
        const randFloat = Math.random();
        if (metric.status === 'HEALTHY') {
          metric.lastTick = new Date().toISOString();
          metric.providerLatencyMs = Math.max(40, Math.min(400, metric.providerLatencyMs + (randFloat > 0.5 ? 5 : -5)));
          metric.memoryPressurePercent = Math.max(10, Math.min(90, metric.memoryPressurePercent + (randFloat > 0.6 ? 2 : -2)));
        } else if (metric.status === 'DEGRADED') {
          metric.lastTick = new Date().toISOString();
          metric.queueSaturation = Math.min(10, metric.queueSaturation + 1);
        }

        // Liveness threshold checks
        const secondsSinceLastResp = (Date.now() - new Date(metric.lastResponse).getTime()) / 1000;
        if (secondsSinceLastResp > metric.heartbeatTimeoutSec && metric.status !== 'QUARANTINED' && metric.status !== 'OFFLINE') {
          RuntimeLivenessMonitor.getInstance().evaluateTimeout(agentId);
        }
      });
      this.saveToStorage();
      this.notify();
    }, 6000);
  }
}

export class RuntimeLivenessMonitor {
  private static instance: RuntimeLivenessMonitor;
  private constructor() {}

  static getInstance(): RuntimeLivenessMonitor {
    if (!RuntimeLivenessMonitor.instance) {
      RuntimeLivenessMonitor.instance = new RuntimeLivenessMonitor();
    }
    return RuntimeLivenessMonitor.instance;
  }

  evaluateTimeout(agentId: string) {
    const h = RuntimeHeartbeatManager.getInstance().getHeartbeat(agentId);
    if (h.status === 'HEALTHY') {
      h.status = 'STALLED';
      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: 'LivenessMonitor',
        targetId: agentId,
        action: 'heartbeat_lost',
        latencyMs: 0,
        status: 'error',
        payloadSummary: `Liveness monitor lost active socket heartbeat. State shifted to STALLED.`
      });
      
      // Attempt recovery coordinate
      RuntimeRecoveryCoordinator.getInstance().orchestrateRecovery(agentId);
    }
  }
}

// ============================================================================
// 2. AGENT DEPENDENCY GRAPH
// ============================================================================

export interface DependencyLink {
  sourceId: string;
  targetId: string;
  type: 'design_pipeline' | 'api_pipeline' | 'runtime_com' | 'gov_validation' | 'deployment_link' | 'memory_sync';
}

export class AgentDependencyGraph {
  private static instance: AgentDependencyGraph;
  private links: DependencyLink[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): AgentDependencyGraph {
    if (!AgentDependencyGraph.instance) {
      AgentDependencyGraph.instance = new AgentDependencyGraph();
    }
    return AgentDependencyGraph.instance;
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('edya4_agent_dependencies');
      if (saved) {
        this.links = JSON.parse(saved);
      } else {
        this.bootstrapDependencies();
      }
    } catch (e) {
      this.bootstrapDependencies();
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('edya4_agent_dependencies', JSON.stringify(this.links));
    } catch (e) {
      console.error('Failed to save dependencies', e);
    }
  }

  private bootstrapDependencies() {
    this.links = [
      { sourceId: 'ag-01', targetId: 'ag-02', type: 'design_pipeline' },
      { sourceId: 'ag-02', targetId: 'ag-03', type: 'gov_validation' },
      { sourceId: 'ag-03', targetId: 'ag-04', type: 'deployment_link' },
      { sourceId: 'ag-04', targetId: 'ag-01', type: 'memory_sync' } // Introduced deliberate recovery loop
    ];
    this.saveToStorage();
  }

  getLinks(): DependencyLink[] {
    return this.links;
  }

  addDependency(sourceId: string, targetId: string, type: DependencyLink['type']) {
    // Prevent exactly identical edge inserts
    const exists = this.links.some(l => l.sourceId === sourceId && l.targetId === targetId && l.type === type);
    if (!exists) {
      this.links.push({ sourceId, targetId, type });
      this.saveToStorage();
    }
  }

  removeDependency(sourceId: string, targetId: string) {
    this.links = this.links.filter(l => !(l.sourceId === sourceId && l.targetId === targetId));
    this.saveToStorage();
  }

  circularDependencyDetection(): string[][] {
    const adjList: Map<string, string[]> = new Map();
    const nodes = new Set<string>();

    this.links.forEach(l => {
      nodes.add(l.sourceId);
      nodes.add(l.targetId);
      if (!adjList.has(l.sourceId)) adjList.set(l.sourceId, []);
      adjList.get(l.sourceId)!.push(l.targetId);
    });

    const cycles: string[][] = [];
    const visited = new Set<string>();
    const recStack = new Set<string>();
    const path: string[] = [];

    const dfs = (v: string) => {
      visited.add(v);
      recStack.add(v);
      path.push(v);

      const neighbors = adjList.get(v) || [];
      for (const n of neighbors) {
        if (!visited.has(n)) {
          dfs(n);
        } else if (recStack.has(n)) {
          const startIndex = path.indexOf(n);
          cycles.push(path.slice(startIndex).concat([n]));
        }
      }

      recStack.delete(v);
      path.pop();
    };

    nodes.forEach(n => {
      if (!visited.has(n)) {
        dfs(n);
      }
    });

    return cycles;
  }

  orchestrationBottleneckDetection(): { agentId: string; degree: number }[] {
    const entryWeights: Record<string, number> = {};
    this.links.forEach(l => {
      entryWeights[l.targetId] = (entryWeights[l.targetId] || 0) + 1;
      entryWeights[l.sourceId] = entryWeights[l.sourceId] || 0;
    });

    return Object.entries(entryWeights)
      .map(([agentId, degree]) => ({ agentId, degree }))
      .sort((a, b) => b.degree - a.degree);
  }

  propagateFailure(failedAgentId: string): string[] {
    const cascadeFailed: string[] = [];
    const q: string[] = [failedAgentId];
    const visited = new Set<string>();

    while (q.length > 0) {
      const current = q.shift()!;
      if (visited.has(current)) continue;
      visited.add(current);
      if (current !== failedAgentId) {
        cascadeFailed.push(current);
      }

      // Find all target agents routing inputs from current
      this.links.forEach(l => {
        if (l.sourceId === current) {
          q.push(l.targetId);
        }
      });
    }

    return cascadeFailed;
  }
}

export class OrchestrationRelationshipMap {
  static getConnections(agentId: string) {
    return AgentDependencyGraph.getInstance().getLinks().filter(l => l.sourceId === agentId || l.targetId === agentId);
  }
}

export class RuntimeExecutionDependencyResolver {
  static resolveStartupOrder(): string[] {
    const links = AgentDependencyGraph.getInstance().getLinks();
    const registry = ExtensibleAgentRegistry.getInstance();
    const allAgentsIds = registry.getAgents().map(a => a.id);

    const adj: Map<string, string[]> = new Map();
    const inDegree: Map<string, number> = new Map();

    allAgentsIds.forEach(id => {
      adj.set(id, []);
      inDegree.set(id, 0);
    });

    links.forEach(l => {
      if (adj.has(l.sourceId) && adj.has(l.targetId)) {
        adj.get(l.sourceId)!.push(l.targetId);
        inDegree.set(l.targetId, (inDegree.get(l.targetId) || 0) + 1);
      }
    });

    const q: string[] = [];
    inDegree.forEach((deg, id) => {
      if (deg === 0) q.push(id);
    });

    const order: string[] = [];
    while (q.length > 0) {
      const u = q.shift()!;
      order.push(u);

      const neighbors = adj.get(u) || [];
      neighbors.forEach(v => {
        inDegree.set(v, inDegree.get(v)! - 1);
        if (inDegree.get(v) === 0) {
          q.push(v);
        }
      });
    }

    // Add remaining un-ordered nodes (handles cyclic remnants neatly)
    allAgentsIds.forEach(id => {
      if (!order.includes(id)) {
        order.push(id);
      }
    });

    return order;
  }
}

// ============================================================================
// 3. RUNTIME MUTATION LOCKING
// ============================================================================

export interface RuntimeLock {
  agentId: string;
  lockedBySessionId: string;
  lockedAtStr: string;
  leaseMs: number;
}

export class RuntimeMutationLockManager {
  private static instance: RuntimeMutationLockManager;
  private activeLocks: Map<string, RuntimeLock> = new Map();
  private mockSessionId: string = 'authoritative-agent-coordinator';

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): RuntimeMutationLockManager {
    if (!RuntimeMutationLockManager.instance) {
      RuntimeMutationLockManager.instance = new RuntimeMutationLockManager();
    }
    return RuntimeMutationLockManager.instance;
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('edya4_runtime_locks');
      if (saved) {
        const obj = JSON.parse(saved);
        Object.entries(obj).forEach(([agentId, lock]) => {
          this.activeLocks.set(agentId, lock as RuntimeLock);
        });
      }
    } catch (e) {
      console.error('Failed to parse locks', e);
    }
  }

  private saveToStorage() {
    try {
      const obj = Object.fromEntries(this.activeLocks.entries());
      localStorage.setItem('edya4_runtime_locks', JSON.stringify(obj));
    } catch (e) {
      console.error('Failed to save locks', e);
    }
  }

  isLocked(agentId: string): boolean {
    const lock = this.activeLocks.get(agentId);
    if (!lock) return false;

    // Check lease expiration
    const elapsed = Date.now() - new Date(lock.lockedAtStr).getTime();
    if (elapsed > lock.leaseMs) {
      this.activeLocks.delete(agentId);
      this.saveToStorage();
      return false;
    }
    return true;
  }

  acquireLock(agentId: string): boolean {
    if (this.isLocked(agentId)) {
      // optimistic release if re-leased by same coordinator
      const lock = this.activeLocks.get(agentId)!;
      if (lock.lockedBySessionId === this.mockSessionId) {
        lock.lockedAtStr = new Date().toISOString();
        this.saveToStorage();
        return true;
      }
      return false;
    }

    this.activeLocks.set(agentId, {
      agentId,
      lockedBySessionId: this.mockSessionId,
      lockedAtStr: new Date().toISOString(),
      leaseMs: 30000 // 30s safety lease
    });

    this.saveToStorage();
    return true;
  }

  releaseLock(agentId: string) {
    this.activeLocks.delete(agentId);
    this.saveToStorage();
  }

  forceBreakLock(agentId: string) {
    this.activeLocks.delete(agentId);
    this.saveToStorage();

    RuntimeTelemetrySystem.getInstance().logTrace({
      sourceAgent: 'MutationLockManager',
      targetId: agentId,
      action: 'lock_break',
      latencyMs: 0,
      status: 'success',
      payloadSummary: `Direct kernel lock break was executed. Overrode deadlock protection boundaries.`
    });
  }
}

export class ConcurrentEditProtector {
  static assertSafeToEdit(agentId: string) {
    const isLocked = RuntimeMutationLockManager.getInstance().isLocked(agentId);
    if (isLocked) {
      throw new Error(`CONCURRENT_MUTATION_DENIED: Agent ${agentId} is locked on active thread pipeline.`);
    }
  }
}

export class TopologyConflictResolver {
  static resolveGPUTopologyConflict(agentId: string, requestedGpuPoolId: string) {
    // Assert and assign
    RuntimeMutationLockManager.getInstance().acquireLock(agentId);
    try {
      // Clear scheduling locks
      GPUHealthObserver.getInstance().allocateVram(requestedGpuPoolId, 8);
    } finally {
      RuntimeMutationLockManager.getInstance().releaseLock(agentId);
    }
  }
}

// ============================================================================
// 4. PROVIDER COST INTELLIGENCE
// ============================================================================

export interface ProviderEconomics {
  providerId: string;
  modelId: string;
  tokenCostPerMillionInput: number;
  tokenCostPerMillionOutput: number;
  gpuCostPerHour: number;
  meanLatencyMs: number;
  reliabilityPercent: number;
  vramMemoryEfficiencyScore: number; // 1-10
}

export class ProviderEconomicsTracker {
  private static instance: ProviderEconomicsTracker;
  private modelEconomicMetrics: Record<string, ProviderEconomics> = {};

  private constructor() {
    this.modelEconomicMetrics = {
      'Llama-3.1-8B-Instruct': { providerId: 'nim-nvidia', modelId: 'Llama-3.1-8B-Instruct', tokenCostPerMillionInput: 0.05, tokenCostPerMillionOutput: 0.20, gpuCostPerHour: 0.0, meanLatencyMs: 60, reliabilityPercent: 99.9, vramMemoryEfficiencyScore: 9 },
      'DeepSeek-V3': { providerId: 'nim-nvidia', modelId: 'DeepSeek-V3', tokenCostPerMillionInput: 0.14, tokenCostPerMillionOutput: 0.28, gpuCostPerHour: 0.0, meanLatencyMs: 95, reliabilityPercent: 99.8, vramMemoryEfficiencyScore: 9 },
      'GPT-4o': { providerId: 'p2', modelId: 'GPT-4o', tokenCostPerMillionInput: 5.00, tokenCostPerMillionOutput: 15.00, gpuCostPerHour: 0.0, meanLatencyMs: 190, reliabilityPercent: 99.4, vramMemoryEfficiencyScore: 7 },
      'Claud 3.5 Sonnet': { providerId: 'p3', modelId: 'Claud 3.5 Sonnet', tokenCostPerMillionInput: 3.00, tokenCostPerMillionOutput: 15.00, gpuCostPerHour: 0.0, meanLatencyMs: 180, reliabilityPercent: 99.6, vramMemoryEfficiencyScore: 7 },
      'DeepSeek-V3 (Self-Hosted)': { providerId: 'vllm', modelId: 'DeepSeek-V3 (Self-Hosted)', tokenCostPerMillionInput: 0.55, tokenCostPerMillionOutput: 2.19, gpuCostPerHour: 1.20, meanLatencyMs: 90, reliabilityPercent: 99.1, vramMemoryEfficiencyScore: 8 },
      'Llama-3-70B-Instruct': { providerId: 'ollama', modelId: 'Llama-3-70B-Instruct', tokenCostPerMillionInput: 0.70, tokenCostPerMillionOutput: 0.70, gpuCostPerHour: 0.85, meanLatencyMs: 120, reliabilityPercent: 98.7, vramMemoryEfficiencyScore: 6 },
      'vLLM Phi-3-Medium': { providerId: 'vllm', modelId: 'vLLM Phi-3-Medium', tokenCostPerMillionInput: 0.08, tokenCostPerMillionOutput: 0.08, gpuCostPerHour: 0.45, meanLatencyMs: 40, reliabilityPercent: 99.5, vramMemoryEfficiencyScore: 10 }
    };
  }

  static getInstance(): ProviderEconomicsTracker {
    if (!ProviderEconomicsTracker.instance) {
      ProviderEconomicsTracker.instance = new ProviderEconomicsTracker();
    }
    return ProviderEconomicsTracker.instance;
  }

  getEconomics(modelId: string): ProviderEconomics {
    return this.modelEconomicMetrics[modelId] || {
      providerId: 'nim-nvidia',
      modelId,
      tokenCostPerMillionInput: 0.20,
      tokenCostPerMillionOutput: 0.80,
      gpuCostPerHour: 0.0,
      meanLatencyMs: 150,
      reliabilityPercent: 99.0,
      vramMemoryEfficiencyScore: 8
    };
  }

  getAllEconomics(): ProviderEconomics[] {
    return Object.values(this.modelEconomicMetrics);
  }
}

export class RuntimeCostIntelligence {
  static getCostProjection(agentId: string, inputTokens: number, outputTokens: number, runDurationHours: number): number {
    const routerSpec = ExtensibleAgentRegistry.getInstance().getAgents().find(a => a.id === agentId);
    if (!routerSpec || !routerSpec.modelRouting) return 0;
    
    const econ = ProviderEconomicsTracker.getInstance().getEconomics(routerSpec.modelRouting.selectedModel);
    const tokenCosts = ((inputTokens / 1_000_000) * econ.tokenCostPerMillionInput) + ((outputTokens / 1_000_000) * econ.tokenCostPerMillionOutput);
    const hostGpuCosts = runDurationHours * econ.gpuCostPerHour;
    return tokenCosts + hostGpuCosts;
  }
}

export class CostAwareRoutingAdvisor {
  static getOptimalRouting(optimizationStrategy: 'cheapest' | 'fastest' | 'most_reliable' | 'best_reasoning' | 'local_only'): { modelId: string; providerId: string } {
    const metrics = ProviderEconomicsTracker.getInstance().getAllEconomics().filter(m => {
      const pIdLower = (m.providerId || '').toLowerCase();
      const mIdLower = (m.modelId || '').toLowerCase();
      return pIdLower !== 'legacy-disabled-provider' && !pIdLower.includes('legacy-disabled') && !mIdLower.includes('legacy-disabled') && !pIdLower.includes('blocked');
    });
    
    if (optimizationStrategy === 'cheapest') {
      const sorted = [...metrics].sort((a, b) => a.tokenCostPerMillionInput - b.tokenCostPerMillionInput);
      if (sorted.length > 0) return { modelId: sorted[0].modelId, providerId: sorted[0].providerId };
    }
    if (optimizationStrategy === 'fastest') {
      const sorted = [...metrics].sort((a, b) => a.meanLatencyMs - b.meanLatencyMs);
      if (sorted.length > 0) return { modelId: sorted[0].modelId, providerId: sorted[0].providerId };
    }
    if (optimizationStrategy === 'most_reliable') {
      const sorted = [...metrics].sort((a, b) => b.reliabilityPercent - a.reliabilityPercent);
      if (sorted.length > 0) return { modelId: sorted[0].modelId, providerId: sorted[0].providerId };
    }
    if (optimizationStrategy === 'local_only') {
      const sorted = [...metrics].filter(m => m.providerId === 'ollama' || m.providerId === 'vllm' || m.providerId === 'nvidia');
      if (sorted.length > 0) {
        return { modelId: sorted[0].modelId, providerId: sorted[0].providerId };
      }
    }
    // Default high-reasoning NVIDIA NIM Llama 3.1 70B
    return { modelId: 'meta/llama-3.1-70b-instruct', providerId: 'nim-nvidia' };
  }
}

// ============================================================================
// 5. EXECUTION TRACE VIEWER
// ============================================================================

export interface TraceLog {
  id: string;
  agentId: string;
  agentName: string;
  timestamp: string;
  providerId: string;
  modelId: string;
  latencyMs: number;
  tokenInput: number;
  tokenOutput: number;
  fallbackActive: boolean;
  status: 'success' | 'failure' | 'healed';
  activityType: 'orchestation_decision' | 'sandbox_exec' | 'deployment_gate' | 'memory_sync';
  healingTraceId?: string;
}

export class OrchestrationTraceViewer {
  private static instance: OrchestrationTraceViewer;
  private traces: TraceLog[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): OrchestrationTraceViewer {
    if (!OrchestrationTraceViewer.instance) {
      OrchestrationTraceViewer.instance = new OrchestrationTraceViewer();
    }
    return OrchestrationTraceViewer.instance;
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

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('edya5_orchestration_traces');
      if (saved) {
        this.traces = JSON.parse(saved);
      } else {
        this.bootstrapTraces();
      }
    } catch (e) {
      this.bootstrapTraces();
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('edya5_orchestration_traces', JSON.stringify(this.traces));
    } catch (e) {
      console.error('Failed to save traces', e);
    }
  }

  private bootstrapTraces() {
    this.traces = [
      { id: 'tr-001', agentId: 'ag-01', agentName: 'Architecture Guard', timestamp: new Date(Date.now() - 3600000).toISOString(), providerId: 'nim-nvidia', modelId: 'Llama-3.1-8B-Instruct', latencyMs: 65, tokenInput: 1850, tokenOutput: 420, fallbackActive: false, status: 'success', activityType: 'orchestation_decision' },
      { id: 'tr-002', agentId: 'ag-02', agentName: 'Workspace Builder', timestamp: new Date(Date.now() - 3000000).toISOString(), providerId: 'p3', modelId: 'Claud 3.5 Sonnet', latencyMs: 185, tokenInput: 5200, tokenOutput: 1100, fallbackActive: false, status: 'success', activityType: 'sandbox_exec' },
      { id: 'tr-003', agentId: 'ag-03', agentName: 'Approval Governance', timestamp: new Date(Date.now() - 2400000).toISOString(), providerId: 'p2', modelId: 'GPT-4o', latencyMs: 250, tokenInput: 3400, tokenOutput: 890, fallbackActive: true, status: 'healed', activityType: 'deployment_gate', healingTraceId: 'heal-100' }
    ];
    this.saveToStorage();
    this.notify();
  }

  getTraces(): TraceLog[] {
    return this.traces;
  }

  addTrace(trace: TraceLog) {
    this.traces.unshift(trace);
    // Keep list bounded to 150 items
    if (this.traces.length > 150) {
      this.traces.pop();
    }
    this.saveToStorage();
    this.notify();
  }

  simulateLiveExecution(agentId: string) {
    const registry = ExtensibleAgentRegistry.getInstance();
    const agent = registry.getAgents().find(a => a.id === agentId);
    if (!agent) return;

    const router = agent.modelRouting;
    const econ = ProviderEconomicsTracker.getInstance().getEconomics(router?.selectedModel || 'Llama-3.1-8B-Instruct');

    const traceId = `tr-${Math.round(Math.random() * 8999 + 1000)}`;
    const newTrace: TraceLog = {
      id: traceId,
      agentId,
      agentName: agent.name,
      timestamp: new Date().toISOString(),
      providerId: econ.providerId,
      modelId: econ.modelId,
      latencyMs: Math.round(econ.meanLatencyMs * (0.8 + Math.random() * 0.4)),
      tokenInput: Math.round(1200 + Math.random() * 4000),
      tokenOutput: Math.round(300 + Math.random() * 1500),
      fallbackActive: Math.random() > 0.85,
      status: 'success',
      activityType: 'orchestation_decision'
    };

    if (newTrace.fallbackActive) {
      newTrace.status = 'healed';
      newTrace.healingTraceId = `heal-${Math.round(Math.random() * 899 + 100)}`;
      
      // Notify active fallback count increase in heartbeat
      RuntimeHeartbeatManager.getInstance().triggerTick(agentId, newTrace.latencyMs, true);
    } else {
      RuntimeHeartbeatManager.getInstance().triggerTick(agentId, newTrace.latencyMs, false);
    }

    this.addTrace(newTrace);
  }
}

export class RuntimeExecutionTimeline {
  static getAgentTimeline(agentId: string) {
    return OrchestrationTraceViewer.getInstance().getTraces().filter(t => t.agentId === agentId);
  }
}

export class AgentExecutionAuditTrail {
  static runAudit(agentId: string) {
    return OrchestrationTraceViewer.getInstance().getTraces()
      .filter(t => t.agentId === agentId)
      .map(t => `[${t.timestamp}] Model: ${t.modelId} via Provider ${t.providerId}. Status: ${t.status.toUpperCase()}. Latency: ${t.latencyMs}ms. Fallback active: ${t.fallbackActive}`);
  }
}

export class ProviderDecisionTrace {
  static generateReport() {
    const traces = OrchestrationTraceViewer.getInstance().getTraces();
    const stats: Record<string, { count: number; meanLatency: number; failuresPct: number }> = {};

    traces.forEach(t => {
      if (!stats[t.providerId]) {
        stats[t.providerId] = { count: 0, meanLatency: 0, failuresPct: 0 };
      }
      const s = stats[t.providerId];
      s.count += 1;
      s.meanLatency = (s.meanLatency * (s.count - 1) + t.latencyMs) / s.count;
      if (t.status === 'failure') {
        s.failuresPct = (s.failuresPct * (s.count - 1) + 100) / s.count;
      } else {
        s.failuresPct = (s.failuresPct * (s.count - 1)) / s.count;
      }
    });

    return stats;
  }
}

// ============================================================================
// 6. RECOVERY + SELF-HEALING GOVERNANCE
// ============================================================================

export interface SelfHealingAudit {
  id: string;
  agentId: string;
  initiatedAt: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED_RETRY_EXHAUSTED';
  cause: string;
  appliedActions: string[];
}

export class RuntimeRecoveryCoordinator {
  private static instance: RuntimeRecoveryCoordinator;
  private history: SelfHealingAudit[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): RuntimeRecoveryCoordinator {
    if (!RuntimeRecoveryCoordinator.instance) {
      RuntimeRecoveryCoordinator.instance = new RuntimeRecoveryCoordinator();
    }
    return RuntimeRecoveryCoordinator.instance;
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

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('edya4_self_healing_history');
      if (saved) {
        this.history = JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load self healing history', e);
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('edya4_self_healing_history', JSON.stringify(this.history));
    } catch (e) {
      console.error('Failed to save self healing history', e);
    }
  }

  getRecoveryAudits(): SelfHealingAudit[] {
    return this.history;
  }

  orchestrateRecovery(agentId: string) {
    const existingActive = this.history.find(h => h.agentId === agentId && h.status === 'IN_PROGRESS');
    if (existingActive) return; // Prevent loop racing

    const registry = ExtensibleAgentRegistry.getInstance();
    const agent = registry.getAgents().find(a => a.id === agentId);
    const labelName = agent ? agent.name : agentId;

    const audit: SelfHealingAudit = {
      id: `heal-${Math.round(Math.random() * 899 + 100)}`,
      agentId,
      initiatedAt: new Date().toISOString(),
      status: 'IN_PROGRESS',
      cause: 'Liveness timeout or elevated memory pressure detected by heartbeats.',
      appliedActions: []
    };
    this.history.unshift(audit);

    // Step 1: Execute Fallback Recovery Engine failover routing
    setTimeout(() => {
      audit.appliedActions.push('Step 1: Instantiated FallbackRouting failover matrix engine.');
      this.saveToStorage();
      this.notify();
    }, 1000);

    // Step 2: GPU/CPU Node Re-allocation & container restarts
    setTimeout(() => {
      const selectedPool = 'pool-rtx-4090-local';
      GPUHealthObserver.getInstance().allocateVram(selectedPool, 12);
      audit.appliedActions.push(`Step 2: Re-routed execution kernel threads into ${selectedPool}.`);
      this.saveToStorage();
      this.notify();
    }, 2500);

    // Step 3: Clear memory graph sandboxes & reload
    setTimeout(() => {
      const heartbeat = RuntimeHeartbeatManager.getInstance().getHeartbeat(agentId);
      heartbeat.memoryPressurePercent = 14; 
      heartbeat.status = 'RECOVERING';
      audit.appliedActions.push('Step 3: Flushed sandbox runtime cache allocations. State reset.');
      this.saveToStorage();
      this.notify();
    }, 4000);

    // Step 4: Fully restored topology Map
    setTimeout(() => {
      const heartbeat = RuntimeHeartbeatManager.getInstance().getHeartbeat(agentId);
      heartbeat.websocketHealth = 'connected';
      heartbeat.status = 'HEALTHY';
      audit.status = 'COMPLETED';
      audit.appliedActions.push('Step 4: Resolved orchestration blockades. Re-established active socket validation.');
      
      // Update general orchestration topology node statuses
      OrchestrationTopologyEngine.getInstance().updateNodeRuntimeState(agentId, {
        status: 'active',
        loadPercent: 12
      });

      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: 'RecoveryCoordinator',
        targetId: agentId,
        action: 'self_healing_concluded',
        latencyMs: 12,
        status: 'success',
        payloadSummary: `Self healing fully restored state engine for ${labelName}. Liveness restored.`
      });

      this.saveToStorage();
      this.notify();
    }, 6000);
  }
}

export class FallbackRecoveryEngine {
  static triggerFailover(agentId: string) {
    RuntimeRecoveryCoordinator.getInstance().orchestrateRecovery(agentId);
  }
}

export class OrchestrationSelfHealingManager {
  static healAll() {
    const manager = RuntimeHeartbeatManager.getInstance();
    manager.getAllHeartbeats().forEach(hb => {
      if (hb.status !== 'HEALTHY') {
        RuntimeRecoveryCoordinator.getInstance().orchestrateRecovery(hb.agentId);
      }
    });
  }
}
