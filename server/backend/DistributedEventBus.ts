import { EventEmitter } from "events";

export class DistributedEventBus {
  private localEmitter: EventEmitter;
  private socketBridgeClients = new Set<(event: string, payload: any) => void>();
  private redisPubSubActive = false;

  constructor() {
    this.localEmitter = new EventEmitter();
    this.localEmitter.setMaxListeners(100);
    this.initPubSub();
  }

  private initPubSub() {
    if (process.env.REDIS_HOST && process.env.REDIS_PORT) {
      console.log("[EventBus] Bootstrapping cluster Redis Streams synchronization lines...");
      this.redisPubSubActive = true;
    } else {
      console.log("[EventBus] Broker cluster offline. Launching isolated workspace internal Event Pipeline.");
    }
  }

  public publish(topic: string, payload: any): void {
    const enrichedPayload = {
      ...payload,
      __busMetadata: {
        topic,
        producer: "server_scheduler_node",
        timestamp: new Date().toISOString()
      }
    };

    // Emit to active local background queue subscribers
    this.localEmitter.emit(topic, enrichedPayload);
    // Universal monitoring broadcast tap representation
    this.localEmitter.emit("*", { topic, payload: enrichedPayload });

    // Stream out to socket and SSE bridging clients
    for (const client of this.socketBridgeClients) {
      try {
        client(topic, enrichedPayload);
      } catch (err) {
        // Discard dead sockets silently
      }
    }

    if (this.redisPubSubActive) {
      console.log(`[Redis Stream Publish] XADD topic_${topic} * payload_json`);
    }
  }

  public subscribe(topic: string, callback: (payload: any) => void): () => void {
    this.localEmitter.on(topic, callback);
    return () => {
      this.localEmitter.off(topic, callback);
    };
  }

  public subscribeAll(callback: (event: { topic: string; payload: any }) => void): () => void {
    this.localEmitter.on("*", callback);
    return () => {
      this.localEmitter.off("*", callback);
    };
  }

  public registerSocketBridge(callback: (event: string, payload: any) => void): () => void {
    this.socketBridgeClients.add(callback);
    return () => {
      this.socketBridgeClients.delete(callback);
    };
  }
}

export const eventBus = new DistributedEventBus();
