import { TraceEvent } from './types';
import { Response } from 'express';
import { ExecutionStreamRegulator } from '../ExecutionStreamRegulator';

export class RealtimeExecutionStream {
  private static instance: RealtimeExecutionStream;
  private listeners: Set<Response> = new Set();
  private eventHistory: TraceEvent[] = [];
  
  // Throttle SSE broadcasts using getSseRegulator
  private sseRegulator = ExecutionStreamRegulator.getSseRegulator((events: TraceEvent[]) => {
    events.forEach(event => {
      const ssePayload = `data: ${JSON.stringify(event)}\n\n`;
      this.listeners.forEach(client => {
        try {
          client.write(ssePayload);
        } catch (err) {
          console.warn("[SSE Stream] Failed writing to consumer, clearing listener.");
          this.listeners.delete(client);
        }
      });
    });
  });

  private constructor() {}

  static getInstance(): RealtimeExecutionStream {
    if (!RealtimeExecutionStream.instance) {
      RealtimeExecutionStream.instance = new RealtimeExecutionStream();
    }
    return RealtimeExecutionStream.instance;
  }

  registerClient(res: Response) {
    this.listeners.add(res);
    console.log(`[SSE Stream] Registered active client listener. Total: ${this.listeners.size}`);

    // Immediately push past history so client catches up
    this.eventHistory.forEach(event => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    });
  }

  unregisterClient(res: Response) {
    this.listeners.delete(res);
    console.log(`[SSE Stream] Unregistered client listener. Total: ${this.listeners.size}`);
  }

  /**
   * Broadcasts a trace event to all connected dashboard listeners.
   */
  broadcastEvent(source: string, type: TraceEvent['type'], message: string, payload?: any) {
    const event: TraceEvent = {
      id: `ev-${Math.round(Math.random() * 900000 + 100000)}`,
      timestamp: new Date().toISOString(),
      source,
      type,
      message,
      payload: payload || {}
    };

    this.eventHistory.push(event);
    if (this.eventHistory.length > 250) {
      this.eventHistory.shift(); // Bound memory growth
    }

    // Queue the event through stream regulator to prevent render saturation on frontends
    this.sseRegulator.enqueue(event);
  }

  getEventHistory(): TraceEvent[] {
    return this.eventHistory;
  }

  clearHistory() {
    this.eventHistory = [];
  }
}
export const realtimeExecutionStream = RealtimeExecutionStream.getInstance();

