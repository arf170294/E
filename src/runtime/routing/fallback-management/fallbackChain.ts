import { RegisteredModelProfile, CapabilityRegistry } from '../capability-routing/capabilityRegistry';
import { LiveEvaluation } from '../runtime-evaluation/liveEvaluation';

export interface FallbackActivation {
  timestamp: number;
  originalModelId: string;
  originalProvider: string;
  fallbackModelId: string;
  fallbackProvider: string;
  reason: string;
  statePreserved: boolean;
}

export class FallbackChain {
  private static instance: FallbackChain;
  private registry = CapabilityRegistry.getInstance();
  private eval = LiveEvaluation.getInstance();
  private activations: FallbackActivation[] = [];

  static getInstance(): FallbackChain {
    if (!FallbackChain.instance) {
      FallbackChain.instance = new FallbackChain();
    }
    return FallbackChain.instance;
  }

  resolveFallback(
    originalModel: RegisteredModelProfile,
    reason: string
  ): { targetModel: RegisteredModelProfile; activation: FallbackActivation } {
    const allModels = this.registry.getModels();
    
    // Find an alternative that is online (availability > 50) and has similar capability class
    let fallbackCandidate = allModels.find(m => 
      m.modelId !== originalModel.modelId && 
      this.eval.getMetricsFor(m.provider).availabilityPct > 50 &&
      (
        // Keep to local if it was local, or similar capability strength
        (originalModel.provider === 'ollama' && m.provider === 'self-hosted') ||
        (originalModel.capabilities.codingStrength >= 80 && m.capabilities.codingStrength >= 80) ||
        (originalModel.capabilities.reasoningStrength >= 80 && m.capabilities.reasoningStrength >= 80)
      )
    );

    // Hard fallback if no perfect matched class is found
    if (!fallbackCandidate) {
      fallbackCandidate = allModels.find(m => 
        m.modelId !== originalModel.modelId && 
        this.eval.getMetricsFor(m.provider).availabilityPct > 50
      ) || originalModel;
    }

    const activation: FallbackActivation = {
      timestamp: Date.now(),
      originalModelId: originalModel.modelId,
      originalProvider: originalModel.provider,
      fallbackModelId: fallbackCandidate.modelId,
      fallbackProvider: fallbackCandidate.provider,
      reason,
      statePreserved: true
    };

    this.activations.unshift(activation);
    if (this.activations.length > 30) {
      this.activations.pop();
    }

    return {
      targetModel: fallbackCandidate,
      activation
    };
  }

  getActivations(): FallbackActivation[] {
    return this.activations;
  }
}
