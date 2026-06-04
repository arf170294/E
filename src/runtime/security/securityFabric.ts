import { HumanGovernanceManager } from '../../hub/governance/humanGovernance';

/**
 * SECURE EXECUTION FABRIC
 * Implements strict runtime boundary constraints, permission enforcement hooks, 
 * tenant isolation indicators, and encrypted-mask secrets validators.
 */

export type PermissionScope = 
  | 'read:workflows' 
  | 'write:layouts' 
  | 'execute:connectors' 
  | 'promote:production' 
  | 'access:secrets';

export interface AgentSandboxProfile {
  agentName: string;
  assignedTenantId: string;
  allowedScopes: PermissionScope[];
  memoryCapLimitMb: number;
  cpuQuotaPercent: number;
  executionMode: 'isolated_worker' | 'shared_thread' | 'read_only_mesh';
}

export interface SecurityIncident {
  id: string;
  timestamp: string;
  agentName: string;
  attemptedScope: PermissionScope;
  rejectionReason: string;
  actionTaken: 'terminated_worker' | 'alert_logged' | 'throttled';
}

export class SecureExecutionFabric {
  private static instance: SecureExecutionFabric;
  private sandboxRegistry: Map<string, AgentSandboxProfile> = new Map();
  private securityIncidents: SecurityIncident[] = [];
  
  // Isolated Secret Store representation
  private localSecretHashes: Record<string, { keyName: string; isConfigured: boolean; valueMask: string }> = {
    'STRIPE_SECRET_KEY': { keyName: 'STRIPE_SECRET_KEY', isConfigured: true, valueMask: 'sk_live_••••••••••••e04a' },
    'GCAL_CLIENT_SECRET': { keyName: 'GCAL_CLIENT_SECRET', isConfigured: true, valueMask: 'gcal_sec_••••••••••••34ef' },
    'HUBSPOT_OAUTH_TOKEN': { keyName: 'HUBSPOT_OAUTH_TOKEN', isConfigured: false, valueMask: 'NOT_CONFIGURED' }
  };

  private constructor() {
    this.bootstrapSecurityProfiles();
  }

  static getInstance(): SecureExecutionFabric {
    if (!SecureExecutionFabric.instance) {
      SecureExecutionFabric.instance = new SecureExecutionFabric();
    }
    return SecureExecutionFabric.instance;
  }

  private bootstrapSecurityProfiles() {
    // Standard Sandboxes
    this.sandboxRegistry.set('RuntimeHealthAgent', {
      agentName: 'RuntimeHealthAgent',
      assignedTenantId: 'tenant-edya-cloud-prod',
      allowedScopes: ['read:workflows', 'execute:connectors'],
      memoryCapLimitMb: 512,
      cpuQuotaPercent: 15,
      executionMode: 'isolated_worker'
    });

    this.sandboxRegistry.set('DeploymentAgent', {
      agentName: 'DeploymentAgent',
      assignedTenantId: 'tenant-edya-cloud-prod',
      allowedScopes: ['read:workflows', 'write:layouts', 'promote:production'],
      memoryCapLimitMb: 1024,
      cpuQuotaPercent: 30,
      executionMode: 'isolated_worker'
    });

    this.sandboxRegistry.set('ValidationAgent', {
      agentName: 'ValidationAgent',
      assignedTenantId: 'tenant-edya-cloud-prod',
      allowedScopes: ['read:workflows', 'access:secrets'],
      memoryCapLimitMb: 512,
      cpuQuotaPercent: 20,
      executionMode: 'read_only_mesh'
    });
  }

  getProfiles(): AgentSandboxProfile[] {
    return Array.from(this.sandboxRegistry.values());
  }

  getSecurityIncidents(): SecurityIncident[] {
    return this.securityIncidents;
  }

  getSecrets(): { keyName: string; isConfigured: boolean; valueMask: string }[] {
    return Object.values(this.localSecretHashes);
  }

  registerSecret(keyName: string, configState: boolean, mask: string) {
    this.localSecretHashes[keyName] = { keyName, isConfigured: configState, valueMask: mask };
  }

  /**
   * Evaluates if an agent holds sufficient sandbox permissions for execution actions.
   * Leverages governance emergency stops dynamically.
   */
  verifyExecutionPermission(agentName: string, requestedScope: PermissionScope): { approved: boolean; reason: string } {
    // 1. Emergency stop validator
    const gov = HumanGovernanceManager.getInstance();
    if (gov.isEmergencyStopActive()) {
      const incident: SecurityIncident = {
        id: `sec-inc-${Math.round(Math.random() * 999999)}`,
        timestamp: new Date().toISOString(),
        agentName,
        attemptedScope: requestedScope,
        rejectionReason: 'Absolute emergency system lock is in effect. All execution routes disabled.',
        actionTaken: 'terminated_worker'
      };
      this.securityIncidents.unshift(incident);
      return { approved: false, reason: 'EMERGENCY_STOP_ACTIVE' };
    }

    // 2. Profile lookup checks
    const profile = this.sandboxRegistry.get(agentName);
    if (!profile) {
      const incident: SecurityIncident = {
        id: `sec-inc-${Math.round(Math.random() * 999999)}`,
        timestamp: new Date().toISOString(),
        agentName,
        attemptedScope: requestedScope,
        rejectionReason: 'Unregistered actor requested workspace access.',
        actionTaken: 'terminated_worker'
      };
      this.securityIncidents.unshift(incident);
      return { approved: false, reason: 'ACTOR_UNREGISTERED' };
    }

    // 3. Permission checks
    if (!profile.allowedScopes.includes(requestedScope)) {
      const incident: SecurityIncident = {
        id: `sec-inc-${Math.round(Math.random() * 999999)}`,
        timestamp: new Date().toISOString(),
        agentName,
        attemptedScope: requestedScope,
        rejectionReason: `Permission policy restrict scope: lacking '${requestedScope}'.`,
        actionTaken: 'throttled'
      };
      this.securityIncidents.unshift(incident);
      return { approved: false, reason: 'INSUFFICIENT_SCOPE_ROLES' };
    }

    return { approved: true, reason: 'Sandbox boundaries safe.' };
  }

  clear() {
    this.securityIncidents = [];
    this.bootstrapSecurityProfiles();
  }
}
