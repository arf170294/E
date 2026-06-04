/**
 * ORCHESTRATION CONCURRENCY CONTROL
 * Limits parallel executing agent routines to prevent resource starvation,
 * backing off and stalling requests when threads reach execution thresholds.
 */

import { PerformanceOptimisationSystem } from '../../performance/performanceOptimization';

export class ConcurrencyControlSystem {
  private static instance: ConcurrencyControlSystem;
  private perfSystem = PerformanceOptimisationSystem.getInstance();
  private maxActiveWorkers = 8;
  private runningWorkerCount = 0;

  private constructor() {}

  static getInstance(): ConcurrencyControlSystem {
    if (!ConcurrencyControlSystem.instance) {
      ConcurrencyControlSystem.instance = new ConcurrencyControlSystem();
    }
    return ConcurrencyControlSystem.instance;
  }

  getMaxWorkers(): number {
    return this.maxActiveWorkers;
  }

  getRunningCount(): number {
    return this.runningWorkerCount;
  }

  /**
   * Assess if another agent routine can safe boot immediately.
   */
  claimWorkerSlot(): boolean {
    const caps = this.perfSystem.getConcurrency();
    if (this.runningWorkerCount >= this.maxActiveWorkers) {
      caps.throttledRequestsCount++;
      return false; // Throttled
    }

    this.runningWorkerCount++;
    caps.activeThreads = this.runningWorkerCount;
    return true;
  }

  releaseWorkerSlot(): void {
    const caps = this.perfSystem.getConcurrency();
    this.runningWorkerCount = Math.max(0, this.runningWorkerCount - 1);
    caps.activeThreads = this.runningWorkerCount;
  }

  reconfigurePoolSize(newLimit: number): void {
    this.maxActiveWorkers = Math.max(1, newLimit);
  }
}
