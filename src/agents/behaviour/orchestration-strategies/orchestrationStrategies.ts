/**
 * ORCHESTRATION STRATEGIES
 * Guides concurrency, retry mechanics, task prioritization,
 * and sequencing policies according to chosen profile traits.
 */

import { OrchestrationAggressiveness } from '../behaviour-profiles/behaviourProfiles';

export interface OrchestrationStrategy {
  maxConcurrencyLimit: number;
  sequencingMode: 'conservative-serial' | 'parallel-batch' | 'speculative';
  retryCooldownMs: number;
  conflictCheckStrictness: 'low' | 'normal' | 'strict';
}

export class OrchestrationStrategyEngine {
  static getStrategy(aggressiveness: OrchestrationAggressiveness): OrchestrationStrategy {
    switch (aggressiveness) {
      case 'low':
        return {
          maxConcurrencyLimit: 1,
          sequencingMode: 'conservative-serial',
          retryCooldownMs: 5000,
          conflictCheckStrictness: 'strict'
        };
      case 'medium':
        return {
          maxConcurrencyLimit: 3,
          sequencingMode: 'parallel-batch',
          retryCooldownMs: 2000,
          conflictCheckStrictness: 'normal'
        };
      case 'high':
        return {
          maxConcurrencyLimit: 8,
          sequencingMode: 'speculative',
          retryCooldownMs: 500,
          conflictCheckStrictness: 'low'
        };
    }
  }
}
