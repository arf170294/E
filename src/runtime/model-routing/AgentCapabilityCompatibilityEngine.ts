// EDYA Developer Systems - Agent & Model Architectural Vetting Engine
import { DynamicAgent } from '../../agents/diagnostics/agentRegistry';
import { ModelMetadata, CanonicalModelRegistry } from './CanonicalModelRegistry';

export interface CompatibilityReport {
  isCompatible: boolean;
  score: number; // 0-100 compatibility score
  reasons: string[];
  vulnerabilities: string[];
  recommendedModelId?: string;
}

export class AgentCapabilityCompatibilityEngine {
  private static instance: AgentCapabilityCompatibilityEngine;

  static getInstance(): AgentCapabilityCompatibilityEngine {
    if (!AgentCapabilityCompatibilityEngine.instance) {
      AgentCapabilityCompatibilityEngine.instance = new AgentCapabilityCompatibilityEngine();
    }
    return AgentCapabilityCompatibilityEngine.instance;
  }

  /**
   * Evaluates if a given agent role is safe and compatible with the target model capabilities.
   */
  evaluateCompatibility(agent: DynamicAgent, modelId: string): CompatibilityReport {
    const reasons: string[] = [];
    const vulnerabilities: string[] = [];
    let score = 100;

    const modelRegistry = CanonicalModelRegistry.getInstance();
    const model = modelRegistry.getModelById(modelId);

    if (!model) {
      return {
        isCompatible: false,
        score: 0,
        reasons: [`Model "${modelId}" is not registered in the Canonical System.`],
        vulnerabilities: ['Unvetted model endpoint']
      };
    }

    const agentNameLower = agent.id.toLowerCase();
    const caps = model.capabilities;

    // 1. Design / Frontend Agents -> Must have Multimodal / Image Reasoning capabilities
    if (agentNameLower.includes('developer') || agentNameLower.includes('frontend') || agentNameLower.includes('designer') || agentNameLower.includes('builder') || agentNameLower.includes('ui')) {
      if (!caps.codeGeneration) {
        score -= 40;
        reasons.push(`Agent is assigned to developer engineering, but model "${model.name}" lacks deep code-generation tokenizers.`);
        vulnerabilities.push('Syntax regression risk due to model limitations');
      }
      
      if (agentNameLower.includes('frontend') || agentNameLower.includes('designer') || agentNameLower.includes('ui')) {
        if (!caps.multimodal) {
          score -= 30;
          reasons.push(`Designer/UI workflow agents require visual layout inspection, but model "${model.name}" does NOT support Multimodal/Vision pipelines.`);
          vulnerabilities.push('Inability to compile and audit layout artifacts');
        }
      }
    }

    // 2. Planning, Research, Operations, Governance Agents -> Must support toolCalling & reasoning
    if (agentNameLower.includes('planner') || agentNameLower.includes('researcher') || agentNameLower.includes('governance') || agentNameLower.includes('director') || agentNameLower.includes('orchestration')) {
      if (!caps.reasoning) {
        score -= 35;
        reasons.push(`Governance/Strategic planning requires active reasoning trees, but model "${model.name}" is an ultra-fast streaming model with no reasoning cycles.`);
        vulnerabilities.push('Strategic planning collapse risk');
      }

      if (!caps.toolCalling) {
        score -= 30;
        reasons.push(`Orchestrator agents must run tool executors, but model "${model.name}" does not support structured tool-calling.`);
        vulnerabilities.push('Tool-execution blockage');
      }
    }

    // 3. QA / Code Review / Validator Agents -> Must have high precision outputs (No highly quantized models)
    if (agentNameLower.includes('qa') || agentNameLower.includes('reviewer') || agentNameLower.includes('validator') || agentNameLower.includes('verifier')) {
      if (model.quantization === 'INT4' || model.quantization === 'GGUF-Q4_K_M') {
        score -= 25;
        reasons.push(`QA/Verifier agents require high-bit precision, but model "${model.name}" has an INT4/GGUF quantization level, which increases logical drift.`);
        vulnerabilities.push('Verification precision degradation');
      }
    }

    // Determine the recommended model in case of compatibility failures
    let recommendedModelId: string | undefined;
    if (score < 70) {
      if (agentNameLower.includes('developer') || agentNameLower.includes('frontend')) {
        recommendedModelId = 'claude-3-5-sonnet';
      } else if (agentNameLower.includes('planner') || agentNameLower.includes('researcher') || agentNameLower.includes('governance')) {
        recommendedModelId = 'meta/llama-3.1-70b-instruct';
      } else {
        recommendedModelId = 'llama-3.3-70b';
      }
    }

    return {
      isCompatible: score >= 60,
      score: Math.max(0, score),
      reasons,
      vulnerabilities,
      recommendedModelId
    };
  }
}
