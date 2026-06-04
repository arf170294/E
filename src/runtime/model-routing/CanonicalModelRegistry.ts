// EDYA Canonical Model Registry - Unified Model Information Service
import { RegisteredArtifact } from './distributedTopology';
import { ProviderRegistry } from '../../infrastructure/providers/providerRegistry';

export interface ModelCapabilitySpec {
  multimodal: boolean;
  toolCalling: boolean;
  embeddings: boolean;
  reasoning: boolean;
  codeGeneration: boolean;
  speechToText?: boolean;
  textToSpeech?: boolean;
  vision?: boolean;
  imageGeneration?: boolean;
}

export interface ModelMetadata {
  id: string; // e.g. "deepseek-v3", "deepseek-coder-33b-instruct"
  name: string;
  provider: string; // e.g. "DeepSeek", "Anthropic Claude", "OpenAI GPT", "vLLM", "Ollama", "NIM", "llama.cpp"
  quantization: 'none' | 'FP16' | 'INT16' | 'INT8' | 'INT4' | 'GGUF-Q4_K_M' | 'GGUF-Q8_0';
  vramRequiredGb: number;
  contextWindow: number; // in tokens
  tokenizer: string; // e.g. "cl100k_base", "Tiktoken"
  inferenceBackend: 'SaaS' | 'vLLM' | 'Ollama' | 'llama.cpp' | 'NIM';
  capabilities: ModelCapabilitySpec;
  runtimeCompatibility: string[]; // e.g. ["cloud_saas", "local_hardware", "edge_quarantine"]
}

export interface ModelDeployment {
  providerId: string; // e.g. 'huggingface-hub', 'ollama-local', 'vllm-enterprise', 'openai-cloud', 'claude-cloud', 'nvidia-nim'
  providerName: string; // e.g. 'Hugging Face Hub', 'Ollama', 'vLLM', 'OpenAI', 'Anthropic Claude', 'NVIDIA NIM'
  modelEndpointId: string; // Endpoint-specific model ID
  status: 'Active' | 'Offline' | 'Restricted' | 'Probation';
  latencyMs: number;
  costPerMillionTokens: number;
  executionType: 'Cloud' | 'Local';
}

export interface CanonicalModel {
  id: string; // e.g. 'llama-3.3-70b', 'deepseek-r1-14b', 'claude-3-5-sonnet'
  name: string;
  family: string; // e.g. 'Llama', 'DeepSeek', 'Claude', 'GPT'
  version: string; // e.g. '3.3', 'R1', '3.5', '4o'
  capabilities: ModelCapabilitySpec;
  deployments: ModelDeployment[];
}

export class CanonicalModelRegistry {
  private static instance: CanonicalModelRegistry;
  private models: Map<string, ModelMetadata> = new Map();
  private canonicalModels: Map<string, CanonicalModel> = new Map();
  private listeners: (() => void)[] = [];

  private constructor() {
    this.bootstrapRegistry();
    this.bootstrapCanonicalRegistry();
  }

