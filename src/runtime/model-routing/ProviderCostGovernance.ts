export interface ProviderBudget {
  providerId: string;
  providerName: string;
  monthlyLimitDollars: number;
  monthlySpendDollars: number;
  dailyLimitDollars: number;
  dailySpendDollars: number;
  alertThresholdPct: number; // 0-100 (e.g. 80)
  isEnabled: boolean;
}

export interface CostAlert {
  id: string;
  timestamp: string;
  providerId: string;
  providerName: string;
  alertType: 'warning' | 'critical';
  message: string;
}

export class ProviderCostGovernance {
  private static instance: ProviderCostGovernance;
  private budgets: Map<string, ProviderBudget> = new Map();
  private alerts: CostAlert[] = [];
  private listeners: (() => void)[] = [];

  private constructor() {
    this.bootstrapBudgets();
  }

  static getInstance(): ProviderCostGovernance {
    if (!ProviderCostGovernance.instance) {
      ProviderCostGovernance.instance = new ProviderCostGovernance();
    }
    return ProviderCostGovernance.instance;
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  private bootstrapBudgets() {
    this.budgets.set('nvidia-nim', {
      providerId: 'nvidia-nim',
      providerName: 'NVIDIA NIM Access',
      monthlyLimitDollars: 500.0,
      monthlySpendDollars: 245.50,
      dailyLimitDollars: 50.0,
      dailySpendDollars: 38.20,
      alertThresholdPct: 80,
      isEnabled: true
    });

    this.budgets.set('huggingface-hub', {
      providerId: 'huggingface-hub',
      providerName: 'Hugging Face Hub',
      monthlyLimitDollars: 250.0,
      monthlySpendDollars: 12.0,
      dailyLimitDollars: 20.0,
      dailySpendDollars: 0.0,
      alertThresholdPct: 80,
      isEnabled: true
    });

    this.budgets.set('deepseek-cloud', {
      providerId: 'deepseek-cloud',
      providerName: 'DeepSeek Pro Cloud SaaS',
      monthlyLimitDollars: 1000.0,
      monthlySpendDollars: 820.0, // Exceeds 80% warning
      dailyLimitDollars: 100.0,
      dailySpendDollars: 12.50,
      alertThresholdPct: 80,
      isEnabled: true
    });

    this.budgets.set('openai-cloud', {
      providerId: 'openai-cloud',
      providerName: 'OpenAI GPT Cloud Enclave',
      monthlyLimitDollars: 1500.0,
      monthlySpendDollars: 1420.0, // Exceeds alert limits
      dailyLimitDollars: 150.0,
      dailySpendDollars: 148.0, // Exceeds daily limit warning
      alertThresholdPct: 80,
      isEnabled: true
    });

    this.budgets.set('claude-cloud', {
      providerId: 'claude-cloud',
      providerName: 'Anthropic Claude Enclave',
      monthlyLimitDollars: 1200.0,
      monthlySpendDollars: 450.0,
      dailyLimitDollars: 120.0,
      dailySpendDollars: 35.0,
      alertThresholdPct: 85,
      isEnabled: true
    });

    this.budgets.set('ollama-local', {
      providerId: 'ollama-local',
      providerName: 'Ollama Offline Isolation',
      monthlyLimitDollars: 0.0, // Unlimited / Free
      monthlySpendDollars: 0.0,
      dailyLimitDollars: 0.0,
      dailySpendDollars: 0.0,
      alertThresholdPct: 100,
      isEnabled: false
    });

    this.refreshAlerts();
  }

  getBudgets(): ProviderBudget[] {
    return Array.from(this.budgets.values());
  }

  getBudgetById(providerId: string): ProviderBudget | undefined {
    return this.budgets.get(providerId);
  }

  updateBudget(providerId: string, updates: Partial<ProviderBudget>) {
    const budget = this.budgets.get(providerId);
    if (budget) {
      Object.assign(budget, updates);
      this.refreshAlerts();
      this.notify();
    }
  }

  trackSpend(providerId: string, costDollars: number) {
    const budget = this.budgets.get(providerId);
    if (budget && budget.isEnabled) {
      budget.monthlySpendDollars += costDollars;
      budget.dailySpendDollars += costDollars;
      this.refreshAlerts();
      this.notify();
    }
  }

  resetDailySpend() {
    for (const budget of this.budgets.values()) {
      budget.dailySpendDollars = 0;
    }
    this.refreshAlerts();
    this.notify();
  }

  getAlerts(): CostAlert[] {
    return this.alerts;
  }

  private refreshAlerts() {
    const newAlerts: CostAlert[] = [];

    for (const budget of this.budgets.values()) {
      if (!budget.isEnabled) continue;

      // 1. Monthly Critical Limit Alert (Monthly spend >= Limit)
      if (budget.monthlyLimitDollars > 0 && budget.monthlySpendDollars >= budget.monthlyLimitDollars) {
        newAlerts.push({
          id: `alert-mc-${budget.providerId}-${Date.now()}`,
          timestamp: new Date().toISOString(),
          providerId: budget.providerId,
          providerName: budget.providerName,
          alertType: 'critical',
          message: `CRITICAL: Monthly cost limit of $${budget.monthlyLimitDollars.toFixed(2)} reached or exceeded (Current spend: $${budget.monthlySpendDollars.toFixed(2)}).`
        });
      }
      // 2. Monthly Warning Limit Alert (Monthly spend >= Threshold %)
      else if (budget.monthlyLimitDollars > 0) {
        const pct = (budget.monthlySpendDollars / budget.monthlyLimitDollars) * 100;
        if (pct >= budget.alertThresholdPct) {
          newAlerts.push({
            id: `alert-mw-${budget.providerId}-${Date.now()}`,
            timestamp: new Date().toISOString(),
            providerId: budget.providerId,
            providerName: budget.providerName,
            alertType: 'warning',
            message: `WARNING: Monthly cost budget utilization is at ${pct.toFixed(0)}% (Spend: $${budget.monthlySpendDollars.toFixed(2)} / limit: $${budget.monthlyLimitDollars.toFixed(2)}).`
          });
        }
      }

      // 3. Daily Critical Limit Alert
      if (budget.dailyLimitDollars > 0 && budget.dailySpendDollars >= budget.dailyLimitDollars) {
        newAlerts.push({
          id: `alert-dc-${budget.providerId}-${Date.now()}`,
          timestamp: new Date().toISOString(),
          providerId: budget.providerId,
          providerName: budget.providerName,
          alertType: 'critical',
          message: `CRITICAL: Daily cluster budget of $${budget.dailyLimitDollars.toFixed(2)} reached or exceeded (Current spend: $${budget.dailySpendDollars.toFixed(2)}).`
        });
      }
      // 4. Daily Warning Limit Alert
      else if (budget.dailyLimitDollars > 0) {
        const pct = (budget.dailySpendDollars / budget.dailyLimitDollars) * 100;
        if (pct >= budget.alertThresholdPct) {
          newAlerts.push({
            id: `alert-dw-${budget.providerId}-${Date.now()}`,
            timestamp: new Date().toISOString(),
            providerId: budget.providerId,
            providerName: budget.providerName,
            alertType: 'warning',
            message: `WARNING: Daily spend utilization is at ${pct.toFixed(0)}% (Current spend: $${budget.dailySpendDollars.toFixed(2)} / limit: $${budget.dailyLimitDollars.toFixed(2)}).`
          });
        }
      }
    }

    this.alerts = newAlerts;
  }
}
