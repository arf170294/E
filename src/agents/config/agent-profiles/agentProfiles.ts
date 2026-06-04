/**
 * AGENT STATIC PROFILES CONFIGURATION
 * Defines execution boundaries, prioritization priorities, and bootstrap policies
 * for each registered agent of the EDYA workforce.
 */

export interface AgentStaticProfile {
  agentId: string;
  defaultMode: 'autonomous' | 'guided';
  orchestrationPriority: 'low' | 'medium' | 'high' | 'critical';
  sandboxPermissions: string[];
  retryCeiling: number;
  unsolicitedActionAllowed: boolean;
}

export class AgentProfilesRegistry {
  private static instance: AgentProfilesRegistry;
  private profiles: Map<string, AgentStaticProfile> = new Map();

  private constructor() {
    this.bootstrapProfiles();
  }

  static getInstance(): AgentProfilesRegistry {
    if (!AgentProfilesRegistry.instance) {
      AgentProfilesRegistry.instance = new AgentProfilesRegistry();
    }
    return AgentProfilesRegistry.instance;
  }

  private bootstrapProfiles() {
    this.profiles.set('planner-agent', {
      agentId: 'planner-agent',
      defaultMode: 'guided',
      orchestrationPriority: 'high',
      sandboxPermissions: ['read_config', 'write_stages'],
      retryCeiling: 3,
      unsolicitedActionAllowed: false
    });

    this.profiles.set('frontend-agent', {
      agentId: 'frontend-agent',
      defaultMode: 'autonomous',
      orchestrationPriority: 'medium',
      sandboxPermissions: ['read_filesystem', 'edit_components'],
      retryCeiling: 5,
      unsolicitedActionAllowed: true
    });

    this.profiles.set('backend-agent', {
      agentId: 'backend-agent',
      defaultMode: 'autonomous',
      orchestrationPriority: 'high',
      sandboxPermissions: ['read_filesystem', 'bind_endpoints'],
      retryCeiling: 4,
      unsolicitedActionAllowed: true
    });

    this.profiles.set('database-agent', {
      agentId: 'database-agent',
      defaultMode: 'guided',
      orchestrationPriority: 'critical',
      sandboxPermissions: ['read_database', 'alter_schema'],
      retryCeiling: 2,
      unsolicitedActionAllowed: false
    });

    this.profiles.set('governance-agent', {
      agentId: 'governance-agent',
      defaultMode: 'guided',
      orchestrationPriority: 'critical',
      sandboxPermissions: ['inspect_all', 'apply_veto'],
      retryCeiling: 3,
      unsolicitedActionAllowed: false
    });

    this.profiles.set('validation-agent', {
      agentId: 'validation-agent',
      defaultMode: 'autonomous',
      orchestrationPriority: 'critical',
      sandboxPermissions: ['inspect_filesystem', 'sandbox_isolate'],
      retryCeiling: 5,
      unsolicitedActionAllowed: true
    });
  }

  getProfile(agentId: string): AgentStaticProfile | undefined {
    return this.profiles.get(agentId);
  }

  getProfiles(): AgentStaticProfile[] {
    return Array.from(this.profiles.values());
  }
}
