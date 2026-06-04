/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type RegulatorCallback<T> = (batchedItems: T[]) => void;

export class ExecutionStreamRegulator<T> {
  private queue: T[] = [];
  private callback: RegulatorCallback<T>;
  private throttleMs: number;
  private maxBatchSize: number;
  private timer: NodeJS.Timeout | null = null;
  private isProcessing = false;

  constructor(callback: RegulatorCallback<T>, throttleMs = 150, maxBatchSize = 50) {
    this.callback = callback;
    this.throttleMs = throttleMs;
    this.maxBatchSize = maxBatchSize;
  }

  /**
   * Appends execution trace, log telemetry or websocket update to stream queue and schedules throttle batch processing.
   * Supports immediate processing for critical events.
   */
  public enqueue(item: T, isCritical = false) {
    this.queue.push(item);
    if (isCritical) {
      this.flush();
    } else {
      this.scheduleDispatch();
    }
  }

  private scheduleDispatch() {
    if (this.timer) return;

    this.timer = setTimeout(() => {
      this.timer = null;
      this.dispatchBatch();
    }, this.throttleMs);
  }

  /**
   * Immediately processes the pending list to maintain low latency during checkpoint events
   */
  public flush() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.dispatchBatch();
  }

  private dispatchBatch() {
    if (this.queue.length === 0 || this.isProcessing) return;

    this.isProcessing = true;
    try {
      // Dequeue configured batch sizes to buffer heavy trace floods
      const batch = this.queue.splice(0, this.maxBatchSize);
      this.callback(batch);
    } catch (err) {
      console.error('[ExecutionStreamRegulator] Stream batch projection error', err);
    } finally {
      this.isProcessing = false;
      // If items remain, re-schedule instantly
      if (this.queue.length > 0) {
        this.scheduleDispatch();
      }
    }
  }

  public clearQueue() {
    this.queue = [];
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  // ==========================================
  // STATIC SYSTEMS STREAM REGULATORS
  // ==========================================

  /**
   * Static regulator dedicated to telemetry trace pipeline logs
   */
  private static telemetryRegulatorInstance: ExecutionStreamRegulator<any> | null = null;
  public static getTelemetryRegulator(callback: RegulatorCallback<any>): ExecutionStreamRegulator<any> {
    if (!this.telemetryRegulatorInstance) {
      this.telemetryRegulatorInstance = new ExecutionStreamRegulator<any>(callback, 150, 40);
    }
    return this.telemetryRegulatorInstance;
  }

  /**
   * Static regulator dedicated to routing AgentEventBus UI update broadcasts
   */
  private static eventBusRegulatorInstance: ExecutionStreamRegulator<any> | null = null;
  public static getEventBusRegulator(callback: RegulatorCallback<any>): ExecutionStreamRegulator<any> {
    if (!this.eventBusRegulatorInstance) {
      this.eventBusRegulatorInstance = new ExecutionStreamRegulator<any>(callback, 100, 20);
    }
    return this.eventBusRegulatorInstance;
  }

  /**
   * Static regulator dedicated to server-sent events or websocket streams
   */
  private static sseRegulatorInstance: ExecutionStreamRegulator<any> | null = null;
  public static getSseRegulator(callback: RegulatorCallback<any>): ExecutionStreamRegulator<any> {
    if (!this.sseRegulatorInstance) {
      this.sseRegulatorInstance = new ExecutionStreamRegulator<any>(callback, 150, 30);
    }
    return this.sseRegulatorInstance;
  }

  /**
   * Static regulator dedicated to de-bouncing preview refresh storms and reloading iframes
   */
  private static refreshRegulatorInstance: ExecutionStreamRegulator<any> | null = null;
  public static getRefreshRegulator(callback: RegulatorCallback<any>): ExecutionStreamRegulator<any> {
    if (!this.refreshRegulatorInstance) {
      this.refreshRegulatorInstance = new ExecutionStreamRegulator<any>(callback, 400, 1);
    }
    return this.refreshRegulatorInstance;
  }
}

