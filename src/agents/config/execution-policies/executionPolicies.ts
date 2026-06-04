/**
 * AGENT EXECUTION POLICIES
 * Establishes standard fallback behaviors, error-recovery thresholds,
 * retry delays, and exponential backoff parameters for the agent pool.
 */

export interface ExecutionPolicy {
  id: string;
  name: string;
  maxRetryAttempts: number;
  initialBackoffDelayMs: number;
  backoffFactor: number; // e.g., 2.0 (exponential)
  enableCircuitBreaker: boolean;
  failureThresholdPercentage: number;
}

export class AgentExecutionPolicies {
  private static instance: AgentExecutionPolicies;
  private policies: Map<string, ExecutionPolicy> = new Map();

  private constructor() {
    this.bootstrapPolicies();
  }

  static getInstance(): AgentExecutionPolicies {
    if (!AgentExecutionPolicies.instance) {
      AgentExecutionPolicies.instance = new AgentExecutionPolicies();
    }
    return AgentExecutionPolicies.instance;
  }

  private bootstrapPolicies() {
    // Normal Web service client interactions
    this.policies.set('standard-service-policy', {
      id: 'standard-service-policy',
      name: 'Standard Endpoint Client Policy',
      maxRetryAttempts: 3,
      initialBackoffDelayMs: 200,
      backoffFactor: 2.0,
      enableCircuitBreaker: true,
      failureThresholdPercentage: 15.0
    });

    // High critical database constraints
    this.policies.set('critical-persistence-policy', {
      id: 'critical-persistence-policy',
      name: 'Critical Relational Schema Policy',
      maxRetryAttempts: 2,
      initialBackoffDelayMs: 500,
      backoffFactor: 1.5,
      enableCircuitBreaker: false,
      failureThresholdPercentage: 5.0
    });

    // Rapid event dispatching workflow mapping
    this.policies.set('rapid-event-policy', {
      id: 'rapid-event-policy',
      name: 'Rapid Event Webhook Dispatching',
      maxRetryAttempts: 5,
      initialBackoffDelayMs: 100,
      backoffFactor: 2.5,
      enableCircuitBreaker: true,
      failureThresholdPercentage: 25.0
    });
  }

  getPolicy(policyId: string): ExecutionPolicy {
    return this.policies.get(policyId) || {
      id: 'default',
      name: 'Default Fallback Execution Policy',
      maxRetryAttempts: 3,
      initialBackoffDelayMs: 250,
      backoffFactor: 2.0,
      enableCircuitBreaker: true,
      failureThresholdPercentage: 10.0
    };
  }

  /**
   * Helper solving absolute millisecond backoff delays for a given retry index.
   */
  calculateBackoff(policyId: string, currentRetryIndex: number): number {
    const pol = this.getPolicy(policyId);
    return Math.round(pol.initialBackoffDelayMs * Math.pow(pol.backoffFactor, currentRetryIndex));
  }
}
