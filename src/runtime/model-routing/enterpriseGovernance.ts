// EDYA Enterprise Runtime Governance Systems & Allocators
import { ExtensibleAgentRegistry, DynamicAgent } from '../../agents/diagnostics/agentRegistry';

// ----------------------------------------------------
// 1. MODEL LIFECYCLE GOVERNANCE
// ----------------------------------------------------
export interface ModelLifecycleMetadata {
  id: string;
  name: string;
  version: string;
  quantization: 'FP16' | 'INT8' | 'INT4' | 'GGUF_Q4_K_M' | 'GGUF_Q8_0';
  checksum: string;
  state: 'downloaded' | 'cached' | 'warming' | 'active' | 'quarantined' | 'corrupted' | 'archived';
  lastValidated: string;
}

export class QuantizationRegistry {
  private static instance: QuantizationRegistry;
  private allowedQuantizations = ['FP16', 'INT8', 'INT4', 'GGUF_Q4_K_M', 'GGUF_Q8_0'];

  static getInstance(): QuantizationRegistry {
    if (!QuantizationRegistry.instance) QuantizationRegistry.instance = new QuantizationRegistry();
    return QuantizationRegistry.instance;
  }

  getQuantizations() {
    return this.allowedQuantizations;
  }
}

export class ArtifactVersionController {
  private static instance: ArtifactVersionController;
  private versions: Record<string, string[]> = {
    'deepseek-v3': ['v3.0.0', 'v3.1.2-patch', 'v3.2.0-release'],
    'qwen2.5-72b': ['v2.5.0', 'v2.5.1', 'v2.5.5-preview'],
    'llama-3.1-70b': ['v3.1.0', 'v3.1.1', 'v3.1.2-gold']
  };

  static getInstance(): ArtifactVersionController {
    if (!ArtifactVersionController.instance) ArtifactVersionController.instance = new ArtifactVersionController();
    return ArtifactVersionController.instance;
  }

  getVersionsForModel(alias: string) {
    return this.versions[alias] || ['v1.0.0'];
  }
}

export class RuntimeCacheGovernor {
  private static instance: RuntimeCacheGovernor;
  private maxCacheSizeGb = 500;
  private currentCacheSizeGb = 221;

  static getInstance(): RuntimeCacheGovernor {
    if (!RuntimeCacheGovernor.instance) RuntimeCacheGovernor.instance = new RuntimeCacheGovernor();
    return RuntimeCacheGovernor.instance;
  }

  getCacheMetrics() {
    return {
      maxGb: this.maxCacheSizeGb,
      currentGb: this.currentCacheSizeGb,
      ratio: Math.round((this.currentCacheSizeGb / this.maxCacheSizeGb) * 100)
    };
  }

  evictLruCache(releaseGb: number) {
    this.currentCacheSizeGb = Math.max(0, this.currentCacheSizeGb - releaseGb);
  }
}

export class ModelLifecycleManager {
  private static instance: ModelLifecycleManager;
  private models: ModelLifecycleMetadata[] = [];

  private constructor() {
    this.bootstrapLifecycle();
  }

  static getInstance(): ModelLifecycleManager {
    if (!ModelLifecycleManager.instance) {
      ModelLifecycleManager.instance = new ModelLifecycleManager();
    }
    return ModelLifecycleManager.instance;
  }

  private bootstrapLifecycle() {
    this.models = [
      { id: 'deepseek-v3', name: 'deepseek-ai/deepseek-v3', version: 'v3.2.0-release', quantization: 'FP16', checksum: 'sha256:88fb91e...9af', state: 'active', lastValidated: new Date().toISOString() },
      { id: 'qwen2.5-72b', name: 'qwen/qwen2.5-72b-instruct', version: 'v2.5.5-preview', quantization: 'INT8', checksum: 'sha256:77ee52c...31b', state: 'cached', lastValidated: new Date().toISOString() },
      { id: 'llama-3.1-70b', name: 'meta/llama-3.1-70b-instruct', version: 'v3.1.2-gold', quantization: 'GGUF_Q8_0', checksum: 'sha256:66dd931...2de', state: 'downloaded', lastValidated: new Date().toISOString() },
      { id: 'mistral-large', name: 'mistralai/mistral-large-2-instruct', version: 'v2.1.0', quantization: 'INT4', checksum: 'sha256:99ff92f...7ab', state: 'quarantined', lastValidated: new Date().toISOString() }
    ];
  }

