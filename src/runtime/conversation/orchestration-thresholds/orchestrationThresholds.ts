/**
 * CONVERSATIONAL ORCHESTRATION THRESHOLDS
 * Establishes limits on context length, model latency, concurrency boundaries, and
 * active thread triggers to ensure stable multi-agent conversational feedback loops.
 */

import { ConversationIntentType } from '../intent-classification/intentClassifier';

export interface OrchestrationRuleset {
  maxContextTokens: number;
  maxExecutionQueueLength: number;
  suggestEngineThresholdMs: number;
  backoffDelayMs: number;
  isSandboxMandatory: boolean;
  concurrencyCap: number;
}

export class ConversationOrchestrationThresholds {
  private static instance: ConversationOrchestrationThresholds;

  static getInstance(): ConversationOrchestrationThresholds {
    if (!ConversationOrchestrationThresholds.instance) {
      ConversationOrchestrationThresholds.instance = new ConversationOrchestrationThresholds();
    }
    return ConversationOrchestrationThresholds.instance;
  }

  getRulesetForIntent(intent: ConversationIntentType, textLength: number): OrchestrationRuleset {
    // Default safe boundaries
    const ruleset: OrchestrationRuleset = {
      maxContextTokens: 64000,
      maxExecutionQueueLength: 5,
      suggestEngineThresholdMs: 3000,
      backoffDelayMs: 250,
      isSandboxMandatory: false,
      concurrencyCap: 2,
    };

    switch (intent) {
      case 'casual':
        ruleset.maxContextTokens = 16000;
        ruleset.concurrencyCap = 1;
        break;
      
      case 'coding':
        ruleset.maxContextTokens = 64000;
        ruleset.concurrencyCap = 3;
        if (textLength > 500) {
          ruleset.isSandboxMandatory = true;
        }
        break;

      case 'debugging':
        ruleset.maxContextTokens = 96000;
        ruleset.concurrencyCap = 2;
        ruleset.isSandboxMandatory = true; // Debugging requires execution trials
        break;

      case 'architecture':
        ruleset.maxContextTokens = 128000;
        ruleset.concurrencyCap = 2;
        break;

      case 'deployment':
        ruleset.maxContextTokens = 64000;
        ruleset.concurrencyCap = 1;
        break;

      case 'workflow':
      case 'orchestration':
        ruleset.maxContextTokens = 120000;
        ruleset.concurrencyCap = 5;
        ruleset.isSandboxMandatory = true;
        break;

      case 'synthesis':
        ruleset.maxContextTokens = 250000;
        ruleset.concurrencyCap = 8;
        ruleset.isSandboxMandatory = true;
        break;
    }

    // Tighten bounds for longer prompts to prevent memory spikes
    if (textLength > 4000) {
      ruleset.backoffDelayMs = 500;
      ruleset.concurrencyCap = Math.max(1, Math.floor(ruleset.concurrencyCap / 2));
    }

    return ruleset;
  }
}
