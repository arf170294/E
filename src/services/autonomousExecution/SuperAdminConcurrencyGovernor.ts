import { realtimeExecutionStream } from './RealtimeExecutionStream';

export interface ConcurrencyLimitConfig {
  maxConcurrentWorkflows: number;
  maxActiveRuntimeSessions: number;
  queueSaturationThreshold: number;
  websocketPressureThreshold: number;
  scalingCap: number;
}

export class SuperAdminConcurrencyGovernor {
  private static instance: SuperAdminConcurrencyGovernor;

  // Fully configurable defaults (to safeguard server infrastructure)
  private config: ConcurrencyLimitConfig = {
    maxConcurrentWorkflows: 3,         // Maximum parallel streams even for root admins
    maxActiveRuntimeSessions: 4,       // Memory slots allocated
    queueSaturationThreshold: 15,      // If more than 15 background tasks persist, block incoming admissions
    websocketPressureThreshold: 100,  // Staggered SSE links
    scalingCap: 5                      // Adaptive agent maximum
  };

  private constructor() {}

  public static getInstance(): SuperAdminConcurrencyGovernor {
    if (!SuperAdminConcurrencyGovernor.instance) {
      SuperAdminConcurrencyGovernor.instance = new SuperAdminConcurrencyGovernor();
    }
    return SuperAdminConcurrencyGovernor.instance;
  }

  /**
   * Fetches active configuration parameters
   */
  public getConfig(): ConcurrencyLimitConfig {
    return this.config;
  }

  /**
   * Allows admins to modify constraints live
   */
  public updateConfig(newConfig: Partial<ConcurrencyLimitConfig>): void {
    this.config = {
      ...this.config,
      ...newConfig
    };

    realtimeExecutionStream.broadcastEvent(
      'SecurityWorker',
      'governance',
      `ADMIN CONCURRENCY LIMITS RECONFIGURED: max limit set to ${this.config.maxConcurrentWorkflows}`
    );
  }

  /**
   * Evaluates if any thresholds have been breached. Returns true if safe to proceed, false otherwise.
   */
  public vetSuperAdminExecution(currentActiveCount: number, currentQueueSize: number): {
    authorized: boolean;
    reason?: string;
  } {
    if (currentActiveCount >= this.config.maxConcurrentWorkflows) {
      return {
        authorized: false,
        reason: `Infrastructure limit tripped: Active workflows [${currentActiveCount}/${this.config.maxConcurrentWorkflows}] reach the maximum safety limit configured for super-admins.`
      };
    }

    if (currentQueueSize >= this.config.queueSaturationThreshold) {
      return {
        authorized: false,
        reason: `Queue Saturation Limit: Queue backlog size [${currentQueueSize}/${this.config.queueSaturationThreshold}] exceeds host capacity limits. Clear tasks first.`
      };
    }

    return { authorized: true };
  }
}

export const superAdminConcurrencyGovernor = SuperAdminConcurrencyGovernor.getInstance();
