import { Request, Response } from "express";
import { eventBus } from "./DistributedEventBus";

export class RealtimeRuntimeGateway {
  private activeClients = new Set<Response>();

  constructor() {
    this.initRealtimeEmitter();
  }

  private initRealtimeEmitter() {
    // Map internal EventBus logs and messages straight to outer client interfaces
    eventBus.registerSocketBridge((topic, payload) => {
      this.broadcastToSsePool(topic, payload);
    });
  }

  public registerSseConnection(req: Request, res: Response) {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders && res.flushHeaders();

    this.activeClients.add(res);
    console.log(`[RealtimeGateway] Client attached SSE bridge. Active monitors: ${this.activeClients.size}`);

    // Initial keepalive beacon
    res.write(`data: ${JSON.stringify({ event: "connection.established", text: "Distributed core telemetry feed attached." })}\n\n`);

    req.on("close", () => {
      this.activeClients.delete(res);
      console.log(`[RealtimeGateway] Client detached. Active monitors: ${this.activeClients.size}`);
    });
  }

  private broadcastToSsePool(event: string, payload: any) {
    const payloadStr = JSON.stringify({ event, payload });
    for (const client of this.activeClients) {
      try {
        client.write(`data: ${payloadStr}\n\n`);
      } catch (err) {
        this.activeClients.delete(client);
      }
    }
  }

  public getActiveSessionCount(): number {
    return this.activeClients.size;
  }
}

export const realtimeGateway = new RealtimeRuntimeGateway();
