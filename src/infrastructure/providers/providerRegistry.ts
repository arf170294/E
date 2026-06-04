/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ModelCapability } from '../../runtime/model-routing/capability-registry/capabilityRegistry';
import defaultProviders from '../../config/providers.json';

export type ProviderExecutionType = 'cloud' | 'self-hosted' | 'local-edge' | 'model-hub';

export interface ProviderDefinition {
  providerId: string;
  providerName: string;
  providerType: string;
  endpoint: string;
  credentialId: string;
  /** @deprecated Use credentialId instead. Provided for legacy backwards-compatibility data migration. */
  apiKeyReference?: string;
  discoveryCapabilities: string[];
  status: string;
}

export interface AIProviderProfile extends ProviderDefinition {
  id: string;
  name: string;
  executionType: ProviderExecutionType;
  endpointUrl: string;
  avgLatencyMs: number;
  maxContextTokens: number;
  gpuRequirements?: {
    minVramGb: number;
    recommendedCards: string[];
  };
  multimodalSupport: boolean;
  streamingSupport: boolean;
  costPerMillionTokens: number; // in USD, 0 for self-hosted
  activeModelCount: number;
  capabilities: ModelCapability[];
}

export class ProviderRegistry {
  private static instance: ProviderRegistry;
  private providers: Map<string, AIProviderProfile> = new Map();

  private constructor() {
    this.initializeDefaultProviders();
    this.loadDynamicProviders();
  }

  static getInstance(): ProviderRegistry {
    if (!ProviderRegistry.instance) {
      ProviderRegistry.instance = new ProviderRegistry();
    }
    return ProviderRegistry.instance;
  }

  private initializeDefaultProviders() {
    if (Array.isArray(defaultProviders)) {
      defaultProviders.forEach((prov: any) => {
        this.registerProvider(prov);
      });
    }
  }

  public registerProvider(prov: Partial<AIProviderProfile> & Partial<ProviderDefinition>) {
    const providerId = prov.providerId || prov.id || 'unknown';
    const providerName = prov.providerName || prov.name || 'Unnamed Provider';
    const endpoint = prov.endpoint || prov.endpointUrl || '';
    const credentialId = prov.credentialId || prov.apiKeyReference || '';
    const discoveryCapabilities = prov.discoveryCapabilities || prov.capabilities || [];
    const status = (prov.status as string) || 'online';
    const providerType = prov.providerType || 'Custom';

    const executionType: ProviderExecutionType =
      endpoint.includes('localhost') || endpoint.includes('internal') ? 'local-edge' : 'cloud';

    const mappedProfile: AIProviderProfile = {
      providerId,
      providerName,
      providerType,
      endpoint,
      credentialId,
      apiKeyReference: credentialId,
      discoveryCapabilities: discoveryCapabilities as string[],
      status: status || 'online',

      id: providerId,
      name: providerName,
      executionType,
      endpointUrl: endpoint,
      avgLatencyMs: prov.avgLatencyMs || 150,
      maxContextTokens: prov.maxContextTokens || 128000,
      gpuRequirements: prov.gpuRequirements,
      multimodalSupport: prov.multimodalSupport || discoveryCapabilities.includes('multimodal'),
      streamingSupport: prov.streamingSupport !== false,
      costPerMillionTokens: prov.costPerMillionTokens !== undefined ? prov.costPerMillionTokens : 0.1,
      activeModelCount: prov.activeModelCount || 0,
      capabilities: discoveryCapabilities as ModelCapability[]
    };

    this.providers.set(providerId, mappedProfile);
    this.saveProvidersToStorage();
  }

  private loadDynamicProviders() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // Load custom registry entries
        const saved = localStorage.getItem('edya4_dynamic_providers');
        if (saved) {
          const parsed = JSON.parse(saved);
          Object.keys(parsed).forEach(id => {
            const entry = parsed[id];
            this.registerProvider(entry);
          });
        }

        // Bridge loaded list of configured providers
        const genericSaved = localStorage.getItem('providers');
        if (genericSaved) {
          const list = JSON.parse(genericSaved);
          if (Array.isArray(list)) {
            list.forEach((p: any) => {
              if (p && p.id) {
                // Ensure id vs providerId mapping
                const regId = p.id;
                if (!this.providers.has(regId)) {
                  this.registerProvider({
                    providerId: p.id,
                    providerName: p.name,
                    providerType: p.type || p.providerType || 'Custom',
                    endpoint: p.endpointUrl || p.endpoint || '',
                    credentialId: p.credentialId || p.apiKeyReference || '',
                    apiKeyReference: p.credentialId || p.apiKeyReference || '',
                    discoveryCapabilities: p.capabilities || [],
                    status: p.status || 'Active'
                  });
                }
              }
            });
          }
        }
      }
    } catch (e) {
      console.error('Failed to load dynamic providers into registry:', e);
    }
  }

  private saveProvidersToStorage() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const obj: Record<string, any> = {};
        this.providers.forEach((val, key) => {
          // Avoid saving standard hardcoded default overrides unless edited
          if (
            ![
              'nvidia-nim',
              'openai-cloud',
              'ollama-local',
              'vllm-enterprise',
              'llama-cpp',
              'huggingface-hub'
            ].includes(key)
          ) {
            obj[key] = val;
          }
        });
        localStorage.setItem('edya4_dynamic_providers', JSON.stringify(obj));
      }
    } catch (e) {
      console.error('Failed to save dynamic providers registry:', e);
    }
  }

  getProviders(): AIProviderProfile[] {
    return Array.from(this.providers.values());
  }

  getProvider(id: string): AIProviderProfile | undefined {
    return this.providers.get(id);
  }

  updateProviderStatus(id: string, status: any, avgLatencyMs?: number) {
    const provider = this.providers.get(id);
    if (provider) {
      provider.status = status;
      if (avgLatencyMs !== undefined) {
        provider.avgLatencyMs = avgLatencyMs;
      }
      this.saveProvidersToStorage();
    }
  }

  /**
   * Safe failover selector. Evaluates which provider is next depending on requirements.
   */
  getFailoverProvider(fallbackForId: string, requiredCaps: ModelCapability[]): AIProviderProfile | null {
    const list = this.getProviders();
    return (
      list.find(
        p =>
          p.id !== fallbackForId &&
          (p.status === 'online' || p.status === 'Active') &&
          requiredCaps.every(cap => p.capabilities.includes(cap))
      ) || null
    );
  }
}

