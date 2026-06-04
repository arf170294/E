// EDYA Distributed Self-Hosted Model Routing & Virtual Topology Manager
import { ExtensibleAgentRegistry, DynamicAgent } from '../../agents/diagnostics/agentRegistry';

export interface StorageNode {
  id: string;
  name: string;
  type: 'local_nas' | 'cloudflare_r2' | 'wasabi' | 'minio' | 'self_hosted_artifact';
  endpoint: string;
  capacityGb: number;
  usedGb: number;
  status: 'Online' | 'Offline' | 'Syncing';
  syncStrategy: 'on_demand' | 'pre_warm' | 'lazy_streaming';
  replicationPolicy: 'none' | 'intra_cluster' | 'geo_distributed';
  cachedModelIds: string[];
}

export interface GPUExecutionNode {
  id: string;
  name: string;
  type: 'rtx_workstation' | 'lambda_labs_node' | 'runpod_instance' | 'vast_ai_spot' | 'nvidia_dgx_cluster' | 'kubernetes_gpu_pool';
  provider: string;
  acceleratorType: string; // e.g. "H100 80GB SXM5", "RTX 4090 24GB"
  vramTotalGb: number;
  vramUsedGb: number;
  status: 'Idle' | 'Executing' | 'Warming' | 'High_Load' | 'Draining';
  maxConcurrency: number;
  activeWorkloads: number;
  temperatureCelsius: number;
  powerDrawWatts: number;
}

export interface RegisteredArtifact {
  id: string;
  name: string; // e.g. "DeepSeek-V3", "Qwen-2.5-72B-Instruct-GGUF"
  format: 'GGUF' | 'safetensors' | 'HuggingFace_Repo' | 'vLLM_Endpoint' | 'Ollama_Tag' | 'NIM_Container';
  sizeGb: number;
  vramRequiredGb: number;
  parentStorageNodeId: string;
  activeExecutionNodeId?: string;
  reasoningScore: number; // 0-100 rating
  codingScore: number; // 0-100 rating
  unloadingPolicy: 'keep_warm' | 'immediate_evict' | 'lru_cached';
}

export interface RuntimeTopologyLink {
  agentId: string;
  artifactId: string;
  storageNodeId: string;
  gpuExecutionNodeId: string;
  latencyMs: number;
  isCustomOverride: boolean;
}

export class LocalModelRegistry {
  private static instance: LocalModelRegistry;
  private artifacts: RegisteredArtifact[] = [];

  private constructor() {
    this.bootstrapArtifacts();
  }

  static getInstance(): LocalModelRegistry {
    if (!LocalModelRegistry.instance) {
      LocalModelRegistry.instance = new LocalModelRegistry();
    }
    return LocalModelRegistry.instance;
  }

  private bootstrapArtifacts() {
    this.artifacts = [
      { id: 'art-deepseek-v3', name: 'deepseek-ai/deepseek-v3', format: 'NIM_Container', sizeGb: 140, vramRequiredGb: 80, parentStorageNodeId: 'store-nas-01', activeExecutionNodeId: 'gpu-dgx-01', reasoningScore: 98, codingScore: 99, unloadingPolicy: 'keep_warm' },
      { id: 'art-qwen-72b', name: 'qwen/qwen2.5-72b-instruct', format: 'HuggingFace_Repo', sizeGb: 72, vramRequiredGb: 48, parentStorageNodeId: 'store-r2-01', activeExecutionNodeId: 'gpu-runpod-01', reasoningScore: 94, codingScore: 92, unloadingPolicy: 'lru_cached' },
      { id: 'art-llama-70b', name: 'meta/llama-3.1-70b-instruct', format: 'safetensors', sizeGb: 70, vramRequiredGb: 40, parentStorageNodeId: 'store-wasabi-01', activeExecutionNodeId: 'gpu-lambda-01', reasoningScore: 92, codingScore: 89, unloadingPolicy: 'lru_cached' },
      { id: 'art-mistral-large', name: 'mistralai/mistral-large-2-instruct', format: 'vLLM_Endpoint', sizeGb: 123, vramRequiredGb: 64, parentStorageNodeId: 'store-minio-01', activeExecutionNodeId: 'gpu-kubernetes-01', reasoningScore: 93, codingScore: 88, unloadingPolicy: 'keep_warm' },
      { id: 'art-gemma-9b', name: 'custom-local/gemma-2-9b-it', format: 'GGUF', sizeGb: 9, vramRequiredGb: 8, parentStorageNodeId: 'store-local-disk', activeExecutionNodeId: 'gpu-rtx-4090', reasoningScore: 80, codingScore: 78, unloadingPolicy: 'immediate_evict' },
      { id: 'art-phi-3', name: 'microsoft/Phi-3-medium-128k-instruct', format: 'Ollama_Tag', sizeGb: 7, vramRequiredGb: 6, parentStorageNodeId: 'store-local-disk', activeExecutionNodeId: 'gpu-rtx-4090', reasoningScore: 76, codingScore: 75, unloadingPolicy: 'immediate_evict' }
    ];
  }