  getModels(): ModelLifecycleMetadata[] {
    return this.models;
  }

  updateModelState(id: string, state: ModelLifecycleMetadata['state']) {
    const model = this.models.find(m => m.id === id);
    if (model) {
      model.state = state;
      model.lastValidated = new Date().toISOString();
    }
  }

  quarantineModel(id: string) {
    this.updateModelState(id, 'quarantined');
  }

  restoreModel(id: string) {
    this.updateModelState(id, 'active');
  }
}

// ----------------------------------------------------
// 2. GPU RESOURCE SCHEDULER
// ----------------------------------------------------
export interface QueueWorkload {
  id: string;
  agentId: string;
  taskDescription: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedCpuOrGpuNode: string;
  requiredVramGb: number;
  submittedAt: string;
}

export class VRAMAllocationManager {
  private static instance: VRAMAllocationManager;
  private allocatedVram: Record<string, number> = {
    'gpu-dgx-01': 140,
    'gpu-runpod-01': 48,
    'gpu-lambda-01': 40,
    'gpu-kubernetes-01': 64,
    'gpu-rtx-4090': 14
  };

  static getInstance(): VRAMAllocationManager {
    if (!VRAMAllocationManager.instance) VRAMAllocationManager.instance = new VRAMAllocationManager();
    return VRAMAllocationManager.instance;
  }

  getAllocation(nodeId: string): number {
    return this.allocatedVram[nodeId] || 0;
  }

  requestAllocation(nodeId: string, gb: number): boolean {
    this.allocatedVram[nodeId] = (this.allocatedVram[nodeId] || 0) + gb;
    return true;
  }

  deallocate(nodeId: string, gb: number) {
    this.allocatedVram[nodeId] = Math.max(0, (this.allocatedVram[nodeId] || 0) - gb);
  }
}

export class ExecutionPriorityController {
  private static instance: ExecutionPriorityController;

  static getInstance(): ExecutionPriorityController {
    if (!ExecutionPriorityController.instance) ExecutionPriorityController.instance = new ExecutionPriorityController();
    return ExecutionPriorityController.instance;
  }

  getWeight(priority: QueueWorkload['priority']): number {
    switch (priority) {
      case 'critical': return 10;
      case 'high': return 5;
      case 'medium': return 2;
      case 'low': return 1;
    }
  }
}

export class GPUResourceScheduler {
  private static instance: GPUResourceScheduler;
  private queuedWorkloads: QueueWorkload[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): GPUResourceScheduler {
    if (!GPUResourceScheduler.instance) {
      GPUResourceScheduler.instance = new GPUResourceScheduler();
    }
    return GPUResourceScheduler.instance;
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('edya4_gpu_resource_scheduler_queue');
      if (saved) {
        this.queuedWorkloads = JSON.parse(saved);
      } else {
        this.bootstrapQueue();
      }
    } catch (e) {
      this.bootstrapQueue();
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('edya4_gpu_resource_scheduler_queue', JSON.stringify(this.queuedWorkloads));
    } catch (e) {
      console.error('Failed to save scheduler queue', e);
    }
  }

  private bootstrapQueue() {
    this.queuedWorkloads = [
      { id: 'wq-001', agentId: 'ag-01', taskDescription: 'Optimizing infrastructure database queries', priority: 'medium', assignedCpuOrGpuNode: 'gpu-dgx-01', requiredVramGb: 40, submittedAt: new Date().toISOString() },
      { id: 'wq-002', agentId: 'ag-02', taskDescription: 'Running architectural risk simulation', priority: 'high', assignedCpuOrGpuNode: 'gpu-runpod-01', requiredVramGb: 24, submittedAt: new Date().toISOString() },
      { id: 'wq-003', agentId: 'ag-03', taskDescription: 'Auditing security clearance levels', priority: 'critical', assignedCpuOrGpuNode: 'gpu-dgx-01', requiredVramGb: 80, submittedAt: new Date().toISOString() }
    ];
    this.saveToStorage();
  }

  getQueue(): QueueWorkload[] {
    return this.queuedWorkloads;
  }

  submitWorkload(workload: QueueWorkload) {
    this.queuedWorkloads.push(workload);
    this.saveToStorage();
  }

  dequeueWorkload(id: string) {
    this.queuedWorkloads = this.queuedWorkloads.filter(w => w.id !== id);
    this.saveToStorage();
  }

  allocateGPUForAgent(agentId: string, gpuPoolId: string, memoryMb: number) {
    const existing = this.queuedWorkloads.find(w => w.agentId === agentId);
    const registry = ExtensibleAgentRegistry.getInstance();
    const agent = registry.getAgents().find(a => a.id === agentId);
    const agentName = agent ? agent.name : agentId;
    const vramGb = Math.round((memoryMb / 1024) * 10) / 10;

    if (existing) {
      existing.assignedCpuOrGpuNode = gpuPoolId;
      existing.requiredVramGb = vramGb;
    } else {
      this.queuedWorkloads.push({
        id: `wq-${Math.round(Math.random() * 899 + 100)}`,
        agentId,
        taskDescription: `Active system thread orchestration for ${agentName}`,
        priority: 'high',
        assignedCpuOrGpuNode: gpuPoolId,
        requiredVramGb: vramGb,
        submittedAt: new Date().toISOString()
      });
    }
    this.saveToStorage();
  }
}

