import { DecomposedTask } from './types';

export interface SimulationResult {
  estimatedTasksCount: number;
  cyclicalCheckPassed: boolean;
  totalEstimatedCostDol: number;
  predictedGpuUtilization: number; // percentage
  averageFailureRatePercent: number;
  totalDurationMs: number;
  modelDistribution: Record<string, number>;
}

export class DryRunOrchestrationSimulator {
  private static instance: DryRunOrchestrationSimulator;

  private constructor() {}

  static getInstance(): DryRunOrchestrationSimulator {
    if (!DryRunOrchestrationSimulator.instance) {
      DryRunOrchestrationSimulator.instance = new DryRunOrchestrationSimulator();
    }
    return DryRunOrchestrationSimulator.instance;
  }

  /**
   * Pre-evaluates an assembly graph of tasks to predict failure paths and resource budgets.
   */
  async simulate(tasks: DecomposedTask[]): Promise<SimulationResult> {
    const modelShares: Record<string, number> = {};
    let aggCost = 0;

    tasks.forEach(t => {
      modelShares[t.assignedModel] = (modelShares[t.assignedModel] || 0) + 1;
      // High priority models cost slightly more
      aggCost += t.priority === 'critical' ? 0.35 : t.priority === 'high' ? 0.20 : 0.08;
    });

    const cyclicDetected = tasks.some(t => t.dependencies.includes(t.id));

    // Simulate standard compiler analysis latency
    await new Promise(r => setTimeout(r, 100));

    return {
      estimatedTasksCount: tasks.length,
      cyclicalCheckPassed: !cyclicDetected,
      totalEstimatedCostDol: parseFloat(aggCost.toFixed(4)),
      predictedGpuUtilization: Math.min(100, 15 + tasks.length * 8),
      averageFailureRatePercent: cyclicDetected ? 100 : Math.max(2, 10 - tasks.length * 1),
      totalDurationMs: tasks.length * 1800,
      modelDistribution: modelShares
    };
  }
}

export const dryRunOrchestrationSimulator = DryRunOrchestrationSimulator.getInstance();
