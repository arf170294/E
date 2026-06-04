import { ExtensibleAgentRegistry } from '../../../agents/diagnostics/agentRegistry';
import { RuntimeTelemetrySystem } from '../../telemetry/runtimeTelemetry';
import { OrchestrationTaskQueue } from '../../orchestration/task-queue-management/taskQueue';
import { trustGovernanceEngine } from '../../../security/trustGovernance';

export interface ProviderPolicyState {
  primaryProviderId: string; // 'nim-nvidia' (NVIDIA NIM), 'p1' (Anthropic), 'p2' (OpenAI), 'p3' (Ollama)
  hybridModeEnabled: boolean;
  isolationLevel: 'strict' | 'relaxed' | 'isolated';
  autoModelSelection: boolean;
  onPremSecureOnly: boolean;
  activeRulesApplied: string[];
}

export class RuntimeIsolationPolicy {
  private isolationLevel: 'strict' | 'relaxed' | 'isolated' = 'strict';

  constructor(initialLevel: 'strict' | 'relaxed' | 'isolated' = 'strict') {
    this.isolationLevel = initialLevel;
  }

  getIsolationLevel() {
    return this.isolationLevel;
  }

  setIsolationLevel(level: 'strict' | 'relaxed' | 'isolated') {
    this.isolationLevel = level;
    this.applyIsolationToRegistry();
  }

  public applyIsolationToRegistry() {
    const registry = ExtensibleAgentRegistry.getInstance();
    const agents = registry.getAgents();

    agents.forEach(agent => {
      if (this.isolationLevel === 'isolated' || this.isolationLevel === 'strict') {
        // Quarantine any highly vulnerable agents or enforce strict modes
        if (agent.status === 'active' && agent.role.toLowerCase().includes('crawler')) {
          registry.updateAgentDetails(agent.id, { status: 'sandboxed' });
        }
      } else if (this.isolationLevel === 'relaxed') {
        // Safe to promote quarantined sandboxes
        if (agent.status === 'sandboxed') {
          registry.updateAgentDetails(agent.id, { status: 'active' });
        }
      }
    });
  }

  isToolAccessAllowed(toolName: string, domain: string): boolean {
    if (this.isolationLevel === 'isolated') {
      // In isolated mode, we only allow offline basic tools
      return ['Website Analyser', 'Code Sandbox'].includes(toolName);
    }
    if (this.isolationLevel === 'strict') {
      // Avoid network / shell-like tools unless fully safe
      return !['shell-access', 'terminal-execution', 'external-webhook'].includes(toolName);
    }
    return true; // Relaxed mode allows all tools
  }
}

import { ProviderRegistry } from '../../../infrastructure/providers/providerRegistry';
import { CapabilityRegistry } from '../../routing/capability-routing/capabilityRegistry';

export class ProviderCapabilityFallbackMatrix {
  private static instance: ProviderCapabilityFallbackMatrix;
  private overrides: Map<string, string[]> = new Map();

  private constructor() {}

  static getInstance(): ProviderCapabilityFallbackMatrix {
    if (!ProviderCapabilityFallbackMatrix.instance) {
      ProviderCapabilityFallbackMatrix.instance = new ProviderCapabilityFallbackMatrix();
    }
    return ProviderCapabilityFallbackMatrix.instance;
  }

  private normalizeProviderId(id: string): string {
    const map: Record<string, string> = {
      'p2': 'openai-cloud',
      'p3': 'ollama-local',
      'nim-nvidia': 'nvidia-nim',
      'vllm': 'vllm-enterprise'
    };
    return map[id] || id;
  }

  private denormalizeProviderId(id: string): string {
    const map: Record<string, string> = {
      'openai-cloud': 'p2',
      'ollama-local': 'p3',
      'nvidia-nim': 'nim-nvidia',
      'vllm-enterprise': 'vllm'
    };
    return map[id] || id;
  }

