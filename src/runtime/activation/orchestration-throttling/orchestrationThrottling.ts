/**
 * ORCHESTRATION THROTTLING SYSTEM
 * Calculates and enforces inter-stage wait times, artificial delay injection,
 * and rate pacing on multi-agent execution threads to safe-guard memory and CPU.
 */

import { ActivationProfilesRegistry } from '../activation-profiles/activationProfiles';

export interface ThrottlerMetrics {
  throttlingDelayMs: number;
  totalThrottledCycles: number;
  lastThrottleTimestamp: string;
  pacingLevel: 'real-time' | 'low-pacing' | 'strict-cooldown';
}

export class OrchestrationThrottlingSystem {
  private static instance: OrchestrationThrottlingSystem;
  private profileRegistry = ActivationProfilesRegistry.getInstance();
  private totalThrottledCycles = 0;
  private lastThrottleTimestamp = '-';

  private constructor() {}

  static getInstance(): OrchestrationThrottlingSystem {
    if (!OrchestrationThrottlingSystem.instance) {
      OrchestrationThrottlingSystem.instance = new OrchestrationThrottlingSystem();
    }
    return OrchestrationThrottlingSystem.instance;
  }

  getMetrics(): ThrottlerMetrics {
    const delay = this.getThrottlingDelayMs();
    let pacing: ThrottlerMetrics['pacingLevel'] = 'real-time';
    if (delay > 1000) pacing = 'strict-cooldown';
    else if (delay > 0) pacing = 'low-pacing';

    return {
      throttlingDelayMs: delay,
      totalThrottledCycles: this.totalThrottledCycles,
      lastThrottleTimestamp: this.lastThrottleTimestamp,
      pacingLevel: pacing
    };
  }

  /**
   * Resolves the current sleep delay (in ms) to inject between executing agent steps.
   */
  getThrottlingDelayMs(): number {
    const activeProfile = this.profileRegistry.getCurrentProfile();
    return activeProfile.orchestrationThrottlingMs;
  }

  /**
   * Tracks an active throttle event and registers the timestamp.
   */
  registerThrottleEngagement(): void {
    const delay = this.getThrottlingDelayMs();
    if (delay > 0) {
      this.totalThrottledCycles++;
      this.lastThrottleTimestamp = new Date().toISOString();
    }
  }

  /**
   * Asynchronously sleeps the executing Thread for the duration specified by the current active mode.
   */
  async throttleYield(): Promise<void> {
    const delay = this.getThrottlingDelayMs();
    if (delay > 0) {
      this.registerThrottleEngagement();
      return new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}