  static getInstance(): CanonicalModelRegistry {
    if (!CanonicalModelRegistry.instance) {
      CanonicalModelRegistry.instance = new CanonicalModelRegistry();
    }
    return CanonicalModelRegistry.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  private bootstrapCanonicalRegistry() {
    this.canonicalModels.set('llama-3.3-70b', {
      id: 'llama-3.3-70b',
      name: 'Llama 3.3 70B Instruct',
      family: 'Llama',
      version: '3.3',
      capabilities: { multimodal: false, toolCalling: true, embeddings: true, reasoning: true, codeGeneration: true, vision: false },
      deployments: [
        { providerId: 'nvidia-nim', providerName: 'NVIDIA NIM', modelEndpointId: 'nvidia/llama3-70b-instruct-nim', status: 'Active', latencyMs: 915, costPerMillionTokens: 0.90, executionType: 'Cloud' },
        { providerId: 'huggingface-hub', providerName: 'Hugging Face Hub', modelEndpointId: 'meta-llama/Llama-3-70b-instruct-vllm', status: 'Active', latencyMs: 1400, costPerMillionTokens: 0.0, executionType: 'Cloud' },
        { providerId: 'ollama-local', providerName: 'Ollama', modelEndpointId: 'llama3.1-8b-instruct', status: 'Active', latencyMs: 800, costPerMillionTokens: 0.0, executionType: 'Local' },
        { providerId: 'vllm-enterprise', providerName: 'vLLM', modelEndpointId: 'meta-llama/Llama-3-70b-instruct', status: 'Active', latencyMs: 1220, costPerMillionTokens: 0.0, executionType: 'Local' }
      ]
    });

    this.canonicalModels.set('deepseek-r1-14b', {
      id: 'deepseek-r1-14b',
      name: 'DeepSeek R1 Distill Qwen 14B',
      family: 'DeepSeek',
      version: 'R1',
      capabilities: { multimodal: false, toolCalling: true, embeddings: false, reasoning: true, codeGeneration: true, vision: false },
      deployments: [
        { providerId: 'huggingface-hub', providerName: 'Hugging Face Hub', modelEndpointId: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-14B', status: 'Active', latencyMs: 1100, costPerMillionTokens: 0.0, executionType: 'Cloud' },
        { providerId: 'nvidia-nim', providerName: 'NVIDIA NIM', modelEndpointId: 'deepseek-r1', status: 'Active', latencyMs: 800, costPerMillionTokens: 0.70, executionType: 'Cloud' }
      ]
    });

    this.canonicalModels.set('claude-3-5-sonnet', {
      id: 'claude-3-5-sonnet',
      name: 'Claude 3.5 Sonnet',
      family: 'Claude',
      version: '3.5',
      capabilities: { multimodal: true, toolCalling: true, embeddings: false, reasoning: true, codeGeneration: true, vision: true },
      deployments: [
        { providerId: 'claude-cloud', providerName: 'Anthropic Claude', modelEndpointId: 'claude-3-5-sonnet', status: 'Active', latencyMs: 1480, costPerMillionTokens: 3.00, executionType: 'Cloud' }
      ]
    });

    this.canonicalModels.set('gpt-4o', {
      id: 'gpt-4o',
      name: 'GPT-4o Multi-Modal',
      family: 'GPT',
      version: '4o',
      capabilities: { multimodal: true, toolCalling: true, embeddings: true, reasoning: false, codeGeneration: true, vision: true },
      deployments: [
        { providerId: 'openai-cloud', providerName: 'OpenAI GPT', modelEndpointId: 'gpt-4o', status: 'Active', latencyMs: 1100, costPerMillionTokens: 2.50, executionType: 'Cloud' }
      ]
    });
  }

  private bootstrapRegistry() {
    const defaultModels: ModelMetadata[] = [
      // Cloud providers (SaaS)
      {
        id: 'claude-3-5-sonnet',
        name: 'Claude 3.5 Sonnet',
        provider: 'Anthropic Claude',
        quantization: 'none',
        vramRequiredGb: 0,
        contextWindow: 200000,
        tokenizer: 'Claude-Tiktoken',
        inferenceBackend: 'SaaS',
        capabilities: { multimodal: true, toolCalling: true, embeddings: false, reasoning: true, codeGeneration: true },
        runtimeCompatibility: ['cloud_saas']
      },
      {
        id: 'gpt-4o',
        name: 'GPT-4o Multi-Modal',
        provider: 'OpenAI GPT',
        quantization: 'none',
        vramRequiredGb: 0,
        contextWindow: 128000,
        tokenizer: 'cl100k_base',
        inferenceBackend: 'SaaS',
        capabilities: { multimodal: true, toolCalling: true, embeddings: true, reasoning: false, codeGeneration: true },
        runtimeCompatibility: ['cloud_saas']
      },
      {
        id: 'o1-pro',
        name: 'o1-pro Super Reasoning',
        provider: 'OpenAI GPT',
        quantization: 'none',
        vramRequiredGb: 0,
        contextWindow: 128000,
        tokenizer: 'o1-cl100k',
        inferenceBackend: 'SaaS',
        capabilities: { multimodal: false, toolCalling: false, embeddings: false, reasoning: true, codeGeneration: true },
        runtimeCompatibility: ['cloud_saas']
      },
      {
        id: 'llama-3.1-8b-instant',
        name: 'Llama 3.1 8B Instant (Groq)',
        provider: 'Groq',
        quantization: 'none',
        vramRequiredGb: 0,
        contextWindow: 128000,
        tokenizer: 'Llama3_1_8b_tk',
        inferenceBackend: 'SaaS',
        capabilities: { multimodal: false, toolCalling: true, embeddings: true, reasoning: false, codeGeneration: true },
        runtimeCompatibility: ['cloud_saas']
      },

      // Self-Hosted / Local Models (vLLM, Ollama, NIM, llama.cpp)
      {
        id: 'deepseek-coder-33b-instruct',
        name: 'DeepSeek Coder V2 33B',
        provider: 'vLLM',
        quantization: 'FP16',
        vramRequiredGb: 66,
        contextWindow: 32000,
        tokenizer: 'LlamaTokenizer',
        inferenceBackend: 'vLLM',
        capabilities: { multimodal: false, toolCalling: true, embeddings: false, reasoning: false, codeGeneration: true },
        runtimeCompatibility: ['local_hardware']
      },
      {
        id: 'meta-llama/Llama-3-70b-instruct',
        name: 'Meta Llama 3 70B Instruct',
        provider: 'vLLM',
        quantization: 'INT8',
        vramRequiredGb: 70,
        contextWindow: 8192,
        tokenizer: 'Llama3Tokenizer',
        inferenceBackend: 'vLLM',
        capabilities: { multimodal: false, toolCalling: true, embeddings: true, reasoning: true, codeGeneration: true },
        runtimeCompatibility: ['local_hardware']
      },
      {
        id: 'llama3.1-8b-instruct',
        name: 'Llama 3.1 8B Instruct',
        provider: 'Ollama',
        quantization: 'INT4',
        vramRequiredGb: 6,
        contextWindow: 128000,
        tokenizer: 'Llama3_1_8b_tk',
        inferenceBackend: 'Ollama',
        capabilities: { multimodal: false, toolCalling: true, embeddings: true, reasoning: false, codeGeneration: true },
        runtimeCompatibility: ['local_hardware', 'edge_quarantine']
      },
      {
        id: 'mistral-7b-quantized.gguf',
        name: 'Mistral 7B Quantized',
        provider: 'llama.cpp',
        quantization: 'GGUF-Q4_K_M',
        vramRequiredGb: 4,
        contextWindow: 32000,
        tokenizer: 'MistralTokenizer',
        inferenceBackend: 'llama.cpp',
        capabilities: { multimodal: false, toolCalling: false, embeddings: false, reasoning: false, codeGeneration: true },
        runtimeCompatibility: ['local_hardware', 'edge_quarantine']
      },
      {
        id: 'nvidia/llama3-70b-instruct-nim',
        name: 'Llama3 70B NIM Enclave',
        provider: 'NVIDIA NIM',
        quantization: 'FP16',
        vramRequiredGb: 140,
        contextWindow: 16384,
        tokenizer: 'NIM-Llama-Custom',
        inferenceBackend: 'NIM',
        capabilities: { multimodal: false, toolCalling: true, embeddings: false, reasoning: true, codeGeneration: true },
        runtimeCompatibility: ['local_hardware']
      },
      {
        id: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-14B',
        name: 'DeepSeek R1 Distill Qwen 14B',
        provider: 'Hugging Face Hub',
        quantization: 'none',
        vramRequiredGb: 0,
        contextWindow: 32768,
        tokenizer: 'Qwen2Tokenizer',
        inferenceBackend: 'SaaS',
        capabilities: { multimodal: false, toolCalling: true, embeddings: false, reasoning: true, codeGeneration: true },
        runtimeCompatibility: ['cloud_saas']
      }
    ];

    defaultModels.forEach(m => this.models.set(m.id, m));
  }

  getModels(): ModelMetadata[] {
    return Array.from(this.models.values());
  }

  getModelById(id: string): ModelMetadata | undefined {
    return this.models.get(id);
  }

  registerModel(model: ModelMetadata) {
    this.models.set(model.id, model);
    this.notify();
  }

  deregisterModel(id: string) {
    if (this.models.has(id)) {
      this.models.delete(id);
      this.notify();
    }
  }

  getCompatibleModels(vramAvailGb: number, affinity: string): ModelMetadata[] {
    return this.getModels().filter(m => {
      // Cloud models require 0 VRAM locally
      const meetsVram = m.vramRequiredGb <= vramAvailGb || m.vramRequiredGb === 0;
      const meetsAffinity = m.runtimeCompatibility.includes(affinity);
      return meetsVram && meetsAffinity;
    });
  }

  // --- Canonical Model Registry Operations ---
  getCanonicalModels(): CanonicalModel[] {
    return Array.from(this.canonicalModels.values());
  }

  getCanonicalModelById(id: string): CanonicalModel | undefined {
    return this.canonicalModels.get(id);
  }

  registerCanonicalModel(model: CanonicalModel) {
    this.canonicalModels.set(model.id, model);
    this.notify();
  }

  deregisterCanonicalModel(id: string) {
    if (this.canonicalModels.has(id)) {
      this.canonicalModels.delete(id);
      this.notify();
    }
  }

  resolveOptimalDeployment(
    capability: keyof ModelCapabilitySpec,
    strategy: 'cost' | 'latency' | 'reliability' | 'balanced' = 'balanced'
  ): { canonicalModel: CanonicalModel; bestDeployment: ModelDeployment } | undefined {
    // Find canonical models with the requested capability
    const validModels = this.getCanonicalModels().filter(m => !!m.capabilities[capability]);
    if (validModels.length === 0) return undefined;

    let selectedModel: CanonicalModel | undefined;
    let selectedDeployment: ModelDeployment | undefined;

    // Search and select
    for (const model of validModels) {
      // Filter out offline/restricted deployments, verifying real provider online status and chat capability support
      const provReg = ProviderRegistry.getInstance();
      const EXECUTABLE_PROVIDER_IDS = [
        'nvidia-nim',
        'openai-cloud',
        'anthropic-cloud',
        'groq-cloud',
        'cerebras-cloud',
        'ollama-local',
        'vllm-enterprise',
        'llama-cpp'
      ];

      const availableDeps = model.deployments.filter(d => {
        const providerRecord = provReg.getProvider(d.providerId);
        const isProviderOnline = providerRecord ? providerRecord.status === 'online' : true;
        return d.status === 'Active' && isProviderOnline && EXECUTABLE_PROVIDER_IDS.includes(d.providerId);
      });
      if (availableDeps.length === 0) continue;

      let bestDep = availableDeps[0];
      for (const d of availableDeps) {
        if (strategy === 'cost') {
          if (d.costPerMillionTokens < bestDep.costPerMillionTokens) {
            bestDep = d;
          }
        } else if (strategy === 'latency') {
          if (d.latencyMs < bestDep.latencyMs) {
            bestDep = d;
          }
        } else {
          // Balanced strategy (default)
          // Weight both latency (normalized) and cost (normalized)
          const currentScore = bestDep.latencyMs + (bestDep.costPerMillionTokens * 200);
          const opponentScore = d.latencyMs + (d.costPerMillionTokens * 200);
          if (opponentScore < currentScore) {
            bestDep = d;
          }
        }
      }

      if (!selectedDeployment || bestDep.latencyMs < selectedDeployment.latencyMs) {
        selectedModel = model;
        selectedDeployment = bestDep;
      }
    }

    if (selectedModel && selectedDeployment) {
      return { canonicalModel: selectedModel, bestDeployment: selectedDeployment };
    }
    return undefined;
  }
}

