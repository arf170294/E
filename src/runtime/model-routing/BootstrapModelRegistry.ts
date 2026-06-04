// EDYA Bootstrap Model Registry - Dynamic Startup Defaults
import { RegisteredModelProfile, CapabilityRegistry } from '../routing/capability-routing/capabilityRegistry';

export interface BootstrapModelProfile {
  modelId: string;
  name: string;
  provider: string;
  category: 'reasoning' | 'coding' | 'multimodal' | 'fast';
  contextWindow: number;
  isAvailableOffline: boolean;
}

export class BootstrapModelRegistry {
  private static instance: BootstrapModelRegistry;
  private fallbacks: Map<string, BootstrapModelProfile> = new Map();

  private constructor() {
    this.initializeDefaults();
  }

  public static getInstance(): BootstrapModelRegistry {
    if (!BootstrapModelRegistry.instance) {
      BootstrapModelRegistry.instance = new BootstrapModelRegistry();
    }
    return BootstrapModelRegistry.instance;
  }

  private initializeDefaults() {
    // Standard secure defaults that represent the baseline capabilities
    const defaults: BootstrapModelProfile[] = [
      {
        modelId: 'deepseek-coder-6.7b',
        name: 'DeepSeek Coder 6.7B',
        provider: 'ollama',
        category: 'coding',
        contextWindow: 16384,
        isAvailableOffline: true,
      },
      {
        modelId: 'qwen-2.5-coder-32b',
        name: 'Qwen 2.5 Coder 32B',
        provider: 'vllm',
        category: 'coding',
        contextWindow: 32768,
        isAvailableOffline: false,
      },
      {
        modelId: 'claude-3-5-sonnet',
        name: 'Claude 3.5 Sonnet',
        provider: 'claude',
        category: 'coding',
        contextWindow: 2000000,
        isAvailableOffline: false,
      },
      {
        modelId: 'meta/llama-3.1-70b-instruct',
        name: 'NVIDIA NeMo Llama 3.1 70B',
        provider: 'nvidia',
        category: 'reasoning',
        contextWindow: 131072,
        isAvailableOffline: false,
      },
      {
        modelId: 'gemma-2-9b-it',
        name: 'Gemma 2 9B It',
        provider: 'self-hosted',
        category: 'fast',
        contextWindow: 8192,
        isAvailableOffline: true,
      },
      {
        modelId: 'deepseek-ai/DeepSeek-R1-Distill-Qwen-14B',
        name: 'DeepSeek R1 Distill Qwen 14B',
        provider: 'huggingface',
        category: 'reasoning',
        contextWindow: 16384,
        isAvailableOffline: false,
      }
    ];

    defaults.forEach(p => this.fallbacks.set(p.modelId, p));
  }

  /**
   * Resolves a backup boot model based on capability needs when dynamic discovery is unavailable
   */
  public getFallbackModel(category: 'reasoning' | 'coding' | 'multimodal' | 'fast'): string {
    // Attempt dynamic lookup from CapabilityRegistry first
    try {
      const capRegistry = CapabilityRegistry.getInstance();
      const models = capRegistry.getModels();
      
      // Filter models with active operational states
      const activeModels = models.filter(m => m.lifecycleState === 'Active' || m.lifecycleState === 'Preferred');
      if (activeModels.length > 0) {
        if (category === 'coding') {
          const codingMatch = activeModels.sort((a, b) => b.capabilities.codingStrength - a.capabilities.codingStrength)[0];
          if (codingMatch) return codingMatch.modelId;
        } else if (category === 'reasoning') {
          const reasoningMatch = activeModels.sort((a, b) => b.capabilities.reasoningStrength - a.capabilities.reasoningStrength)[0];
          if (reasoningMatch) return reasoningMatch.modelId;
        } else if (category === 'multimodal') {
          const multiMatch = activeModels.find(m => m.capabilities.multimodalSupport);
          if (multiMatch) return multiMatch.modelId;
        } else {
          const fastMatch = activeModels.sort((a, b) => b.capabilities.throughputProfile - a.capabilities.throughputProfile)[0];
          if (fastMatch) return fastMatch.modelId;
        }
      }
    } catch (e) {
      console.warn('Unable to query Live Capability Registry for fallback models, proceeding with bootstrap defaults:', e);
    }

    // Direct fallback mapping
    const match = Array.from(this.fallbacks.values()).find(p => p.category === category);
    if (match) return match.modelId;

    return 'meta/llama-3.1-70b-instruct'; // Immutable absolute safe anchor
  }

  public getModelProfile(modelId: string): BootstrapModelProfile | undefined {
    return this.fallbacks.get(modelId);
  }

  public getModels(): BootstrapModelProfile[] {
    return Array.from(this.fallbacks.values());
  }

  public isBootstrapModel(modelId: string): boolean {
    return this.fallbacks.has(modelId);
  }
}
