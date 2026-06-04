/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TelemetrySummaryPoint {
  timestamp: string;
  avgResponseMs: number;
  totalTokensProcessed: number;
  activeGPUWorkerLoadPercent: number;
  activeQueueBacklogCount: number;
  totalFailoversTriggered: number;
}

export class InfrastructureMonitor {
  private static instance: InfrastructureMonitor;
  private points: TelemetrySummaryPoint[] = [];

  private constructor() {
    this.generateMockTelemetry();
  }

  static getInstance(): InfrastructureMonitor {
    if (!this.instance) {
      this.instance = new InfrastructureMonitor();
    }
    return this.instance;
  }

  private generateMockTelemetry() {
    const hours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];
    this.points = hours.map((h, idx) => ({
      timestamp: h,
      avgResponseMs: Math.round(135 + Math.sin(idx) * 25),
      totalTokensProcessed: Math.round(1500000 + idx * 450000),
      activeGPUWorkerLoadPercent: Math.round(42 + Math.cos(idx) * 20),
      activeQueueBacklogCount: Math.round(1 + Math.sin(idx * 1.5) * 4),
      totalFailoversTriggered: idx > 4 ? 1 : 0
    }));
  }

  getTelemetryPoints(): TelemetrySummaryPoint[] {
    // Keep it slightly dynamic for beautiful UI rendering
    return this.points.map(p => ({
      ...p,
      avgResponseMs: Math.round(p.avgResponseMs + (Math.random() * 6 - 3)),
      activeGPUWorkerLoadPercent: Math.max(10, Math.min(100, Math.round(p.activeGPUWorkerLoadPercent + (Math.random() * 4 - 2)))),
      activeQueueBacklogCount: Math.max(0, Math.round(p.activeQueueBacklogCount + (Math.random() * 2 - 1)))
    }));
  }

  getActiveFailoverLogs(): string[] {
    return [
      `[11:04:12] [FAILOVER] Local edge Ollama returned connection timeout. Switching to cloud NIM fallback node.`,
      `[11:04:15] [RECOVERY] Enterprise proxy successfully routed "synthesis" scope model request to NIM. Latency: 165ms.`,
      `[13:12:45] [SCHEDULER] Assessing VRAM feasible capacity for "Phi-3 Medium instruct" on host GPU node 0. Allocated.`,
      `[14:40:02] [MONITOR] Live GPU node RTX-4090 thermal reading stable at 62°C. Power: 185W.`
    ];
  }
}
