/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type InfrastructurePresetType = 
  | 'nvidia-primary'
  | 'hybrid-cloud'
  | 'self-hosted-fallback'
  | 'enterprise-isolated'
  | 'offline-local'
  | 'edge-runtime';

export interface InfrastructurePreset {
  id: InfrastructurePresetType;
  name: string;
  description: string;
  priorityProvider: string;
  fallbackProvider: string;
  sandboxIsolationEnforced: boolean;
  requiredGpuVramGb: number;
  offlineReady: boolean;
  isActive: boolean;
}

export class ConfigPresetManager {
  private static instance: ConfigPresetManager;
  private presets: InfrastructurePreset[] = [];

  private constructor() {
    this.initializeDefaultPresets();
  }

  static getInstance(): ConfigPresetManager {
    if (!this.instance) {
      this.instance = new ConfigPresetManager();
    }
    return this.instance;
  }

  private initializeDefaultPresets() {
    this.presets.push({
      id: 'nvidia-primary',
      name: 'NVIDIA NIM Primary Runtime (Recommended default)',
      description: 'Leverages lightning-fast build.nvidia.com microservice endpoints with enterprise rate limits.',
      priorityProvider: 'nvidia-nim',
      fallbackProvider: 'openai-cloud',
      sandboxIsolationEnforced: true,
      requiredGpuVramGb: 0, // Server-side
      offlineReady: false,
      isActive: true
    });

    this.presets.push({
      id: 'hybrid-cloud',
      name: 'Hybrid Micro-Cluster Cloud Mode',
      description: 'Routes light requests to local edge nodes and heavy agent synthesis models to primary cloud APIs.',
      priorityProvider: 'ollama-local',
      fallbackProvider: 'nvidia-nim',
      sandboxIsolationEnforced: true,
      requiredGpuVramGb: 8,
      offlineReady: false,
      isActive: false
    });

    this.presets.push({
      id: 'self-hosted-fallback',
      name: 'Self-Hosted AI Fallback Engine',
      description: 'Automatically shifts inference, debugging, and code compilation to local vLLM nodes if external connection drops.',
      priorityProvider: 'vllm-enterprise',
      fallbackProvider: 'nvidia-nim',
      sandboxIsolationEnforced: true,
      requiredGpuVramGb: 24,
      offlineReady: true,
      isActive: false
    });

    this.presets.push({
      id: 'enterprise-isolated',
      name: 'Air_Gapped Airfield (Enterprise Isolated)',
      description: 'Zero external packet exchange. All model weights, embeddings, and workspace nodes reside strictly on-prem of-net.',
      priorityProvider: 'vllm-enterprise',
      fallbackProvider: 'ollama-local',
      sandboxIsolationEnforced: true,
      requiredGpuVramGb: 80,
      offlineReady: true,
      isActive: false
    });

    this.presets.push({
      id: 'offline-local',
      name: 'Offline-Only Developer Machine',
      description: 'Enforces pure workstation constraints. Runs llama.cpp or local Ollama directly on local graphics hardware.',
      priorityProvider: 'ollama-local',
      fallbackProvider: 'llama-cpp',
      sandboxIsolationEnforced: false, // Edge isolated by design
      requiredGpuVramGb: 6,
      offlineReady: true,
      isActive: false
    });

    this.presets.push({
      id: 'edge-runtime',
      name: 'Embedded Edge Device Profiling',
      description: 'Low-latency small language models (e.g. Phi-3 or Qwen-1.5B) pinned directly for embedded smart terminal emulation.',
      priorityProvider: 'llama-cpp',
      fallbackProvider: 'ollama-local',
      sandboxIsolationEnforced: false,
      requiredGpuVramGb: 2,
      offlineReady: true,
      isActive: false
    });
  }

  getPresets(): InfrastructurePreset[] {
    return this.presets;
  }

  getActivePreset(): InfrastructurePreset {
    return this.presets.find(p => p.isActive) || this.presets[0];
  }

  switchActivePreset(id: InfrastructurePresetType) {
    this.presets.forEach(p => {
      p.isActive = (p.id === id);
    });
  }
}
