/**
 * INFERENCE SECURITY POLICIES
 * Verifies if active inference steps respect token speed limits,
 * governance approval levels, and sandboxing safety checks.
 */

import { ModelProfile } from '../capability-registry/capabilityRegistry';

export interface GovernanceInferencePolicy {
  policyId: string;
  name: string;
  maxCostLevelAllowed: number; // 0 - 10
  requireOnPremSovereignty: boolean;
  blockedProviders: string[];
  blockVetoedModels: boolean;
  maxTokenOverheadLimit: number;
}

export class InferencePolicyEnforcer {
  private static instance: InferencePolicyEnforcer;
  private activePolicy: GovernanceInferencePolicy;

  private constructor() {
    this.activePolicy = {
      policyId: 'GOV-INFERENCE-STD',
      name: 'Standard Operational Security Sandbox Policy',
      maxCostLevelAllowed: 9, // Allows up to 9/10 cost models (Claude/Nvidia)
      requireOnPremSovereignty: false,
      blockedProviders: ['huggingface'], // Example: HF is unapproved due to open weights safety
      blockVetoedModels: true,
      maxTokenOverheadLimit: 1500000
    };
  }

  static getInstance(): InferencePolicyEnforcer {
    if (!InferencePolicyEnforcer.instance) {
      InferencePolicyEnforcer.instance = new InferencePolicyEnforcer();
    }
    return InferencePolicyEnforcer.instance;
  }

  getActivePolicy() {
    return this.activePolicy;
  }

  updatePolicy(updatedFields: Partial<GovernanceInferencePolicy>) {
    this.activePolicy = {
      ...this.activePolicy,
      ...updatedFields
    };
  }

  /**
   * Asserts if a model is approved under the current active security policies.
   */
  assertPolicyCompliance(model: ModelProfile): { compliant: boolean; errorReason?: string } {
    const policy = this.activePolicy;

    // Cost bounds limits check
    if (model.runtimeCostIndex > policy.maxCostLevelAllowed) {
      return {
        compliant: false,
        errorReason: `Model cost index (${model.runtimeCostIndex}) exceeds active limit (${policy.maxCostLevelAllowed}).`
      };
    }

    // On-Prem data sovereignty policy
    if (policy.requireOnPremSovereignty && model.environmentCompatibility === 'cloud') {
      return {
        compliant: false,
        errorReason: 'Policy requires total data sovereignty. Cloud routing is locked.'
      };
    }

    // Explicitly blocked providers
    if (policy.blockedProviders.includes(model.provider)) {
      return {
        compliant: false,
        errorReason: `Provider '${model.provider}' is explicitly blacklisted by security standards.`
      };
    }

    // Check vetoed models
    if (policy.blockVetoedModels && model.governanceApproval === 'vetoed') {
      return {
        compliant: false,
        errorReason: 'Model has been actively vetoed by system governance auditors.'
      };
    }

    // Context windows limits checks
    if (model.maxContextTokens > policy.maxTokenOverheadLimit) {
      return {
        compliant: false,
        errorReason: `Context size (${model.maxContextTokens}) exceeds max allowed overhead (${policy.maxTokenOverheadLimit}).`
      };
    }

    return { compliant: true };
  }
}
