// EDYA Runtime Core - Local-First & Cost-Aware Smart Model Re-router
import { CanonicalModelRegistry } from './CanonicalModelRegistry';
import { RuntimeTelemetrySystem } from '../telemetry/runtimeTelemetry';

export interface RouteSuggestion {
  recommendedModelId: string;
  sourceType: 'local-offline' | 'on-prem-cluster' | 'cloud-premium';
  costPerMillionTokensDollars: number;
  expectedLatencyMs: number;
  reasoningConfidence: number; // 0-100%
  justification: string;
}

export class CostAwareRoutingEngine {
  private static instance: CostAwareRoutingEngine;
  private logs: Array<{ timestamp: string; taskId: string; inputType: string; beforeModel: string; selectedModel: string; savedDollars: number }> = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.logs = [
      {
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        taskId: 't-9812',
        inputType: 'lightweight text summary',
        beforeModel: 'gpt-4o',
        selectedModel: 'mistral-7b-quantized.gguf',
        savedDollars: 0.12
      }
    ];
  }

  static getInstance(): CostAwareRoutingEngine {
    if (!CostAwareRoutingEngine.instance) {
      CostAwareRoutingEngine.instance = new CostAwareRoutingEngine();
    }
    return CostAwareRoutingEngine.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  getLogs() {
    return this.logs;
  }

  /**
   * Evaluates task capabilities requirements and dynamically suggests the lowest-tier eligible host.
   */
  proposeCostOptimalRoute(taskType: string, complexity: 'low' | 'medium' | 'high' | 'ultra'): RouteSuggestion {
    const models = CanonicalModelRegistry.getInstance().getModels();

    // Mapping logic according to rule specs
    if (taskType.toLowerCase().includes('multimodal') || taskType.toLowerCase().includes('vision') || complexity === 'ultra') {
      const target = models.find(m => m.id === 'claude-3-5-sonnet') || { id: 'claude-3-5-sonnet' };
      return {
        recommendedModelId: target.id,
        sourceType: 'cloud-premium',
        costPerMillionTokensDollars: 3.00,
        expectedLatencyMs: 1400,
        reasoningConfidence: 98,
        justification: 'High-dimensional multimodal or ultra-complex workload. Requires deep visual semantics & global context lengths.'
      };
    }

    if (taskType.toLowerCase().includes('coding') || taskType.toLowerCase().includes('compile')) {
      const target = models.find(m => m.id === 'deepseek-coder-33b') || { id: 'deepseek-coder-33b' };
      return {
        recommendedModelId: target.id,
        sourceType: 'on-prem-cluster',
        costPerMillionTokensDollars: 0.85,
        expectedLatencyMs: 1100,
        reasoningConfidence: 94,
        justification: 'Targeted coding task. Dynamic redirection to self-hosted or local DeepSeek-Coder cluster model.'
      };
    }

    if (complexity === 'high' || taskType.toLowerCase().includes('reasoning') || taskType.toLowerCase().includes('strategic')) {
      const target = models.find(m => m.id === 'meta/llama-3.1-70b-instruct') || { id: 'meta-llama/Llama-3-70b-instruct' };
      return {
        recommendedModelId: target.id,
        sourceType: 'cloud-premium',
        costPerMillionTokensDollars: 0.90,
        expectedLatencyMs: 950,
        reasoningConfidence: 95,
        justification: 'High complexity request needing structural synthesis and formal relational reasoning. Clouds remain optimum choice.'
      };
    }

    // Default: Lightweight tasks mapped strictly to local-first to eliminate internet and payment requests
    const target = models.find(m => m.id.includes('quantized') || m.id.includes('llama') || m.id.includes('7b')) || { id: 'mistral-7b-quantized.gguf' };
    return {
      recommendedModelId: target.id,
      sourceType: 'local-offline',
      costPerMillionTokensDollars: 0.0,
      expectedLatencyMs: 250,
      reasoningConfidence: 89,
      justification: 'Standard query or lightweight task. Escalated cloud layers bypassed. Hosted inside internal sandboxed boundary.'
    };
  }

  /**
   * Tracks simulated cost optimizations
   */
  logRedirection(taskId: string, inputType: string, beforeModel: string, selectedModel: string, savedDollars: number) {
    this.logs.unshift({
      timestamp: new Date().toISOString(),
      taskId,
      inputType,
      beforeModel,
      selectedModel,
      savedDollars
    });
    this.notify();

    try {
      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: 'CostAwareRoutingEngine',
        targetId: taskId,
        action: 'COST_AVOIDED_REROUTE',
        latencyMs: 8,
        status: 'success',
        payloadSummary: `Prevented premium routing charge. Swapped "${beforeModel}" with "${selectedModel}" for task: ${inputType}.`
      });
    } catch (_) {}
  }
}
