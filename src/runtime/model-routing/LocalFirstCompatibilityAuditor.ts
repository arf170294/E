import { CapabilityRegistry, RegisteredModelProfile } from '../routing/capability-routing/capabilityRegistry';
import { CanonicalModelRegistry } from './CanonicalModelRegistry';

export interface AuditRecord {
  modelId: string;
  name: string;
  provider: string;
  isCompliantOffline: boolean;
  score: number; // compliance score 0-100
  checks: {
    title: string;
    passed: boolean;
    reason: string;
  }[];
}

export interface MatrixRow {
  capability: string;
  localOllama: boolean;
  localVllm: boolean;
  localLlamaCpp: boolean;
  nvidiaNim: boolean;
  huggingFace: boolean;
  cloudSaaS: boolean;
  description: string;
}

export class LocalFirstCompatibilityAuditor {
  private static instance: LocalFirstCompatibilityAuditor;

  static getInstance(): LocalFirstCompatibilityAuditor {
    if (!LocalFirstCompatibilityAuditor.instance) {
      LocalFirstCompatibilityAuditor.instance = new LocalFirstCompatibilityAuditor();
    }
    return LocalFirstCompatibilityAuditor.instance;
  }

  private constructor() {}

  getCapabilityMatrix(): MatrixRow[] {
    return [
      {
        capability: 'Text Generation',
        localOllama: true,
        localVllm: true,
        localLlamaCpp: true,
        nvidiaNim: true,
        huggingFace: true,
        cloudSaaS: true,
        description: 'Standard natural language modelling & generation.'
      },
      {
        capability: 'Reasoning & Logic',
        localOllama: true, // e.g. deepseek-r1-8b locally
        localVllm: true,
        localLlamaCpp: false,
        nvidiaNim: true,
        huggingFace: true,
        cloudSaaS: true,
        description: 'Deep chain-of-thought and logical execution validation.'
      },
      {
        capability: 'Coding & Compilation',
        localOllama: true,
        localVllm: true,
        localLlamaCpp: true,
        nvidiaNim: true,
        huggingFace: true,
        cloudSaaS: true,
        description: 'Generating functional code and structured script outputs.'
      },
      {
        capability: 'Embeddings Generation',
        localOllama: true,
        localVllm: true,
        localLlamaCpp: false,
        nvidiaNim: true,
        huggingFace: true,
        cloudSaaS: true,
        description: 'Generating semantic vector embeddings for memory databases.'
      },
      {
        capability: 'Structured Outputs',
        localOllama: true,
        localVllm: true,
        localLlamaCpp: true,
        nvidiaNim: true,
        huggingFace: false,
        cloudSaaS: true,
        description: 'Formatting system instructions in strict JSON parsers.'
      },
      {
        capability: 'Multimodal / Vision',
        localOllama: false, // llama3-vision is heavy
        localVllm: true,
        localLlamaCpp: false,
        nvidiaNim: true,
        huggingFace: true,
        cloudSaaS: true,
        description: 'Visual semantic scanning, OCR and image understanding.'
      },
      {
        capability: 'Speech processing (TTS/STT)',
        localOllama: false,
        localVllm: false,
        localLlamaCpp: false,
        nvidiaNim: false,
        huggingFace: true,
        cloudSaaS: true,
        description: 'Voice speech-to-text translation or speech synthesis.'
      },
      {
        capability: 'Image Generation',
        localOllama: false,
        localVllm: false,
        localLlamaCpp: false,
        nvidiaNim: false,
        huggingFace: true,
        cloudSaaS: true,
        description: 'Synthesizing visual assets and layouts via standard text.'
      }
    ];
  }

  auditModelCompliance(modelId: string): AuditRecord {
    const registry = CapabilityRegistry.getInstance();
    const model = registry.getModel(modelId);

    const canonicalRegistry = CanonicalModelRegistry.getInstance();
    const canonicalModel = canonicalRegistry.getCanonicalModelById(modelId) || canonicalRegistry.getCanonicalModels().find(m => m.deployments.some(d => d.modelEndpointId === modelId));

    const name = model?.name || canonicalModel?.name || modelId;
    const provider = model?.provider || canonicalModel?.deployments[0]?.providerName || 'Local Cluster';

    const checks: { title: string; passed: boolean; reason: string }[] = [];

    // Check 1: Internet Isolation compatibility check
    const isOfflineAvailable = model?.isAvailableOffline || (canonicalModel && canonicalModel.deployments.some(d => d.executionType === 'Local')) || false;
    checks.push({
      title: 'Air-gapped & Offline Security',
      passed: isOfflineAvailable,
      reason: isOfflineAvailable
        ? 'COMPLIANT: Hosted on internal secure local driver cluster.'
        : 'NON-COMPLIANT: Relies on cloud-hosted SaaS networks requiring internet access.'
    });

    // Check 2: Core Memory Overhead Check
    const contextCapacity = model?.capabilities.contextLengthLimit || 32000;
    const contextCheck = contextCapacity >= 32000;
    checks.push({
      title: 'Context Bounds Conformance',
      passed: contextCheck,
      reason: contextCheck
        ? `COMPLIANT: Sufficient target buffer size of ${(contextCapacity / 1024).toFixed(0)}k. Supports long logs.`
        : `NON-COMPLIANT: Limited target memory threshold size of ${(contextCapacity / 1024).toFixed(0)}k causes rapid truncation risk.`
    });

    // Check 3: Structured Output Tooling
    const toolCheck = model?.capabilities.toolCallingSupport || (canonicalModel && canonicalModel.capabilities.toolCalling) || false;
    checks.push({
      title: 'Tool Calling & Schema Compliance',
      passed: toolCheck,
      reason: toolCheck
        ? 'COMPLIANT: Fully interprets system parameters and JSON schemas.'
        : 'NON-COMPLIANT: Poor parsing structure causes high rate of failures.'
    });

    // Check 4: Cost Optimization Conformance
    const executionType = model?.provider === 'external' || model?.provider === 'openai' || model?.provider === 'claude' ? 'Cloud' : 'Local';
    const isLocal = executionType === 'Local' || (canonicalModel && canonicalModel.deployments.some(d => d.executionType === 'Local'));
    checks.push({
      title: 'Cost Avoidance Strategy',
      passed: !!isLocal,
      reason: isLocal
        ? 'COMPLIANT: Multi-Provider optimisation uses zero-cost local tokens.'
        : 'NON-COMPLIANT: Generates high external premium charges per invocation.'
    });

    const passedCount = checks.filter(c => c.passed).length;
    const score = Math.round((passedCount / checks.length) * 100);

    return {
      modelId,
      name,
      provider: provider as string,
      isCompliantOffline: isOfflineAvailable,
      score,
      checks
    };
  }
}
