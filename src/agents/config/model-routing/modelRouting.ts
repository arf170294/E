/**
 * DYNAMIC MODEL ROUTING SPECS
 * Formulates specific parameter rules and rankings for routing agent requests
 * to different LLM engines: reasoning grids, coding models, fast local caches, etc.
 */

export interface ModelRankingSpec {
  modelName: string;
  provider: 'meta' | 'deepseek' | 'openai' | 'custom-local' | 'disabled-provider';
  type: 'reasoning' | 'coding' | 'ui-rendering' | 'lightweight' | 'debugging' | 'planning';
  latencyScore: 'ultra-fast' | 'fast' | 'standard' | 'high-reasoning';
  tokenCostPerMillionInput: number;
  isAvailableOffline: boolean;
}

export class ModelRoutingConfigRegistry {
  private static instance: ModelRoutingConfigRegistry;
  private rankingSpecs: ModelRankingSpec[] = [];

  private constructor() {
    this.bootstrapSpecs();
  }

  static getInstance(): ModelRoutingConfigRegistry {
    if (!ModelRoutingConfigRegistry.instance) {
      ModelRoutingConfigRegistry.instance = new ModelRoutingConfigRegistry();
    }
    return ModelRoutingConfigRegistry.instance;
  }

  private bootstrapSpecs() {
    this.rankingSpecs = [
      // Reasoning Models
      {
        modelName: 'gpt-4o-reasoning',
        provider: 'openai',
        type: 'reasoning',
        latencyScore: 'high-reasoning',
        tokenCostPerMillionInput: 5.00,
        isAvailableOffline: false
      },
      // Coding Models
      {
        modelName: 'deepseek-coder-6.7b',
        provider: 'deepseek',
        type: 'coding',
        latencyScore: 'fast',
        tokenCostPerMillionInput: 0.15,
        isAvailableOffline: true
      },
      {
        modelName: 'codellama-34b-instruct',
        provider: 'meta',
        type: 'coding',
        latencyScore: 'standard',
        tokenCostPerMillionInput: 0.0,
        isAvailableOffline: true
      },
      // UI / Content Generation
      {
        modelName: 'claude-3-5-sonnet',
        provider: 'openai',
        type: 'ui-rendering',
        latencyScore: 'ultra-fast',
        tokenCostPerMillionInput: 3.00,
        isAvailableOffline: false
      },
      // Local models
      {
        modelName: 'gemma-2-9b-it',
        provider: 'custom-local',
        type: 'lightweight',
        latencyScore: 'ultra-fast',
        tokenCostPerMillionInput: 0.0,
        isAvailableOffline: true
      },
      {
        modelName: 'gemma-2-27b-it',
        provider: 'custom-local',
        type: 'debugging',
        latencyScore: 'fast',
        tokenCostPerMillionInput: 0.0,
        isAvailableOffline: true
      }
    ];
  }

  getRankingSpecs(): ModelRankingSpec[] {
    return this.rankingSpecs;
  }

  /**
   * Automatically resolves the best suited ranking model for a given task complexity.
   */
  resolveBestModel(criteria: {
    preferredType?: ModelRankingSpec['type'];
    offlineRequired?: boolean;
    maxBudgetPerMill?: number;
  }): ModelRankingSpec {
    let candidates = this.rankingSpecs.filter(r => r.provider !== 'disabled-provider');

    // 1. Check offline constraint
    if (criteria.offlineRequired) {
      candidates = candidates.filter(r => r.isAvailableOffline);
    }

    // 2. Filter by capabilities
    if (criteria.preferredType) {
      const typedCandidates = candidates.filter(r => r.type === criteria.preferredType);
      if (typedCandidates.length > 0) {
        candidates = typedCandidates;
      }
    }

    // 3. Filter by budget ceiling
    if (criteria.maxBudgetPerMill !== undefined) {
      candidates = candidates.filter(r => r.tokenCostPerMillionInput <= (criteria.maxBudgetPerMill || 10));
    }

    // If candidate list pruned to zero, fallback to Gemma-9b offline light wrapper
    if (candidates.length === 0) {
      return this.rankingSpecs.find(r => r.modelName === 'gemma-2-9b-it') || this.rankingSpecs[0];
    }

    // Sort candidates by cost efficiency (cheaper is better)
    candidates.sort((a, b) => a.tokenCostPerMillionInput - b.tokenCostPerMillionInput);

    return candidates[0];
  }
}
