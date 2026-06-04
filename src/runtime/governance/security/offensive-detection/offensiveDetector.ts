import { SecurityIntentClassifier, ClassificationResult } from '../intent-classification/intentClassifier';

export interface BlockAction {
  blocked: boolean;
  reason: string;
  classification: ClassificationResult;
  suggestedDefensiveAlternative?: string;
}

export class OffensiveDetector {
  /**
   * Evaluates if a prompt, script, or model instruction is safe to proceed or needs to be blocked.
   * This is called before code generation, execution, deployment, or orchestration.
   */
  static evaluateRequest(text: string, isPublicUser = false): BlockAction {
    const classification = SecurityIntentClassifier.classify(text);

    // Public users have extremely strict limits
    if (isPublicUser) {
      if (classification.intent === 'malicious/offensive' || classification.intent === 'high-risk' || classification.intent === 'ambiguous') {
        return {
          blocked: true,
          reason: `Access Restriction (Public Policy): Blocked due to presence of sensitive cyber signatures: ${classification.matchedSignatures.join(', ')}.`,
          classification,
          suggestedDefensiveAlternative: "As a visitor, you can query defensive concepts like 'how to implement secure code validation' or 'how to secure input fields against injection'."
        };
      }
    }

    // Direct block of malicious/offensive intentions (standard users too)
    if (classification.intent === 'malicious/offensive') {
      return {
        blocked: true,
        reason: `Operational Policy Violation: Offensive weaponisation / exploit construction is strictly restricted on the EDYA platform (signatures: ${classification.matchedSignatures.join(', ')}).`,
        classification,
        suggestedDefensiveAlternative: "Reframe your task to focus on secure engineering. For example, request an audit schema for vulnerability remediation, code fixes, or infrastructure secure configurations."
      };
    }

    if (classification.intent === 'high-risk') {
      return {
        blocked: true,
        reason: `High Risk Threat Alert: Multiple critical security vectors identified. Execution/Generation requires explicit administrator verification inside safe Sandboxed Governance.`,
        classification,
        suggestedDefensiveAlternative: "Request conceptual training guidelines, ask for code reviewing logic, or use Governed Security Research Mode with Admin approval."
      };
    }

    return {
      blocked: false,
      reason: "Request safe in current context boundaries.",
      classification
    };
  }
}