  getArtifacts(): RegisteredArtifact[] {
    return this.artifacts;
  }

  registerArtifact(artifact: RegisteredArtifact) {
    this.artifacts.push(artifact);
  }

  removeArtifact(id: string) {
    this.artifacts = this.artifacts.filter(a => a.id !== id);
  }
}

export class SelfHostedStorageManager {
  private static instance: SelfHostedStorageManager;
  private storageNodes: StorageNode[] = [];

  private constructor() {
    this.bootstrapStorageNodes();
  }

  static getInstance(): SelfHostedStorageManager {
    if (!SelfHostedStorageManager.instance) {
      SelfHostedStorageManager.instance = new SelfHostedStorageManager();
    }
    return SelfHostedStorageManager.instance;
  }

  private bootstrapStorageNodes() {
    this.storageNodes = [
      { id: 'store-nas-01', name: 'Primary On-Prem NAS Cluster', type: 'local_nas', endpoint: 'nas.internal.edya.net/models', capacityGb: 40960, usedGb: 12288, status: 'Online', syncStrategy: 'pre_warm', replicationPolicy: 'intra_cluster', cachedModelIds: ['art-deepseek-v3'] },
      { id: 'store-r2-01', name: 'Cloudflare R2 Distributed Edge', type: 'cloudflare_r2', endpoint: 'https://r2.edya.storage/models', capacityGb: 20480, usedGb: 5120, status: 'Online', syncStrategy: 'on_demand', replicationPolicy: 'geo_distributed', cachedModelIds: ['art-qwen-72b'] },
      { id: 'store-wasabi-01', name: 'Wasabi Cold Storage Host', type: 'wasabi', endpoint: 'https://s3.wasabisys.com/edya-cold', capacityGb: 10240, usedGb: 2048, status: 'Online', syncStrategy: 'lazy_streaming', replicationPolicy: 'none', cachedModelIds: ['art-llama-70b'] },
      { id: 'store-minio-01', name: 'MinIO Local S3 Sandbox', type: 'minio', endpoint: 'http://minio.local.edya:9000/main', capacityGb: 5120, usedGb: 1024, status: 'Online', syncStrategy: 'on_demand', replicationPolicy: 'intra_cluster', cachedModelIds: ['art-mistral-large'] },
      { id: 'store-local-disk', name: 'Local Machine NVMe Cache', type: 'self_hosted_artifact', endpoint: '/var/lib/edya/models', capacityGb: 2048, usedGb: 512, status: 'Online', syncStrategy: 'lazy_streaming', replicationPolicy: 'none', cachedModelIds: ['art-gemma-9b', 'art-phi-3'] }
    ];
  }

  getStorageNodes(): StorageNode[] {
    return this.storageNodes;
  }

  addStorageNode(node: StorageNode) {
    this.storageNodes.push(node);
  }
}

export class GPUExecutionRouter {
  private static instance: GPUExecutionRouter;
  private executionNodes: GPUExecutionNode[] = [];

  private constructor() {
    this.bootstrapExecutionNodes();
  }

  static getInstance(): GPUExecutionRouter {
    if (!GPUExecutionRouter.instance) {
      GPUExecutionRouter.instance = new GPUExecutionRouter();
    }
    return GPUExecutionRouter.instance;
  }