  getFallbackProviders(providerId: string): string[] {
    if (this.overrides.has(providerId)) {
      return this.overrides.get(providerId)!;
    }

    try {
      const provRegistry = ProviderRegistry.getInstance();
      const targetProvider = provRegistry.getProvider(this.normalizeProviderId(providerId));
      const allProviders = provRegistry.getProviders();
      
      // Filter list to include only providers with a registered chat execution adapter
      const EXECUTABLE_PROVIDER_IDS = [
        'nvidia-nim',
        'openai-cloud',
        'anthropic-cloud',
        'groq-cloud',
        'cerebras-cloud',
        'ollama-local',
        'vllm-enterprise',
        'llama-cpp'
      ];

      const activeCoverage = allProviders.filter(p => 
        p.id !== this.normalizeProviderId(providerId) && 
        p.status === 'online' &&
        EXECUTABLE_PROVIDER_IDS.includes(p.id)
      );

      if (activeCoverage.length === 0) {
        return providerId === 'nim-nvidia' || providerId === 'nvidia-nim' ? ['p3'] : ['nim-nvidia'];
      }

      const sorted = activeCoverage.sort((a, b) => {
        if (a.status === 'online' && b.status !== 'online') return -1;
        if (b.status === 'online' && a.status !== 'online') return 1;

        const targetCaps = targetProvider?.capabilities || [];
        const aMatches = a.capabilities.filter(c => targetCaps.includes(c)).length;
        const bMatches = b.capabilities.filter(c => targetCaps.includes(c)).length;
        if (aMatches !== bMatches) return bMatches - aMatches;

        if (a.avgLatencyMs !== b.avgLatencyMs) return a.avgLatencyMs - b.avgLatencyMs;
        return a.costPerMillionTokens - b.costPerMillionTokens;
      });

      return sorted.map(p => this.denormalizeProviderId(p.id));
    } catch (e) {
      console.warn('Fallback resolution query error, falling back to static schema:', e);
      // Static protection layer
      if (providerId === 'p2') return ['nim-nvidia', 'p3'];
      return ['nim-nvidia', 'p3'];
    }
  }

  setFallbackProviders(providerId: string, chain: string[]) {
    this.overrides.set(providerId, chain);
  }

  resolveRouteOnFailure(primaryProviderId: string, errorCode: string): string {
    const fallbacks = this.getFallbackProviders(primaryProviderId);
    if (fallbacks.length > 0) {
      return fallbacks[0];
    }
    return 'nim-nvidia';
  }
}

export class ProviderFallbackMatrix {
  private static instance: ProviderFallbackMatrix;

  private constructor() {}

  static getInstance(): ProviderFallbackMatrix {
    if (!ProviderFallbackMatrix.instance) {
      ProviderFallbackMatrix.instance = new ProviderFallbackMatrix();
    }
    return ProviderFallbackMatrix.instance;
  }

  getFallbackProviders(providerId: string): string[] {
    return ProviderCapabilityFallbackMatrix.getInstance().getFallbackProviders(providerId);
  }

  setFallbackProviders(providerId: string, chain: string[]) {
    ProviderCapabilityFallbackMatrix.getInstance().setFallbackProviders(providerId, chain);
  }

  resolveRouteOnFailure(primaryProviderId: string, errorCode: string): string {
    return ProviderCapabilityFallbackMatrix.getInstance().resolveRouteOnFailure(primaryProviderId, errorCode);
  }
}

export class HybridRoutingController {
  private hybridModeEnabled = false;

  constructor(initialHybrid = false) {
    this.hybridModeEnabled = initialHybrid;
  }

  isHybridModeEnabled() {
    return this.hybridModeEnabled;
  }

  setHybridMode(enabled: boolean) {
    this.hybridModeEnabled = enabled;
  }

  resolveTargetEndpoint(agentId: string, preferredModel: string, preferredProviderId: string): {
    providerId: string;
    modelId: string;
    routingType: 'cloud' | 'local-edge';
  } {
    // If hybrid mode is off, respect policies strictly. Otherwise negotiate edge capabilities.
    if (!this.hybridModeEnabled) {
      return {
        providerId: preferredProviderId,
        modelId: preferredModel,
        routingType: 'cloud'
      };
    }

    // Hybrid routing matches capabilities of local Ollama/vLLM if latency is crucial
    if (preferredModel.toLowerCase().includes('llama') || preferredModel.toLowerCase().includes('qwen')) {
      const localProvider = ProviderRegistry.getInstance().getProviders().find(p => p.executionType === 'local-edge');
      return {
        providerId: localProvider ? localProvider.id : 'p3',
        modelId: preferredModel,
        routingType: 'local-edge'
      };
    }

    return {
      providerId: preferredProviderId,
      modelId: preferredModel,
      routingType: 'cloud'
    };
  }
}

export class RuntimeProviderPolicyManager {
  private static instance: RuntimeProviderPolicyManager;
  private state: ProviderPolicyState = {
    primaryProviderId: 'nim-nvidia',
    hybridModeEnabled: false,
    isolationLevel: 'strict',
    autoModelSelection: true,
    onPremSecureOnly: false,
    activeRulesApplied: []
  };

  private listeners: (() => void)[] = [];
  public isolationPolicy: RuntimeIsolationPolicy;
  public hybridController: HybridRoutingController;
  public fallbackMatrix: ProviderFallbackMatrix;

  private constructor() {
    this.isolationPolicy = new RuntimeIsolationPolicy('strict');
    this.hybridController = new HybridRoutingController(false);
    this.fallbackMatrix = ProviderFallbackMatrix.getInstance();
    this.loadState();
  }

