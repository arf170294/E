/**
 * RUNTIME TELEMETRY SYSTEM
 * Tracks micro-agent request traces, latency statistics, execution event streams, and connector reliability levels.
 */

import { ExecutionStreamRegulator } from '../../services/ExecutionStreamRegulator';

export interface TelemetryTrace {
  id: string;
  timestamp: string;
  sourceAgent: string;
  targetId: string;
  action: string;
  latencyMs: number;
  status: 'success' | 'warning' | 'error';
  payloadSummary: string;
}

export interface MetricDataPoint {
  label: string;
  value: number;
  trend: 'up' | 'down' | 'stable';
}

export class RuntimeTelemetrySystem {
  private static instance: RuntimeTelemetrySystem;
  private traces: TelemetryTrace[] = [];
  private eventLogs: string[] = [];
  private subscribers: Set<() => void> = new Set();

  // Integrated ExecutionStreamRegulator to batch and bundle telemetry changes to avoid React render storms
  private telemetryRegulator = ExecutionStreamRegulator.getTelemetryRegulator((batchedTraces: TelemetryTrace[]) => {
    batchedTraces.forEach(trace => {
      this.traces.unshift(trace);
      this.eventLogs.unshift(`[${new Date().toLocaleTimeString()}] TRACE: ${trace.sourceAgent} invoker status: ${trace.status.toUpperCase()} (${trace.latencyMs}ms)`);
    });
    // Truncate sizes dynamically to preserve memory
    if (this.traces.length > 500) {
      this.traces = this.traces.slice(0, 500);
    }
    if (this.eventLogs.length > 500) {
      this.eventLogs = this.eventLogs.slice(0, 500);
    }
    // Broadcast notifications to active subscribers
    this.subscribers.forEach(sub => {
      try {
        sub();
      } catch (err) {
        console.warn("[Telemetry] Subscriber notify warning:", err);
      }
    });
  });

  private constructor() {
    this.bootstrapTelemetry();
  }

  static getInstance(): RuntimeTelemetrySystem {
    if (!RuntimeTelemetrySystem.instance) {
      RuntimeTelemetrySystem.instance = new RuntimeTelemetrySystem();
    }
    return RuntimeTelemetrySystem.instance;
  }

  /**
   * Safe registration hook for telemetry dashboard observers
   */
  subscribe(callback: () => void): () => void {
    this.subscribers.add(callback);
    return () => {
      this.subscribers.delete(callback);
    };
  }

  private bootstrapTelemetry() {
    this.traces = [
      {
        id: 'trace-1',
        timestamp: new Date(Date.now() - 600000).toISOString(),
        sourceAgent: 'RuntimeHealthAgent',
        targetId: 'conn-gcal',
        action: 'validateConnection',
        latencyMs: 420,
        status: 'warning',
        payloadSummary: 'HTTP 429 Rate limit detected during token handshake.'
      },
      {
        id: 'trace-2',
        timestamp: new Date(Date.now() - 300000).toISOString(),
        sourceAgent: 'DeploymentAgent',
        targetId: 'dep-sandbox-latest',
        action: 'promoteCluster',
        latencyMs: 1250,
        status: 'success',
        payloadSummary: 'Sandbox container compilation completed within SLA limits.'
      },
      {
        id: 'trace-3',
        timestamp: new Date(Date.now() - 50000).toISOString(),
        sourceAgent: 'ValidationAgent',
        targetId: 'gov-rbac-sandbox',
        action: 'auditPermissions',
        latencyMs: 65,
        status: 'success',
        payloadSummary: 'Multi-approval policy evaluated successfully, no drift identified.'
      }
    ];

    this.eventLogs = [
      `[${new Date(Date.now() - 1200000).toLocaleTimeString()}] EVENT: Telemetry collector initiated for tenant 'tenant-edya-cloud-prod'.`,
      `[${new Date(Date.now() - 900000).toLocaleTimeString()}] METRIC: System average latency settled at 154ms.`
    ];
  }

  getTraces(): TelemetryTrace[] {
    return this.traces;
  }

  getEventLogs(): string[] {
    return this.eventLogs;
  }

  logTrace(trace: Omit<TelemetryTrace, 'id' | 'timestamp'>): TelemetryTrace {
    const newTrace: TelemetryTrace = {
      ...trace,
      id: `trace-${Math.round(Math.random() * 100000)}`,
      timestamp: new Date().toISOString()
    };
    // Direct and unregulated additions are prohibited. All pipeline logs flow through the stream regulator.
    const isCritical = trace.status === 'error';
    this.telemetryRegulator.enqueue(newTrace, isCritical);
    return newTrace;
  }

  clear() {
    this.traces = [];
    this.eventLogs = [];
  }
}
