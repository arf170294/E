/**
 * EDYA MODEL CAPABILITY REGISTRY
 * Stores granular performance, strength, latency, cost, and tool capabilities 
 * of all model/runtime providers in the ecosystem.
 */

export interface ModelEngineCapabilities {
  codingStrength: number; // 0 - 100
  reasoningStrength: number; // 0 - 100
  latencyProfile: 'ultra-fast' | 'fast' | 'standard' | 'high-reasoning';
  contextLengthLimit: number; // in tokens
  multimodalSupport: boolean;
  toolCallingSupport: boolean;
  orchestrationSuitability: boolean;
  memoryRequirementsMb: number;
  throughputProfile: number; // tokens/second
  costProfile: 'budget' | 'standard' | 'premium';
  stabilityIndex: number; // 0.0 - 1.0 (uptime/success metric)
  gpuRequirementGb: number;
  averageLatencyMs: number;
}

export type ModelProviderType = 
  | 'nvidia' 
  | 'self-hosted' 
  | 'ollama' 
  | 'vllm' 
  | 'llama-cpp' 
  | 'legacy-disabled' 
  | 'openai' 
  | 'claude' 
  | 'blocked'
  | 'huggingface';

export type ModelLifecycleState =
  | 'Discovered'
  | 'Inspecting'
  | 'Benchmarking'
  | 'Probation'
  | 'Active'
  | 'Preferred'
  | 'Restricted'
  | 'Deprecated'
  | 'Offline';

export interface ModelBenchmarkScores {
  coding?: number;
  reasoning?: number;
  latency?: number;
  longContext?: number;
  orchestration?: number;
  structuredOutput?: number;
  lastTestedAt?: number;
}

export interface ModelTelemetryStats {
  successCount: number;
  failureCount: number;
  totalRequests: number;
  avgLatencyMs: number;
  hallucinationRatePct: number;
  consecutiveFailures: number;
}

export interface RegisteredModelProfile {
  modelId: string;
  name: string;
  provider: ModelProviderType;
  capabilities: ModelEngineCapabilities;
  isAvailableOffline: boolean;
  isCustomEdgeModel: boolean;
  // Dynamic Self-Evolving Fields
  lifecycleState?: ModelLifecycleState;
  benchmarks?: ModelBenchmarkScores;
  telemetry?: ModelTelemetryStats;
  promotionHistory?: { timestamp: number; from: ModelLifecycleState; to: ModelLifecycleState; reason: string }[];
  // Manual Overrides
  isPinned?: boolean;
  isDisabled?: boolean;
  scoreOverrides?: Partial<ModelEngineCapabilities>;
}

export class CapabilityRegistry {
  private static instance: CapabilityRegistry;
  private registry: Map<string, RegisteredModelProfile> = new Map();

  static getInstance(): CapabilityRegistry {
    if (!CapabilityRegistry.instance) {
      CapabilityRegistry.instance = new CapabilityRegistry();
    }
    return CapabilityRegistry.instance;
  }

  private constructor() {
    this.registerDefaultProfiles();
  }

