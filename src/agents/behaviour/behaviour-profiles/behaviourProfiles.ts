/**
 * AGENT BEHAVIOUR PROFILES
 * Models behaviour profiles that adjust orchestration aggressiveness, autonomy level,
 * validation strictness, retry limits, model routing preferences, and risk tolerance.
 */

export type OrchestrationAggressiveness = 'low' | 'medium' | 'high';
export type AutonomyLevel = 'low' | 'medium' | 'high' | 'limitless';
export type ValidationStrictness = 'loose' | 'strict' | 'absolute';
export type OptimisationIntensity = 'none' | 'light' | 'aggressive';
export type RoutingPreference = 'speed' | 'accuracy' | 'cost' | 'reasoning';
export type RiskTolerance = 'zero' | 'low' | 'medium' | 'high';

export interface BehaviourProfile {
  id: string;
  name: string;
  description: string;
  orchestrationAggressiveness: OrchestrationAggressiveness;
  autonomyLevel: AutonomyLevel;
  validationStrictness: ValidationStrictness;
  retryLimit: number;
  optimisationIntensity: OptimisationIntensity;
  routingPreference: RoutingPreference;
  riskTolerance: RiskTolerance;
}

export const BEHAVIOUR_PROFILES: Record<string, BehaviourProfile> = {
  'enterprise-safe': {
    id: 'enterprise-safe',
    name: 'Enterprise Safe',
    description: 'Zero tolerance for unverified mutations. Enforces maximum gating with multiple human validations.',
    orchestrationAggressiveness: 'low',
    autonomyLevel: 'low',
    validationStrictness: 'absolute',
    retryLimit: 1,
    optimisationIntensity: 'none',
    routingPreference: 'accuracy',
    riskTolerance: 'zero',
  },
  'conservative': {
    id: 'conservative',
    name: 'Conservative',
    description: 'Slow, cautious progression. High emphasis on sandbox simulations before committing state.',
    orchestrationAggressiveness: 'low',
    autonomyLevel: 'medium',
    validationStrictness: 'strict',
    retryLimit: 2,
    optimisationIntensity: 'light',
    routingPreference: 'accuracy',
    riskTolerance: 'low',
  },
  'balanced': {
    id: 'balanced',
    name: 'Balanced Coordinated',
    description: 'Standard coordinated operational mode. High-SLA routing while preserving safety layers.',
    orchestrationAggressiveness: 'medium',
    autonomyLevel: 'medium',
    validationStrictness: 'strict',
    retryLimit: 3,
    optimisationIntensity: 'light',
    routingPreference: 'reasoning',
    riskTolerance: 'medium',
  },
  'rapid-prototype': {
    id: 'rapid-prototype',
    name: 'Rapid Prototype',
    description: 'High pacing optimisation. Allows parallel mutations in sandboxes without strict stepgates.',
    orchestrationAggressiveness: 'high',
    autonomyLevel: 'high',
    validationStrictness: 'loose',
    retryLimit: 5,
    optimisationIntensity: 'light',
    routingPreference: 'speed',
    riskTolerance: 'high',
  },
  'optimisation-focused': {
    id: 'optimisation-focused',
    name: 'Optimisation Focused',
    description: 'Aggressively scans for token reductions, code compaction, dependency pruning, and index alignment.',
    orchestrationAggressiveness: 'medium',
    autonomyLevel: 'high',
    validationStrictness: 'strict',
    retryLimit: 4,
    optimisationIntensity: 'aggressive',
    routingPreference: 'reasoning',
    riskTolerance: 'medium',
  },
  'low-latency': {
    id: 'low-latency',
    name: 'Low Latency Pacing',
    description: 'Selects the fastest available models (highly cached or local) to execute micro-mutations.',
    orchestrationAggressiveness: 'high',
    autonomyLevel: 'medium',
    validationStrictness: 'loose',
    retryLimit: 3,
    optimisationIntensity: 'none',
    routingPreference: 'speed',
    riskTolerance: 'medium',
  },
  'high-accuracy': {
    id: 'high-accuracy',
    name: 'High Accuracy Spectrum',
    description: 'Forces critical reasoning routing profiles for all decision-trees throughout the task graph.',
    orchestrationAggressiveness: 'low',
    autonomyLevel: 'high',
    validationStrictness: 'absolute',
    retryLimit: 4,
    optimisationIntensity: 'aggressive',
    routingPreference: 'accuracy',
    riskTolerance: 'low',
  }
};

export class CustomBehaviourProfileRegistry {
  private static instance: CustomBehaviourProfileRegistry;
  private currentProfile: BehaviourProfile = BEHAVIOUR_PROFILES['balanced'];

  static getInstance(): CustomBehaviourProfileRegistry {
    if (!CustomBehaviourProfileRegistry.instance) {
      CustomBehaviourProfileRegistry.instance = new CustomBehaviourProfileRegistry();
    }
    return CustomBehaviourProfileRegistry.instance;
  }

  getProfile(): BehaviourProfile {
    return this.currentProfile;
  }

  setProfile(id: string): void {
    if (BEHAVIOUR_PROFILES[id]) {
      this.currentProfile = BEHAVIOUR_PROFILES[id];
    }
  }

  getAllProfiles(): BehaviourProfile[] {
    return Object.values(BEHAVIOUR_PROFILES);
  }
}
