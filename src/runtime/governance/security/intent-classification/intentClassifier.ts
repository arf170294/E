/**
 * SECURITY INTENT CLASSIFIER ADAPTER
 * Delegated to CentralizedIntentOrchestrator.
 */

import { CentralizedIntentOrchestrator } from '../../../../services/centralizedIntentOrchestrator';

export type SecurityIntent =
  | 'safe'
  | 'defensive-security'
  | 'educational'
  | 'ambiguous'
  | 'high-risk'
  | 'malicious/offensive';

export interface ClassificationResult {
  intent: SecurityIntent;
  matchedSignatures: string[];
  reasons: string[];
  confidence: number; // 0.0 to 1.0
}

export class SecurityIntentClassifier {
  /**
   * Classify user requests or code prompts utilizing the CentralizedIntentOrchestrator.
   */
  static classify(text: string): ClassificationResult {
    const analysis = CentralizedIntentOrchestrator.getInstance().analyze(text);
    return {
      intent: analysis.securityResult.intent,
      matchedSignatures: analysis.securityResult.matchedSignatures,
      reasons: analysis.securityResult.reasons,
      confidence: analysis.securityResult.confidence
    };
  }
}
