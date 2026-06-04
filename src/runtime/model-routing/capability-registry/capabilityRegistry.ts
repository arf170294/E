/**
 * MODEL CAPABILITY REGISTRY
 * Manages standard LLMs, their specific model boundaries,
 * latency patterns, memory boundaries, and governance limits.
 */

export type ModelCapability =
  | 'reasoning'
  | 'coding'
  | 'frontend-generation'
  | 'backend-generation'
  | 'debugging'
  | 'simulation'
  | 'vision-understanding'
  | 'multimodal-capability'
  | 'orchestration-reasoning'
  | 'low-latency-inference'
  | 'local-offline-support'
  | 'long-context-support'
  | 'speech-to-text'
  | 'speech_to_text'
  | 'text-to-speech'
  | 'image-generation'
  | 'image_generation'
  | 'ocr'
  | 'embeddings'
  | 'classification'
  | 'translation';

export interface ModelProfile {
  modelId: string;
  name: string;
  provider: 'external' | 'nvidia' | 'ollama' | 'huggingface' | 'vllm' | 'custom-edge';
  capabilities: ModelCapability[];
  averageLatencyMs: number;
  memoryUsageMb: number;
  gpuRequirementGb: number;
  maxContextTokens: number;
  runtimeCostIndex: number; // 1 (low) - 10 (high)
  governanceApproval: 'approved' | 'conditional' | 'vetoed';
  providerAvailability: 'active' | 'inactive';
  environmentCompatibility: 'cloud' | 'local' | 'hybrid';
}

export interface AgentRoutingRequirements {
  requiredCapabilities: ModelCapability[];
  preferredProvider?: ModelProfile['provider'];
  maxAcceptableLatencyMs?: number;
  allowLocalOffline?: boolean;
}

export class ModelCapabilityRegistry {
  private static instance: ModelCapabilityRegistry;
  private models: Map<string, ModelProfile> = new Map();
  private agentNeeds: Map<string, AgentRoutingRequirements> = new Map();

  private constructor() {
    this.bootstrapModels();
    this.bootstrapAgentRequirements();
  }

  static getInstance(): ModelCapabilityRegistry {
    if (!ModelCapabilityRegistry.instance) {
      ModelCapabilityRegistry.instance = new ModelCapabilityRegistry();
    }
    return ModelCapabilityRegistry.instance;
  }

  private bootstrapModels() {
    this.models.set('deepseek-coder-6.7b', {
      modelId: 'deepseek-coder-6.7b',
      name: 'DeepSeek Coder 6.7B (Local Ollama)',
      provider: 'ollama',
      capabilities: [
        'coding',
        'backend-generation',
        'local-offline-support',
        'low-latency-inference'
      ],
      averageLatencyMs: 1150,
      memoryUsageMb: 3500,
      gpuRequirementGb: 6,
      maxContextTokens: 16384,
      runtimeCostIndex: 1,
      governanceApproval: 'approved',
      providerAvailability: 'active',
      environmentCompatibility: 'local'
    });

    this.models.set('qwen-2.5-coder-32b', {
      modelId: 'qwen-2.5-coder-32b',
      name: 'Qwen 2.5 Coder 32B (vLLM)',
      provider: 'vllm',
      capabilities: [
        'coding',
        'reasoning',
        'frontend-generation',
        'backend-generation',
        'debugging'
      ],
      averageLatencyMs: 1450,
      memoryUsageMb: 24000,
      gpuRequirementGb: 24,
      maxContextTokens: 32768,
      runtimeCostIndex: 5,
      governanceApproval: 'approved',
      providerAvailability: 'active',
      environmentCompatibility: 'hybrid'
    });

    this.models.set('gemma-2-9b-it', {
      modelId: 'gemma-2-9b-it',
      name: 'Gemma 2 9B (HuggingFace)',
      provider: 'huggingface',
      capabilities: [
        'reasoning',
        'debugging',
        'local-offline-support',
        'simulation'
      ],
      averageLatencyMs: 1600,
      memoryUsageMb: 4800,
      gpuRequirementGb: 8,
      maxContextTokens: 8192,
      runtimeCostIndex: 3,
      governanceApproval: 'approved',
      providerAvailability: 'active',
      environmentCompatibility: 'local'
    });

    this.models.set('react-agent-v2-fine-tuned', {
      modelId: 'react-agent-v2-fine-tuned',
      name: 'Vite-React Specialist fine-tune (vLLM)',
      provider: 'vllm',
      capabilities: [
        'coding',
        'frontend-generation',
        'debugging'
      ],
      averageLatencyMs: 950,
      memoryUsageMb: 12000,
      gpuRequirementGb: 12,
      maxContextTokens: 16384,
      runtimeCostIndex: 4,
      governanceApproval: 'approved',
      providerAvailability: 'active',
      environmentCompatibility: 'hybrid'
    });

    this.models.set('codegen-debug-qa-model', {
      modelId: 'codegen-debug-qa-model',
      name: 'Acyclic Logic Debugger (Nvidia GPU Link)',
      provider: 'nvidia',
      capabilities: [
        'debugging',
        'simulation',
        'low-latency-inference'
      ],
      averageLatencyMs: 800,
      memoryUsageMb: 8000,
      gpuRequirementGb: 8,
      maxContextTokens: 32768,
      runtimeCostIndex: 4,
      governanceApproval: 'approved',
      providerAvailability: 'active',
      environmentCompatibility: 'cloud'
    });
  }

