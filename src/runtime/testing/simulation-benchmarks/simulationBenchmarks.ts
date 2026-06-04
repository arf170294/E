/**
 * RUNTIME QUALITY SCORING DEFINITIONS
 * Synthesizes performance variables into high-contrast dashboards
 * indicating compliance ratings, deployment speed limits, and stability indices.
 */

export interface RuntimeQualityIndex {
  aggregateScore: number;     // 0 - 100
  runtimeQuality: number;     // 0 - 100 (Code soundness)
  orchestrationStability: number; // 0 - 100 (Deadlock prevention)
  deploymentReadiness: number;    // 0 - 100 (Checksum confirmation)
  governanceSafety: number;       // 0 - 100 (Bypass policies)
  synthesisQuality: number;       // 0 - 100 (Token design pairings)
  simulationIntegrity: number;    // 0 - 100 (Sandbox replays)
  scoringVibeRating: 'excellent' | 'stable' | 'degraded_load' | 'unstable-sandbox-noise';
}

export class SimulationBenchmarkEngine {
  private static instance: SimulationBenchmarkEngine;
  private currentScore: RuntimeQualityIndex;

  private constructor() {
    this.currentScore = {
      aggregateScore: 94.6,
      runtimeQuality: 95.0,
      orchestrationStability: 96.2,
      deploymentReadiness: 91.5,
      governanceSafety: 98.4,
      synthesisQuality: 92.8,
      simulationIntegrity: 93.7,
      scoringVibeRating: 'excellent'
    };
  }

  static getInstance(): SimulationBenchmarkEngine {
    if (!SimulationBenchmarkEngine.instance) {
      SimulationBenchmarkEngine.instance = new SimulationBenchmarkEngine();
    }
    return SimulationBenchmarkEngine.instance;
  }

  getCurrentScore(): RuntimeQualityIndex {
    return this.currentScore;
  }

  /**
   * Translates thread load, active quarantined nodes, and blocked actions to dynamically refine scores.
   */
  evaluateLiveQualityIndex(
    activeThreadCount: number,
    quarantineCount: number,
    blockedAttemptsCount: number,
    regressionFailuresCount: number
  ): RuntimeQualityIndex {
    
    // Concurrency degradation
    const orchPenalty = activeThreadCount > 6 ? (activeThreadCount - 6) * 1.2 : 0;
    
    // Quarantined agents reduce simulation integrity
    const integrityPenalty = quarantineCount * 8.5;
    
    // Blocked write attempts indicate active governance shield and drops synthesis flexibility
    const synthPenalty = blockedAttemptsCount * 2.5;

    // Regressions severely hurt reliability
    const regPenalty = regressionFailuresCount * 18.0;

    const runtimeQ = Math.max(30, Math.min(100, Math.round(95.0 - regPenalty * 0.5)));
    const orchStab = Math.max(30, Math.min(100, Math.round(96.2 - orchPenalty)));
    const deployReady = Math.max(30, Math.min(100, Math.round(91.5 - regPenalty * 0.8)));
    const govSafety = Math.max(50, Math.min(100, Math.round(98.4))); // Always stays high since shield blocks the actions
    const synthQ = Math.max(30, Math.min(100, Math.round(92.8 - synthPenalty)));
    const simIntegrity = Math.max(30, Math.min(100, Math.round(93.7 - integrityPenalty)));

    const agg = parseFloat(((runtimeQ + orchStab + deployReady + govSafety + synthQ + simIntegrity) / 6).toFixed(1));

    let vibe: RuntimeQualityIndex['scoringVibeRating'] = 'excellent';
    if (agg < 70) vibe = 'unstable-sandbox-noise';
    else if (agg < 85) vibe = 'degraded_load';
    else if (agg < 93) vibe = 'stable';

    this.currentScore = {
      aggregateScore: agg,
      runtimeQuality: runtimeQ,
      orchestrationStability: orchStab,
      deploymentReadiness: deployReady,
      governanceSafety: govSafety,
      synthesisQuality: synthQ,
      simulationIntegrity: simIntegrity,
      scoringVibeRating: vibe
    };

    return this.currentScore;
  }
}
