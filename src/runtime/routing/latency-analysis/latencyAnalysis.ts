export interface LatencyBudget {
  maxAllowedMs: number;
  targetMs: number;
  criticalThresholdMs: number;
}

export class LatencyAnalysis {
  private static instance: LatencyAnalysis;

  static getInstance(): LatencyAnalysis {
    if (!LatencyAnalysis.instance) {
      LatencyAnalysis.instance = new LatencyAnalysis();
    }
    return LatencyAnalysis.instance;
  }

  getBudgetForIntent(intent: string): LatencyBudget {
    switch (intent) {
      case 'casual':
      case 'lightweight':
        return { maxAllowedMs: 1200, targetMs: 400, criticalThresholdMs: 1000 };
      case 'coding':
      case 'debugging':
        return { maxAllowedMs: 2500, targetMs: 1000, criticalThresholdMs: 2200 };
      case 'architecture':
      case 'reasoning':
        return { maxAllowedMs: 4500, targetMs: 1800, criticalThresholdMs: 4000 };
      case 'infrastructure':
      case 'security':
      case 'orchestration':
      case 'long-context':
        return { maxAllowedMs: 6000, targetMs: 2500, criticalThresholdMs: 5000 };
      default:
        return { maxAllowedMs: 3000, targetMs: 1200, criticalThresholdMs: 2800 };
    }
  }

  calculateSLACompliance(actualMs: number, budget: LatencyBudget): {
    compliant: boolean;
    status: 'optimal' | 'warning' | 'violation';
    percentageOfBudget: number;
  } {
    const pct = Math.round((actualMs / budget.maxAllowedMs) * 100);
    let status: 'optimal' | 'warning' | 'violation' = 'optimal';
    if (actualMs > budget.maxAllowedMs) {
      status = 'violation';
    } else if (actualMs > budget.criticalThresholdMs) {
      status = 'warning';
    }

    return {
      compliant: actualMs <= budget.maxAllowedMs,
      status,
      percentageOfBudget: pct
    };
  }
}
