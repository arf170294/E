// EDYA Runtime Core - Asynchronous Orchestration Router & Decoupled Agent Event Bus
import { RuntimeTelemetrySystem } from '../telemetry/runtimeTelemetry';
import { ExecutionStreamRegulator } from '../../services/ExecutionStreamRegulator';

export interface AgentEvent {
  id: string;
  sourceAgentId: string;
  targetAgentId?: string; // Broadcast if unspecified
  eventType: 'TASK_ASSIGNED' | 'TASK_COMPLETED' | 'DATA_PROCESSED' | 'ERROR_ENCOUNTERED' | 'REALLOCATION_DIRECTIVE';
  payload: Record<string, any>;
  timestamp: string;
  deliveryAttempts: number;
  deliveryStatus: 'queued' | 'delivered' | 'failed' | 'retry_pending';
}

export type EventBusSubscriber = (event: AgentEvent) => void;

export class AgentEventBus {
  private static instance: AgentEventBus;
  private events: AgentEvent[] = [];
  private subscribers: Record<string, EventBusSubscriber[]> = {};
  private uiListeners: (() => void)[] = [];

  // Regulate UI thread notifies using getEventBusRegulator
  private eventBusRegulator = ExecutionStreamRegulator.getEventBusRegulator(() => {
    this.uiListeners.forEach(listener => {
      try {
        listener();
      } catch (err) {
        console.warn("[AgentEventBus] Registered change listener threw error:", err);
      }
    });
  });

  private constructor() {
    this.bootstrapEventHistory();
  }

  static getInstance(): AgentEventBus {
    if (!AgentEventBus.instance) {
      AgentEventBus.instance = new AgentEventBus();
    }
    return AgentEventBus.instance;
  }

  onChange(listener: () => void) {
    this.uiListeners.push(listener);
  }

  private notify() {
    this.eventBusRegulator.enqueue(null);
  }


  private bootstrapEventHistory() {
    this.events = [
      {
        id: 'ev-01',
        sourceAgentId: 'agent-devops-01',
        eventType: 'TASK_COMPLETED',
        payload: { taskName: 'Cluster Deployment Verification', compileTimeMs: 420 },
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        deliveryAttempts: 1,
        deliveryStatus: 'delivered'
      }
    ];
  }

  getEvents(): AgentEvent[] {
    return this.events;
  }

  /**
   * Subscribe to specific event types
   */
  subscribe(eventType: string, subscriber: EventBusSubscriber): () => void {
    if (!this.subscribers[eventType]) {
      this.subscribers[eventType] = [];
    }
    this.subscribers[eventType].push(subscriber);

    return () => {
      this.subscribers[eventType] = this.subscribers[eventType].filter(sub => sub !== subscriber);
    };
  }

  /**
   * Publishes an orchestration payload to registered subscribers asynchronously.
   */
  publish(event: Omit<AgentEvent, 'id' | 'timestamp' | 'deliveryAttempts' | 'deliveryStatus'>): AgentEvent {
    const freshEvent: AgentEvent = {
      ...event,
      id: `ev-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      deliveryAttempts: 1,
      deliveryStatus: 'delivered'
    };

    this.events.unshift(freshEvent);
    this.notify();

    // Trigger subscribers in asynchronous loop (Task Queue emulation)
    const targets = this.subscribers[event.eventType] || [];
    setTimeout(() => {
      targets.forEach(subscriber => {
        try {
          subscriber(freshEvent);
        } catch (err) {
          console.error(`Sub error on event type "${event.eventType}"`, err);
        }
      });
    }, 0);

    try {
      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: event.sourceAgentId,
        targetId: event.targetAgentId || 'BROADCAST_POOL',
        action: 'EVENT_BUS_PUBLISH',
        latencyMs: 1.5,
        status: 'success',
        payloadSummary: `Broadcast type: "${event.eventType}" published to ${targets.length} subscriber threads.`
      });
    } catch (_) {}

    return freshEvent;
  }
}
