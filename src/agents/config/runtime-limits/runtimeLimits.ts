/**
 * AGENT RUNTIME EXECUTION LIMITS
 * Defines resource ceiling constraints such as maximum memory MB levels,
 * token processing ceilings, and maximum request rate limits to secure the runtime.
 */

export interface AgentRuntimeLimits {
  agentId: string;
  maxMemoryMb: number;
  tokenCeiling: number;
  timeLimitMs: number;
  maxRps: number;
}

export class AgentRuntimeLimitsRegistry {
  private static instance: AgentRuntimeLimitsRegistry;
  private limits: Map<string, AgentRuntimeLimits> = new Map();

  private constructor() {
    this.bootstrapLimits();
  }

  static getInstance(): AgentRuntimeLimitsRegistry {
    if (!AgentRuntimeLimitsRegistry.instance) {
      AgentRuntimeLimitsRegistry.instance = new AgentRuntimeLimitsRegistry();
    }
    return AgentRuntimeLimitsRegistry.instance;
  }

  private bootstrapLimits() {
    // Planner - high memory & time limit, lower rps
    this.limits.set('planner-agent', {
      agentId: 'planner-agent',
      maxMemoryMb: 256,
      tokenCeiling: 2000000,
      timeLimitMs: 15000,
      maxRps: 2
    });

    // Frontend - low latency/speed, medium memory
    this.limits.set('frontend-agent', {
      agentId: 'frontend-agent',
      maxMemoryMb: 180,
      tokenCeiling: 1500000,
      timeLimitMs: 6000,
      maxRps: 15
    });

    // Backend - fast speed, medium limits
    this.limits.set('backend-agent', {
      agentId: 'backend-agent',
      maxMemoryMb: 190,
      tokenCeiling: 1500000,
      timeLimitMs: 5000,
      maxRps: 20
    });

    // Database - strict limits, offline safety
    this.limits.set('database-agent', {
      agentId: 'database-agent',
      maxMemoryMb: 120,
      tokenCeiling: 500000,
      timeLimitMs: 4000,
      maxRps: 5
    });

    // Validation - high efficiency, light weight
    this.limits.set('validation-agent', {
      agentId: 'validation-agent',
      maxMemoryMb: 128,
      tokenCeiling: 800000,
      timeLimitMs: 3500,
      maxRps: 30
    });
  }

  getLimits(agentId: string): AgentRuntimeLimits {
    return this.limits.get(agentId) || {
      agentId,
      maxMemoryMb: 128,
      tokenCeiling: 1000000,
      timeLimitMs: 5000,
      maxRps: 10
    };
  }

  getLimitsList(): AgentRuntimeLimits[] {
    return Array.from(this.limits.values());
  }

  /**
   * Assures that active memory usages remain under the legal structural ceiling.
   */
  checkLimitViolations(agentId: string, measuredMemoryMb: number, measuredTokens: number): {
    tripped: boolean;
    violatedMetric?: 'memory' | 'tokens' | 'none';
    ceilingValue?: number;
  } {
    const lim = this.getLimits(agentId);
    if (measuredMemoryMb > lim.maxMemoryMb) {
      return { tripped: true, violatedMetric: 'memory', ceilingValue: lim.maxMemoryMb };
    }
    if (measuredTokens > lim.tokenCeiling) {
      return { tripped: true, violatedMetric: 'tokens', ceilingValue: lim.tokenCeiling };
    }

    return { tripped: false, violatedMetric: 'none' };
  }
}
