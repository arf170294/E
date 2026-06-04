/**
 * GOVERNANCE MODES
 * Couples behaviour profiles to strict sandbox rule checks.
 * Under high-accuracy or enterprise-safe profiles, locks mutations
 * and prevents deployment to staging/production without automated/manual gates.
 */

import { ValidationStrictness } from '../behaviour-profiles/behaviourProfiles';

export interface GovernanceGatingRule {
  ruleId: string;
  enforceASTReview: boolean;
  blocklistingEnabled: boolean;
  mandatoryTestPassRatio: number; // 0 to 1
}

export class GovernanceModeEvaluator {
  static getGatingRules(strictness: ValidationStrictness): GovernanceGatingRule {
    switch (strictness) {
      case 'loose':
        return {
          ruleId: 'gate-relaxed',
          enforceASTReview: false,
          blocklistingEnabled: false,
          mandatoryTestPassRatio: 0.5
        };
      case 'strict':
        return {
          ruleId: 'gate-standard',
          enforceASTReview: true,
          blocklistingEnabled: true,
          mandatoryTestPassRatio: 0.8
        };
      case 'absolute':
        return {
          ruleId: 'gate-ironclad',
          enforceASTReview: true,
          blocklistingEnabled: true,
          mandatoryTestPassRatio: 1.0
        };
    }
  }
}
