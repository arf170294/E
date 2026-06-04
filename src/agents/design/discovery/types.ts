export interface DesignRepository {
  id: string;
  name: string;
  url: string;
  type: 'github' | 'gitlab' | 'bitbucket' | 'zip' | 'figma' | 'local';
  connectedAt: number;
  status: 'connected' | 'scanning' | 'clean' | 'quarantined' | 'blocked';
  riskScore: number; // 0 - 100
  trustScore: number; // 0 - 100
}

export interface SecurityVulnerability {
  id: string;
  package: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  title: string;
  description: string;
  fixedIn?: string;
}

export interface SecurityIssue {
  id: string;
  type: 'malicious_script' | 'obfuscated_code' | 'crypto_miner' | 'credential_stealer' | 'unsafe_eval' | 'vulnerability' | 'spyware' | 'command_injection';
  file: string;
  severity: 'low' | 'moderate' | 'high' | 'blocked';
  detail: string;
}

export interface PackageTrustMetric {
  packageName: string;
  version: string;
  maintainerReputation: 'high' | 'moderate' | 'low' | 'unknown';
  updateFrequency: string;
  knownCVEsCount: number;
  abandonedStatus: boolean;
  overallScore: number; // 0 - 100
}

export interface SynthesisVariant {
  id: 'enterprise' | 'modern-saas' | 'mobile-first' | 'dense-ops' | 'minimal-runtime';
  name: string;
  description: string;
  layoutDifference: string;
  runtimeComplexityScore: number; // 0-100
  dependencyCount: number;
  performanceEstimateMs: number;
  governanceScore: number; // 0-100
  accessibilityScore: number; // 0-100
  mobileCompatibilityScore: number; // 0-100
  designConsistencyScore: number; // 0-100
}

export interface SecurityAuditReport {
  timestamp: number;
  quarantined: boolean;
  issues: SecurityIssue[];
  vulnerabilities: SecurityVulnerability[];
  threatIndicators: string[];
}
