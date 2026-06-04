/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProviderGovernanceManager } from './providerGovernanceManager';
import { ProviderRegistry } from '../../../infrastructure/providers/providerRegistry';

export type IsolationMode = 'public-runtime' | 'internal-dev';

export interface RuntimeAccessScope {
  mode: IsolationMode;
  allowedProviders: string[];
  deniedProviders: string[];
  requiresAdminClearance: boolean;
  cpuFirstEnforced: boolean;
}

export class ProviderRuntimeIsolationGovernor {
  private static instance: ProviderRuntimeIsolationGovernor;
  private currentMode: IsolationMode = 'public-runtime'; // Default to public mode
  private listeners: (() => void)[] = [];

  private constructor() {
    this.loadState();
  }

  public static getInstance(): ProviderRuntimeIsolationGovernor {
    if (!ProviderRuntimeIsolationGovernor.instance) {
      ProviderRuntimeIsolationGovernor.instance = new ProviderRuntimeIsolationGovernor();
    }
    return ProviderRuntimeIsolationGovernor.instance;
  }

  private loadState() {
    try {
      const saved = localStorage.getItem('edya_runtime_isolation_mode');
      if (saved) {
        this.currentMode = saved as IsolationMode;
      }
    } catch (e) {
      console.error('Failed to load runtime isolation mode:', e);
    }
  }

  private saveState() {
    try {
      localStorage.setItem('edya_runtime_isolation_mode', this.currentMode);
    } catch (e) {
      console.error('Failed to save runtime isolation mode:', e);
    }
    this.listeners.forEach(l => l());
  }

  public onChange(listener: () => void) {
    this.listeners.push(listener);
  }

  public getIsolationMode(): IsolationMode {
    return this.currentMode;
  }

  public setIsolationMode(mode: IsolationMode) {
    this.currentMode = mode;
    this.saveState();
    
    // Sync with ProviderGovernanceManager
    const govManager = ProviderGovernanceManager.getInstance();
    if (mode === 'public-runtime') {
      govManager.updateGovernance({
        isPublicTestingActive: true,
        providerMode: 'local-first'
      });
    } else {
      govManager.updateGovernance({
        isPublicTestingActive: false,
        providerMode: 'cloud-api'
      });
    }
  }

  /**
   * Resolves the access scope for a specific user role given the current isolation mode
   */
  public getScopeForRole(userRole: string): RuntimeAccessScope {
    const isAdmin = userRole === 'super_admin' || userRole === 'admin' || userRole === 'developer';
    const providerRegistry = ProviderRegistry.getInstance();
    const allProviders = providerRegistry.getProviders();

    if (this.currentMode === 'public-runtime') {
      // In PUBLIC MODE: Allow local, self-hosted, nvidia-nim, or huggingface-hub. Deny clear cloud API vendors.
      const allowed = allProviders
        .filter(p => p.executionType !== 'cloud' || p.id === 'nvidia-nim' || p.id === 'huggingface-hub')
        .map(p => p.id);
      
      const denied = allProviders
        .filter(p => p.executionType === 'cloud' && p.id !== 'nvidia-nim' && p.id !== 'huggingface-hub')
        .map(p => p.id);

      return {
        mode: 'public-runtime',
        allowedProviders: allowed,
        deniedProviders: denied,
        requiresAdminClearance: false,
        cpuFirstEnforced: true,
      };
    } else {
      // In INTERNAL-DEV MODE: Admins can access all, others may have restrictions depending on role
      if (isAdmin) {
        return {
          mode: 'internal-dev',
          allowedProviders: allProviders.map(p => p.id),
          deniedProviders: [],
          requiresAdminClearance: true,
          cpuFirstEnforced: false,
        };
      } else {
        const allowed = allProviders
          .filter(p => p.executionType !== 'cloud' || p.id === 'nvidia-nim' || p.id === 'huggingface-hub')
          .map(p => p.id);
        
        const denied = allProviders
          .filter(p => p.executionType === 'cloud' && p.id !== 'nvidia-nim' && p.id !== 'huggingface-hub')
          .map(p => p.id);

        return {
          mode: 'public-runtime',
          allowedProviders: allowed,
          deniedProviders: denied,
          requiresAdminClearance: false,
          cpuFirstEnforced: true,
        };
      }
    }
  }

  /**
   * Intercepts and routes request workloads depending on isolation rules
   */
  public resolveProviderRouting(providerId: string, userRole: string): { allowed: boolean; mappedProviderId: string; log: string } {
    const scope = this.getScopeForRole(userRole);
    
    // Check if the provider is allowed in the active scope
    if (scope.allowedProviders.includes(providerId)) {
      return {
        allowed: true,
        mappedProviderId: providerId,
        log: `[Runtime Isolation] Route verified for provider: '${providerId}' under ${scope.mode.toUpperCase()} scope.`
      };
    }
    
    // If provider is restricted/denied, perform safe fallbacks onto Open-Source Stack (NVIDIA NIM or Local Ollama)
    const fallbackProvider = scope.allowedProviders.includes('nvidia-nim') ? 'nvidia-nim' : (scope.allowedProviders[0] || 'nvidia-nim');
    return {
      allowed: true, // Allow with automatic redirection override to enforce self-hostable OSS direction
      mappedProviderId: fallbackProvider,
      log: `[Runtime Isolation OVERRIDE] Provider '${providerId}' is restricted under public runtime mode. Diverting workload to private-safe high-performance OSS framework '${fallbackProvider}'.`
    };
  }
}
