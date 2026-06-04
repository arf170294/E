import { RegisteredModelProfile } from '../capability-routing/capabilityRegistry';
import { LiveEvaluation } from '../runtime-evaluation/liveEvaluation';

export type RoutingStrategy =
  | 'fastest-response'
  | 'highest-quality'
  | 'lowest-cost'
  | 'balanced'
  | 'privacy-first'
  | 'self-hosted-first'
  | 'orchestration-optimised';

export interface ModelFitnessScore {
  modelId: string;
  name: string;
  fitnessScore: number; // 0 - 100
  breakdown: {
    capabilityScore: number;
    latencyScore: number;
    costScore: number;
    stabilityScore: number;
    governanceScore: number;
  };
  explanation: string;
}

export class ProviderScoring {
  private static instance: ProviderScoring;
  private eval = LiveEvaluation.getInstance();

  static getInstance(): ProviderScoring {
    if (!ProviderScoring.instance) {
      ProviderScoring.instance = new ProviderScoring();
    }
    return ProviderScoring.instance;
  }

  scoreCandidate(
    model: RegisteredModelProfile,
    strategy: RoutingStrategy,
    taskComplexity: 'simple' | 'moderate' | 'high' | 'critical'
  ): ModelFitnessScore {
    const liveMetrics = this.eval.getMetricsFor(model.provider);

    // 1. Capability Score
    let capFactor = (model.capabilities.codingStrength + model.capabilities.reasoningStrength) / 2;
    if (taskComplexity === 'high' || taskComplexity === 'critical') {
      // Reward deep reasoning
      capFactor = model.capabilities.reasoningStrength * 0.7 + model.capabilities.codingStrength * 0.3;
    }

    // 2. Latency Score (lower latency is better)
    const effectiveLat = liveMetrics.currentLatencyMs;
    let latencyRating = 100 - (effectiveLat / 60);
    latencyRating = Math.max(10, Math.min(100, latencyRating));

    // 3. Cost Score (cheaper/local is better)
    let costRating = 100;
    if (model.capabilities.costProfile === 'premium') costRating = 20;
    else if (model.capabilities.costProfile === 'standard') costRating = 60;
    else costRating = 100;

    // 4. Stability Score
    const stabilityRating = liveMetrics.availabilityPct * (1 - liveMetrics.failureRatePct / 100);

    // 5. Apply Strategy Weights
    let wCap = 0.3;
    let wLat = 0.2;
    let wCost = 0.2;
    let wStab = 0.3;

    let explanation = 'Standard balanced routing.';

    switch (strategy) {
      case 'fastest-response':
        wCap = 0.15;
        wLat = 0.6;
        wCost = 0.05;
        wStab = 0.2;
        explanation = 'Optimised for raw execution speed and responsive streaming.';
        break;
      case 'highest-quality':
        wCap = 0.6;
        wLat = 0.1;
        wCost = 0.05;
        wStab = 0.25;
        explanation = 'Prioritizing maximum theoretical capabilities and alignment accuracy.';
        break;
      case 'lowest-cost':
        wCap = 0.2;
        wLat = 0.1;
        wCost = 0.6;
        wStab = 0.1;
        explanation = 'Restricting candidates to local, open-source or free tier models.';
        break;
      case 'privacy-first':
      case 'self-hosted-first':
        wCap = 0.25;
        wLat = 0.25;
        wCost = 0.2;
        wStab = 0.3;
        // Boost self-hosted / local models
        if (model.isAvailableOffline || model.isCustomEdgeModel || model.provider === 'ollama' || model.provider === 'self-hosted') {
          capFactor = Math.min(100, capFactor * 1.3);
          explanation = 'Securing client workspace by allocating local compute lanes.';
        } else {
          capFactor = capFactor * 0.4; // Penalize cloud external endpoints
          explanation = 'Cloud model chosen only as container fallback.';
        }
        break;
      case 'orchestration-optimised':
        wCap = 0.4;
        wLat = 0.15;
        wCost = 0.15;
        wStab = 0.3;
        if (model.capabilities.orchestrationSuitability) {
          capFactor = Math.min(100, capFactor * 1.2);
        }
        explanation = 'Prioritizing structured multi-agent workflow controls and token depth.';
        break;
      case 'balanced':
      default:
        wCap = 0.35;
        wLat = 0.2;
        wCost = 0.15;
        wStab = 0.3;
        explanation = 'Best ratio of responsiveness, intelligence, and execution cost.';
        break;
    }

    // Edge Cases: Block if down
    if (liveMetrics.availabilityPct === 0) {
      return {
        modelId: model.modelId,
        name: model.name,
        fitnessScore: 0,
        breakdown: {
          capabilityScore: capFactor,
          latencyScore: latencyRating,
          costScore: costRating,
          stabilityScore: 0,
          governanceScore: 100
        },
        explanation: 'PROVIDER OFFLINE: Candidate vetoed due to active transport failure.'
      };
    }

    const fitnessScore = Math.round(
      capFactor * wCap +
      latencyRating * wLat +
      costRating * wCost +
      stabilityRating * (wStab / 100) * 100
    );

    return {
      modelId: model.modelId,
      name: model.name,
      fitnessScore,
      breakdown: {
        capabilityScore: Math.round(capFactor),
        latencyScore: Math.round(latencyRating),
        costScore: Math.round(costRating),
        stabilityScore: Math.round(stabilityRating),
        governanceScore: 100
      },
      explanation
    };
  }
}
