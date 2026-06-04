/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface AIModelProfile {
  id: string;
  name: string;
  category: 'coding' | 'reasoning' | 'multimodal' | 'general' | 'lightweight';
  sizeParameters: string; // e.g. "7B", "70B", "Hosted"
  quantization: 'F32' | 'F16' | 'Q8_0' | 'Q4_K_M' | 'Cloud-FP' | 'Unquantized';
  downloaded: boolean;
  downloadProgressPercent: number; // 0 to 100
  hostingType: 'cloud' | 'self-hosted' | 'hybrid-capable';
  supportedRuntimes: string[];
  maxContextWindow: number;
}

export class ModelRegistry {
  private static instance: ModelRegistry;
  private models: Map<string, AIModelProfile> = new Map();

  private constructor() {
    this.initializeDefaultModels();
  }

  static getInstance(): ModelRegistry {
    if (!this.instance) {
      this.instance = new ModelRegistry();
    }
    return this.instance;
  }

  private initializeDefaultModels() {
    // Cloud models
    this.models.set('meta-llama3-70b-nim', {
      id: 'meta-llama3-70b-nim',
      name: 'Meta Llama-3-70B (NIM Hosted)',
      category: 'coding',
      sizeParameters: '70B',
      quantization: 'Cloud-FP',
      downloaded: true,
      downloadProgressPercent: 100,
      hostingType: 'cloud',
      supportedRuntimes: ['NVIDIA TensorRT-llm', 'NIM Cloud'],
      maxContextWindow: 128000
    });

    this.models.set('deepseek-r1-hosted', {
      id: 'deepseek-r1-hosted',
      name: 'DeepSeek-R1 Full Benchmark (Nim/Azure)',
      category: 'reasoning',
      sizeParameters: '671B',
      quantization: 'Cloud-FP',
      downloaded: true,
      downloadProgressPercent: 100,
      hostingType: 'cloud',
      supportedRuntimes: ['vLLM', 'NIM Cloud'],
      maxContextWindow: 64000
    });

    // Local / Self-Hosted Models for future beta & edge transitions
    this.models.set('qwen-2.5-coder-7b-q4', {
      id: 'qwen-2.5-coder-7b-q4',
      name: 'Qwen-2.5-Coder-7B GGUF',
      category: 'coding',
      sizeParameters: '7.5B',
      quantization: 'Q4_K_M',
      downloaded: true,
      downloadProgressPercent: 100,
      hostingType: 'self-hosted',
      supportedRuntimes: ['Ollama-Local', 'llama.cpp'],
      maxContextWindow: 32000
    });

    this.models.set('mistral-nemo-12b-f16', {
      id: 'mistral-nemo-12b-f16',
      name: 'Mistral Nemo 12B instruct',
      category: 'general',
      sizeParameters: '12.2B',
      quantization: 'F16',
      downloaded: false,
      downloadProgressPercent: 0,
      hostingType: 'self-hosted',
      supportedRuntimes: ['vLLM', 'Ollama-Local'],
      maxContextWindow: 64000
    });

    this.models.set('phi3-medium-light', {
      id: 'phi3-medium-light',
      name: 'Microsoft Phi-3 Medium instruct',
      category: 'lightweight',
      sizeParameters: '3.8B',
      quantization: 'Q8_0',
      downloaded: false,
      downloadProgressPercent: 0,
      hostingType: 'hybrid-capable',
      supportedRuntimes: ['Ollama-Local', 'llama.cpp', 'HuggingFace TGI'],
      maxContextWindow: 128000
    });

    this.models.set('llama3-8b-q4', {
      id: 'llama3-8b-q4',
      name: 'Llama-3-8B GGUF Spec',
      category: 'coding',
      sizeParameters: '8B',
      quantization: 'Q4_K_M',
      downloaded: true,
      downloadProgressPercent: 100,
      hostingType: 'self-hosted',
      supportedRuntimes: ['Ollama-Local', 'llama.cpp'],
      maxContextWindow: 8192
    });
  }

  getModels(): AIModelProfile[] {
    return Array.from(this.models.values());
  }

  triggerModelDownloadToggle(id: string) {
    const model = this.models.get(id);
    if (model) {
      if (model.downloaded) {
        // Delete download
        model.downloaded = false;
        model.downloadProgressPercent = 0;
      } else {
        // Start download simulation
        model.downloadProgressPercent = 2;
        const interval = setInterval(() => {
          if (model.downloadProgressPercent >= 100) {
            model.downloaded = true;
            model.downloadProgressPercent = 100;
            clearInterval(interval);
          } else {
            model.downloadProgressPercent += 20;
          }
        }, 500);
      }
    }
  }
}