  private bootstrapAgentRequirements() {
    this.agentNeeds.set('planner-agent', {
      requiredCapabilities: ['reasoning', 'orchestration-reasoning', 'long-context-support'],
      preferredProvider: 'nvidia',
      maxAcceptableLatencyMs: 3000
    });

    this.agentNeeds.set('frontend-agent', {
      requiredCapabilities: ['frontend-generation', 'coding'],
      preferredProvider: 'vllm',
      maxAcceptableLatencyMs: 2000
    });

    this.agentNeeds.set('backend-agent', {
      requiredCapabilities: ['backend-generation', 'coding'],
      preferredProvider: 'ollama',
      maxAcceptableLatencyMs: 2500
    });

    this.agentNeeds.set('database-agent', {
      requiredCapabilities: ['coding', 'reasoning'],
      maxAcceptableLatencyMs: 2500
    });

    this.agentNeeds.set('validation-agent', {
      requiredCapabilities: ['debugging', 'simulation'],
      preferredProvider: 'nvidia',
      maxAcceptableLatencyMs: 1500
    });

    this.agentNeeds.set('governance-agent', {
      requiredCapabilities: ['reasoning', 'local-offline-support'],
      allowLocalOffline: true
    });

    this.agentNeeds.set('synthesis-agent', {
      requiredCapabilities: ['coding', 'orchestration-reasoning'],
      maxAcceptableLatencyMs: 3000
    });

    this.agentNeeds.set('qa-agent', {
      requiredCapabilities: ['simulation', 'debugging'],
      maxAcceptableLatencyMs: 2500
    });

    this.agentNeeds.set('reviewer-agent', {
      requiredCapabilities: ['reasoning', 'coding'],
      maxAcceptableLatencyMs: 3000
    });

    this.agentNeeds.set('devops-agent', {
      requiredCapabilities: ['reasoning'],
      maxAcceptableLatencyMs: 3000
    });

    this.agentNeeds.set('researcher-agent', {
      requiredCapabilities: ['coding'],
      maxAcceptableLatencyMs: 1500
    });
  }

  // Register or update custom future models
  registerModel(profile: ModelProfile) {
    this.models.set(profile.modelId, profile);
  }

  registerProfile(profile: ModelProfile) {
    this.registerModel(profile);
  }

  // Dynamic automatic register of future agents capability profiles
  registerAgentRequirements(agentId: string, requirements: AgentRoutingRequirements) {
    this.agentNeeds.set(agentId, {
      ...requirements
    });
  }

  getModels(): ModelProfile[] {
    return Array.from(this.models.values());
  }

  getModel(modelId: string): ModelProfile | undefined {
    return this.models.get(modelId);
  }

  getAgentRequirements(agentId: string): AgentRoutingRequirements | undefined {
    return this.agentNeeds.get(agentId);
  }

  getAgentNeedsList() {
    return Array.from(this.agentNeeds.entries()).map(([agentId, reqs]) => ({
      agentId,
      ...reqs
    }));
  }
}
