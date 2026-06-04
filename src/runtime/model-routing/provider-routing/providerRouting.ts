/**
 * PROVIDER ROUTING ENDPOINT RESOLVER
 * Prepares environment endpoint configurations and proxies for
 * enterprise AI providers: build.nvidia.com, local Ollama, vLLM servers, or DeepSeek API endpoints.
 */

import { ModelProfile } from '../capability-registry/capabilityRegistry';

export interface ProviderEndpointProfile {
  providerId: string;
  baseUrl: string;
  authHeaderKey: string;
  hasActiveConnection: boolean;
  activeRateLimitRemaining: number;
  providerTransitLatencyMs: number;
  enterpriseOnPremSecure: boolean;
}

export class ProviderRoutingEngine {
  private static instance: ProviderRoutingEngine;
  private endpoints: Map<string, ProviderEndpointProfile> = new Map();

  private constructor() {
    this.bootstrapEndpoints();
  }

  static getInstance(): ProviderRoutingEngine {
    if (!ProviderRoutingEngine.instance) {
      ProviderRoutingEngine.instance = new ProviderRoutingEngine();
    }
    return ProviderRoutingEngine.instance;
  }

  private bootstrapEndpoints() {
    this.endpoints.set('nvidia', {
      providerId: 'nvidia',
      baseUrl: 'https://integrate.api.nvidia.com/v1',
      authHeaderKey: 'cred-nvidia-nim',
      hasActiveConnection: true,
      activeRateLimitRemaining: 180,
      providerTransitLatencyMs: 180,
      enterpriseOnPremSecure: true
    });

    this.endpoints.set('ollama', {
      providerId: 'ollama',
      baseUrl: 'http://localhost:11434/api',
      authHeaderKey: 'NONE_LOCAL_SANDBOX',
      hasActiveConnection: true,
      activeRateLimitRemaining: 9999, // Uncapped local sandbox
      providerTransitLatencyMs: 3,     // Local socket loopback
      enterpriseOnPremSecure: true     // Securely inside on-prem sandbox
    });

    this.endpoints.set('vllm', {
      providerId: 'vllm',
      baseUrl: 'http://vllm-orchestrator-pool.internal.edya.co:8000/v1',
      authHeaderKey: 'INTERNAL_TOKEN_VLLM',
      hasActiveConnection: true,
      activeRateLimitRemaining: 900,
      providerTransitLatencyMs: 22,
      enterpriseOnPremSecure: true
    });

    this.endpoints.set('huggingface', {
      providerId: 'huggingface',
      baseUrl: 'https://api-inference.huggingface.co/models',
      authHeaderKey: 'HF_TOKEN',
      hasActiveConnection: false, // Set as Backup
      activeRateLimitRemaining: 60,
      providerTransitLatencyMs: 250,
      enterpriseOnPremSecure: false
    });
  }

  getEndpointsList() {
    return Array.from(this.endpoints.values());
  }

  getEndpointForModel(model: ModelProfile): ProviderEndpointProfile {
    const ep = this.endpoints.get(model.provider);
    if (!ep) {
      return {
        providerId: model.provider,
        baseUrl: 'https://fallback-gateway.edya.internal/v1',
        authHeaderKey: 'FALLBACK_SECRET',
        hasActiveConnection: false,
        activeRateLimitRemaining: 30,
        providerTransitLatencyMs: 500,
        enterpriseOnPremSecure: false
      };
    }
    return ep;
  }

  /**
   * Toggles the connection health state of a provider dynamically for simulation testing.
   */
  setProviderStatus(providerId: string, hasConnection: boolean, currentLatencyMs?: number) {
    const ep = this.endpoints.get(providerId);
    if (ep) {
      ep.hasActiveConnection = hasConnection;
      if (currentLatencyMs !== undefined) {
        ep.providerTransitLatencyMs = currentLatencyMs;
      }
    }
  }
}
