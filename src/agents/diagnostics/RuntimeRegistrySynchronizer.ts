import { ExtensibleAgentRegistry, DynamicAgent, AgentDomain, AgentStatus } from './agentRegistry';
import { Agent } from '../../types';

export class RuntimeRegistrySynchronizer {
  private static instance: RuntimeRegistrySynchronizer;

  private constructor() {}

  public static getInstance(): RuntimeRegistrySynchronizer {
    if (!RuntimeRegistrySynchronizer.instance) {
      RuntimeRegistrySynchronizer.instance = new RuntimeRegistrySynchronizer();
    }
    return RuntimeRegistrySynchronizer.instance;
  }

  /**
   * Helper to normalize strings for comparison purposes.
   */
  private normalize(str: string): string {
    return str.replace(/[-_\s]/g, '').toLowerCase();
  }

  /**
   * Classify design-time assigned systems/roles into ExtensibleAgentRegistry Domains.
   */
  private determineDomain(agent: Agent): AgentDomain {
    const system = (agent.assignedSystem || '').toLowerCase();
    const name = (agent.name || '').toLowerCase();
    const role = (agent.role || '').toLowerCase();

    if (
      system.includes('react') || 
      system.includes('studio') || 
      name.includes('interactive') || 
      name.includes('ui') || 
      name.includes('canvas') ||
      role.includes('frontend') ||
      role.includes('developer')
    ) {
      return 'RUNTIME_INTELLIGENCE';
    }

    if (
      system.includes('compiler') ||
      system.includes('infra') ||
      system.includes('workflow') ||
      system.includes('bus') ||
      role.includes('architect') ||
      role.includes('devops') ||
      role.includes('database') ||
      role.includes('synthesis') ||
      role.includes('backend')
    ) {
      return 'ENGINEERING';
    }

    if (
      system.includes('compliance') ||
      system.includes('security') ||
      system.includes('shield') ||
      role.includes('security') ||
      role.includes('auditor') ||
      name.includes('governance')
    ) {
      return 'RUNTIME_INTELLIGENCE';
    }

    return 'DESIGN_INTELLIGENCE';
  }

  /**
   * Classify design status strings into runtime status.
   */
  private determineStatus(agent: Agent): AgentStatus {
    const status = (agent.status || '').toLowerCase();
    const orch = (agent.orchestrationStatus || '').toLowerCase();

    if (status === 'operational' || status === 'approved' || orch === 'active') {
      return 'active';
    }
    if (status === 'testing' || status === 'review' || orch === 'queued') {
      return 'queued';
    }
    if (status === 'sandbox') {
      return 'sandboxed';
    }
    if (status === 'offline' || status === 'hibernating' || orch === 'idle') {
      return 'inactive';
    }
    return 'active';
  }

  /**
   * Resolve appropriate model parameters for registered elements.
   */
  private determineModel(agent: Agent) {
    const modelId = agent.modelId || agent.model || 'claude-3-5-sonnet';
    const cleanModel = (modelId === 'legacy-provider' || modelId === 'blocked-provider') ? 'claude-3-5-sonnet' : modelId;
    
    let category: 'open-source' | 'reasoning' | 'coding' | 'local-offline' = 'reasoning';
    if (agent.providerMode === 'OpenSource' || cleanModel.toLowerCase().includes('llama') || cleanModel.toLowerCase().includes('deepseek')) {
      category = 'open-source';
    } else if (cleanModel.toLowerCase().includes('gpt') || cleanModel.toLowerCase().includes('claude')) {
      category = 'reasoning';
    } else if (cleanModel.toLowerCase().includes('code')) {
      category = 'coding';
    }

    return {
      selectedModel: cleanModel,
      category,
      routingReason: 'Automated policy alignment during dynamic live synchronization pass.',
      latencySeconds: 1.2,
      costProfile: 'standard' as const,
      executionType: agent.executionMode === 'GPU' ? ('cloud' as const) : ('local-edge' as const),
      capabilityProfile: agent.capabilities || [],
    };
  }