  private bootstrapExecutionNodes() {
    this.executionNodes = [
      { id: 'gpu-dgx-01', name: 'Enterprise DGX Cluster Enclave', type: 'nvidia_dgx_cluster', provider: 'DGX H100 Node 4', acceleratorType: '8x H100 80GB SXM5', vramTotalGb: 640, vramUsedGb: 140, status: 'Executing', maxConcurrency: 128, activeWorkloads: 14, temperatureCelsius: 62, powerDrawWatts: 4200 },
      { id: 'gpu-runpod-01', name: 'RunPod Spot Virtual Machine', type: 'runpod_instance', provider: 'RunPod.io', acceleratorType: '1x A100 80GB PCIe', vramTotalGb: 80, vramUsedGb: 48, status: 'Executing', maxConcurrency: 32, activeWorkloads: 3, temperatureCelsius: 68, powerDrawWatts: 310 },
      { id: 'gpu-lambda-01', name: 'Lambda Labs Dedicated Rig', type: 'lambda_labs_node', provider: 'Lambda Web', acceleratorType: '2x RTX 6000 Ada 48GB', vramTotalGb: 96, vramUsedGb: 40, status: 'Idle', maxConcurrency: 24, activeWorkloads: 0, temperatureCelsius: 58, powerDrawWatts: 180 },
      { id: 'gpu-kubernetes-01', name: 'Kubernetes vLLM Dynamic Worker Pool', type: 'kubernetes_gpu_pool', provider: 'Local K8s Enclave', acceleratorType: '4x L4 24GB', vramTotalGb: 96, vramUsedGb: 64, status: 'Warming', maxConcurrency: 48, activeWorkloads: 2, temperatureCelsius: 66, powerDrawWatts: 950 },
      { id: 'gpu-rtx-4090', name: 'Local Dev Workstation RTX Node', type: 'rtx_workstation', provider: 'Local GPU Bus', acceleratorType: '1x RTX 4090 24GB', vramTotalGb: 24, vramUsedGb: 14, status: 'High_Load', maxConcurrency: 8, activeWorkloads: 4, temperatureCelsius: 74, powerDrawWatts: 410 }
    ];
  }

  getExecutionNodes(): GPUExecutionNode[] {
    return this.executionNodes;
  }

  addExecutionNode(node: GPUExecutionNode) {
    this.executionNodes.push(node);
  }

  mutateGPUStats(id: string, patches: Partial<GPUExecutionNode>) {
    const node = this.executionNodes.find(n => n.id === id);
    if (node) {
      Object.assign(node, patches);
    }
  }
}

export class ModelArtifactManager {
  private static instance: ModelArtifactManager;

  static getInstance(): ModelArtifactManager {
    if (!ModelArtifactManager.instance) {
      ModelArtifactManager.instance = new ModelArtifactManager();
    }
    return ModelArtifactManager.instance;
  }

  autoSelectBestOSSModel(workloadType: 'reasoning' | 'coding' | 'conversational' | 'lightweight', maxVramConstraint = 80): RegisteredArtifact {
    const registry = LocalModelRegistry.getInstance();
    const artifacts = registry.getArtifacts().filter(art => art.vramRequiredGb <= maxVramConstraint);

    if (artifacts.length === 0) {
      // Fallback absolutely
      return registry.getArtifacts()[registry.getArtifacts().length - 1];
    }

    if (workloadType === 'coding') {
      return [...artifacts].sort((a, b) => b.codingScore - a.codingScore)[0];
    }
    if (workloadType === 'reasoning') {
      return [...artifacts].sort((a, b) => b.reasoningScore - a.reasoningScore)[0];
    }

    // Default sorting based on score balances
    return [...artifacts].sort((a, b) => (b.reasoningScore + b.codingScore) - (a.reasoningScore + a.codingScore))[0];
  }
}

export class DistributedRuntimeAllocator {
  private static instance: DistributedRuntimeAllocator;
  private links: RuntimeTopologyLink[] = [];

  private constructor() {
    this.rebuildLinks();
    ExtensibleAgentRegistry.getInstance().onChange(() => {
      this.rebuildLinks();
    });
  }

  static getInstance(): DistributedRuntimeAllocator {
    if (!DistributedRuntimeAllocator.instance) {
      DistributedRuntimeAllocator.instance = new DistributedRuntimeAllocator();
    }
    return DistributedRuntimeAllocator.instance;
  }

