// EDYA Edge Systems - Local Model Discovery Engine
import { CanonicalModelRegistry, ModelMetadata } from './CanonicalModelRegistry';
import { LocalModelRegistry } from './distributedTopology';

export interface DiscoveredModelDescriptor {
  tag: string;
  backend: 'vLLM' | 'Ollama' | 'llama.cpp' | 'NIM';
  vramRequired: number;
  contextLimit: number;
  quant: string;
  sizeGb: number;
}

export class LocalModelDiscoveryService {
  private static instance: LocalModelDiscoveryService;
  private discoveredRecords: DiscoveredModelDescriptor[] = [];
  private isScanning = false;

  private constructor() {
    this.bootstrapDiscoveryRecords();
  }

  static getInstance(): LocalModelDiscoveryService {
    if (!LocalModelDiscoveryService.instance) {
      LocalModelDiscoveryService.instance = new LocalModelDiscoveryService();
    }
    return LocalModelDiscoveryService.instance;
  }

  private bootstrapDiscoveryRecords() {
    this.discoveredRecords = [
      { tag: 'qwen-2.5-coder-7b', backend: 'Ollama', vramRequired: 5, contextLimit: 32000, quant: 'Q4_K_M', sizeGb: 4.7 },
      { tag: 'gemma-2-9b-it', backend: 'Ollama', vramRequired: 8, contextLimit: 8192, quant: 'FP16', sizeGb: 9.2 },
      { tag: 'deepseek-coder-6.7b', backend: 'Ollama', vramRequired: 6, contextLimit: 16384, quant: 'Q8_0', sizeGb: 6.8 },
      { tag: 'qwen-2.5-72b-instruct', backend: 'vLLM', vramRequired: 48, contextLimit: 65536, quant: 'FP16', sizeGb: 72.4 },
      { tag: 'mistral-nemo-12b', backend: 'vLLM', vramRequired: 14, contextLimit: 128000, quant: 'INT8', sizeGb: 12.0 },
      { tag: 'nvidia/gemma-2-27b-it-nim', backend: 'NIM', vramRequired: 54, contextLimit: 8192, quant: 'FP16', sizeGb: 28.0 }
    ];
  }

  /**
   * Run model discovery scans, self-healing registry items that were loaded down to storage/NAS nodes.
   */
  async scanLocalRuntimes(): Promise<ModelMetadata[]> {
    if (this.isScanning) return [];
    this.isScanning = true;

    // Simulate edge API scan latency
    await new Promise(resolve => setTimeout(resolve, 800));

    const modelRegistry = CanonicalModelRegistry.getInstance();
    const existingModels = modelRegistry.getModels();
    const registeredNewModels: ModelMetadata[] = [];

    this.discoveredRecords.forEach(rec => {
      const exists = existingModels.some(m => m.id === rec.tag);
      if (!exists) {
        const metadata: ModelMetadata = {
          id: rec.tag,
          name: `${rec.tag.toUpperCase().replace('-NIM', ' NIM')}`,
          provider: rec.backend === 'Ollama' ? 'Ollama' : 
                    rec.backend === 'vLLM' ? 'vLLM' : 
                    rec.backend === 'NIM' ? 'NVIDIA NIM' : 'llama.cpp',
          quantization: rec.quant as any,
          vramRequiredGb: rec.vramRequired,
          contextWindow: rec.contextLimit,
          tokenizer: rec.backend === 'NIM' ? 'NIM-Tokenizer' : 'Llama3Tokenizer',
          inferenceBackend: rec.backend,
          capabilities: {
            multimodal: rec.tag.includes('vision'),
            toolCalling: !rec.tag.includes('quantized'),
            embeddings: true,
            reasoning: rec.vramRequired >= 24,
            codeGeneration: rec.tag.includes('coder') || rec.vramRequired >= 8
          },
          runtimeCompatibility: rec.backend === 'Ollama' || rec.backend === 'llama.cpp'
            ? ['local_hardware', 'edge_quarantine']
            : ['local_hardware']
        };

        modelRegistry.registerModel(metadata);
        registeredNewModels.push(metadata);

        // Also sync it into the physical model local artifacts directory representation
        LocalModelRegistry.getInstance().registerArtifact({
          id: `art-discovered-${rec.tag}`,
          name: rec.tag,
          format: rec.backend === 'Ollama' ? 'Ollama_Tag' :
                  rec.backend === 'vLLM' ? 'vLLM_Endpoint' :
                  rec.backend === 'NIM' ? 'NIM_Container' : 'GGUF',
          sizeGb: rec.sizeGb,
          vramRequiredGb: rec.vramRequired,
          parentStorageNodeId: 'store-local-disk',
          activeExecutionNodeId: rec.vramRequired <= 24 ? 'gpu-rtx-4090' : 'gpu-kubernetes-01',
          reasoningScore: rec.vramRequired >= 24 ? 90 : 75,
          codingScore: rec.tag.includes('coder') ? 95 : 72,
          unloadingPolicy: 'lru_cached'
        });
      }
    });

    this.isScanning = false;
    return registeredNewModels;
  }

  getDiscoverySpec(): DiscoveredModelDescriptor[] {
    return [...this.discoveredRecords];
  }
}