// ----------------------------------------------------
// 3. RUNTIME COST GOVERNANCE
// ----------------------------------------------------
export interface CostCapState {
  monthlyCapUsd: number;
  spentThisMonthUsd: number;
  tokenCeilingThousands: number;
  tokensConsumedThousands: number;
  policyType: 'local-first' | 'cloud-escalation' | 'balanced' | 'budget-capped';
}

export class TokenBudgetManager {
  private static instance: TokenBudgetManager;
  private state: CostCapState = {
    monthlyCapUsd: 1500.00,
    spentThisMonthUsd: 342.12,
    tokenCeilingThousands: 500000,
    tokensConsumedThousands: 124500,
    policyType: 'cloud-escalation'
  };

  static getInstance(): TokenBudgetManager {
    if (!TokenBudgetManager.instance) TokenBudgetManager.instance = new TokenBudgetManager();
    return TokenBudgetManager.instance;
  }

  getState() {
    return this.state;
  }

  recordUsage(tokens: number, estimatedCostUsd: number) {
    this.state.tokensConsumedThousands += Math.round(tokens / 1000);
    this.state.spentThisMonthUsd += estimatedCostUsd;
  }

  updateState(patches: Partial<CostCapState>) {
    Object.assign(this.state, patches);
  }
}

export class ProviderCostPolicy {
  private static instance: ProviderCostPolicy;
  private relativeCosts: Record<string, number> = {
    'deepseek': 0.002, // $ per 1M tokens
    'p1': 0.015,
    'p2': 0.010,
    'nim-nvidia': 0.0005,
    'p3': 0.0 // Free (local Ollama)
  };

  static getInstance(): ProviderCostPolicy {
    if (!ProviderCostPolicy.instance) ProviderCostPolicy.instance = new ProviderCostPolicy();
    return ProviderCostPolicy.instance;
  }

  getCostPerMillion(providerId: string): number {
    return this.relativeCosts[providerId] !== undefined ? this.relativeCosts[providerId] : 0.0015;
  }
}

export class SmartRoutingEconomics {
  private static instance: SmartRoutingEconomics;

  static getInstance(): SmartRoutingEconomics {
    if (!SmartRoutingEconomics.instance) SmartRoutingEconomics.instance = new SmartRoutingEconomics();
    return SmartRoutingEconomics.instance;
  }

  assessEconomicAction(taskLength: number, selectedProvider: string): {
    action: 'allowed' | 'escalate' | 'downgrade' | 'blocked';
    reason: string;
  } {
    const budget = TokenBudgetManager.getInstance().getState();
    if (budget.spentThisMonthUsd >= budget.monthlyCapUsd) {
      return { action: 'blocked', reason: 'Monthly Provider Spending Cap exceeded. Locking Cloud interfaces.' };
    }

    if (budget.tokensConsumedThousands >= budget.tokenCeilingThousands) {
      return { action: 'downgrade', reason: 'High-Volume Token budget exhausted. Downgrading to lightweight local edge (Ollama).' };
    }

    if (selectedProvider === 'p1' && taskLength < 100) {
      return { action: 'downgrade', reason: 'Simple brief task assigned to Claude-3.5. Automatically routing to local Gemma resource for cost efficiency.' };
    }

    if (selectedProvider === 'p3' && taskLength > 10000) {
      return { action: 'escalate', reason: 'Heavy input context payload. Escalating from local node up to Claude/GPT enterprise sandbox.' };
    }

    return { action: 'allowed', reason: 'Economics model validated successfully.' };
  }
}

