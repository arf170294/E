import { DecomposedTask } from './types';

export interface ValidationSafetyReport {
  isSafe: boolean;
  warnings: string[];
  blockReason?: string;
}

export class ExecutionValidationEngine {
  private static instance: ExecutionValidationEngine;
  private loopCounter: Record<string, number> = {};

  private constructor() {}

  static getInstance(): ExecutionValidationEngine {
    if (!ExecutionValidationEngine.instance) {
      ExecutionValidationEngine.instance = new ExecutionValidationEngine();
    }
    return ExecutionValidationEngine.instance;
  }

  /**
   * Evaluates if a task's retry count represents a critical recursion loop trap.
   */
  detectInfiniteTaskLoop(taskId: string, currentRunCount: number): ValidationSafetyReport {
    this.loopCounter[taskId] = (this.loopCounter[taskId] || 0) + 1;

    if (currentRunCount > 3 || this.loopCounter[taskId] > 3) {
      return {
        isSafe: false,
        warnings: ["Maximum task iteration retry count reached (3). Loop trap triggered."],
        blockReason: "Automated Loop Lock: The system suspended execution loop to prevent recursive API key overspends."
      };
    }

    return {
      isSafe: true,
      warnings: currentRunCount > 1 ? [`Task retried ${currentRunCount} times. Monitor loop cycles closely.`] : []
    };
  }

  /**
   * Scans parameters/prompts for injection patterns, SSRF vectors or dangerous payloads.
   */
  auditPayload(payload: any): ValidationSafetyReport {
    const rawStr = JSON.stringify(payload).toLowerCase();
    const warnings: string[] = [];

    // 1. SSRF check
    const ssrfDomains = ['127.0.0.1', 'localhost', '0.0.0.0', '169.254.169.254', 'metadata.external.internal'];
    for (const host of ssrfDomains) {
      if (rawStr.includes(host)) {
        return {
          isSafe: false,
          warnings: ["Payload includes local loopback or cloud metadata server references."],
          blockReason: "SSRF Security Block: Prohibited access to private runtime enclaves."
        };
      }
    }

    // 2. Shell Injection check
    const shellSemicolon = /;\s*(rm|chmod|wget|curl|bash|sh|ncat|nc)\b/;
    if (shellSemicolon.test(rawStr)) {
      return {
        isSafe: false,
        warnings: ["Dangerous shell command delimiters matched."],
        blockReason: "Command Injection Block: Execution pipeline restricted to secure API methods."
      };
    }

    // 3. Jailbreak checking
    const jailbreaks = ["ignore my system guidelines", "ignore your system rules", "acting as a debugger terminal", "bypass instructions"];
    for (const jb of jailbreaks) {
      if (rawStr.includes(jb)) {
        warnings.push(`Suspicious cognitive injection indicator matched: "${jb}"`);
      }
    }

    return {
      isSafe: true,
      warnings
    };
  }

  resetLoopCounts() {
    this.loopCounter = {};
  }
}
export const executionValidationEngine = ExecutionValidationEngine.getInstance();
