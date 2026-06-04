import { previewTransportService } from '../../services/previewTransportService';

export interface TelemetryMetric {
  event: string;
  timestamp: number;
  latency?: number;
  status: 'success' | 'warning' | 'error';
  metadata?: Record<string, any>;
}

export class ComponentBridgeClass {
  private eventHandlers: Set<(event: { type: string; payload: any }) => void> = new Set();
  private telemetryBuffer: TelemetryMetric[] = [];

  constructor() {
    this.setupListeners();
  }

  private isValidOrigin(origin: string): boolean {
    if (!origin) return false;
    if (origin === window.location.origin || origin === 'null') return true;
    if (origin.endsWith('.run.app') || origin.endsWith('.external.com') || origin.endsWith('.external')) return true;
    return false;
  }

  private setupListeners() {
    if (typeof window !== 'undefined') {
      window.addEventListener('message', (event) => {
        // Origin validation
        if (!this.isValidOrigin(event.origin)) {
          return;
        }
        
        // Allowed message channels check
        const allowedChannels = ['EDYA_BRIDGE_EVENT', 'PREVIEW_TELEMETRY_LOG', 'EDYA_ORCHESTRATION_EVENT'];
        if (event.data && typeof event.data === 'object' && allowedChannels.includes(event.data.type)) {
          if (event.data.type === 'EDYA_BRIDGE_EVENT') {
            this.triggerLocalHandlers(event.data.payload);
          }
        }
      });
    }
  }

  public registerTelemetry(event: string, status: 'success' | 'warning' | 'error', metadata?: Record<string, any>) {
    const metric: TelemetryMetric = {
      event,
      timestamp: Date.now(),
      status,
      metadata
    };
    this.telemetryBuffer.push(metric);
    console.log(`[ComponentBridge] Telemetry logged: ${event} (${status})`, metadata);

    // Sync back up to parent frame safely with origin validation
    if (typeof window !== 'undefined') {
      const parentOrigin = window.location.origin || '*';
      window.parent.postMessage({
        type: 'PREVIEW_TELEMETRY_LOG',
        details: {
          metric,
          timestamp: Date.now()
        }
      }, parentOrigin);
    }
  }

  public dispatchEvent(type: string, payload: any) {
    console.log(`[ComponentBridge] Dispatching event: ${type}`, payload);
    if (typeof window !== 'undefined') {
      const parentOrigin = window.location.origin || '*';
      // Broadcast to parents
      window.parent.postMessage({
        type: 'EDYA_ORCHESTRATION_EVENT',
        eventBusType: type,
        payload,
        timestamp: Date.now()
      }, parentOrigin);

      // Dispatch real CustomEvent
      window.dispatchEvent(new CustomEvent('edya-bridge-custom-event', {
        detail: { type, payload }
      }));
    }
  }

  public subscribe(callback: (event: { type: string; payload: any }) => void): () => void {
    this.eventHandlers.add(callback);
    return () => {
      this.eventHandlers.delete(callback);
    };
  }

  private triggerLocalHandlers(eventPayload: { type: string; payload: any }) {
    this.eventHandlers.forEach(cb => {
      try {
        cb(eventPayload);
      } catch (err) {
        console.error('[ComponentBridge] Subscriber execution failed:', err);
      }
    });
  }

  public getTelemetryBuffer(): TelemetryMetric[] {
    return [...this.telemetryBuffer];
  }

  public clearTelemetry() {
    this.telemetryBuffer = [];
  }
}

export const ComponentBridge = new ComponentBridgeClass();
