import { AgentBudget, DecomposedTask } from './types';

export class AutonomousGovernanceManager {
  private static instance: AutonomousGovernanceManager;
  
  private currentBudgetSnapshot: AgentBudget = {
    tokensUsed: 0,
    tokensLimit: 2500000,
    costSpentDol: 0,
    costLimitDol: 45.0,
    isThrottled: false
  };

  private constructor() {}

  static getInstance(): AutonomousGovernanceManager {
    if (!AutonomousGovernanceManager.instance) {
      AutonomousGovernanceManager.instance = new AutonomousGovernanceManager();
    }
    return AutonomousGovernanceManager.instance;
  }

  getBudget(): AgentBudget {
    return this.currentBudgetSnapshot;
  }

  /**
   * Tracks and adds token usage, translating them directly to estimated API execution costs.
   */
  addUsage(tokensIn: number, tokensOut: number): AgentBudget {
    // Basic weight-pricing standard ($3.00 per million input, $15.00 per million output tokens)
    const inCost = (tokensIn / 1000000) * 3.0;
    const outCost = (tokensOut / 1000000) * 15.0;
    const addedCost = inCost + outCost;

    this.currentBudgetSnapshot.tokensUsed += (tokensIn + tokensOut);
    this.currentBudgetSnapshot.costSpentDol += addedCost;

    if (this.currentBudgetSnapshot.costSpentDol >= this.currentBudgetSnapshot.costLimitDol ||
        this.currentBudgetSnapshot.tokensUsed >= this.currentBudgetSnapshot.tokensLimit) {
      this.currentBudgetSnapshot.isThrottled = true;
    }

    return this.currentBudgetSnapshot;
  }

  updateQuotaLimits(costCap: number, tokenCap: number) {
    this.currentBudgetSnapshot.costLimitDol = costCap;
    this.currentBudgetSnapshot.tokensLimit = tokenCap;
    if (this.currentBudgetSnapshot.costSpentDol < costCap && this.currentBudgetSnapshot.tokensUsed < tokenCap) {
      this.currentBudgetSnapshot.isThrottled = false;
    }
  }

  /**
   * Evaluates if a task satisfies governance compliance policies.
   */
  authorizedToExecute(task: DecomposedTask): { permitted: boolean; reason?: string } {
    if (this.currentBudgetSnapshot.isThrottled) {
      return {
        permitted: false,
        reason: `Governance Quota Limit Reached: Budget throttle is active. Costspent: $${this.currentBudgetSnapshot.costSpentDol.toFixed(2)} / limit: $${this.currentBudgetSnapshot.costLimitDol.toFixed(2)}.`
      };
    }

    if (task.priority === 'critical' && this.currentBudgetSnapshot.costSpentDol > (this.currentBudgetSnapshot.costLimitDol * 0.95)) {
      return {
        permitted: false,
        reason: "Governance Alarm Reserve: Premium safety buffers block critical tasks near exhaustion limit."
      };
    }

    return { permitted: true };
  }

  resetBudget() {
    this.currentBudgetSnapshot.tokensUsed = 0;
    this.currentBudgetSnapshot.costSpentDol = 0;
    this.currentBudgetSnapshot.isThrottled = false;
  }
}
export const autonomousGovernanceManager = AutonomousGovernanceManager.getInstance();