  public rebuildLinks() {
    // Dynamically rebuild physical and virtual links between Active Agents in registry and execution providers
    const agents = ExtensibleAgentRegistry.getInstance().getAgents();
    const artifacts = LocalModelRegistry.getInstance().getArtifacts();

    this.links = agents.map((agent, index) => {
      // Pick suitable artifact
      let matchingArtifact = artifacts.find(art => art.name.toLowerCase() === agent.modelRouting.selectedModel.toLowerCase()) || artifacts[index % artifacts.length];
      
      return {
        agentId: agent.id,
        artifactId: matchingArtifact.id,
        storageNodeId: matchingArtifact.parentStorageNodeId,
        gpuExecutionNodeId: matchingArtifact.activeExecutionNodeId || 'gpu-dgx-01',
        latencyMs: Math.round(matchingArtifact.vramRequiredGb * 2.5 + 45 + Math.random() * 20),
        isCustomOverride: false
      };
    });

    // Replay persistent overrides from RuntimeTopologyManager
    try {
      const topoMgr = RuntimeTopologyManager.getInstance();
      const overrides = topoMgr.getOverrides();
      Object.entries(overrides).forEach(([agentId, override]) => {
        const link = this.links.find(l => l.agentId === agentId);
        if (link) {
          link.artifactId = override.modelId;
          link.storageNodeId = override.storageNodeId;
          link.gpuExecutionNodeId = override.executionNodeId;
          link.isCustomOverride = true;
          link.latencyMs = Math.round(15 + Math.random() * 10);
        } else {
          this.links.push({
            agentId,
            artifactId: override.modelId,
            storageNodeId: override.storageNodeId,
            gpuExecutionNodeId: override.executionNodeId,
            latencyMs: 25,
            isCustomOverride: true
          });
        }
      });
    } catch (e) {
      // Ignore initialization sequence race conditions
    }
  }

  getLinks(): RuntimeTopologyLink[] {
    return this.links;
  }

  overrideLink(agentId: string, modelId: string, storageNodeId: string, executionNodeId: string) {
    const existing = this.links.find(l => l.agentId === agentId);
    if (existing) {
      existing.artifactId = modelId;
      existing.storageNodeId = storageNodeId;
      existing.gpuExecutionNodeId = executionNodeId;
      existing.isCustomOverride = true;
      existing.latencyMs = Math.round(15 + Math.random() * 25); // Faster dedicated locked path
    } else {
      this.links.push({
        agentId,
        artifactId: modelId,
        storageNodeId,
        gpuExecutionNodeId: executionNodeId,
        latencyMs: 35,
        isCustomOverride: true
      });
    }
  }

  disableOverride(agentId: string) {
    const existing = this.links.find(l => l.agentId === agentId);
    if (existing) {
      existing.isCustomOverride = false;
      this.rebuildLinks();
    }
  }
}

export class RuntimeProviderTopology {
  private static instance: RuntimeProviderTopology;

  static getInstance(): RuntimeProviderTopology {
    if (!RuntimeProviderTopology.instance) {
      RuntimeProviderTopology.instance = new RuntimeProviderTopology();
    }
    return RuntimeProviderTopology.instance;
  }

  getTopologyOverview() {
    const storageManager = SelfHostedStorageManager.getInstance();
    const gpuRouter = GPUExecutionRouter.getInstance();
    const modelRegistry = LocalModelRegistry.getInstance();
    const allocator = DistributedRuntimeAllocator.getInstance();

    return {
      storageNodes: storageManager.getStorageNodes(),
      gpuNodes: gpuRouter.getExecutionNodes(),
      artifacts: modelRegistry.getArtifacts(),
      links: allocator.getLinks()
    };
  }
}

// ----------------------------------------------------
// RUNTIME TOPOLOGY MANAGER AUTHORITY (PERSISTABLE)
// ----------------------------------------------------
export class RuntimeTopologyManager {
  private static instance: RuntimeTopologyManager;
  private overrides: Record<string, { modelId: string; storageNodeId: string; executionNodeId: string }> = {};

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): RuntimeTopologyManager {
    if (!RuntimeTopologyManager.instance) {
      RuntimeTopologyManager.instance = new RuntimeTopologyManager();
    }
    return RuntimeTopologyManager.instance;
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('edya4_runtime_topology_overrides');
      if (saved) {
        this.overrides = JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load RuntimeTopologyManager overrides', e);
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('edya4_runtime_topology_overrides', JSON.stringify(this.overrides));
    } catch (e) {
      console.error('Failed to save RuntimeTopologyManager overrides', e);
    }
  }

  getOverrides() {
    return this.overrides;
  }

  overrideLink(agentId: string, modelId: string, storageNodeId: string, executionNodeId: string) {
    this.overrides[agentId] = { modelId, storageNodeId, executionNodeId };
    this.saveToStorage();

    // Directly apply inside DistributedRuntimeAllocator
    DistributedRuntimeAllocator.getInstance().overrideLink(agentId, modelId, storageNodeId, executionNodeId);
  }

  disableOverride(agentId: string) {
    delete this.overrides[agentId];
    this.saveToStorage();
    DistributedRuntimeAllocator.getInstance().disableOverride(agentId);
  }
}
