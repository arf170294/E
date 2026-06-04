/**
 * AGENT ORCHESTRATION FALLBACK
 * Handlers for redirecting active delegated workflows to backup agents
 * when primary channels fail or face sudden latency spikes.
 */

import { ExtensibleAgentRegistry, DynamicAgent } from '../../diagnostics/agentRegistry';

export interface FallbackMapping {
  primaryAgentId: string;
  backupAgentId: string;
  fallbackTriggerReason: 'offline' | 'latency_spike' | 'error_overflow';
}

export class AgentOrchestrationFallback {
  private static instance: AgentOrchestrationFallback;
  private registry = ExtensibleAgentRegistry.getInstance();
  private mapping: Map<string, FallbackMapping> = new Map();

  private constructor() {
    this.mapping.set('synthesis-agent', {
      primaryAgentId: 'synthesis-agent',
      backupAgentId: 'devops-agent',
      fallbackTriggerReason: 'error_overflow'
    });
    this.mapping.set('frontend-agent', {
      primaryAgentId: 'frontend-agent',
      backupAgentId: 'design-agent',
      fallbackTriggerReason: 'latency_spike'
    });
    this.mapping.set('database-agent', {
      primaryAgentId: 'database-agent',
      backupAgentId: 'validation-agent',
      fallbackTriggerReason: 'offline'
    });
  }

  static getInstance(): AgentOrchestrationFallback {
    if (!AgentOrchestrationFallback.instance) {
      AgentOrchestrationFallback.instance = new AgentOrchestrationFallback();
    }
    return AgentOrchestrationFallback.instance;
  }

  getFallbackAgent(primaryAgentId: string): FallbackMapping | undefined {
    return this.mapping.get(primaryAgentId);
  }

  registerFallback(primaryAgentId: string, backupAgentId: string, trigger: 'offline' | 'latency_spike' | 'error_overflow') {
    this.mapping.set(primaryAgentId, {
      primaryAgentId,
      backupAgentId,
      fallbackTriggerReason: trigger
    });
  }

  /**
   * Delegates the task to a designated secondary agent as fallback.
   */
  negotiateFallbackDelegation(failedAgentId: string, taskDescription: string): {
    delegated: boolean;
    assignedToId?: string;
    logMessage?: string;
  } {
    const backupPlan = this.mapping.get(failedAgentId);
    if (!backupPlan) {
      return { delegated: false, logMessage: 'No backup agent assigned to this primary node.' };
    }

    const agents = this.registry.getAgents();
    const backupAgent = agents.find(a => a.id === backupPlan.backupAgentId);
    
    if (!backupAgent || backupAgent.status !== 'active') {
      return {
        delegated: false,
        logMessage: `Cannot delegate -> fallback backup '${backupPlan.backupAgentId}' is dead or in a stale state.`
      };
    }

    // Assign the task to the fallback agent
    backupAgent.delegatedTasks.push(`[FALLBACK OVERRIDE FROM ${failedAgentId.toUpperCase()}] ${taskDescription}`);
    backupAgent.orchestrationLoad = Math.min(100, backupAgent.orchestrationLoad + 15);

    // Relieve the failed agent of this task
    const primaryAgent = agents.find(a => a.id === failedAgentId);
    if (primaryAgent) {
      primaryAgent.delegatedTasks = primaryAgent.delegatedTasks.filter(t => t !== taskDescription);
    }

    return {
      delegated: true,
      assignedToId: backupAgent.id,
      logMessage: `Successfully transferred locked task stream from '${failedAgentId}' to backup provider '${backupAgent.id}'`
    };
  }
}
