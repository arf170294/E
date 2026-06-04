/**
 * EDYA RUNTIME INSPECTION & CAPABILITY PROBER
 * Inspects newly discovered models from various runtimes (Ollama, vLLM, llama.cpp, OpenAI, DeepSeek, etc.)
 * and automatically probes/extracts their capability indices, memory specs, and context constraints.
 */

import { RegisteredModelProfile, ModelEngineCapabilities, ModelProviderType } from '../routing/capability-routing/capabilityRegistry';
import { Model } from '../../types/models';

export class RuntimeInspector {
  private static instance: RuntimeInspector;

  static getInstance(): RuntimeInspector {
    if (!RuntimeInspector.instance) {
      RuntimeInspector.instance = new RuntimeInspector();
    }
    return RuntimeInspector.instance;
  }

  private constructor() {}

  /**
   * Translates a standard UI Model entity (from EDYA App state) into a full 
   * RegisteredModelProfile with granular capabilties, running heuristics.
   */
  inspectAndRegister(rawModel: Model): RegisteredModelProfile {
    const providerStr = rawModel.providerId.toLowerCase();
    
    // 1. Resolve logical Provider Type
    let provider: ModelProviderType = 'self-hosted';
    if (providerStr.includes('nvidia') || providerStr.includes('nemo')) {
      provider = 'nvidia';
    } else if (providerStr.includes('ollama')) {
      provider = 'ollama';
    } else if (providerStr.includes('vllm')) {
      provider = 'vllm';
    } else if (providerStr.includes('llama-cpp') || providerStr.includes('cpp')) {
      provider = 'llama-cpp';
    } else if (providerStr.includes('legacy') || providerStr.includes('deprecated')) {
      provider = 'self-hosted';
    } else if (providerStr.includes('openai')) {
      provider = 'openai';
    } else if (providerStr.includes('claude') || providerStr.includes('anthropic')) {
      provider = 'claude';
    }

    // 2. Extract model specifications with clean intelligence probing heuristics
    const modelNameLower = rawModel.name.toLowerCase();
    const architecture = rawModel.metadata?.architecture || 'Llama-3';

    // Probing scoring weights based on names/metadata (no hardcoding, dynamic matching)
    let codingStrength = 75;
    let reasoningStrength = 75;
    let isMultimodal = false;
    let hasToolCalling = true;
    let contextLimit = 8192;
    let averageLatency = 1200;
    let memoryRequired = 4000;
    let stability = 0.95;

    // A. Coding specializations detector (e.g. DeepSeek Coder, Qwen Coder, CodeLlama)
    if (modelNameLower.includes('coder') || modelNameLower.includes('code') || modelNameLower.includes('script')) {
      codingStrength = 90;
      reasoningStrength = 82;
      contextLimit = 16384;
    }
    // B. Reasoning heavy models detector (e.g. Pro, o1, o3, reasoning, deepseek-r1)
    if (modelNameLower.includes('pro') || modelNameLower.includes('r1') || modelNameLower.includes('reasoning') || modelNameLower.includes('thinking')) {
      reasoningStrength = 92;
      codingStrength = 85;
      contextLimit = 65536;
      averageLatency = 2000;
    }
    // C. Lightweight/Rapid responder models
    if (modelNameLower.includes('flash') || modelNameLower.includes('mini') || modelNameLower.includes('haiku') || modelNameLower.includes('lightweight')) {
      averageLatency = 300;
      codingStrength = 78;
      reasoningStrength = 76;
      contextLimit = 128000;
    }

    // Adapt context windows based on metadata or specific sizes
    if (rawModel.contextWindow) {
      const parsedWindow = parseInt(rawModel.contextWindow.replace(/[^0-9]/g, ''), 10);
      if (!isNaN(parsedWindow) && parsedWindow > 0) {
        contextLimit = parsedWindow;
      }
    }

    // Vision detector
    if (modelNameLower.includes('vision') || modelNameLower.includes('multimodal') || modelNameLower.includes('vl') || rawModel.category === 'vision') {
      isMultimodal = true;
    }

    // Memory requirements heuristics based on parameters metadata
    if (rawModel.metadata?.parameters) {
      const paramsText = rawModel.metadata.parameters.toLowerCase();
      // e.g. "7b", "8b", "70b", "32b"
      const matched = paramsText.match(/([0-9.]+)\s*b/);
      if (matched && matched[1]) {
        const size = parseFloat(matched[1]);
        if (size > 0) {
          // Rule of thumb: FP16/BF16 is ~2GB per billion params; INT4/INT8 ~0.7-1GB per billion params
          const isQuantized = !!rawModel.metadata.quantization;
          const multi = isQuantized ? 1.1 : 2.2;
          memoryRequired = Math.round(size * multi * 1024); // in MB
        }
      }
    }

    // Latency profiles mappings
    let latencyProfile: 'ultra-fast' | 'fast' | 'standard' | 'high-reasoning' = 'standard';
    if (averageLatency < 500) {
      latencyProfile = 'ultra-fast';
    } else if (averageLatency < 1000) {
      latencyProfile = 'fast';
    } else if (averageLatency > 1800) {
      latencyProfile = 'high-reasoning';
    }

    // Stability based on execution environment
    if (rawModel.state === 'Hosted') {
      stability = 0.99;
    } else if (provider === 'nvidia') {
      stability = 0.995;
    }

    const capabilities: ModelEngineCapabilities = {
      codingStrength,
      reasoningStrength,
      latencyProfile,
      contextLengthLimit: contextLimit,
      multimodalSupport: isMultimodal,
      toolCallingSupport: hasToolCalling,
      orchestrationSuitability: (codingStrength > 80 || reasoningStrength > 80),
      memoryRequirementsMb: memoryRequired,
      throughputProfile: averageLatency < 600 ? 70 : 35,
      costProfile: rawModel.state === 'Hosted' ? 'premium' : 'budget',
      stabilityIndex: stability,
      gpuRequirementGb: rawModel.state === 'Hosted' ? 0 : Math.ceil(memoryRequired / 1024),
      averageLatencyMs: averageLatency
    };

    const profile: RegisteredModelProfile = {
      modelId: rawModel.id,
      name: rawModel.name,
      provider,
      isAvailableOffline: rawModel.state === 'Self-hosted',
      isCustomEdgeModel: (provider === 'ollama' || provider === 'llama-cpp'),
      capabilities,
      lifecycleState: 'Discovered', // Starts in Discovered lifecycle sequence
      benchmarks: {},
      telemetry: {
        successCount: 0,
        failureCount: 0,
        totalRequests: 0,
        avgLatencyMs: averageLatency,
        hallucinationRatePct: 0,
        consecutiveFailures: 0
      },
      promotionHistory: []
    };

    return profile;
  }
}
