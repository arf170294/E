/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ConnectorHandshake {
  connectorId: string;
  targetUrl: string;
  handshakeStatus: 'success' | 'failed' | 'idle';
  lastPingMs: number;
}

export class ConnectorManager {
  private static instance: ConnectorManager;
  private activeConnectors: Map<string, ConnectorHandshake> = new Map();

  private constructor() {}

  static getInstance(): ConnectorManager {
    if (!ConnectorManager.instance) {
      ConnectorManager.instance = new ConnectorManager();
    }
    return ConnectorManager.instance;
  }

  registerAndTestConnector(id: string, url: string): Promise<ConnectorHandshake> {
    return new Promise((resolve) => {
      // Create lazy connector
      const connector: ConnectorHandshake = {
        connectorId: id,
        targetUrl: url,
        handshakeStatus: 'idle',
        lastPingMs: 0
      };
      this.activeConnectors.set(id, connector);

      // Simulate API handshake latency and validation checks (Part 9 diagnostics)
      setTimeout(() => {
        const isSelfHostedDev = url.includes('localhost') || url.includes('.internal') || url.includes('127.0.0.1');
        const updated: ConnectorHandshake = {
          connectorId: id,
          targetUrl: url,
          handshakeStatus: isSelfHostedDev ? 'success' : 'failed',
          lastPingMs: isSelfHostedDev ? Math.round(15 + Math.random() * 45) : Infinity
        };
        this.activeConnectors.set(id, updated);
        resolve(updated);
      }, 1000);
    });
  }

  getConnectors(): ConnectorHandshake[] {
    return Array.from(this.activeConnectors.values());
  }
}
