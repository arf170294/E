import { EnvironmentType } from '../environment-intelligence/environmentIntelligence';
import { CapabilityMatrix, RuntimeCapabilitiesAnalyzer } from '../runtime-capabilities/runtimeCapabilities';

/**
 * ENVIRONMENT RISK ANALYSIS
 * Audits scaling anomalies, missing environment secrets, compliance conflicts, 
 * performance bottlenecks, and sandbox-to-production migration blockages.
 */

export interface EnvironmentalRisk {
  id: string;
  category: 'security' | 'compliance' | 'scaling' | 'connector_instability' | 'configuration_drift';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  rejectionMessage: string;
  affectedAspect: string;
}

export class EnvironmentRiskAnalyzer {
  static evaluateRisks(
    envType: EnvironmentType,
    missingEnvSecrets: string[],
    hasDualSignoff: boolean
  ): EnvironmentalRisk[] {
    const risks: EnvironmentalRisk[] = [];
    const caps = RuntimeCapabilitiesAnalyzer.evaluateCapability(envType);

    // 1. Missing Secrets Risk Check
    if (missingEnvSecrets.length > 0) {
      risks.push({
        id: `risk-sec-${Math.round(Math.random() * 99999)}`,
        category: 'security',
        severity: 'critical',
        title: 'Missing Production API Access Credentials',
        rejectionMessage: `Required deployment secrets [${missingEnvSecrets.join(', ')}] are completely undeclared in the targeted configuration.`,
        affectedAspect: 'External Connectors API'
      });
    }

    // 2. Dual Sign-off Check for Production / Enterprise Env
    if ((envType === 'production_globally' || envType === 'enterprise_isolated') && !hasDualSignoff) {
      risks.push({
        id: `risk-gov-${Math.round(Math.random() * 99999)}`,
        category: 'compliance',
        severity: 'high',
        title: 'Missing Enterprise Dual-Approval Clearance',
        rejectionMessage: 'Direct live container promotion requires explicit validator dual sign-off. Self-mutations are locked.',
        affectedAspect: 'Gated Release Gateway'
      });
    }

    // 3. Scaling vs Hardware Capacity Checks
    if (envType === 'offline_first_edge' && caps.memoryLimitMb < 1024) {
      risks.push({
        id: `risk-perf-${Math.round(Math.random() * 99999)}`,
        category: 'scaling',
        severity: 'medium',
        title: 'Severe Edge Node Memory Pressure',
        rejectionMessage: `Target device memory profile limit (${caps.memoryLimitMb}MB) is below the baseline threshold for visual runtime compilation. High risk of Out-Of-Memory exceptions.`,
        affectedAspect: 'Layout Layout Renderers'
      });
    }

    // 4. Compliance Audits
    if (envType === 'production_globally' && !caps.complianceStandards.includes('HIPAA')) {
      risks.push({
        id: `risk-comp-${Math.round(Math.random() * 99999)}`,
        category: 'compliance',
        severity: 'medium',
        title: 'Regulatory Data sovereign Compliance Drift',
        rejectionMessage: 'Production target lacks explicit sovereign storage regions whitelists matching metadata schemas.',
        affectedAspect: 'Data Storage Policies'
      });
    }

    return risks;
  }
}
