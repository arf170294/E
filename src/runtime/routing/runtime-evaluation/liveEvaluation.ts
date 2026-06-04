import { ModelProviderType } from '../capability-routing/capabilityRegistry';

export interface LiveProviderMetrics {
  provider: ModelProviderType;
  currentLatencyMs: number;
  availabilityPct: number; // 0 - 100
  failureRatePct: number; // 0 - 100
  queueCongestionRatio: number; // 0.0 - 1.0 (0 = empty, 1 = fully loaded)
  throughputTokensPerSec: number;
  streamingQualityScore: number; // 0 - 100
  orchestrationCompatibilityPct: number; // 0 - 100
}

export class LiveEvaluation {
  private static instance: LiveEvaluation;
  private metrics: Map<ModelProviderType, LiveProviderMetrics> = new Map();

  static getInstance(): LiveEvaluation {
    if (!LiveEvaluation.instance) {
      LiveEvaluation.instance = new LiveEvaluation();
    }
    return LiveEvaluation.instance;
  }

  private constructor() {
    this.refreshMetrics();
  }

  refreshMetrics() {
    const providers: ModelProviderType[] = [
      'nvidia',
      'self-hosted',
      'ollama',
      'vllm',
      'llama-cpp',
      'openai',
      'claude'
    ];

    providers.forEach(p => {
      // Generate some slightly organic noise with strict boundaries
      const isLocal = p === 'ollama' || p === 'self-hosted' || p === 'llama-cpp';
      const baseLat = isLocal ? 950 : 1800;
      const noise = Math.random() * 200 - 100;

      this.metrics.set(p, {
        provider: p,
        currentLatencyMs: Math.max(100, Math.round(baseLat + noise)),
        availabilityPct: p === 'llama-cpp' ? 95 : (Math.random() > 0.02 ? 100 : 92),
        failureRatePct: p === 'ollama' ? 1.5 : (Math.random() * 0.8),
        queueCongestionRatio: Math.random() * 0.4, // typically low in sandbox
        throughputTokensPerSec: isLocal ? 48 : 35,
        streamingQualityScore: 98,
        orchestrationCompatibilityPct: isLocal ? 92 : 99
      });
    });
  }

  getMetricsFor(provider: ModelProviderType): LiveProviderMetrics {
    const existing = this.metrics.get(provider);
    if (!existing) {
      return {
        provider,
        currentLatencyMs: 1200,
        availabilityPct: 100,
        failureRatePct: 0.1,
        queueCongestionRatio: 0.1,
        throughputTokensPerSec: 40,
        streamingQualityScore: 95,
        orchestrationCompatibilityPct: 95
      };
    }
    return existing;
  }

  getAllMetrics(): LiveProviderMetrics[] {
    return Array.from(this.metrics.values());
  }

  triggerFailureSimulation(provider: ModelProviderType) {
    const m = this.metrics.get(provider);
    if (m) {
      m.availabilityPct = 0;
      m.failureRatePct = 100;
      m.currentLatencyMs = 99999;
    }
  }

  recoverSimulation(provider: ModelProviderType) {
    this.refreshMetrics();
  }
}
