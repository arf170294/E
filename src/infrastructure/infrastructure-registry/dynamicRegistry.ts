/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ModelCapability } from '../../runtime/model-routing/capability-registry/capabilityRegistry';

export type EcosystemComponentType = 'model' | 'framework' | 'service' | 'server';

export interface DynamicEcosystemComponent {
  id: string;
  name: string;
  type: EcosystemComponentType;
  sourceProvider: string; // e.g., "Ollama", "vLLM", "llama.cpp", "Docker-mTLS-Cluster", "Custom"
  status: 'active' | 'degraded' | 'offline' | 'unconfigured';
  capabilities: ModelCapability[];
  compatibilityMetadata: Record<string, any>;
  registeredTimestamp: number;
}

export interface InfrastructureProfile {
  name: string;
  description: string;
  components: DynamicEcosystemComponent[];
}

export type StorageStrategyType = 'local-device' | 'edya-cloud' | 'self-hosted' | 'hybrid-sync';

export interface SyncHistoryEvent {
  id: string;
  timestamp: string;
  target: string;
  action: string;
  status: 'success' | 'failed';
}

export class DynamicInfrastructureRegistry {
  private static instance: DynamicInfrastructureRegistry;
  private components: Map<string, DynamicEcosystemComponent> = new Map();
  
  // Storage and Profiles
  private activeProfile: string = 'NVIDIA Hybrid Runtime';
  private storageStrategy: StorageStrategyType = 'local-device';
  private profiles: Map<string, InfrastructureProfile> = new Map();
  private syncHistory: SyncHistoryEvent[] = [];

  private constructor() {
    this.initializeDefaultEcosystem();
    this.loadFromStorage();
  }

  static getInstance(): DynamicInfrastructureRegistry {
    if (!DynamicInfrastructureRegistry.instance) {
      DynamicInfrastructureRegistry.instance = new DynamicInfrastructureRegistry();
    }
    return DynamicInfrastructureRegistry.instance;
  }

  private initializeDefaultEcosystem() {
    // Populate Initial Profiles
    this.profiles.set('Local Ollama Coding Stack', {
      name: 'Local Ollama Coding Stack',
      description: 'Optimised for local offline validation using native llama.cpp bounds.',
      components: [
        {
          id: 'eco-qwen-coder',
          name: 'Qwen-2.5-Coder-14B (Alibaba Local GGUF)',
          type: 'model',
          sourceProvider: 'Ollama-Local',
          status: 'active',
          capabilities: ['coding', 'debugging', 'low-latency-inference', 'local-offline-support'],
          compatibilityMetadata: { size: '14B', quant: 'Q8_0', maxCtx: 32000, host: 'http://localhost:11434' },
          registeredTimestamp: Date.now() - 3600000
        }
      ]
    });

    this.profiles.set('NVIDIA Hybrid Runtime', {
      name: 'NVIDIA Hybrid Runtime',
      description: 'Balances high-throughput cloud NIM services with local fallback nodes.',
      components: [
        {
          id: 'eco-qwen-coder',
          name: 'Qwen-2.5-Coder-14B (Alibaba Local GGUF)',
          type: 'model',
          sourceProvider: 'Ollama-Local',
          status: 'active',
          capabilities: ['coding', 'debugging', 'low-latency-inference', 'local-offline-support'],
          compatibilityMetadata: { size: '14B', quant: 'Q8_0', maxCtx: 32000, host: 'http://localhost:11434' },
          registeredTimestamp: Date.now() - 3600000
        },
        {
          id: 'eco-haystack-flow',
          name: 'Deepset Haystack Orchestrator',
          type: 'framework',
          sourceProvider: 'pip-packages',
          status: 'active',
          capabilities: ['reasoning'],
          compatibilityMetadata: { type: 'pipeline', concurrency: 12, features: 'Task Graphs, Threading' },
          registeredTimestamp: Date.now() - 1800000
        },
        {
          id: 'eco-infinity-reranker',
          name: 'Infinity HuggingFace Reranker Service',
          type: 'service',
          sourceProvider: 'Docker-mTLS-Cluster',
          status: 'unconfigured',
          capabilities: ['low-latency-inference'],
          compatibilityMetadata: { engine: 'Infinity', speedMs: 14, task: 're-ranking' },
          registeredTimestamp: Date.now()
        }
      ]
    });

    this.profiles.set('Enterprise Private Runtime', {
      name: 'Enterprise Private Runtime',
      description: 'Distributed Kubernetes configuration restricting external telemetry entirely.',
      components: [
        {
          id: 'eco-llama-guard',
          name: 'Llama-3-Guard-8B (Enterprise Shield)',
          type: 'model',
          sourceProvider: 'vLLM',
          status: 'active',
          capabilities: ['reasoning', 'long-context-support'],
          compatibilityMetadata: { size: '8B', quant: 'FP16', maxCtx: 8192, host: 'http://vllm.internal:8000' },
          registeredTimestamp: Date.now()
        }
      ]
    });

    this.profiles.set('Offline Edge Runtime', {
      name: 'Offline Edge Runtime',
      description: 'Highly quantized structures adapted to client-side resource containers.',
      components: [
        {
          id: 'eco-gemma-2b',
          name: 'Gemma-2-2B-IT (Edge Core)',
          type: 'model',
          sourceProvider: 'llama.cpp',
          status: 'active',
          capabilities: ['coding', 'local-offline-support'],
          compatibilityMetadata: { size: '2B', quant: 'Q4_K_M', maxCtx: 4096, host: 'http://127.0.0.1:8080' },
          registeredTimestamp: Date.now()
        }
      ]
    });

    this.profiles.set('GPU Cluster Profile', {
      name: 'GPU Cluster Profile',
      description: 'Parallel execution topology bound as a cluster across local LAN rigs.',
      components: [
        {
          id: 'eco-deepseek-coder',
          name: 'DeepSeek-Coder-33B-Instruct (VLLM Node)',
          type: 'model',
          sourceProvider: 'vLLM',
          status: 'active',
          capabilities: ['coding', 'reasoning', 'long-context-support'],
          compatibilityMetadata: { size: '33B', quant: 'AWQ', maxCtx: 64000, host: 'http://node1.internal:8000' },
          registeredTimestamp: Date.now()
        }
      ]
    });

    // Default to 'NVIDIA Hybrid Runtime' components
    const defaultProfile = this.profiles.get(this.activeProfile);
    if (defaultProfile) {
      this.components.clear();
      defaultProfile.components.forEach(comp => this.components.set(comp.id, comp));
    }
  }