  private registerDefaultProfiles() {
    // 1. DeepSeek Coder (Local Ollama / self-hosted first)
    this.registerModel({
      modelId: 'deepseek-coder-6.7b',
      name: 'DeepSeek Coder 6.7B',
      provider: 'ollama',
      isAvailableOffline: true,
      isCustomEdgeModel: true,
      lifecycleState: 'Active',
      capabilities: {
        codingStrength: 92,
        reasoningStrength: 80,
        latencyProfile: 'fast',
        contextLengthLimit: 16384,
        multimodalSupport: false,
        toolCallingSupport: true,
        orchestrationSuitability: true,
        memoryRequirementsMb: 3500,
        throughputProfile: 45,
        costProfile: 'budget',
        stabilityIndex: 0.98,
        gpuRequirementGb: 6,
        averageLatencyMs: 800
      },
      telemetry: { successCount: 120, failureCount: 2, totalRequests: 122, avgLatencyMs: 810, hallucinationRatePct: 4, consecutiveFailures: 0 }
    });

    // 2. Qwen 2.5 Coder 32B (vLLM / Nvidia Hybrid first)
    this.registerModel({
      modelId: 'qwen-2.5-coder-32b',
      name: 'Qwen 2.5 Coder 32B',
      provider: 'vllm',
      isAvailableOffline: false,
      isCustomEdgeModel: false,
      lifecycleState: 'Preferred',
      capabilities: {
        codingStrength: 96,
        reasoningStrength: 91,
        latencyProfile: 'standard',
        contextLengthLimit: 32768,
        multimodalSupport: false,
        toolCallingSupport: true,
        orchestrationSuitability: true,
        memoryRequirementsMb: 24000,
        throughputProfile: 35,
        costProfile: 'standard',
        stabilityIndex: 0.99,
        gpuRequirementGb: 24,
        averageLatencyMs: 1200
      },
      telemetry: { successCount: 310, failureCount: 3, totalRequests: 313, avgLatencyMs: 1220, hallucinationRatePct: 2, consecutiveFailures: 0 }
    });

    // 5. CodeLlama 34B Instruct
    this.registerModel({
      modelId: 'codellama-34b-instruct',
      name: 'CodeLlama 34B Instruct',
      provider: 'self-hosted',
      isAvailableOffline: true,
      isCustomEdgeModel: true,
      lifecycleState: 'Active',
      capabilities: {
        codingStrength: 86,
        reasoningStrength: 84,
        latencyProfile: 'standard',
        contextLengthLimit: 16384,
        multimodalSupport: false,
        toolCallingSupport: false,
        orchestrationSuitability: false,
        memoryRequirementsMb: 20000,
        throughputProfile: 20,
        costProfile: 'budget',
        stabilityIndex: 0.95,
        gpuRequirementGb: 16,
        averageLatencyMs: 1400
      },
      telemetry: { successCount: 50, failureCount: 3, totalRequests: 53, avgLatencyMs: 1450, hallucinationRatePct: 5, consecutiveFailures: 0 }
    });

    // 6. Gemma 2 9B (HuggingFace/Local)
    this.registerModel({
      modelId: 'gemma-2-9b-it',
      name: 'Gemma 2 9B It',
      provider: 'self-hosted',
      isAvailableOffline: true,
      isCustomEdgeModel: true,
      lifecycleState: 'Active',
      capabilities: {
        codingStrength: 78,
        reasoningStrength: 83,
        latencyProfile: 'ultra-fast',
        contextLengthLimit: 8192,
        multimodalSupport: false,
        toolCallingSupport: true,
        orchestrationSuitability: false,
        memoryRequirementsMb: 4800,
        throughputProfile: 50,
        costProfile: 'budget',
        stabilityIndex: 0.97,
        gpuRequirementGb: 8,
        averageLatencyMs: 400
      },
      telemetry: { successCount: 110, failureCount: 4, totalRequests: 114, avgLatencyMs: 430, hallucinationRatePct: 4, consecutiveFailures: 0 }
    });

    // 7. Llama 3.1 70B (Nvidia NIM)
    this.registerModel({
      modelId: 'meta/llama-3.1-70b-instruct',
      name: 'NVIDIA NeMo Llama 3.1 70B',
      provider: 'nvidia',
      isAvailableOffline: false,
      isCustomEdgeModel: false,
      lifecycleState: 'Active',
      capabilities: {
        codingStrength: 91,
        reasoningStrength: 93,
        latencyProfile: 'fast',
        contextLengthLimit: 131072,
        multimodalSupport: false,
        toolCallingSupport: true,
        orchestrationSuitability: true,
        memoryRequirementsMb: 500, // Remote API overhead
        throughputProfile: 40,
        costProfile: 'standard',
        stabilityIndex: 0.992,
        gpuRequirementGb: 0,
        averageLatencyMs: 900
      },
      telemetry: { successCount: 220, failureCount: 2, totalRequests: 222, avgLatencyMs: 915, hallucinationRatePct: 2, consecutiveFailures: 0 }
    });

    // 8. Claude 3.5 Sonnet (Enterprise representation)
    this.registerModel({
      modelId: 'claude-3-5-sonnet',
      name: 'Claude 3.5 Sonnet',
      provider: 'claude',
      isAvailableOffline: false,
      isCustomEdgeModel: false,
      lifecycleState: 'Preferred',
      capabilities: {
        codingStrength: 98,
        reasoningStrength: 97,
        latencyProfile: 'standard',
        contextLengthLimit: 2000000,
        multimodalSupport: true,
        toolCallingSupport: true,
        orchestrationSuitability: true,
        memoryRequirementsMb: 64,
        throughputProfile: 30,
        costProfile: 'premium',
        stabilityIndex: 0.996,
        gpuRequirementGb: 0,
        averageLatencyMs: 1500
      },
      telemetry: { successCount: 512, failureCount: 1, totalRequests: 513, avgLatencyMs: 1480, hallucinationRatePct: 1, consecutiveFailures: 0 }
    });
  }

  registerModel(profile: RegisteredModelProfile) {
    if (!profile.lifecycleState) {
      profile.lifecycleState = 'Discovered';
    }
    if (!profile.telemetry) {
      profile.telemetry = { successCount: 0, failureCount: 0, totalRequests: 0, avgLatencyMs: profile.capabilities.averageLatencyMs, hallucinationRatePct: 0, consecutiveFailures: 0 };
    }
    if (!profile.benchmarks) {
      profile.benchmarks = {};
    }
    if (!profile.promotionHistory) {
      profile.promotionHistory = [];
    }
    this.registry.set(profile.modelId, profile);
  }

  registerProfile(profile: RegisteredModelProfile) {
    this.registerModel(profile);
  }

  updateLifecycleState(modelId: string, state: ModelLifecycleState, reason: string) {
    const model = this.registry.get(modelId);
    if (model) {
      const oldState = model.lifecycleState || 'Discovered';
      model.lifecycleState = state;
      model.promotionHistory?.push({
        timestamp: Date.now(),
        from: oldState,
        to: state,
        reason
      });
    }
  }

  updateBenchmarks(modelId: string, benchmarks: ModelBenchmarkScores) {
    const model = this.registry.get(modelId);
    if (model) {
      model.benchmarks = { ...model.benchmarks, ...benchmarks, lastTestedAt: Date.now() };
    }
  }

  updateTelemetry(modelId: string, success: boolean, latencyMs: number, hallucinated: boolean = false) {
    const model = this.registry.get(modelId);
    if (model && model.telemetry) {
      const t = model.telemetry;
      t.totalRequests += 1;
      if (success) {
        t.successCount += 1;
        t.consecutiveFailures = 0;
      } else {
        t.failureCount += 1;
        t.consecutiveFailures += 1;
      }
      // running average for latency
      t.avgLatencyMs = Math.round((t.avgLatencyMs * (t.totalRequests - 1) + latencyMs) / t.totalRequests);
      
      // running average hallucination rate
      const prevHal = t.hallucinationRatePct * (t.totalRequests - 1);
      t.hallucinationRatePct = Math.round((prevHal + (hallucinated ? 100 : 0)) / t.totalRequests);
    }
  }

  getModels(): RegisteredModelProfile[] {
    return Array.from(this.registry.values());
  }

  getModel(modelId: string): RegisteredModelProfile | undefined {
    return this.registry.get(modelId);
  }
}
