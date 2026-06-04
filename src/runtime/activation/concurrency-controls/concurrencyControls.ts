/**
 * CONCURRENCY CONTROLS
 * Coordinates active worker slots, thread safety allocations, and queue tuning.
 * Binds running threads count with the limits set by the staging operational profile.
 */

import { ActivationProfilesRegistry } from '../activation-profiles/activationProfiles';
import { ConcurrencyControlSystem } from '../../orchestration/concurrency-control/concurrencyControl';

export interface ConcurrencyStatus {
  activeWorkersCount: number;
  maxWorkersLimit: number;
  availableSlots: number;
  throttledRequestsCount: number;
  scalingPolicy: string;
}

export class AgentConcurrencyScheduler {
  private static instance: AgentConcurrencyScheduler;
  private profileRegistry = ActivationProfilesRegistry.getInstance();
  private controlSystem = ConcurrencyControlSystem.getInstance();
  private throttledRequestsCount = 0;

  private constructor() {}

  static getInstance(): AgentConcurrencyScheduler {
    if (!AgentConcurrencyScheduler.instance) {
      AgentConcurrencyScheduler.instance = new AgentConcurrencyScheduler();
    }
    return AgentConcurrencyScheduler.instance;
  }

  getConcurrencyStatus(): ConcurrencyStatus {
    const profile = this.profileRegistry.getCurrentProfile();
    const running = this.controlSystem.getRunningCount();
    const limit = profile.concurrencyLimit;

    // Apply configuration constraint dynamically to core system
    this.controlSystem.reconfigurePoolSize(limit);

    return {
      activeWorkersCount: running,
      maxWorkersLimit: limit,
      availableSlots: Math.max(0, limit - running),
      throttledRequestsCount: this.throttledRequestsCount,
      scalingPolicy: profile.id === 'experimental' ? 'Limitless Stress Pacing' : profile.id === 'autonomous_build' ? 'High Parallel Bound' : 'Constrained Thread Block'
    };
  }

  /**
   * Attempts to claim a worker slot.
   */
  requestExecutionToken(): { allowed: boolean; availableSlots: number } {
    const status = this.getConcurrencyStatus();
    
    if (status.activeWorkersCount >= status.maxWorkersLimit) {
      this.throttledRequestsCount++;
      return { allowed: false, availableSlots: 0 };
    }

    const claimed = this.controlSystem.claimWorkerSlot();
    const finalRunning = this.controlSystem.getRunningCount();
    
    return {
      allowed: claimed,
      availableSlots: Math.max(0, status.maxWorkersLimit - finalRunning)
    };
  }

  /**
   * Releases an active worker slot.
   */
  releaseExecutionToken(): void {
    this.controlSystem.releaseWorkerSlot();
  }
}
