import { SandboxQuotas } from "./types";

export class DependencySecurityValidator {
  /**
   * Scans dependency tree manifests for malicious payloads or CVE threat indexes.
   */
  static auditDependencies(dependencies: Record<string, string>): { vulnerable: boolean; report: string[] } {
    const report: string[] = [];
    const unsafePackages = ["cryptonight-web-worker", "eval-injector-proxy", "miner-wasm", "@edya-malicious/stealer-core"];

    Object.keys(dependencies).forEach(pkg => {
      if (unsafePackages.includes(pkg.toLowerCase())) {
        report.push(`DANGER: Package '${pkg}' is associated with supply-chain credential theft and miners payload injection.`);
      }
    });

    return {
      vulnerable: report.length > 0,
      report
    };
  }
}

export class RuntimePackageAuditor {
  /**
   * Inspects installation lifecycle triggers (e.g. postinstall hooks) to protect against raw binaries execution.
   */
  static auditLifecycleScripts(scripts: Record<string, string>): { hasViolations: boolean; warnings: string[] } {
    const warnings: string[] = [];
    
    Object.entries(scripts).forEach(([action, cmd]) => {
      const lowerCmd = cmd.toLowerCase();
      if (action.includes("install") || action.includes("postinstall")) {
        if (lowerCmd.includes("curl") || lowerCmd.includes("wget") || lowerCmd.includes("bash -s")) {
          warnings.push(`DANGER: Dangerous script action '${action}' executes arbitrary remote downloads: "${cmd}"`);
        }
      }
    });

    return {
      hasViolations: warnings.length > 0,
      warnings
    };
  }
}

export class GeneratedCodePolicyEngine {
  /**
   * Rigorous compliance checks checking source code against active visual sandbox validation frameworks.
   */
  static parseCodeSafety(code: string): { compliant: boolean; failures: string[] } {
    const failures: string[] = [];
    
    if (code.includes("eval(") || code.includes("new Function(")) {
      failures.push("EVAL INJECTION: Dynamic statement compiler construct detected.");
    }
    if (code.includes("process.env") && (code.includes("API_KEY") || code.includes("STRIPE_SECRET") || code.includes("DB_PASSWORD"))) {
      failures.push("SECRET LEAK RISK: Transmitting provider secrets and database authority variables is blocked.");
    }
    if (code.includes("fetch(") && (code.includes(".hk/collect") || code.includes(".ru/tracker") || code.includes("anonymous-telemetry"))) {
      failures.push("OUT-OF-BOUNDS TELEMETRY: Suspicious exfiltration routing detected in tracker calls.");
    }
    if (code.includes("<iframe") && code.includes("style={{ position: 'absolute', opacity: 0 }}")) {
      failures.push("HIDDEN IFRAME: Intercepted hidden frame structure commonly associated with clickjacking scams.");
    }

    return {
      compliant: failures.length === 0,
      failures
    };
  }
}

export class SandboxResourceGovernor {
  /**
   * Evaluates active quota state parameters against design compliance rules.
   */
  static getActiveUsageLimits(): SandboxQuotas {
    return {
      cpuLimitCores: 80,
      memoryLimitMb: 512,
      networkAllowed: false, // sandbox restricted loopbacks
      packageInstallLimitCount: 12,
      executionTimeoutMs: 15000
    };
  }
}

export class RuntimeQuotaController {
  static checkQuotaSafety(requestedCpuPercent: number, requestedMemMb: number): { ok: boolean; message?: string } {
    const limits = SandboxResourceGovernor.getActiveUsageLimits();
    if (requestedCpuPercent > limits.cpuLimitCores) {
      return { ok: false, message: `CPU limit breached: Requested ${requestedCpuPercent}% exceeds isolated allocation ${limits.cpuLimitCores}%` };
    }
    if (requestedMemMb > limits.memoryLimitMb) {
      return { ok: false, message: `Memory limit breached: Requested ${requestedMemMb}MB exceeds sandbox allocation ${limits.memoryLimitMb}MB` };
    }
    return { ok: true };
  }
}

export class ExecutionIsolationPolicy {
  static getIsolationDirectives(): string[] {
    return [
      "No direct database connection queries are permitted inside the sandbox.",
      "Workspace secrets must never populate in browser client local environments.",
      "All dependencies must fetch from validated package registry mirrors.",
      "File writes must restrict to the virtual '/sandbox/isolated-repositories' workspace subtree."
    ];
  }
}

export class GeneratedProjectGovernor {
  /**
   * Aggregates all validation tools into a unified preflight compiler check list.
   */
  static auditEntireBundle(
    manifest: { dependencies?: Record<string, string>; scripts?: Record<string, string> },
    componentCodesList: string[]
  ): { safe: boolean; issues: string[] } {
    const issues: string[] = [];
    
    // 1. Audit manifest packages
    if (manifest.dependencies) {
      const depCheck = DependencySecurityValidator.auditDependencies(manifest.dependencies);
      issues.push(...depCheck.report);
    }

    // 2. Audit scripts
    if (manifest.scripts) {
      const scriptCheck = RuntimePackageAuditor.auditLifecycleScripts(manifest.scripts);
      issues.push(...scriptCheck.warnings);
    }

    // 3. Audit all active files code policy
    componentCodesList.forEach((code, index) => {
      const codeCheck = GeneratedCodePolicyEngine.parseCodeSafety(code);
      codeCheck.failures.forEach(fail => {
        issues.push(`MODULE #${index + 1}: ${fail}`);
      });
    });

    return {
      safe: issues.length === 0,
      issues
    };
  }
}
