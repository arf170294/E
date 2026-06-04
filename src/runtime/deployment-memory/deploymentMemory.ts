import { EnvironmentType } from '../environment-intelligence/environmentIntelligence';

/**
 * DEPLOYMENT MEMORY ARCHIVE
 * Tracks active targets, rollbacks, deployment state indices, and governance approved release trails.
 */

export interface DeploymentHistorySpec {
  id: string;
  version: string;
  timestamp: string;
  targetEnv: EnvironmentType;
  passedRiskCompliance: boolean;
  rollbackTriggered: boolean;
  notes: string;
}

export class DeploymentMemoryFabric {
  private static instance: DeploymentMemoryFabric;
  private deploymentHistory: DeploymentHistorySpec[] = [];

  private constructor() {
    this.bootstrapDeploymentHistory();
  }

  static getInstance(): DeploymentMemoryFabric {
    if (!DeploymentMemoryFabric.instance) {
      DeploymentMemoryFabric.instance = new DeploymentMemoryFabric();
    }
    return DeploymentMemoryFabric.instance;
  }

  private bootstrapDeploymentHistory() {
    this.deploymentHistory = [
      {
        id: "dep-h-01",
        version: "v2.1.0-rev5",
        timestamp: new Date(Date.now() - 3600000 * 120).toISOString(),
        targetEnv: "staging_sandbox",
        passedRiskCompliance: true,
        rollbackTriggered: false,
        notes: "Successful sandbox layout promotion. 100% path coverage passed on ValidationAgent checklist."
      },
      {
        id: "dep-h-02",
        version: "v2.2.0-beta1",
        timestamp: new Date(Date.now() - 3600000 * 72).toISOString(),
        targetEnv: "production_globally",
        passedRiskCompliance: false,
        rollbackTriggered: true,
        notes: "Automated rollback triggered. Slack connector credentials mismatch generated live connection timeouts."
      },
      {
        id: "dep-h-03",
        version: "v2.2.0-rev2",
        timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
        targetEnv: "production_globally",
        passedRiskCompliance: true,
        rollbackTriggered: false,
        notes: "Hotfix deployed. Secrets rotated, dual-signoff manual check completed, connection SLA stable."
      }
    ];
  }

  getHistory(): DeploymentHistorySpec[] {
    return this.deploymentHistory;
  }

  addDeploymentRecord(record: Omit<DeploymentHistorySpec, 'id' | 'timestamp'>): DeploymentHistorySpec {
    const newRecord: DeploymentHistorySpec = {
      ...record,
      id: `dep-h-${Math.round(Math.random() * 100000)}`,
      timestamp: new Date().toISOString()
    };
    this.deploymentHistory.unshift(newRecord);
    return newRecord;
  }

  clear() {
    this.deploymentHistory = [];
  }
}
