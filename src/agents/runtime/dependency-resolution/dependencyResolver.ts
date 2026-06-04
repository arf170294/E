/**
 * AGENT DEPENDENCY RESOLUTION SYSTEM
 * Checks if agent dependency prerequisites are satisfied before executing.
 * Helps prevent cascading service timeouts and infinite locking loops.
 */

import { ExtensibleAgentRegistry } from '../../diagnostics/agentRegistry';

export interface AgentDependencyProfile {
  agentId: string;
  requiredAgentIds: string[];
  requiredConnectorIds: string[];
  blocklistedOnFailedAgentIds: string[];
}

export class AgentDependencyResolver {
  private static instance: AgentDependencyResolver;
  private registry = ExtensibleAgentRegistry.getInstance();
  private profiles: Map<string, AgentDependencyProfile> = new Map();

  private constructor() {
    this.bootstrapProfiles();
  }

  static getInstance(): AgentDependencyResolver {
    if (!AgentDependencyResolver.instance) {
      AgentDependencyResolver.instance = new AgentDependencyResolver();
    }
    return AgentDependencyResolver.instance;
  }

  private bootstrapProfiles() {
    // Planner
    this.profiles.set('planner-agent', {
      agentId: 'planner-agent',
      requiredAgentIds: [],
      requiredConnectorIds: [],
      blocklistedOnFailedAgentIds: []
    });

    // Frontend Agent requires Backend, Planner & Design
    this.profiles.set('frontend-agent', {
      agentId: 'frontend-agent',
      requiredAgentIds: ['planner-agent', 'design-agent', 'backend-agent'],
      requiredConnectorIds: [],
      blocklistedOnFailedAgentIds: ['planner-agent']
    });

    // Backend Agent requires Database
    this.profiles.set('backend-agent', {
      agentId: 'backend-agent',
      requiredAgentIds: ['database-agent'],
      requiredConnectorIds: ['conn-stripe'],
      blocklistedOnFailedAgentIds: ['database-agent']
    });

    // Database Agent
    this.profiles.set('database-agent', {
      agentId: 'database-agent',
      requiredAgentIds: [],
      requiredConnectorIds: [],
      blocklistedOnFailedAgentIds: []
    });

    // Workflow Agent requires validation and backend
    this.profiles.set('workflow-agent', {
      agentId: 'workflow-agent',
      requiredAgentIds: ['validation-agent', 'backend-agent'],
      requiredConnectorIds: [],
      blocklistedOnFailedAgentIds: ['backend-agent']
    });
  }

  getDependencyProfile(agentId: string): AgentDependencyProfile | undefined {
    return this.profiles.get(agentId);
  }

  /**
   * Evaluates if all required dependencies are active and valid.
   */
  evaluateResolution(agentId: string, activeConnectorIds: string[]): {
    resolved: boolean;
    missingAgents: string[];
    missingConnectors: string[];
    blockedReason?: string;
  } {
    const profile = this.profiles.get(agentId);
    if (!profile) {
      return { resolved: true, missingAgents: [], missingConnectors: [] };
    }

    const missingAgents: string[] = [];
    const missingConnectors: string[] = [];
    const allAgents = this.registry.getAgents();

    // 1. Check required agents health/status
    for (const reqId of profile.requiredAgentIds) {
      const targetAgent = allAgents.find(a => a.id === reqId);
      if (!targetAgent || (targetAgent.status !== 'active' && targetAgent.status !== 'sandboxed')) {
        missingAgents.push(reqId);
      }
    }

    // 2. Check blocklists (if any critical parent has failed)
    for (const blockId of profile.blocklistedOnFailedAgentIds) {
      const blockAgent = allAgents.find(a => a.id === blockId);
      if (blockAgent && blockAgent.status === 'failed') {
        return {
          resolved: false,
          missingAgents,
          missingConnectors,
          blockedReason: `Execution blocked due to critical failed ancestor: '${blockId}'`
        };
      }
    }

    // 3. Check connectors
    for (const connId of profile.requiredConnectorIds) {
      if (!activeConnectorIds.includes(connId)) {
        missingConnectors.push(connId);
      }
    }

    return {
      resolved: missingAgents.length === 0 && missingConnectors.length === 0,
      missingAgents,
      missingConnectors
    };
  }
}
