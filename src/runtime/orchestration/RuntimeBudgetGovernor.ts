// EDYA Runtime Core - Cost & Token Budget Governor and Quota Throttle Shield
import { RuntimeTelemetrySystem } from '../telemetry/runtimeTelemetry';

export interface BudgetLimit {
  maxHourlyTokens: number;
  maxHourlyCostDollars: number;
  currentHourlyTokens: number;
  currentHourlyCostDollars: number;
  utilizationPercentage: number;
  throttledState: boolean;
}

export interface QuotaAnomalyLog {
  id: string;
  timestamp: string;
  agentId: string;
  tokensRequested: number;
  actionTaken: 'throttled' | 'downgraded' | 'allowed';
  reason: string;
}

export class RuntimeBudgetGovernor {
  private static instance: RuntimeBudgetGovernor;
  private limits: BudgetLimit;
  private anomalies: QuotaAnomalyLog[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.limits = {
      maxHourlyTokens: 2500000,
      maxHourlyCostDollars: 45.00,
      currentHourlyTokens: 485000,
      currentHourlyCostDollars: 8.73,
      utilizationPercentage: 19.4,
      throttledState: false
    };

    this.anomalies = [
      {
        id: 'anom-01',
        timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
        agentId: 'agent-devops-09',
        tokensRequested: 180000,
        actionTaken: 'downgraded',
        reason: 'Requested continuous trace compilation. Automatically downgraded to local Qwen coder.'
      }
    ];
  }

  static getInstance(): RuntimeBudgetGovernor {
    if (!RuntimeBudgetGovernor.instance) {
      RuntimeBudgetGovernor.instance = new RuntimeBudgetGovernor();
    }
    return RuntimeBudgetGovernor.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  getLimits(): BudgetLimit {
    return this.limits;
  }

  getAnomalyLogs(): QuotaAnomalyLog[] {
    return this.anomalies;
  }

  /**
   * Resets active usage counters
   */
  resetUsage(): void {
    this.limits.currentHourlyTokens = 0;
    this.limits.currentHourlyCostDollars = 0.0;
    this.limits.utilizationPercentage = 0.0;
    this.limits.throttledState = false;
    this.notify();
  }

  /**
   * Adjusts maximum hourly spend targets
   */
  updateSpendLimit(dollars: number): void {
    this.limits.maxHourlyCostDollars = dollars;
    this.recalculatePercentage();
    this.notify();
  }

  private recalculatePercentage() {
    const pTokens = (this.limits.currentHourlyTokens / this.limits.maxHourlyTokens) * 100;
    const pCost = (this.limits.currentHourlyCostDollars / this.limits.maxHourlyCostDollars) * 100;
    this.limits.utilizationPercentage = Math.round(Math.max(pTokens, pCost) * 10) / 10;
  }

  /**
   * Performs real-time checks on token and cost thresholds to throttle runaway processes.
   */
  verifyExecutionQuota(agentId: string, tokensRequested: number, expectedModel: string): { allowed: boolean; mappedModel: string; message: string } {
    const costPerThousand = expectedModel.includes('gpt') || expectedModel.includes('claude') ? 0.015 : 0.0; // Estimate
    const expectedCost = (tokensRequested / 1000) * costPerThousand;

    // Check hard cost ceiling block
    if (this.limits.currentHourlyCostDollars + expectedCost >= this.limits.maxHourlyCostDollars) {
      this.limits.throttledState = true;
      const log: QuotaAnomalyLog = {
        id: `anom-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        agentId,
        tokensRequested,
        actionTaken: 'throttled',
        reason: `Runaway Cost Protection: Expected cumulative hourly charge exceeded maximum quota: $${this.limits.maxHourlyCostDollars}.`
      };
      this.anomalies.unshift(log);
      this.notify();
      return {
        allowed: false,
        mappedModel: expectedModel,
        message: 'Throttled. Enterprise cost ceiling exceeded.'
      };
    }

    // Check soft budget warning & dynamic local downgrade mapping
    if ((this.limits.currentHourlyCostDollars / this.limits.maxHourlyCostDollars) > 0.8 && costPerThousand > 0) {
      const downgradedModel = 'mistral-7b-quantized.gguf';
      const log: QuotaAnomalyLog = {
        id: `anom-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        agentId,
        tokensRequested,
        actionTaken: 'downgraded',
        reason: `Budget approaching ceiling (80%+). Reassigned cloud-directed model "${expectedModel}" to lightweight offline model "${downgradedModel}".`
      };
      this.anomalies.unshift(log);
      
      // Update cumulative usage values
      this.limits.currentHourlyTokens += tokensRequested;
      this.recalculatePercentage();
      this.notify();

      return {
        allowed: true,
        mappedModel: downgradedModel,
        message: 'Downgraded to local inference cluster to prevent runaway spending.'
      };
    }

    // Track standard consumption
    this.limits.currentHourlyTokens += tokensRequested;
    this.limits.currentHourlyCostDollars += expectedCost;
    this.recalculatePercentage();
    this.notify();

    return {
      allowed: true,
      mappedModel: expectedModel,
      message: 'Quota approved. Safe tracking active.'
    };
  }
}
