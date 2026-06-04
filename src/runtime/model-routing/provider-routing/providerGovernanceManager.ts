/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProviderPolicyState, RuntimeProviderPolicyManager, ProviderFallbackMatrix } from './providerPolicyManager';
import { ExtensibleAgentRegistry } from '../../../agents/diagnostics/agentRegistry';
import { authService } from '../../../services/auth/authService';
import { RoleAuthorityProvider } from '../../../security/RoleAuthorityProvider';
import { ProviderRegistry } from '../../../infrastructure/providers/providerRegistry';

export interface ProviderGovernanceRules {
  [providerId: string]: boolean;
}

export type ProviderMode = 'local-first' | 'cloud-api';

export interface ProviderGovernanceState {
  isPublicTestingActive: boolean;
  providerMode: ProviderMode; // Mode 1: Local-First Infrastructure, Mode 2: Cloud API Mode
  activeProviders: string[]; // List of providers currently allowed
  gpuEscalationAllowed: boolean;
  cpuPreferenceEnforced: boolean;
  costThresholdLimit: number; // Cost limit
  providerRules: ProviderGovernanceRules;
  enableSelfHosted: boolean;
}

export class ProviderGovernanceManager {
  private static instance: ProviderGovernanceManager;
  private state: ProviderGovernanceState = {
    isPublicTestingActive: true, // Default to true for public testing pass
    providerMode: 'local-first', // Mode 1
    activeProviders: ['nvidia-nim', 'ollama-local'], // Standard dynamic ids active by default
    gpuEscalationAllowed: true,
    cpuPreferenceEnforced: true,
    costThresholdLimit: 100.0,
    providerRules: {},
    enableSelfHosted: true,
  };

  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadState();
    this.syncProviderRules();
    this.enforceGovernanceRules();
  }

  public static getInstance(): ProviderGovernanceManager {
    if (!ProviderGovernanceManager.instance) {
      ProviderGovernanceManager.instance = new ProviderGovernanceManager();
    }
    return ProviderGovernanceManager.instance;
  }

  public syncProviderRules() {
    try {
      const registry = ProviderRegistry.getInstance();
      const currentRules = { ...this.state.providerRules };
      let changed = false;

      registry.getProviders().forEach(p => {
        if (currentRules[p.id] === undefined) {
          currentRules[p.id] = (p.status === 'online' || p.status === 'Active' || p.id === 'nvidia-nim');
          changed = true;
        }
      });

      if (changed) {
        this.state.providerRules = currentRules;
        this.saveState();
      }
    } catch (e) {
      console.warn('Sync provider rules issue:', e);
    }
  }

  private loadState() {
    try {
      const saved = localStorage.getItem('edya_provider_governance_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.state = parsed;
        if (!this.state.providerRules) {
          this.state.providerRules = {};
        }
      }
    } catch (e) {
      console.error('Failed to load ProviderGovernanceState:', e);
    }
  }

  private saveState() {
    try {
      localStorage.setItem('edya_provider_governance_state', JSON.stringify(this.state));
    } catch (e) {
      console.error('Failed to save ProviderGovernanceState:', e);
    }
    this.listeners.forEach(l => l());
  }

  public onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  public getState(): ProviderGovernanceState {
    return { ...this.state };
  }

  /**
   * Updates governance settings under administrative authority (SUPER_ADMIN/ADMIN)
   */
  public updateGovernance(patches: Partial<ProviderGovernanceState>) {
    this.state = {
      ...this.state,
      ...patches
    };
    this.enforceGovernanceRules();
    this.saveState();
  }

  /**
   * Enforces rules like automatically disabling legacy cloud APIs
   * when public testing is active, or configuring active model lists.
   */
  public enforceGovernanceRules() {
    const policyManager = RuntimeProviderPolicyManager.getInstance();
    const fallbackMatrix = ProviderFallbackMatrix.getInstance();

    // Dynamically build list based on centralized governance variables and registered providers
    const active: string[] = ['nim-nvidia', 'nvidia-nim']; // NVIDIA NIM remains active baseline
    
    // Check all dynamic rule definitions
    const registry = ProviderRegistry.getInstance();
    registry.getProviders().forEach(p => {
      const isEnabled = this.state.providerRules[p.id] !== false;
      if (isEnabled) {
        active.push(p.id);
        // Map common structural aliases
        if (p.id === 'openai-cloud' || p.id === 'p2' || p.id === 'openai') active.push('openai-cloud', 'p2', 'p-openai');
        if (p.id === 'claude-cloud' || p.id === 'p1' || p.id === 'claude') active.push('claude-cloud', 'p1', 'p-claude-3-5');
        if (p.id === 'ollama-local' || p.id === 'p3' || p.id === 'ollama') active.push('ollama-local', 'p3');
        if (p.id === 'vllm-enterprise') active.push('vllm-enterprise', 'vllm');
      }
    });

    this.state.activeProviders = Array.from(new Set(active)).filter(id => {
      const idLower = (id || '').toLowerCase();
      return !idLower.includes('legacy-disabled') && !idLower.includes('unsupported') && !idLower.includes('blocked') && idLower !== 'blocked-provider';
    });

    const policyState = policyManager.getState();
    const isBlockedProv = policyState.primaryProviderId.toLowerCase().includes('legacy-disabled') || 
                         policyState.primaryProviderId.toLowerCase().includes('blocked') || 
                         policyState.primaryProviderId === 'blocked-provider';
    if (isBlockedProv) {
      policyManager.updateState({ primaryProviderId: 'nim-nvidia' });
    }

    if (this.state.isPublicTestingActive) {
      // 1. Disable non-compliant cloud APIs from the Active Lists during strict public testing
      this.state.activeProviders = this.state.activeProviders.filter(id => {
        const p = registry.getProvider(id);
        if (p) {
          return p.id === 'nvidia-nim' || p.executionType === 'local-edge' || p.executionType === 'self-hosted';
        }
        return id !== 'legacy-disabled-provider' && id !== 'p1' && id !== 'p2' && id !== 'openai-cloud' && id !== 'claude-cloud';
      });

      // Make sure nim-nvidia and/or p3 (Ollama/vLLM) is primary fallback
      if (!this.state.activeProviders.includes('nim-nvidia')) {
        this.state.activeProviders.push('nim-nvidia');
      }
      if (this.state.enableSelfHosted && !this.state.activeProviders.includes('p3')) {
        this.state.activeProviders.push('p3');
      }

      // 2. Adjust central policy manager's primary provider if it was set to Claude/OpenAI (Legacy disabled is already handled)
      if (policyState.primaryProviderId === 'p2' || policyState.primaryProviderId === 'p1') {
        policyManager.updateState({ primaryProviderId: 'nim-nvidia' });
      }

      // 3. Purge cloud APIs from fallback matrices
      const targetFallbacks = this.state.enableSelfHosted ? ['p3'] : [];
      fallbackMatrix.setFallbackProviders('nim-nvidia', targetFallbacks);
      if (this.state.enableSelfHosted) {
        fallbackMatrix.setFallbackProviders('p3', ['nim-nvidia']);
      }
    } else {
      // In private/admin environments (future flexibility), all enabled providers are allowed
      const fallbacks: string[] = [];
      registry.getProviders().forEach(p => {
        if (p.id !== 'nvidia-nim' && p.id !== 'nim-nvidia' && this.state.providerRules[p.id]) {
          fallbacks.push(p.id);
        }
      });
      fallbackMatrix.setFallbackProviders('nim-nvidia', fallbacks);
    }

    // Force updates onto registries
    this.syncAgentRegistryToGovernance();
  }

  /**
   * Align agent list with currently enabled providers
   */
  private syncAgentRegistryToGovernance() {
    const registry = ExtensibleAgentRegistry.getInstance();
    const agents = registry.getAgents();

    agents.forEach(agent => {
      let activeModel = agent.modelRouting?.selectedModel || 'meta/llama-3.1-70b-instruct';
      let activeProvider = agent.modelRouting?.executionType === 'local-edge' ? 'p3' : 'nim-nvidia';

      if (this.state.isPublicTestingActive) {
        // If agent was using non-approved cloud environments, route to Nvidia NIM or Ollama
        if (activeModel.toLowerCase().includes('legacy-disabled') || activeModel.toLowerCase().includes('gpt') || activeModel.toLowerCase().includes('claude')) {
          activeModel = agent.role.toLowerCase().includes('developer') 
            ? 'deepseek-ai/deepseek-v3' 
            : 'meta/llama-3.1-70b-instruct';
          activeProvider = 'nim-nvidia';
          
          registry.updateAgentRouting(agent.id, {
            selectedModel: activeModel,
            executionType: this.state.providerMode === 'local-first' ? 'local-edge' : 'cloud',
            category: 'open-source',
            costProfile: 'high-performance'
          });
        }
      }
    });
  }

  /**
   * Resolves whether a specific provider is allowed to boot or execute workloads
   */
  public isProviderAllowed(providerId: string): boolean {
    // Treat legacy blocked providers as non-existent for execution
    const checkIdLower = (providerId || '').toLowerCase();
    if (checkIdLower.includes('legacy-disabled') || checkIdLower.includes('blocked') || checkIdLower === 'blocked-provider') {
      return false; // Set eligibility to false
    }

    // A. CENTRALIZED ROLE-BASED ACCESS GOVERNANCE ENFORCEMENT (Mandate: Public Users UI/routing and APIs blocked)
    try {
      const user = authService.getCurrentUser();
      const role = RoleAuthorityProvider.getInstance().getRole(user);
      
      if (role === 'public_user') {
        // REQUIRED: Public Users -> NVIDIA NIM only
        return providerId === 'nim-nvidia' || providerId === 'nvidia-nim' || providerId === 'nvidia';
      }
    } catch (e) {
      console.warn('Silent role evaluation fallback for test/sandbox isolates:', e);
    }

    // B. CENTRALIZED CONFIGURABLE ENABLING RULES FOR SYSTEM USERS (Dynamic via providerRules)
    const registry = ProviderRegistry.getInstance();
    let pProfile = registry.getProvider(providerId);
    if (!pProfile) {
      // Resolve structural legacy aliases
      let resolvedId = providerId;
      if (providerId === 'legacy-disabled-provider' || providerId === 'blocked') resolvedId = 'legacy-disabled-provider';
      else if (providerId === 'p2' || providerId === 'p-openai') resolvedId = 'openai-cloud';
      else if (providerId === 'p1' || providerId === 'p-claude-3-5' || providerId === 'claude-3-5-sonnet') resolvedId = 'claude-cloud';
      else if (providerId === 'p3') resolvedId = 'ollama-local';
      else if (providerId === 'nim-nvidia') resolvedId = 'nvidia-nim';
      
      pProfile = registry.getProvider(resolvedId);
    }

    const checkId = pProfile ? pProfile.id : providerId;
    const isRuleEnabled = this.state.providerRules[checkId] !== false;
    if (!isRuleEnabled) {
      return false;
    }

    if (this.state.isPublicTestingActive) {
      // During public testing safeguard mode, only allow NVIDIA NIM, local-edge or self-hosted providers
      if (pProfile) {
        return pProfile.id === 'nvidia-nim' || pProfile.executionType === 'local-edge' || pProfile.executionType === 'self-hosted';
      }
      return providerId === 'nim-nvidia' || providerId === 'nvidia-nim' || providerId === 'p3' || providerId === 'vllm' || providerId === 'ollama' || providerId === 'ollama-local';
    }

    return this.state.activeProviders.includes(providerId) || (pProfile && this.state.activeProviders.includes(pProfile.id));
  }

  /**
   * Fetches health/governance metric stats
   */
  public getGovernanceTelemetry() {
    const list = ProviderRegistry.getInstance().getProviders();
    const cloudApis = list.filter(p => p.executionType === 'cloud' && p.id !== 'nvidia-nim').map(p => p.id);
    return {
      activeMode: this.state.providerMode === 'local-first' ? 'Mode 1: Local-First Infrastructure' : 'Mode 2: Cloud API Mode',
      publicTestingActive: this.state.isPublicTestingActive,
      restrictedProviders: this.state.isPublicTestingActive ? ['legacy-disabled-provider', 'p2', 'p1', ...cloudApis] : [],
      allowedProviders: this.state.activeProviders,
      cpuPreference: this.state.cpuPreferenceEnforced,
      gpuAllowed: this.state.gpuEscalationAllowed,
      governanceStatus: 'Healthy'
    };
  }
}
