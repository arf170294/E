/**
 * CONNECTOR OBSERVABILITY & PERFORMANCE METRICS
 * Monitors integration health, authentications state, error thresholds, and automatic retry attempts.
 */

export interface ConnectorHealthSpec {
  id: string;
  name: string;
  uptimeFactor: number; // e.g., 99.8
  authStatus: 'active' | 'expired' | 'missing';
  averageResponseMs: number;
  totalRequests: number;
  retryAttemptsCount: number;
}

export class ConnectorObservabilitySystem {
  private static instance: ConnectorObservabilitySystem;
  private connectorHealths: ConnectorHealthSpec[] = [];

  private constructor() {
    this.bootstrapConnectors();
  }

  static getInstance(): ConnectorObservabilitySystem {
    if (!ConnectorObservabilitySystem.instance) {
      ConnectorObservabilitySystem.instance = new ConnectorObservabilitySystem();
    }
    return ConnectorObservabilitySystem.instance;
  }

  private bootstrapConnectors() {
    this.connectorHealths = [
      {
        id: 'conn-stripe',
        name: 'Stripe Gateway Connector',
        uptimeFactor: 99.98,
        authStatus: 'active',
        averageResponseMs: 145,
        totalRequests: 2450,
        retryAttemptsCount: 16
      },
      {
        id: 'conn-gcal',
        name: 'External Calendar API',
        uptimeFactor: 98.45,
        authStatus: 'active',
        averageResponseMs: 382,
        totalRequests: 820,
        retryAttemptsCount: 48
      },
      {
        id: 'conn-hubspot',
        name: 'HubSpot Marketing Sync',
        uptimeFactor: 95.20,
        authStatus: 'expired',
        averageResponseMs: 820,
        totalRequests: 140,
        retryAttemptsCount: 12
      }
    ];
  }

  getHealths(): ConnectorHealthSpec[] {
    return this.connectorHealths;
  }

  renewConnectorToken(id: string) {
    const conn = this.connectorHealths.find(c => c.id === id);
    if (conn) {
      conn.authStatus = 'active';
      conn.uptimeFactor = Math.min(100, conn.uptimeFactor + 1);
    }
  }

  registerApiRequest(id: string, latencyMs: number, failed: boolean) {
    const conn = this.connectorHealths.find(c => c.id === id);
    if (conn) {
      conn.totalRequests += 1;
      conn.averageResponseMs = Math.round((conn.averageResponseMs * 0.9) + (latencyMs * 0.1));
      if (failed) {
        conn.retryAttemptsCount += 1;
      }
    }
  }

  recordPing(id: string, latencyMs: number) {
    this.registerApiRequest(id, latencyMs, false);
  }

  updateAuthStatus(id: string, status: 'active' | 'expired' | 'missing') {
    if (status === 'active') {
      this.renewConnectorToken(id);
    } else {
      const conn = this.connectorHealths.find(c => c.id === id);
      if (conn) {
        conn.authStatus = status;
      }
    }
  }
}
