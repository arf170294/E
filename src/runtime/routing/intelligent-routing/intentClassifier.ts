/**
 * EDYA INTENT CLASSIFIER ADAPTER
 * Delegated to CentralizedIntentOrchestrator.
 */

import { CentralizedIntentOrchestrator, UnifiedIntentCategory } from '../../../services/centralizedIntentOrchestrator';

export type DetailedIntentType =
  | 'conversational'
  | 'coding'
  | 'architecture'
  | 'reasoning'
  | 'debugging'
  | 'infrastructure'
  | 'security'
  | 'multimodal'
  | 'research'
  | 'orchestration'
  | 'lightweight'
  | 'long-context';

export interface PromptIntentAnalysis {
  primaryIntent: DetailedIntentType;
  confidence: number;
  scores: Record<DetailedIntentType, number>;
  complexity: 'simple' | 'moderate' | 'high' | 'critical';
  requiresReasoning: boolean;
  estimatedTokens: number;
  detectedKeywords: string[];
}

export class IntentClassifier {
  private static instance: IntentClassifier;
  private consolidator = CentralizedIntentOrchestrator.getInstance();

  static getInstance(): IntentClassifier {
    if (!IntentClassifier.instance) {
      IntentClassifier.instance = new IntentClassifier();
    }
    return IntentClassifier.instance;
  }

  classify(prompt: string): PromptIntentAnalysis {
    const analysis = this.consolidator.analyze(prompt);

    // Map UnifiedIntentCategory to DetailedIntentType
    const mapping: Record<UnifiedIntentCategory, DetailedIntentType> = {
      casual: 'conversational',
      coding: 'coding',
      debugging: 'debugging',
      architecture: 'architecture',
      deployment: 'infrastructure',
      workflow: 'orchestration',
      orchestration: 'orchestration',
      synthesis: 'coding', // Synthesis maps to high level coding
      security: 'security',
      reasoning: 'reasoning',
      multimodal: 'multimodal',
      research: 'research',
      lightweight: 'lightweight',
      'long-context': 'long-context'
    };

    const primaryIntent = mapping[analysis.primaryIntent] || 'conversational';

    // Map scores
    const detailedScores: Record<DetailedIntentType, number> = {
      conversational: analysis.scores.casual,
      coding: analysis.scores.coding,
      architecture: analysis.scores.architecture,
      reasoning: analysis.scores.reasoning,
      debugging: analysis.scores.debugging,
      infrastructure: analysis.scores.deployment,
      security: analysis.scores.security,
      multimodal: analysis.scores.multimodal,
      research: analysis.scores.research,
      orchestration: analysis.scores.orchestration,
      lightweight: analysis.scores.lightweight,
      'long-context': analysis.scores['long-context']
    };

    return {
      primaryIntent,
      confidence: analysis.confidence,
      scores: detailedScores,
      complexity: analysis.complexity,
      requiresReasoning: analysis.requiresReasoning,
      estimatedTokens: analysis.estimatedTokens,
      detectedKeywords: analysis.detectedKeywords
    };
  }
}
