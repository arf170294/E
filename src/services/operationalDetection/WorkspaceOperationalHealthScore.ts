import { DetectionAnomaly, HealthMetrics } from './types';

export class WorkspaceOperationalHealthScore {
  /**
   * Evaluates the current active workspace detections to compute an authoritative workspace health ledger.
   */
  public static calculateHealth(activeAnomalies: DetectionAnomaly[]): HealthMetrics {
    let runtimeStability = 100;
    let memoryGovernance = 100;
    let orchestrationConsistency = 100;
    let dependencyHealth = 100;
    let websocketStability = 100;
    let cleanupDebt = 10; // 0 to 100, lower is better
    let previewStability = 100;
    let executionReliability = 100;

    // Deduct scores based on active types
    for (const anomaly of activeAnomalies) {
      if (anomaly.ignored) continue;
      
      const penalty = Math.ceil(anomaly.confidenceScore * 0.15); // scaled penalty based on confidence

      switch (anomaly.category.toLowerCase()) {
        case 'architecture':
        case 'architectureconsistency':
          orchestrationConsistency = Math.max(20, orchestrationConsistency - penalty);
          break;
        case 'dependency':
        case 'dependencyhealth':
          dependencyHealth = Math.max(30, dependencyHealth - penalty * 0.8);
          break;
        case 'memory':
        case 'memorygovernance':
          memoryGovernance = Math.max(20, memoryGovernance - penalty * 1.2);
          break;
        case 'performance':
        case 'performanceregression':
          runtimeStability = Math.max(40, runtimeStability - penalty * 0.6);
          break;
        case 'session':
        case 'sessionisolation':
        case 'runtimeownership':
          orchestrationConsistency = Math.max(20, orchestrationConsistency - penalty * 1.5);
          break;
        case 'stream':
        case 'websocket':
          websocketStability = Math.max(10, websocketStability - penalty * 1.3);
          break;
        case 'preview':
        case 'previewgovernance':
          previewStability = Math.max(30, previewStability - penalty);
          break;
        case 'anomaly':
        case 'execution':
          executionReliability = Math.max(15, executionReliability - penalty * 1.4);
          break;
        case 'cleanup':
        case 'cleanupaudit':
          cleanupDebt = Math.min(95, cleanupDebt + penalty * 1.5);
          break;
        default:
          runtimeStability = Math.max(30, runtimeStability - penalty * 0.5);
          break;
      }
    }

    // Overall Score is a weighted average of individual health vectors
    // CleanupDebt hurts score inversely (overall health falls as cleanup debt rises)
    const average = (
      runtimeStability * 0.15 +
      memoryGovernance * 0.15 +
      orchestrationConsistency * 0.15 +
      dependencyHealth * 0.1 +
      websocketStability * 0.1 +
      (100 - cleanupDebt) * 0.1 +
      previewStability * 0.1 +
      executionReliability * 0.15
    );

    const overallScore = Math.max(5, Math.round(average));

    return {
      runtimeStability,
      memoryGovernance,
      orchestrationConsistency,
      dependencyHealth,
      websocketStability,
      cleanupDebt,
      previewStability,
      executionReliability,
      overallScore
    };
  }
}