  /**
   * Loads registry state from localStorage to fulfill Part 7 (Persistent Db)
   */
  private loadFromStorage() {
    try {
      const savedStrategy = localStorage.getItem('edya_infra_storage_strategy');
      if (savedStrategy) {
        this.storageStrategy = savedStrategy as StorageStrategyType;
      }

      const savedActiveProfile = localStorage.getItem('edya_infra_active_profile');
      if (savedActiveProfile) {
        this.activeProfile = savedActiveProfile;
      }

      const savedComponents = localStorage.getItem(`edya_infra_components_${this.activeProfile}`);
      if (savedComponents) {
        const list: DynamicEcosystemComponent[] = JSON.parse(savedComponents);
        this.components.clear();
        list.forEach(c => this.components.set(c.id, c));
      }

      const savedHistory = localStorage.getItem('edya_infra_sync_history');
      if (savedHistory) {
        this.syncHistory = JSON.parse(savedHistory);
      } else {
        this.addSyncHistoryEvent('Local DB Workspace', 'INITIALISE', 'success');
      }
    } catch (e) {
      console.error('Failed to parse persistent infrastructure registry state:', e);
    }
  }

  /**
   * Triggers persistence depending on chosen infrastructure bounds (Part 6)
   */
  private saveToStorage() {
    try {
      const list = this.getComponents();
      localStorage.setItem('edya_infra_storage_strategy', this.storageStrategy);
      localStorage.setItem('edya_infra_active_profile', this.activeProfile);
      localStorage.setItem(`edya_infra_components_${this.activeProfile}`, JSON.stringify(list));
      localStorage.setItem('edya_infra_sync_history', JSON.stringify(this.syncHistory));

      // Update the in-memory Profile registry too
      const profile = this.profiles.get(this.activeProfile);
      if (profile) {
        profile.components = list;
      }
    } catch (e) {
      console.error('Failed to write persistent infrastructure registry state:', e);
    }
  }

  registerComponent(component: DynamicEcosystemComponent): boolean {
    this.components.set(component.id, component);
    this.saveToStorage();
    this.addSyncHistoryEvent(this.storageStrategy, `REGISTER [${component.type.toUpperCase()}] "${component.name}"`, 'success');
    return true;
  }

  unregisterComponent(id: string): boolean {
    const comp = this.components.get(id);
    if (comp) {
      this.components.delete(id);
      this.saveToStorage();
      this.addSyncHistoryEvent(this.storageStrategy, `DEREGISTER [${comp.type.toUpperCase()}] "${comp.name}"`, 'success');
      return true;
    }
    return false;
  }

