export type ModelCategory = 'reasoning' | 'coding' | 'vision' | 'voice' | 'embeddings' | 'orchestration' | 'lightweight' | 'experimental' | 'conversational';

export interface Model {
  id: string;
  name: string;
  providerId: string;
  runtimeName: string;
  state: 'Hosted' | 'Self-hosted';
  category: ModelCategory;
  contextWindow: string;
  tokenLimits: string;
  inferenceStatus: 'Active' | 'Inactive';
  healthStatus: 'Healthy' | 'Degraded' | 'Down';
  assignedAgentsCount: number;
  metadata?: {
    architecture?: 'Llama-3' | 'Mistral' | 'Qwen' | 'Gemma' | 'Phi' | 'DeepSeek' | 'LegacyDisabledProvider';
    parameters?: string;
    quantization?: string;
  };
}
