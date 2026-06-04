/**
 * ORCHESTRATION HISTORY SYSTEM
 * Records sandbox promotional releases, automated verification runs, security clearances, 
 * and operational audits.
 */

export interface PromotionRecord {
  id: string;
  version: string;
  timestamp: string;
  promotedBy: string;
  clearedByAgents: string[];
  status: 'passed' | 'rejected' | 'pending_manual_signoff';
  gapsChecked: string[];
  rejections: string[];
}

export class OrchestrationHistoryTracker {
  private static instance: OrchestrationHistoryTracker;
  private promotions: PromotionRecord[] = [];

  private constructor() {
    this.bootstrapSeedHistory();
  }

  static getInstance(): OrchestrationHistoryTracker {
    if (!OrchestrationHistoryTracker.instance) {
      OrchestrationHistoryTracker.instance = new OrchestrationHistoryTracker();
    }
    return OrchestrationHistoryTracker.instance;
  }

  private bootstrapSeedHistory() {
    this.promotions = [
      {
        id: "prom-401",
        version: "v1.9.4",
        timestamp: new Date(Date.now() - 3600000 * 72).toISOString(),
        promotedBy: "DeploymentAgent",
        clearedByAgents: ["ValidationAgent", "GovernanceAgent", "RuntimeHealthAgent"],
        status: "passed",
        gapsChecked: ["No Orphan Nodes", "Valid Token Gateway", "Dual Sign-off Audit"],
        rejections: []
      },
      {
        id: "prom-402",
        version: "v2.0.1",
        timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
        promotedBy: "DeploymentAgent",
        clearedByAgents: ["ValidationAgent", "RuntimeHealthAgent"],
        status: "rejected",
        gapsChecked: ["No Orphan Nodes", "Valid Token Gateway"],
        rejections: ["Governance policy violation: Multi-signoff required for admin route edits."]
      }
    ];
  }

  getPromotions(): PromotionRecord[] {
    return this.promotions;
  }

  recordPromotion(record: Omit<PromotionRecord, 'id' | 'timestamp'>): PromotionRecord {
    const newPromotion: PromotionRecord = {
      ...record,
      id: `prom-${Math.round(Math.random() * 100000)}`,
      timestamp: new Date().toISOString()
    };
    this.promotions.unshift(newPromotion);
    return newPromotion;
  }

  clear() {
    this.promotions = [];
  }
}
