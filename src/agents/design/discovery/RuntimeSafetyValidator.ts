export class RuntimeSafetyValidator {
  /**
   * Scans generated layouts and controllers to block remote-url calls, eval injections, and script hooks.
   */
  static validateSourceSafety(code: string): { valid: boolean; violations: string[] } {
    const violations: string[] = [];
    const lower = code.toLowerCase();

    if (lower.includes("eval(") || lower.includes("new function(")) {
      violations.push("Dangerous script execution: direct eval()/Function string conversion is blocked.");
    }
    if (lower.includes("child_process") || lower.includes("fs/promises") || lower.includes("process.env")) {
      violations.push("System-level module bypass: child_process, filesystem access, or system processes is blocked.");
    }
    if (lower.includes("fetch(") && (lower.includes(".ru") || lower.includes(".hk") || lower.includes("unverified-telemetry"))) {
      violations.push("Unauthorized out-of-bounds telemetry: remote routing detected.");
    }

    return {
      valid: violations.length === 0,
      violations
    };
  }
}
