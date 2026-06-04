import { executionQueue } from "./PersistentExecutionQueue";
import { observability } from "./ObservabilityStack";
import { gpuInfrastructure, GpuServerNode } from "./GpuInferenceInfrastructure";

export class GPUAutoScaler {
  private scalerTick: NodeJS.Timeout | null = null;
  private currentRunnerScale = 2; // Default running GPU nodes
  private maxScale = 10;
  private minScale = 1;

  constructor() {
    this.startScalerMonitoring();
  }

  private startScalerMonitoring() {
    // Run evaluation loop every 10 seconds to throttle autoscaling surges
    this.scalerTick = setInterval(() => this.recalculateScaleBoundaries(), 10000);
  }

  private recalculateScaleBoundaries() {
    const queueDepth = executionQueue.getQueueDepth();
    let computedDesiredScale = this.currentRunnerScale;

    // Direct proportional threshold calculations to trim resource overhead
    if (queueDepth > 15) {
      computedDesiredScale = Math.min(this.maxScale, this.currentRunnerScale + 2);
    } else if (queueDepth > 5) {
      computedDesiredScale = Math.min(this.maxScale, this.currentRunnerScale + 1);
    } else if (queueDepth === 0) {
      computedDesiredScale = Math.max(this.minScale, this.currentRunnerScale - 1);
    }

    if (computedDesiredScale !== this.currentRunnerScale) {
      this.triggerScaleOperation(computedDesiredScale);
    }
  }

  private triggerScaleOperation(targetScale: number) {
    const isScaleUp = targetScale > this.currentRunnerScale;
    observability.logLokiInfo(
      "infrastructure.autoscaler",
      `Scaling GPU worker pools from ${this.currentRunnerScale} to ${targetScale} container nodes.`
    );

    if (isScaleUp) {
      // Simulate provision of high VRAM GPU nodes
      gpuInfrastructure.registerCustomGpuNode({
        url: `http://10.0.0.${10 + targetScale}:8000`,
        gpuModel: "NVIDIA H100 (Dynamic AutoScale Node)",
        temperature: 35,
        availableVramGb: 80,
        activeJobs: 0
      });
      observability.recordMetrics("infra.gpu_provisioned", 1);
    } else {
      // Scale down representing idle shutdown mechanisms
      observability.recordMetrics("infra.gpu_decommissioned", 1);
    }

    this.currentRunnerScale = targetScale;
    observability.recordMetrics("infra.gpu_cluster_nodes", this.currentRunnerScale);
  }

  public getCurrentScale(): number {
    return this.currentRunnerScale;
  }

  public destroy() {
    if (this.scalerTick) clearInterval(this.scalerTick);
  }
}

export const gpuAutoScaler = new GPUAutoScaler();
