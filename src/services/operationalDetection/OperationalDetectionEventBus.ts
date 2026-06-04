import { DetectionAnomaly, DetectionEventListener, HealthMetrics, HealthEventListener } from './types';

class OperationalDetectionEventBusClass {
  private detectionListeners: Set<DetectionEventListener> = new Set();
  private healthListeners: Set<HealthEventListener> = new Set();
  private activeDetections: DetectionAnomaly[] = [];
  private history: DetectionAnomaly[] = [];
  private healthMetrics: HealthMetrics = {
    runtimeStability: 100,
    memoryGovernance: 100,
    orchestrationConsistency: 100,
    dependencyHealth: 100,
    websocketStability: 100,
    cleanupDebt: 10,
    previewStability: 100,
    executionReliability: 100,
    overallScore: 98
  };

  public subscribeDetections(listener: DetectionEventListener): () => void {
    this.detectionListeners.add(listener);
    // Emit current active detections upon registration
    listener([...this.activeDetections]);
    return () => {
      this.detectionListeners.delete(listener);
    };
  }

  public subscribeHealth(listener: HealthEventListener): () => void {
    this.healthListeners.add(listener);
    listener({ ...this.healthMetrics });
    return () => {
      this.healthListeners.delete(listener);
    };
  }

  public updateDetections(detections: DetectionAnomaly[]) {
    this.activeDetections = detections;
    // Archive any new unique detections into global history
    detections.forEach(d => {
      if (!this.history.some(h => h.id === d.id)) {
        this.history.push({ ...d });
      }
    });
    this.emitDetections();
  }

  public updateHealth(metrics: HealthMetrics) {
    this.healthMetrics = metrics;
    this.emitHealth();
  }

  public getActiveDetections(): DetectionAnomaly[] {
    return [...this.activeDetections];
  }

  public getHistory(): DetectionAnomaly[] {
    return [...this.history];
  }

  public clearHistory() {
    this.history = [];
  }

  private emitDetections() {
    this.detectionListeners.forEach(listener => {
      try {
        listener([...this.activeDetections]);
      } catch (err) {
        console.error("[Operational Event Bus] Listener error:", err);
      }
    });
  }

  private emitHealth() {
    this.healthListeners.forEach(listener => {
      try {
        listener({ ...this.healthMetrics });
      } catch (err) {
        console.error("[Operational Event Bus] Health Listener error:", err);
      }
    });
  }
}

export const OperationalDetectionEventBus = new OperationalDetectionEventBusClass();
