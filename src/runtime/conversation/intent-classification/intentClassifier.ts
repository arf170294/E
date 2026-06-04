/**
 * CONVERSATIONAL INTENT CLASSIFIER ADAPTER
 * Delegated to CentralizedIntentOrchestrator.
 */

import { ModelCapability } from '../../model-routing/capability-registry/capabilityRegistry';
import { CentralizedIntentOrchestrator, UnifiedIntentCategory } from '../../../services/centralizedIntentOrchestrator';

export type ConversationIntentType =
  | 'casual'
  | 'coding'
  | 'debugging'
  | 'architecture'
  | 'deployment'
  | 'workflow'
  | 'orchestration'
  | 'synthesis';

export type ModelRoutingDepth = 'shallow' | 'standard' | 'maximum';
export type RuntimeExecutionScope = 'read-only' | 'sandbox-eval' | 'active-orchestration' | 'synthesis-isolate';

export interface IntentClassificationResult {
  primaryIntent: ConversationIntentType;
  confidence: number; // 0.0 - 1.0
  scores: Record<ConversationIntentType, number>;
  orchestrationActivationLevel: 'low' | 'medium' | 'high';
  suggestEngineTransition: boolean;
  requiredCapabilities: ModelCapability[];
  modelRoutingDepth: ModelRoutingDepth;
  runtimeExecutionScope: RuntimeExecutionScope;
}

export class ConversationIntentClassifier {
  private static instance: ConversationIntentClassifier;
  private consolidator = CentralizedIntentOrchestrator.getInstance();

  static getInstance(): ConversationIntentClassifier {
    if (!ConversationIntentClassifier.instance) {
      ConversationIntentClassifier.instance = new ConversationIntentClassifier();
    }
    return ConversationIntentClassifier.instance;
  }

  classify(prompt: string): IntentClassificationResult {
    const analysis = this.consolidator.analyze(prompt);
    
    // Map Centralized Categories back to Conversation Types
    const mapping: Record<UnifiedIntentCategory, ConversationIntentType> = {
      casual: 'casual',
      coding: 'coding',
      debugging: 'debugging',
      architecture: 'architecture',
      deployment: 'deployment',
      workflow: 'workflow',
      orchestration: 'orchestration',
      synthesis: 'synthesis',
      security: 'debugging', // Maps to security/debugging boundary
      reasoning: 'architecture', // Reasoning mapping
      multimodal: 'casual',
      research: 'architecture',
      lightweight: 'casual',
      'long-context': 'orchestration'
    };

    const primaryIntent = mapping[analysis.primaryIntent] || 'casual';

    // Map scores safely
    const conversationScores: Record<ConversationIntentType, number> = {
      casual: analysis.scores.casual,
      coding: analysis.scores.coding,
      debugging: analysis.scores.debugging,
      architecture: analysis.scores.architecture,
      deployment: analysis.scores.deployment,
      workflow: analysis.scores.workflow,
      orchestration: analysis.scores.orchestration,
      synthesis: analysis.scores.synthesis
    };

    // Calculate orchestration activation level
    const orchestrationActivationLevel: 'low' | 'medium' | 'high' = 
      analysis.complexity === 'critical' ? 'high' : 
      (analysis.complexity === 'high' ? 'medium' : 'low');

    return {
      primaryIntent,
      confidence: analysis.confidence,
      scores: conversationScores,
      orchestrationActivationLevel,
      suggestEngineTransition: analysis.suggestEngineTransition,
      requiredCapabilities: analysis.requiredCapabilities,
      modelRoutingDepth: analysis.modelRoutingDepth,
      runtimeExecutionScope: analysis.runtimeExecutionScope
    };
  }
}