// ----------------------------------------------------
// 4. AGENT PERMISSION GOVERNANCE
// ----------------------------------------------------
export interface ScopedExecutionPolicy {
  agentId: string;
  allowedScopes: string[]; // 'workspace-scoped', 'runtime-scoped', 'secrets-access', 'infra-mutation', 'db-mutation'
  temporaryEscalationUntil?: string | null;
  humanApprovalRequired: boolean;
}

export class AgentPermissionMatrix {
  private static instance: AgentPermissionMatrix;
  private policies: Record<string, ScopedExecutionPolicy> = {};

  private constructor() {
    this.bootstrapMatrix();
  }

  static getInstance(): AgentPermissionMatrix {
    if (!AgentPermissionMatrix.instance) {
      AgentPermissionMatrix.instance = new AgentPermissionMatrix();
    }
    return AgentPermissionMatrix.instance;
  }

  private bootstrapMatrix() {
    this.policies = {
      'ag-01': { agentId: 'ag-01', allowedScopes: ['workspace-scoped', 'runtime-scoped'], humanApprovalRequired: false },
      'ag-02': { agentId: 'ag-02', allowedScopes: ['workspace-scoped'], humanApprovalRequired: true },
      'ag-03': { agentId: 'ag-03', allowedScopes: ['workspace-scoped', 'runtime-scoped', 'secrets-access', 'infra-mutation'], humanApprovalRequired: true }
    };
  }

  getPolicy(agentId: string): ScopedExecutionPolicy {
    if (!this.policies[agentId]) {
      this.policies[agentId] = {
        agentId,
        allowedScopes: ['workspace-scoped'],
        humanApprovalRequired: true
      };
    }
    return this.policies[agentId];
  }

  updatePolicy(agentId: string, patches: Partial<ScopedExecutionPolicy>) {
    this.policies[agentId] = {
      ...this.getPolicy(agentId),
      ...patches
    };
  }

  escalateTemporarily(agentId: string, scope: string, minutes: number) {
    const policy = this.getPolicy(agentId);
    if (!policy.allowedScopes.includes(scope)) {
      policy.allowedScopes.push(scope);
    }
    policy.temporaryEscalationUntil = new Date(Date.now() + minutes * 60000).toISOString();
  }
}

// ----------------------------------------------------
// 5. SANDBOX EXECUTION TIERS
// ----------------------------------------------------
export interface SandboxInstance {
  id: string;
  name: string;
  laneType: 'isolated' | 'ephemeral' | 'privileged' | 'experimental';
  activeConnectorCount: number;
  status: 'Running' | 'Terminated' | 'Quarantined';
  maxLifetimeSec: number;
  lifetimeRemainingSec: number;
}

export class SandboxIsolationManager {
  private static instance: SandboxIsolationManager;
  private sandboxes: SandboxInstance[] = [];

  private constructor() {
    this.bootstrapSandboxes();
  }

  static getInstance(): SandboxIsolationManager {
    if (!SandboxIsolationManager.instance) {
      SandboxIsolationManager.instance = new SandboxIsolationManager();
    }
    return SandboxIsolationManager.instance;
  }

  private bootstrapSandboxes() {
    this.sandboxes = [
      { id: 'sb-001', name: 'Isolated Safe Sandbox A', laneType: 'isolated', activeConnectorCount: 0, status: 'Running', maxLifetimeSec: 3600, lifetimeRemainingSec: 2450 },
      { id: 'sb-002', name: 'Experimental Shell Executor Lane', laneType: 'experimental', activeConnectorCount: 2, status: 'Quarantined', maxLifetimeSec: 1800, lifetimeRemainingSec: 0 },
      { id: 'sb-003', name: 'Temporary Deployment Engine Slot', laneType: 'ephemeral', activeConnectorCount: 4, status: 'Running', maxLifetimeSec: 7200, lifetimeRemainingSec: 6100 }
    ];
  }

