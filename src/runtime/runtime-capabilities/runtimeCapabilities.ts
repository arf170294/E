import { EnvironmentType } from '../environment-intelligence/environmentIntelligence';

/**
 * RUNTIME CAPABILITY ANALYSIS
 * Audits API capabilities, hardware bounds, security certifications, scaling factors,
 * and offline readiness before deploying workspace revisions.
 */

export interface CapabilityMatrix {
  apiAvailability: 'fully_available' | 'mocked_fallback' | 'restricted';
  memoryLimitMb: number;
  gpuAccelerated: boolean;
  connectorUptimeSLA: number; // e.g., 99.9
  complianceStandards: string[]; // e.g. ["HIPAA", "GDPR", "SOC2"]
  scalabilityScaleLimit: 'single_instance' | 'horizontal_containers' | 'unbounded_serverless';
  offlineLocalFirstCapacity: boolean;
}

export class RuntimeCapabilitiesAnalyzer {
  static evaluateCapability(envType: EnvironmentType): CapabilityMatrix {
    switch (envType) {
      case 'local_development':
        return {
          apiAvailability: 'mocked_fallback',
          memoryLimitMb: 4096,
          gpuAccelerated: true,
          connectorUptimeSLA: 95.0,
          complianceStandards: [],
          scalabilityScaleLimit: 'single_instance',
          offlineLocalFirstCapacity: true
        };
      case 'temporary_preview':
        return {
          apiAvailability: 'fully_available',
          memoryLimitMb: 2048,
          gpuAccelerated: false,
          connectorUptimeSLA: 99.0,
          complianceStandards: ["GDPR"],
          scalabilityScaleLimit: 'single_instance',
          offlineLocalFirstCapacity: false
        };
      case 'staging_sandbox':
        return {
          apiAvailability: 'fully_available',
          memoryLimitMb: 8192,
          gpuAccelerated: false,
          connectorUptimeSLA: 99.9,
          complianceStandards: ["GDPR", "SOC2"],
          scalabilityScaleLimit: 'horizontal_containers',
          offlineLocalFirstCapacity: false
        };
      case 'production_globally':
        return {
          apiAvailability: 'fully_available',
          memoryLimitMb: 16384,
          gpuAccelerated: true,
          connectorUptimeSLA: 99.99,
          complianceStandards: ["GDPR", "SOC2", "HIPAA", "PCI-DSS"],
          scalabilityScaleLimit: 'unbounded_serverless',
          offlineLocalFirstCapacity: false
        };
      case 'enterprise_isolated':
        return {
          apiAvailability: 'restricted',
          memoryLimitMb: 32768,
          gpuAccelerated: true,
          connectorUptimeSLA: 99.999,
          complianceStandards: ["HIPAA", "SOC2", "Sovereign-Cloud"],
          scalabilityScaleLimit: 'horizontal_containers',
          offlineLocalFirstCapacity: true
        };
      case 'offline_first_edge':
        return {
          apiAvailability: 'restricted',
          memoryLimitMb: 512,
          gpuAccelerated: false,
          connectorUptimeSLA: 90.0,
          complianceStandards: [],
          scalabilityScaleLimit: 'single_instance',
          offlineLocalFirstCapacity: true
        };
      default:
        return {
          apiAvailability: 'mocked_fallback',
          memoryLimitMb: 1024,
          gpuAccelerated: false,
          connectorUptimeSLA: 90.0,
          complianceStandards: [],
          scalabilityScaleLimit: 'single_instance',
          offlineLocalFirstCapacity: true
        };
    }
  }
}
