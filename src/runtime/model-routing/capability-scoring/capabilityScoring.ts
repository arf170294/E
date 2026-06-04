/**
 * CAPABILITY SCORING ENGINE
 * Evaluates candidate models against specific routing requests, weighting capability
 * overlaps, latency bounds, memory overheads, and token spending restrictions.
 */

import { ModelProfile, AgentRoutingRequirements } from '../capability-registry/capabilityRegistry';

export interface ModelRankingScore {
  modelId: string;
  name: string;
  capabilityMatchScore: number; // 0 - 100 based on requiredCapabilities intersection
  latencyPenalty: number;       // 0 - 50 penalty points
  costScore: number;           // 0 - 100 (10 is best, scaled)
  governanceScore: number;     // 0 - 100 based on approval state
  concurrencyCompatibility: number; // calculated fitness for the runtime sandbox load
  overallFitnessScore: number;  // 0 - 100 final normalized score
  routingExplanation: string;
}

export class CapabilityScoringEngine {
  private static instance: CapabilityScoringEngine;

  private constructor() {}

  static getInstance(): CapabilityScoringEngine {
    if (!CapabilityScoringEngine.instance) {
      CapabilityScoringEngine.instance = new CapabilityScoringEngine();
    }
    return CapabilityScoringEngine.instance;
  }

  /**
   * Scores and ranks a catalog of candidate models against specific agent requirements.
   */
  rankModels(
    candidates: ModelProfile[],
    requirements: AgentRoutingRequirements,
    runtimeLoadFactorPct: number // Current thread pool pressure 0-100
  ): ModelRankingScore[] {
    const scoresList: ModelRankingScore[] = [];

    for (const m of candidates) {
      // Treat legacy blocked models as quarantined and non-existent
      const modelIdLower = m.modelId.toLowerCase();
      const providerLower = m.provider.toLowerCase();
      const isLegacyBlocked = modelIdLower.includes('legacy-disabled') || 
                       modelIdLower.includes('unsupported') || 
                       modelIdLower.includes('blocked') ||
                       providerLower.includes('legacy-disabled') || 
                       providerLower.includes('unsupported') ||
                       providerLower.includes('blocked');
      if (isLegacyBlocked) {
        scoresList.push({
          modelId: m.modelId,
          name: m.name,
          capabilityMatchScore: 0,
          latencyPenalty: 100,
          costScore: 0,
          governanceScore: 0,
          concurrencyCompatibility: 0,
          overallFitnessScore: 0, // Set routing weight/score to 0
          routingExplanation: 'Quarantined and disabled under active governance.'
        });
        continue;
      }

      // 1. Capability Matches
      const matching = requirements.requiredCapabilities.filter((cap) =>
        m.capabilities.includes(cap)
      );
      const capMatchScore = requirements.requiredCapabilities.length > 0
        ? Math.round((matching.length / requirements.requiredCapabilities.length) * 100)
        : 100;

      // 2. Latency Penalty
      let latencyPen = 0;
      if (requirements.maxAcceptableLatencyMs && m.averageLatencyMs > requirements.maxAcceptableLatencyMs) {
        latencyPen = Math.min(50, Math.round((m.averageLatencyMs - requirements.maxAcceptableLatencyMs) / 50));
      }

      // Latency degradation under busy sandbox
      const liveLatency = m.averageLatencyMs * (1 + (runtimeLoadFactorPct / 150));

      // 3. Cost Index Score (lower cost is better)
      const costScore = Math.max(10, Math.min(100, Math.round(100 - m.runtimeCostIndex * 8)));

      // 4. Governance Penalty / Score
      let govScore = 100;
      if (m.governanceApproval === 'vetoed') {
        govScore = 0;
      } else if (m.governanceApproval === 'conditional') {
        govScore = 60;
      }

      // 5. Concurrency compatibility (local footprint limits concurrency)
      let concurrencyFit = 100;
      if (m.environmentCompatibility === 'local') {
        // High thread load degrades local inference faster due to GPU limits
        concurrencyFit = Math.max(20, Math.min(100, Math.round(100 - (runtimeLoadFactorPct * 0.8))));
      }

      // 6. Prefer preferredProvider
      let providerMultiplier = 1.0;
      if (requirements.preferredProvider && m.provider === requirements.preferredProvider) {
        providerMultiplier = 1.15;
      }

      // Final dynamic calculation
      // Weighted parts:
      // - Capability Match: 45%
      // - Cost Score: 15%
      // - Governance Score: 20%
      // - Concurrency Fit: 20%
      // Apply provider multiplier & subtract latency penalization
      let rawFitness = (
        (capMatchScore * 0.45) +
        (costScore * 0.15) +
        (govScore * 0.20) +
        (concurrencyFit * 0.20)
      );

      rawFitness = rawFitness * providerMultiplier - latencyPen;
      const finalFitness = Math.max(10, Math.min(100, Math.round(rawFitness)));

      // Construct brief visual reasoning text
      const isPreferred = requirements.preferredProvider && m.provider === requirements.preferredProvider;
      let reason = `${matching.length}/${requirements.requiredCapabilities.length} capabilities matched. `;
      if (isPreferred) reason += `Boosted by agent preferred provider [${m.provider}]. `;
      if (liveLatency > 1500) reason += `Slight latency overhead under current thread pressure (${Math.round(liveLatency)}ms). `;
      if (m.environmentCompatibility === 'local') reason += `Offline sandbox mode safe.`;

      scoresList.push({
        modelId: m.modelId,
        name: m.name,
        capabilityMatchScore: capMatchScore,
        latencyPenalty: latencyPen,
        costScore: costScore,
        governanceScore: govScore,
        concurrencyCompatibility: concurrencyFit,
        overallFitnessScore: finalFitness,
        routingExplanation: reason
      });
    }

    // Sort descending by final fitness
    return scoresList.sort((a, b) => b.overallFitnessScore - a.overallFitnessScore);
  }
}
