import { AIProviderMode, ExecutionMode } from './agents';

export interface RuntimeProvider {
  id: string;
  name: string;
  type: 'OpenAI' | 'Claude' | 'LegacyDisabledProvider' | 'Ollama' | 'vLLM' | 'NVIDIA NIM' | 'llama.cpp' | 'DeepSeek' | 'Custom';
  endpointUrl: string;
  apiKey?: string;
  credentialId?: string;
  runtimeType: 'Hosted' | 'Self-hosted';
  healthStatus: 'Healthy' | 'Degraded' | 'Down';
  status: 'Active' | 'Inactive';
  isDefault: boolean;
  capabilities: {
    streaming: boolean;
    vision: boolean;
    toolCalling: boolean;
    maxContext: number;
  };
  metrics?: {
    latency: string;
    throughput: string;
    errorRate: string;
  };
  fallbackRuntimeId?: string;
}

export type OrchestrationType = 'Sequential' | 'Parallel' | 'Adaptive' | 'Consensus' | 'Autonomous';
export type OrchestrationScale = 'direct' | 'limited' | 'full';

export interface OrchestrationMetadata {
  executionStrategy?: OrchestrationType;
  concurrencyLimit?: number;
  timeoutMs?: number;
  retryAttempts?: number;
  allowAutonomousEscalation?: boolean;
  provider?: string;
  region?: string;
  latency?: number;
  tokens?: number;
  cost?: number;
  scale?: OrchestrationScale;
  isAdaptive?: boolean;
  activeAgentsCount?: number;
  reasoningEffort?: string;
  grounding?: boolean;
  verification?: any;
  generationMode?: string;
}

export type MemoryType = 'Vector' | 'Relational' | 'Document' | 'Key-Value' | 'Graph';
export type StorageMode = 'Volatile' | 'Persistent' | 'Hybrid';
export type ExecutionQueueType = 'FIFO' | 'Priority' | 'Weighted' | 'LIFO';

export interface OrchestrationFlow {
  id: string;
  name: string;
  type: string;
  assignedAgents: string[];
  assignedModels: string[];
  assignedTools: string[];
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  fallbackRuntime: string;
  approvalRequired: boolean;
  queueStatus: 'Empty' | 'Processing' | 'Halted';
  state: 'Active' | 'Inactive';
}

export interface MemorySystem {
  id: string;
  name: string;
  type: string;
  assignedAgents: string[];
  assignedOrchestrationFlows: string[];
  storageType: string;
  retentionMode: string;
  contextLimits: string;
  syncState: string;
  healthStatus: string;
  status: 'Active' | 'Inactive';
}

export interface ExecutionQueue {
  id: string;
  name: string;
  type: string;
  assignedOrchestrationFlows: string[];
  assignedAgents: string[];
  priorityLevel: string;
  concurrencyLimits: number;
  retryPolicy: string;
  executionTimeout: string;
  status: 'Active' | 'Paused' | 'Inactive';
  workerUtilisation: number;
  pendingCount: number;
  runningCount: number;
  completedCount: number;
}
