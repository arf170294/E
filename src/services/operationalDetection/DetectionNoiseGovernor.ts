import { DetectionAnomaly } from './types';
import { AdaptiveIntelligence } from './AdaptiveOperationalLearningEngine';

export class DetectionNoiseGovernor {
  private static cooldowns: Map<string, number> = new Map(); // anomaly signature -> last emitted timestamp
  private static COOLDOWN_DURATION_MS = 30000; // 30 seconds cooldown for warnings

  /**
   * Filters and suppresses excessive alert signals based on confidence, severity, and temporal cooldown maps.
   */
  public static governNoise(rawDetections: DetectionAnomaly[]): DetectionAnomaly[] {
    const now = Date.now();
    const activeDetections: DetectionAnomaly[] = [];

    // 1. Filter out known false positives & workspace-ignored categories
    const intelligentFiltered = AdaptiveIntelligence.filterDetections(rawDetections);

    // Prioritize critical and high severity items
    const sorted = [...intelligentFiltered].sort((a, b) => {
      const order: Record<string, number> = { critical: 4, error: 3, warning: 2, info: 1 };
      return (order[b.severity] || 0) - (order[a.severity] || 0);
    });

    const sensitivityMultiplier = AdaptiveIntelligence.calculateSensitivityMultiplier();

    for (const anomaly of sorted) {
      // 2. Suppress low-confidence noise with Dynamic Sensitivity Governor multiplier
      const dynamicConfidence = anomaly.confidenceScore * sensitivityMultiplier;
      if (dynamicConfidence < 40 && anomaly.severity !== 'critical') {
        console.log(`[Noise Governor] Suppressing low-confidence detection: ${anomaly.title} (${dynamicConfidence}%) with sensitivity bias ${sensitivityMultiplier}`);
        continue;
      }

      // 3. Cooldown check for repeated identical triggers
      const signature = `${anomaly.agentName}:${anomaly.title}`;
      const lastEmitted = this.cooldowns.get(signature) || 0;

      if (now - lastEmitted < this.COOLDOWN_DURATION_MS && anomaly.severity !== 'critical') {
        // Under cooldown, but we preserve it in history, just prevent rendering spam
        continue;
      }

      // Record emit
      this.cooldowns.set(signature, now);
      activeDetections.push(anomaly);
    }

    // Deduplicate by signature to prevent array bloating
    const uniqueMap = new Map<string, DetectionAnomaly>();
    for (const anomaly of activeDetections) {
      const sig = `${anomaly.agentName}:${anomaly.title}`;
      if (!uniqueMap.has(sig)) {
        uniqueMap.set(sig, anomaly);
      }
    }

    // 4. Prioritize anomalies via priority intelligence engine
    const finalized = Array.from(uniqueMap.values());
    return AdaptiveIntelligence.prioritizeAnomalies(finalized);
  }
}