  static getInstance(): RuntimeProviderPolicyManager {
    if (!RuntimeProviderPolicyManager.instance) {
      RuntimeProviderPolicyManager.instance = new RuntimeProviderPolicyManager();
    }
    return RuntimeProviderPolicyManager.instance;
  }

  private loadState() {
    try {
      const saved = localStorage.getItem('edya4_runtime_provider_policy');
      if (saved) {
        this.state = JSON.parse(saved);
        this.isolationPolicy.setIsolationLevel(this.state.isolationLevel);
        this.hybridController.setHybridMode(this.state.hybridModeEnabled);
      }
    } catch (e) {
      console.error('Failed to load runtime provider policies:', e);
    }
  }

  private saveState() {
    try {
      localStorage.setItem('edya4_runtime_provider_policy', JSON.stringify(this.state));
    } catch (e) {
      console.error('Failed to persist runtime provider policies:', e);
    }
    this.listeners.forEach(l => l());
  }

  onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  getState() {
    return { ...this.state };
  }

  updateState(patches: Partial<ProviderPolicyState>) {
    this.state = {
      ...this.state,
      ...patches
    };

    if (patches.isolationLevel !== undefined) {
      this.isolationPolicy.setIsolationLevel(patches.isolationLevel);
    }
    if (patches.hybridModeEnabled !== undefined) {
      this.hybridController.setHybridMode(patches.hybridModeEnabled);
    }

    this.applyActiveRules();
  }

  /**
   * Realizes Phase 2 Ruleset based on the selected primary provider choice
   */
  public applyActiveRules() {
    const provId = this.state.primaryProviderId;
    const rules: string[] = [];

    const registry = ExtensibleAgentRegistry.getInstance();
    const agents = registry.getAgents();

    // Dynamically retrieve provider profile from ProviderRegistry
    const provRegistry = ProviderRegistry.getInstance();
    // Resolve standard ID
    let pProfile = provRegistry.getProvider(provId);
    if (!pProfile) {
      const allProviders = provRegistry.getProviders();
      pProfile = allProviders.find(p => 
        p.id === provId || 
        p.providerId === provId ||
        p.id === 'nvidia-nim' && provId === 'nim-nvidia' ||
        p.id === 'openai-cloud' && provId === 'p2' ||
        p.id === 'ollama-local' && provId === 'p3'
      );
    }

    if (pProfile) {
      const caps = pProfile.capabilities || [];
      const type = pProfile.providerType || 'Cloud Provider';
      
      rules.push(`DYNAMIC_ROUTE: All requests routed via provider ${pProfile.name} (${type})`);
      rules.push(`CAPABILITIES_ENFORCED: Matching agent routing models against capabilities [${caps.join(', ')}]`);
      if (pProfile.executionType === 'local-edge' || pProfile.executionType === 'self-hosted') {
        rules.push(`ON_PREM_ACTIVE: Secure execution on localized local-edge pool`);
      } else {
        rules.push(`CLOUD_ACTIVE: Routing transactions to external computing nodes`);
      }

      // Automatically re-assign agents dynamically based on the provider's capability matching instead of hardcoded rules!
      // Find models registered in CapabilityRegistry mapped to this provider or matching capabilities
      const modelProfiles = CapabilityRegistry.getInstance().getModels();
      const matchProviderStr = pProfile.id.split('-')[0].toLowerCase(); // e.g. "deepseek", "openai" or "nvidia"
      
      let providerModels = modelProfiles.filter(m => {
        const modelProv = m.provider.toLowerCase();
        return modelProv === matchProviderStr || modelProv === pProfile.id.toLowerCase() || pProfile.id.toLowerCase().includes(modelProv);
      });

      if (providerModels.length === 0) {
        providerModels = modelProfiles.filter(m => {
          return m.capabilities.codingStrength >= 80;
        });
      }

      if (providerModels.length > 0) {
        agents.forEach(agent => {
          // Select model matching agent role (e.g., developer -> coding model, otherwise primary model)
          let targetModel = providerModels[0];
          if (agent.role.toLowerCase().includes('developer')) {
            const coder = providerModels.find(m => m.capabilities.codingStrength >= 90) || providerModels[0];
            targetModel = coder;
          } else {
            const reasoner = providerModels.find(m => m.capabilities.reasoningStrength >= 90) || providerModels[0];
            targetModel = reasoner;
          }

          registry.updateAgentRouting(agent.id, {
            selectedModel: targetModel.modelId,
            category: targetModel.capabilities.codingStrength >= 90 ? 'coding' : 'reasoning',
            costProfile: targetModel.capabilities.costProfile,
            executionType: pProfile.executionType === 'local-edge' ? 'local-edge' : 'cloud'
          });
        });
      }
    } else {
      rules.push(`DYNAMIC_UNKNOWN_PROVIDER: Routing to dynamic unconfigured pool (${provId})`);
    }

    this.state.activeRulesApplied = rules;

    // actual connected system broadcasts
    try {
      RuntimeTelemetrySystem.getInstance().logTrace({
        sourceAgent: 'ProviderPolicyManager',
        targetId: provId,
        action: 'applyActiveRules',
        latencyMs: 12,
        status: 'success',
        payloadSummary: `Active dynamic rules applied for ${provId}. Adjusted active agents. Rules count: ${rules.length}`
      });

      trustGovernanceEngine.auditLedger.record(
        'System Kernel',
        'system_agent',
        `Provider Policy Applied: ${provId}`,
        'provider',
        `Adjusted agent model routing specifications dynamically. Active guidelines: ${rules.join(' | ')}`
      );

      OrchestrationTaskQueue.getInstance().enqueueTask({
        associatedAgentId: 'kernel-policy',
        title: `Validate and tune dynamic router channels for provider lock [${provId}]`,
        payload: { providerId: provId, hybrid: this.state.hybridModeEnabled },
        priority: 'high',
        dependencies: []
      });
    } catch (e) {
      console.warn('Silent fallback for isolated tests:', e);
    }

    this.saveState();
  }
}

