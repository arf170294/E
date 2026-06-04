/**
 * FALLBACK AND GRACEFUL DEGRADATION ROUTING ENGINE
 * Maps failover alternatives to guarantee agent tasks don't crash
 * when primary channels face throttling, network blackouts, or on-prem resource traps.
 */

import { ModelProfile } from '../capability-registry/capabilityRegistry';
import { ProviderRegistry } from '../../../infrastructure/providers/providerRegistry';

export interface DropdownFailoverRule {
  primaryModelId: string;
  fallbackModelId: string;
  triggerCondition: 'offline' | 'rate-limited' | 'excess-latency' | 'governance-veto' | 'hardware-overloaded';
  degradedModeActive: boolean;
  recoveryRouteName: string;
}

export class FallbackRoutingSystem {
  private static instance: FallbackRoutingSystem;
  private failoverMatrix: Map<string, DropdownFailoverRule[]> = new Map();
  private fallbackHistory: Array<{
    timestamp: number;
    failedModelId: string;
    routedModelId: string;
    condition: string;
    narrative: string;
  }> = [];

  private constructor() {
    this.bootstrapFailoverMatrix();
  }

  static getInstance(): FallbackRoutingSystem {
    if (!FallbackRoutingSystem.instance) {
      FallbackRoutingSystem.instance = new FallbackRoutingSystem();
    }
    return FallbackRoutingSystem.instance;
  }

  private bootstrapFailoverMatrix() {
    this.failoverMatrix.set('qwen-2.5-coder-32b', [
      {
        primaryModelId: 'qwen-2.5-coder-32b',
        fallbackModelId: 'deepseek-coder-6.7b',
        triggerCondition: 'hardware-overloaded',
        degradedModeActive: true,
        recoveryRouteName: 'vLLM server memory full, fall back to lightweight on-device Ollama.'
      }
    ]);

    this.failoverMatrix.set('react-agent-v2-fine-tuned', [
      {
        primaryModelId: 'react-agent-v2-fine-tuned',
        fallbackModelId: 'qwen-2.5-coder-32b',
        triggerCondition: 'hardware-overloaded',
        degradedModeActive: true,
        recoveryRouteName: 'Local server latency spike, route to Qwen Coder.'
      }
    ]);
  }

  /**
   * Resolves the proper fallback model profile if a core model is flagged with issues.
   */
  resolveFailover(
    failedModel: ModelProfile,
    condition: DropdownFailoverRule['triggerCondition'],
    availableModels: ModelProfile[]
  ): { targetModel: ModelProfile; rule: DropdownFailoverRule } {
    const allowedModels = availableModels.filter(m => {
      const modelIdLower = m.modelId.toLowerCase();
      const providerLower = m.provider.toLowerCase();
      return !modelIdLower.includes('legacy-disabled') && 
             !modelIdLower.includes('unsupported') && 
             !modelIdLower.includes('blocked') &&
             !providerLower.includes('legacy-disabled') && 
             !providerLower.includes('unsupported') &&
             !providerLower.includes('blocked');
    });

    const rules = this.failoverMatrix.get(failedModel.modelId) || [];
    const matchingRule = rules.find((r) => r.triggerCondition === condition);

    if (matchingRule) {
      const matchModel = allowedModels.find((m) => m.modelId === matchingRule.fallbackModelId);
      if (matchModel) {
        this.logFallbackEvent(failedModel.modelId, matchModel.modelId, condition, matchingRule.recoveryRouteName);
        return { targetModel: matchModel, rule: matchingRule };
      }
    }

    // Dynamic failover selection based on capability requirements + online provider status
    try {
      const providerRegistry = ProviderRegistry.getInstance();
      const onlineProviders = providerRegistry.getProviders().filter(p => {
        const idLower = p.id.toLowerCase();
        return p.status === 'online' && !idLower.includes('legacy-disabled') && !idLower.includes('unsupported') && !idLower.includes('blocked');
      });
      const onlineProviderIds = onlineProviders.map(p => p.id);

      const isProviderActive = (mProvider: string) => {
        if (onlineProviderIds.includes(mProvider)) return true;
        return onlineProviders.some(p => p.id.includes(mProvider) || mProvider.includes(p.id));
      };

      // Filter available candidates that exclude the failed model and have an online provider
      const candidates = allowedModels.filter(m => m.modelId !== failedModel.modelId && isProviderActive(m.provider));
      const neededCaps = failedModel.capabilities || [];

      if (candidates.length > 0) {
        // Sort candidates based on capability overlap with failedModel
        const sorted = candidates.sort((a, b) => {
          const aOverlap = (a.capabilities || []).filter(c => neededCaps.includes(c)).length;
          const bOverlap = (b.capabilities || []).filter(c => neededCaps.includes(c)).length;
          if (bOverlap !== aOverlap) {
            return bOverlap - aOverlap;
          }
          return (a.averageLatencyMs || 2000) - (b.averageLatencyMs || 2000);
        });

        const bestMatch = sorted[0];
        const dynamicRule: DropdownFailoverRule = {
          primaryModelId: failedModel.modelId,
          fallbackModelId: bestMatch.modelId,
          triggerCondition: condition,
          degradedModeActive: true,
          recoveryRouteName: `Dynamic capability failover triggered. Redirected workload to ${bestMatch.name} (${bestMatch.provider}) maintaining needed capabilities.`
        };

        this.logFallbackEvent(failedModel.modelId, bestMatch.modelId, condition, dynamicRule.recoveryRouteName);
        return { targetModel: bestMatch, rule: dynamicRule };
      }
    } catch (e) {
      console.warn("Unable to perform dynamic status-based failover, reverting to standard fallback:", e);
    }

    // Default universal fallback: Llama 3.1 70B (always active and high capacity)
    const fallbackModel = allowedModels.find((m) => m.modelId === 'meta/llama-3.1-70b-instruct' || m.modelId === 'meta/llama-3.1-8b-instruct');
    const backupModel = fallbackModel || allowedModels[0] || failedModel;
    
    const fallbackRule: DropdownFailoverRule = {
      primaryModelId: failedModel.modelId,
      fallbackModelId: backupModel.modelId,
      triggerCondition: condition,
      degradedModeActive: true,
      recoveryRouteName: `Emergency safeguard triggered. Routing to standard generalist ${backupModel.name}.`
    };

    if (failedModel.modelId !== backupModel.modelId) {
      this.logFallbackEvent(failedModel.modelId, backupModel.modelId, condition, fallbackRule.recoveryRouteName);
    }

    return { targetModel: backupModel, rule: fallbackRule };
  }

  private logFallbackEvent(failedId: string, routedId: string, cond: string, reason: string) {
    this.fallbackHistory.unshift({
      timestamp: Date.now(),
      failedModelId: failedId,
      routedModelId: routedId,
      condition: cond,
      narrative: reason
    });

    if (this.fallbackHistory.length > 30) {
      this.fallbackHistory.pop();
    }
  }

  getFailoverCatalog(): DropdownFailoverRule[] {
    return Array.from(this.failoverMatrix.values()).flat();
  }

  getFallbackHistory() {
    return this.fallbackHistory;
  }
}