  /**
   * Run registry repairing and synchronization.
   * Leverages multi-key fallbacks to match identical actors under modified/cloned states.
   */
  public synchronize(designAgents: Agent[]): void {
    const registry = ExtensibleAgentRegistry.getInstance();
    const registered = registry.getAgents();

    console.log(`[EDYA SYNCHRONIZATION] Initiating live registry pass on ${designAgents.length} design-stage elements...`);

    // Track matched registered IDs to prevent identity hijacking and collision states
    const matchedRegisteredIds = new Set<string>();

    for (const dAgent of designAgents) {
      // 1. Primary Lookup: Direct ID Match (and check matchedRegisteredIds to avoid claims collision)
      let matchingAgent = registered.find(r => !matchedRegisteredIds.has(r.id) && r.id === dAgent.id);
      let matchType: 'direct' | 'name' | 'none' = 'none';

      if (matchingAgent) {
        matchType = 'direct';
      }

      // 2. Fallback Lookup A: Normalized Name Matching (prevent naming drift cloned entities)
      if (!matchingAgent) {
        const normDesignName = this.normalize(dAgent.name);
        matchingAgent = registered.find(r => !matchedRegisteredIds.has(r.id) && this.normalize(r.name) === normDesignName);
        if (matchingAgent) {
          matchType = 'name';
        }
      }

      if (matchingAgent) {
        matchedRegisteredIds.add(matchingAgent.id);
        const idMismatch = matchingAgent.id !== dAgent.id;
        
        if (idMismatch) {
          console.warn(`[EDYA SYNCHRONIZATION] Repairing key mismatch (${matchType}): '${dAgent.id}' maps to registered entry '${matchingAgent.id}'`);
        }

        // We only map ID back if we of high confidence (direct / name match)
        const targetUpdateId = dAgent.id;

        // Apply automatic details updating to keep design-time and runtime aspects synchronized
        registry.updateAgentDetails(matchingAgent.id, {
          id: targetUpdateId, 
          role: dAgent.role || matchingAgent.role,
          capabilities: dAgent.capabilities || matchingAgent.capabilities || [],
          status: this.determineStatus(dAgent),
        });
      } else {
        // Register brand new missing agent into the authoritative ExtensibleRegistry on the fly!
        console.log(`[EDYA SYNCHRONIZATION] Dynamic registration for: '${dAgent.name}' (ID: ${dAgent.id})`);
        
        const runtimeSpecs = this.determineModel(dAgent);

        const newRegistered = registry.registerAgent({
          id: dAgent.id,
          name: dAgent.name,
          domain: this.determineDomain(dAgent),
          role: dAgent.role || 'Enterprise System Associate',
          status: this.determineStatus(dAgent),
          executionState: 'guided',
          capabilities: dAgent.capabilities || [],
          delegatedTasks: [],
          modelRouting: runtimeSpecs,
          workspaceAssignment: dAgent.id.includes('ira') ? 'ws-core' : 'ws-ops',
          visibilityMode: 'public',
          uiAccentColor: dAgent.id.includes('ira') ? 'indigo' : 'cyan',
          routingStrategyClass: dAgent.executionMode === 'GPU' ? 'cloud-first' : 'hybrid',
        });

        matchedRegisteredIds.add(newRegistered.id);
      }
    }

    console.log(`[EDYA SYNCHRONIZATION] Registry synchronization accomplished. Dynamic dataset size: ${registry.getAgents().length}`);
  }

  /**
   * Safe Fallback Finder to avoid silent handler exits and resolve mismatched references
   */
  public findAgentFallback(agentId: string): DynamicAgent | undefined {
    const registry = ExtensibleAgentRegistry.getInstance();
    const agents = registry.getAgents();

    // Trace by direct identity
    const direct = agents.find(a => a.id === agentId);
    if (direct) return direct;

    // Norm check and fallbacks
    const normSearchId = this.normalize(agentId);
    
    // Normalized Name match
    const nameMatch = agents.find(a => this.normalize(a.name) === normSearchId || this.normalize(a.id) === normSearchId);
    if (nameMatch) return nameMatch;

    // Normalizing name of registry entries to trace
    const partMatch = agents.find(a => normSearchId.includes(this.normalize(a.name)) || this.normalize(a.name).includes(normSearchId));
    if (partMatch) return partMatch;

    return undefined;
  }
}
