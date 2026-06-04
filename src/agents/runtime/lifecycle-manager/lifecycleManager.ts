/**
 * AGENT RUNTIME LIFECYCLE MANAGER
 * Orchestrates live agent thread states, boot workflows, graceful shutdowns,
 * isolated sandboxing transitions, and hot restarts.
 */

import { ExtensibleAgentRegistry, DynamicAgent, AgentStatus } from '../../diagnostics/agentRegistry';

export interface AgentProcessState {
  agentId: string;
  uptimeMs: number;
  bootTime: string;
  shutdownSequenceCompleted: boolean;
  gracePeriodMs: number;
  restartCount: number;
  lastActiveTime: string;
}

export class AgentLifecycleManager {
  private static instance: AgentLifecycleManager;
  private processStates: Map<string, AgentProcessState> = new Map();
  private registry = ExtensibleAgentRegistry.getInstance();

  private constructor() {
    this.initializeLifecycleTracking();
  }

  static getInstance(): AgentLifecycleManager {
    if (!AgentLifecycleManager.instance) {
      AgentLifecycleManager.instance = new AgentLifecycleManager();
    }
    return AgentLifecycleManager.instance;
  }

  private initializeLifecycleTracking() {
    const agents = this.registry.getAgents();
    const now = new Date().toISOString();
    agents.forEach(agent => {
      this.processStates.set(agent.id, {
        agentId: agent.id,
        uptimeMs: agent.status === 'active' ? 5000 : 0,
        bootTime: now,
        shutdownSequenceCompleted: false,
        gracePeriodMs: 1500,
        restartCount: 0,
        lastActiveTime: now,
      });
    });
  }

  getProcessState(agentId: string): AgentProcessState | undefined {
    return this.processStates.get(agentId);
  }

  getProcessStates(): AgentProcessState[] {
    return Array.from(this.processStates.values());
  }

  /**
   * Transitions agent to ACTIVE with custom parameters.
   */
  bootAgent(agentId: string): boolean {
    const agent = this.registry.getAgents().find(a => a.id === agentId);
    if (!agent) return false;

    this.registry.updateAgentStatus(agentId, 'active');
    const existing = this.processStates.get(agentId);
    
    this.processStates.set(agentId, {
      agentId,
      uptimeMs: 1,
      bootTime: new Date().toISOString(),
      shutdownSequenceCompleted: false,
      gracePeriodMs: existing?.gracePeriodMs || 1500,
      restartCount: (existing?.restartCount || 0) + 1,
      lastActiveTime: new Date().toISOString(),
    });

    return true;
  }

  /**
   * Graceful agent shutdown sequencer.
   */
  shutdownAgent(agentId: string): Promise<boolean> {
    return new Promise((resolve) => {
      const state = this.processStates.get(agentId);
      if (!state) {
        resolve(false);
        return;
      }

      this.registry.updateAgentStatus(agentId, 'inactive');
      
      // Simulate asynchronous teardown of agent message loops & listeners
      setTimeout(() => {
        state.shutdownSequenceCompleted = true;
        state.uptimeMs = 0;
        state.lastActiveTime = new Date().toISOString();
        this.processStates.set(agentId, state);
        resolve(true);
      }, state.gracePeriodMs);
    });
  }

  /**
   * Quarantines an agent to the safe sandbox space.
   */
  quarantineAgent(agentId: string): void {
    const agent = this.registry.getAgents().find(a => a.id === agentId);
    if (agent) {
      this.registry.updateAgentStatus(agentId, 'sandboxed');
      const state = this.processStates.get(agentId);
      if (state) {
        state.lastActiveTime = new Date().toISOString();
      }
    }
  }

  /**
   * Restarts the entire agent stack (safe sandbox reset recovery).
   */
  resetRuntimeSandbox(): void {
    const agents = this.registry.getAgents();
    agents.forEach(agent => {
      if (agent.status === 'failed' || agent.status === 'sandboxed') {
        this.bootAgent(agent.id);
      }
    });
  }
}