// ----------------------------------------------------
// PROVIDER ROUTING ENGINE AUTHORITY
// ----------------------------------------------------
export class ProviderRoutingEngine {
  private static instance: ProviderRoutingEngine;
  private routingMap: Map<string, { modelId: string; providerId: string; executionType: 'cloud' | 'local-edge' }> = new Map();

  private constructor() {
    this.loadFromStorage();
  }

  static getInstance(): ProviderRoutingEngine {
    if (!ProviderRoutingEngine.instance) {
      ProviderRoutingEngine.instance = new ProviderRoutingEngine();
    }
    return ProviderRoutingEngine.instance;
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem('edya4_provider_routing_engine_map');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.routingMap = new Map(Object.entries(parsed));
      }
    } catch (e) {
      console.error('Failed to load ProviderRoutingEngine map:', e);
    }
  }

  private saveToStorage() {
    try {
      const obj = Object.fromEntries(this.routingMap.entries());
      localStorage.setItem('edya4_provider_routing_engine_map', JSON.stringify(obj));
    } catch (e) {
      console.error('Failed to save ProviderRoutingEngine map:', e);
    }
  }

  registerAgentRouting(agentId: string, info: { modelId: string; providerId: string; executionType: 'cloud' | 'local-edge' }) {
    this.routingMap.set(agentId, info);
    this.saveToStorage();

    // Maintain strict conformity into ExtensibleAgentRegistry
    const registry = ExtensibleAgentRegistry.getInstance();
    const currentAgent = registry.getAgents().find(a => a.id === agentId);
    if (currentAgent) {
      registry.updateAgentRouting(agentId, {
        selectedModel: info.modelId,
        executionType: info.executionType,
        category: info.modelId.toLowerCase().includes('llama') ? 'open-source' : 
                  info.modelId.toLowerCase().includes('deepseek') ? 'open-source' : 'reasoning',
        costProfile: info.modelId.toLowerCase().includes('sonnet') ? 'premium' : 'budget'
      });
    }
  }

  getAgentRouting(agentId: string) {
    if (this.routingMap.has(agentId)) {
      return this.routingMap.get(agentId)!;
    }
    
    // Default fallback routing mapped through ExtensibleRegistry models
    const registry = ExtensibleAgentRegistry.getInstance();
    const currentAgent = registry.getAgents().find(a => a.id === agentId);
    if (currentAgent && currentAgent.modelRouting) {
      const selectedModel = currentAgent.modelRouting.selectedModel;
      const modelProfile = CapabilityRegistry.getInstance().getModel(selectedModel);
      let providerId = 'p3';

      if (modelProfile) {
        const provType = modelProfile.provider;
        if (provType === 'openai') {
          providerId = 'p2';
        } else if (provType === 'nvidia') {
          providerId = 'nim-nvidia';
        } else {
          providerId = provType;
        }
      } else {
        providerId = selectedModel.toLowerCase().includes('gpt') ? 'p2' : 'p3';
      }

      return {
        modelId: selectedModel,
        providerId: providerId,
        executionType: currentAgent.modelRouting.executionType
      };
    }

    return {
      modelId: 'meta/llama-3.1-70b-instruct',
      providerId: 'nim-nvidia',
      executionType: 'cloud' as const
    };
  }
}