  updateComponent(component: DynamicEcosystemComponent): boolean {
    if (this.components.has(component.id)) {
      this.components.set(component.id, component);
      this.saveToStorage();
      this.addSyncHistoryEvent(this.storageStrategy, `UPDATE_ENTITY [${component.type.toUpperCase()}] "${component.name}"`, 'success');
      return true;
    }
    return false;
  }

  getComponents(): DynamicEcosystemComponent[] {
    return Array.from(this.components.values());
  }

  getComponentsByType(type: EcosystemComponentType): DynamicEcosystemComponent[] {
    return this.getComponents().filter(c => c.type === type);
  }

  updateComponentStatus(id: string, status: 'active' | 'degraded' | 'offline' | 'unconfigured'): boolean {
    const comp = this.components.get(id);
    if (comp) {
      comp.status = status;
      this.saveToStorage();
      this.addSyncHistoryEvent(this.storageStrategy, `HEALTH_UPDATE "${comp.name}" state to [${status}]`, 'success');
      return true;
    }
    return false;
  }

  // --- Profile Switching & Manipulation (Part 9) ---
  getProfiles(): InfrastructureProfile[] {
    return Array.from(this.profiles.values());
  }

  getActiveProfileName(): string {
    return this.activeProfile;
  }

  switchProfile(profileName: string): boolean {
    const target = this.profiles.get(profileName);
    if (!target) return false;

    this.activeProfile = profileName;
    this.components.clear();
    target.components.forEach(c => this.components.set(c.id, c));
    this.saveToStorage();
    this.addSyncHistoryEvent(this.storageStrategy, `SWITCHED_ENVIRONMENT_TO "${profileName}"`, 'success');
    return true;
  }

  cloneEnvironment(sourceName: string, destinationName: string): boolean {
    const src = this.profiles.get(sourceName);
    if (!src) return false;

    const clonedComponents = JSON.parse(JSON.stringify(src.components));
    this.profiles.set(destinationName, {
      name: destinationName,
      description: `Cloned representation of "${sourceName}". Modifiable sandbox.`,
      components: clonedComponents
    });
    this.addSyncHistoryEvent(this.storageStrategy, `CLONED_PROFILE "${sourceName}" to "${destinationName}"`, 'success');
    return true;
  }

  importEnvironmentJson(profileName: string, jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        this.profiles.set(profileName, {
          name: profileName,
          description: `Imported dynamic environment preset.`,
          components: parsed
        });
        this.switchProfile(profileName);
        return true;
      }
    } catch (e) {
      console.error('Import failed:', e);
    }
    return false;
  }

  exportEnvironmentJson(): string {
    return JSON.stringify(this.getComponents(), null, 2);
  }

  // --- Storage Strategy Selection & Sync Visualizers (Part 6) ---
  getStorageStrategy(): StorageStrategyType {
    return this.storageStrategy;
  }

  setStorageStrategy(strategy: StorageStrategyType) {
    this.storageStrategy = strategy;
    this.saveToStorage();
    this.addSyncHistoryEvent(strategy, `STORAGE_STRATEGY_CHANGED_TO [${strategy.toUpperCase()}]`, 'success');
  }

  getSyncHistory(): SyncHistoryEvent[] {
    return this.syncHistory;
  }

  addSyncHistoryEvent(target: string, action: string, status: 'success' | 'failed') {
    const timestamp = new Date().toISOString();
    this.syncHistory.unshift({
      id: `sync-${Math.random().toString(36).substring(4)}`,
      timestamp,
      target,
      action,
      status
    });
    if (this.syncHistory.length > 50) {
      this.syncHistory.pop();
    }
    try {
      localStorage.setItem('edya_infra_sync_history', JSON.stringify(this.syncHistory));
    } catch (e) {}
  }

  simulateManualCloudSync(): Promise<boolean> {
    return new Promise((resolve) => {
      this.addSyncHistoryEvent(this.storageStrategy, 'INITIATED_PERSISTENT_CLOUD_MIRROR_SYNC', 'success');
      setTimeout(() => {
        const success = Math.random() > 0.05; // 95% reliable simulated socket connection
        this.addSyncHistoryEvent(
          'EDYA Unified Cloud Endpoint',
          success ? 'CLOUD_SHADOW_SYNCHRONIZED_SUCCESS' : 'CLOUD_SHADOW_TIMED_OUT',
          success ? 'success' : 'failed'
        );
        resolve(success);
      }, 1500);
    });
  }
}