  getSandboxes(): SandboxInstance[] {
    return this.sandboxes;
  }

  spawnSandbox(laneType: SandboxInstance['laneType']): SandboxInstance {
    const newSb: SandboxInstance = {
      id: `sb-${Math.round(Math.random() * 899 + 100)}`,
      name: `Dynamic ${laneType.toUpperCase()} Sandbox Host`,
      laneType,
      activeConnectorCount: 0,
      status: 'Running',
      maxLifetimeSec: 3600,
      lifetimeRemainingSec: 3600
    };
    this.sandboxes.push(newSb);
    return newSb;
  }

  terminateSandbox(id: string) {
    this.sandboxes = this.sandboxes.filter(s => s.id !== id);
  }
}

// ----------------------------------------------------
// 7. RUNTIME MEMORY GRAPH
// ----------------------------------------------------
export interface ContextNode {
  id: string;
  title: string;
  domain: string;
  content: string;
  timestamp: string;
}

export interface MemoryRelationship {
  sourceId: string;
  targetId: string;
  relationType: 'inherited_context' | 'tool_dependency' | 'failover_link' | 'semantic_ref';
}

export class RuntimeMemoryGraph {
  private static instance: RuntimeMemoryGraph;
  private memoryNodes: ContextNode[] = [];
  private relationships: MemoryRelationship[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): RuntimeMemoryGraph {
    if (!RuntimeMemoryGraph.instance) {
      RuntimeMemoryGraph.instance = new RuntimeMemoryGraph();
    }
    return RuntimeMemoryGraph.instance;
  }

  private loadFromStorage() {
    try {
      const storedNodes = localStorage.getItem('edya4_runtime_memory_nodes');
      const storedRels = localStorage.getItem('edya4_runtime_memory_relationships');
      if (storedNodes && storedRels) {
        this.memoryNodes = JSON.parse(storedNodes);
        this.relationships = JSON.parse(storedRels);
      } else {
        this.bootstrapMemory();
      }
    } catch (e) {
      this.bootstrapMemory();
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('edya4_runtime_memory_nodes', JSON.stringify(this.memoryNodes));
      localStorage.setItem('edya4_runtime_memory_relationships', JSON.stringify(this.relationships));
    } catch (e) {
      console.error('Failed to save memory graph', e);
    }
  }

  private bootstrapMemory() {
    this.memoryNodes = [
      { id: 'mem-01', title: 'Infra DB Migration Complete', domain: 'Database Governance', content: 'Database migration scripts ran successfully, upgrading primary tables to v4 schemas.', timestamp: new Date().toISOString() },
      { id: 'mem-02', title: 'AI Safety Rules Pinned', domain: 'AI Infrastructure', content: 'Pinned system instruction sets to forbid generation of malicious scripts or unsafe code loops.', timestamp: new Date().toISOString() },
      { id: 'mem-03', title: 'Primary Portal Live Check', domain: 'Release Assurance', content: 'Live router validated. All internal nodes respond within standard SLA limits.', timestamp: new Date().toISOString() }
    ];

    this.relationships = [
      { sourceId: 'mem-01', targetId: 'mem-03', relationType: 'inherited_context' },
      { sourceId: 'mem-02', targetId: 'mem-01', relationType: 'tool_dependency' }
    ];
    this.saveToStorage();
  }

  getMemoryNodes() {
    return this.memoryNodes;
  }

  getRelationships() {
    return this.relationships;
  }

  addMemoryNode(title: string, domain: string, content: string) {
    const newNode: ContextNode = {
      id: `mem-${Math.round(Math.random() * 899 + 100)}`,
      title,
      domain,
      content,
      timestamp: new Date().toISOString()
    };
    this.memoryNodes.push(newNode);
    this.saveToStorage();
  }

  addRelationship(sourceId: string, targetId: string, relationType: MemoryRelationship['relationType']) {
    this.relationships.push({ sourceId, targetId, relationType });
    this.saveToStorage();
  }

  resetMemory() {
    this.memoryNodes = [];
    this.relationships = [];
    this.saveToStorage();
  }
}
