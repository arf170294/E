import { DetectionAnomaly, HealthMetrics } from './types';
import { DetectionAgents } from './DetectionAgents';
import { DetectionNoiseGovernor } from './DetectionNoiseGovernor';
import { WorkspaceOperationalHealthScore } from './WorkspaceOperationalHealthScore';
import { OperationalDetectionEventBus } from './OperationalDetectionEventBus';

export class OperationalDetectionOrchestratorClass {
  private scanInterval: number | null = null;
  private memoryPercent: number = 42;
  private latencyMs: number = 6;
  private sseStatus: string = 'connected';
  private activeLock: any = null;
  private pendingQueueCount: number = 0;
  private warningsCount: number = 0;

  /**
   * Updates current environmental telemetry parameters to keep simulated/real agents highly accurate.
   */
  public updateTelemetry(telemetry: {
    memoryPercent?: number;
    latencyMs?: number;
    sseStatus?: string;
    activeLock?: any;
    pendingQueueCount?: number;
    warningsCount?: number;
  }) {
    if (telemetry.memoryPercent !== undefined) this.memoryPercent = telemetry.memoryPercent;
    if (telemetry.latencyMs !== undefined) this.latencyMs = telemetry.latencyMs;
    if (telemetry.sseStatus !== undefined) this.sseStatus = telemetry.sseStatus;
    if (telemetry.activeLock !== undefined) this.activeLock = telemetry.activeLock;
    if (telemetry.pendingQueueCount !== undefined) this.pendingQueueCount = telemetry.pendingQueueCount;
    if (telemetry.warningsCount !== undefined) this.warningsCount = telemetry.warningsCount;

    // Trigger an immediate scan on relevant telemetry shift (throttled auto-recalculation)
    this.runSingleScan();
  }

  /**
   * Initiates continuous background operation detection loop.
   */
  public startObservationLoop() {
    if (this.scanInterval) return;

    console.log("[Operational Orchestrator] Activating continuous read-only monitoring...");
    
    // Perform initial scan
    this.runSingleScan();

    // Run periodic scans (Throttled at 6 seconds range to prevent thread overhead)
    this.scanInterval = window.setInterval(() => {
      this.runSingleScan();
    }, 6000);
  }

  /**
   * Halts background loops safely.
   */
  public stopObservationLoop() {
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
  }

  /**
   * Executes continuous read-only audits across all 11 specialized detection systems
   */
  public runSingleScan(): DetectionAnomaly[] {
    const rawAnomalies: DetectionAnomaly[] = [];

    try {
      // Invoke all 11 Agents
      rawAnomalies.push(...DetectionAgents.runArchitectureConsistencyCheck(!!this.activeLock));
      rawAnomalies.push(...DetectionAgents.runCleanupAuditCheck());
      rawAnomalies.push(...DetectionAgents.runRuntimeRepairCheck());
      rawAnomalies.push(...DetectionAgents.runPerformanceRegressionCheck(this.latencyMs));
      rawAnomalies.push(...DetectionAgents.runDependencyHealthCheck());
      rawAnomalies.push(...DetectionAgents.runSessionIsolationCheck());
      rawAnomalies.push(...DetectionAgents.runStreamGovernanceCheck(this.sseStatus));
      rawAnomalies.push(...DetectionAgents.runMemoryGovernanceCheck(this.memoryPercent));
      rawAnomalies.push(...DetectionAgents.runPreviewGovernanceCheck());
      rawAnomalies.push(...DetectionAgents.runRuntimeOwnershipCheck(!!this.activeLock));
      rawAnomalies.push(...DetectionAgents.runExecutionAnomalyCheck(this.activeLock, this.pendingQueueCount, this.warningsCount));
    } catch (err) {
      console.error("[Operational Orchestrator] Critical agent scan error:", err);
    }

    // 12. Suppress, deduplicate & batch repeated triggers via Noise Governor
    const governedAnomalies = DetectionNoiseGovernor.governNoise(rawAnomalies);

    // 13. Tally real-time operational health scores
    const healthMetrics = WorkspaceOperationalHealthScore.calculateHealth(governedAnomalies);

    // 14. Broadcast to the centralized Event Bus
    OperationalDetectionEventBus.updateDetections(governedAnomalies);
    OperationalDetectionEventBus.updateHealth(healthMetrics);

    return governedAnomalies;
  }
}

export const OperationalDetectionOrchestrator = new OperationalDetectionOrchestratorClass();
