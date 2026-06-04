import { DecomposedTask } from './types';

export interface EfficiencyMetrics {
  inferenceEfficiencyScore: number; // 0 to 100
  cachedTokensSaved: number;
  costSavingsDol: number;
  forecastedCostDol: number;
}

export class EconomicExecutionOptimizer {
  private static instance: EconomicExecutionOptimizer;
  private totalSavedDol = 0.0;
  private savedTokens = 0;

  private constructor() {}

  static getInstance(): EconomicExecutionOptimizer {
    if (!EconomicExecutionOptimizer.instance) {
      EconomicExecutionOptimizer.instance = new EconomicExecutionOptimizer();
    }
    return EconomicExecutionOptimizer.instance;
  }

  /**
   * Evaluates a task and suggests the most financially sound execution route.
   */
  proposeOptimalRoute(task: DecomposedTask): { provider: string; model: string; recommendedCostPerM: number; efficiencyScore: number } {
    const isCritical = task.priority === 'critical' || task.priority === 'high';
    
    if (!isCritical) {
      // Small/medium, locally cached or low cost models
      return {
        provider: 'Local Enclave Inference (CPU/vLLM Caching)',
        model: 'qwen-2.5-coder-7b',
        recommendedCostPerM: 0.05, // super low local costs
        efficiencyScore: 95
      };
    }

    // High performance routing but optimized model sizing
    return {
      provider: 'NVIDIA Cloud Build',
      model: 'meta/llama-3.1-70b-instruct',
      recommendedCostPerM: 0.15,
      efficiencyScore: 88
    };
  }

  recordInferenceCaching(tokensCount: number) {
    this.savedTokens += tokensCount;
    // Assume average savings ($10 per million tokens)
    const savedCost = (tokensCount / 1000000) * 10;
    this.totalSavedDol += savedCost;
  }

  getEfficiencyReport(tasks: DecomposedTask[]): EfficiencyMetrics {
    const baseCostForecast = tasks.length * 0.082; // average $0.082 per task execution

    return {
      inferenceEfficiencyScore: Math.min(100, 75 + (this.savedTokens / 10000) * 5),
      cachedTokensSaved: this.savedTokens,
      costSavingsDol: this.totalSavedDol,
      forecastedCostDol: Math.max(0.1, baseCostForecast - this.totalSavedDol)
    };
  }
}

export const economicExecutionOptimizer = EconomicExecutionOptimizer.getInstance();
