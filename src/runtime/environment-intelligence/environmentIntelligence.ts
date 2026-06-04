/**
 * ENVIRONMENT INTELLIGENCE SYSTEM
 * Models environment awareness across local development, staging preview, multi-region production, 
 * enterprise isolated on-premises, and offline-first edge topologies.
 */

export type EnvironmentType = 
  | 'local_development' 
  | 'temporary_preview' 
  | 'staging_sandbox' 
  | 'production_globally' 
  | 'enterprise_isolated' 
  | 'offline_first_edge';

export interface EnvironmentSpec {
  id: string;
  type: EnvironmentType;
  title: string;
  regionCode: string; // e.g., "us-east1", "localhost", "edge-cluster-09"
  ingressEnabled: boolean;
  isolationLevel: 'none' | 'shared_vpc' | 'vpc_peered' | 'air_gapped';
  slaUptimePercent: number;
}

export class EnvironmentIntelligenceRegistry {
  private static instance: EnvironmentIntelligenceRegistry;
  private environments: EnvironmentSpec[] = [];
  private activeEnvId: string = 'staging_sandbox';

  private constructor() {
    this.bootstrapEnvironments();
  }

  static getInstance(): EnvironmentIntelligenceRegistry {
    if (!EnvironmentIntelligenceRegistry.instance) {
      EnvironmentIntelligenceRegistry.instance = new EnvironmentIntelligenceRegistry();
    }
    return EnvironmentIntelligenceRegistry.instance;
  }

  private bootstrapEnvironments() {
    this.environments = [
      {
        id: 'local_development',
        type: 'local_development',
        title: 'Local Developer Host Context',
        regionCode: 'localhost:3000',
        ingressEnabled: false,
        isolationLevel: 'none',
        slaUptimePercent: 95.0
      },
      {
        id: 'temporary_preview',
        type: 'temporary_preview',
        title: 'Ephemeral PR Review Instance',
        regionCode: 'europe-west1-preview',
        ingressEnabled: true,
        isolationLevel: 'shared_vpc',
        slaUptimePercent: 99.0
      },
      {
        id: 'staging_sandbox',
        type: 'staging_sandbox',
        title: 'EDYA Governed Staging Sandbox',
        regionCode: 'europe-west2-staging',
        ingressEnabled: true,
        isolationLevel: 'vpc_peered',
        slaUptimePercent: 99.9
      },
      {
        id: 'production_globally',
        type: 'production_globally',
        title: 'Multi-Region Sovereign Production Cluster',
        regionCode: 'global-anycast',
        ingressEnabled: true,
        isolationLevel: 'vpc_peered',
        slaUptimePercent: 99.99
      },
      {
        id: 'enterprise_isolated',
        type: 'enterprise_isolated',
        title: 'Enterprise Air-Gapped Private Cloud',
        regionCode: 'on-prem-datacenter',
        ingressEnabled: false,
        isolationLevel: 'air_gapped',
        slaUptimePercent: 99.999
      }
    ];
  }

  getEnvironments(): EnvironmentSpec[] {
    return this.environments;
  }

  getActiveEnvironment(): EnvironmentSpec {
    return this.environments.find(e => e.id === this.activeEnvId) || this.environments[0];
  }

  setActiveEnvironment(id: string) {
    if (this.environments.some(e => e.id === id)) {
      this.activeEnvId = id;
    }
  }
}
