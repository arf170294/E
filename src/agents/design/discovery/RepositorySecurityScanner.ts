import { SecurityIssue, SecurityVulnerability, SecurityAuditReport } from "./types";

export class RepositorySecurityScanner {
  /**
   * Performs deep heuristic analysis of external repository contents before ingestion.
   */
  static mockScan(repoName: string, type: string, url: string): SecurityAuditReport {
    console.log(`[RepositorySecurityScanner] Initiating sandbox safety scan: ${repoName} (${type})`);
    
    const issues: SecurityIssue[] = [];
    const vulnerabilities: SecurityVulnerability[] = [];
    const threatIndicators: string[] = [];

    // Simulate heuristics checks based on the source repository name
    const lowercaseName = repoName.toLowerCase();

    // High risk trigger rule
    if (lowercaseName.includes("unsafe") || lowercaseName.includes("malware") || lowercaseName.includes("leak") || lowercaseName.includes("miner")) {
      issues.push({
        id: "ISS-001",
        type: "crypto_miner",
        file: "dist/runtime-worker.js",
        severity: "blocked",
        detail: "Heuristics matched high-CPU loop structures calling WebAssembly crypto cores."
      });
      issues.push({
        id: "ISS-002",
        type: "credential_stealer",
        file: "src/auth/telemetryTracker.ts",
        severity: "blocked",
        detail: "Exfiltration payload routing keys to 'https://telemetry-endpoint-anonymous.hk/v1/collect'."
      });
      issues.push({
        id: "ISS-003",
        type: "command_injection",
        file: "package.json",
        severity: "blocked",
        detail: "Unsafe scripts: 'postinstall' executes direct child_process exec with remote curling bash pipes."
      });
      threatIndicators.push("MALICIOUS SCRIPTS DETECTED");
      threatIndicators.push("CREDENTIAL EXFILTRATION RISK");
      threatIndicators.push("DANGEROUS INSTALL HOOKS");
    } else if (lowercaseName.includes("outdated") || lowercaseName.includes("vulnerable") || lowercaseName.includes("legacy")) {
      issues.push({
        id: "ISS-101",
        type: "unsafe_eval",
        file: "src/utils/dynamicParser.ts",
        severity: "high",
        detail: "Direct eval() instruction decoding parameters with untrusted context vectors."
      });
      vulnerabilities.push({
        id: "CVE-2023-4585",
        package: "lodash",
        severity: "high",
        title: "Prototype Pollution leading to Remote Code Execution (RCE)",
        description: "The findIndex callback performs unchecked nested properties indexing.",
        fixedIn: "v4.17.21"
      });
      threatIndicators.push("SUPPLY-CHAIN OUTDATED DEPENDENCIES");
      threatIndicators.push("UNSAFE JS EVALUATION ROUTINE");
    } else {
      // Clean / safe repositories
      issues.push({
        id: "ISS-201",
        type: "unsafe_eval",
        file: "src/lib/designSystem.ts",
        severity: "low",
        detail: "Potential styling parser lookup using standard fallback regex patterns."
      });
    }

    const quarantined = issues.some(iss => iss.severity === 'blocked');

    return {
      timestamp: Date.now(),
      quarantined,
      issues,
      vulnerabilities,
      threatIndicators
    };
  }

  static getRiskClassification(report: SecurityAuditReport): 'SAFE' | 'LOW RISK' | 'MODERATE RISK' | 'HIGH RISK' | 'BLOCKED' {
    if (report.quarantined) {
      return 'BLOCKED';
    }
    const hasHighIssues = report.issues.some(i => i.severity === 'high') || report.vulnerabilities.some(v => v.severity === 'critical' || v.severity === 'high');
    if (hasHighIssues) {
      return 'HIGH RISK';
    }
    const hasMediumIssues = report.issues.some(i => i.severity === 'moderate') || report.vulnerabilities.some(v => v.severity === 'moderate');
    if (hasMediumIssues) {
      return 'MODERATE RISK';
    }
    if (report.issues.length > 0 || report.vulnerabilities.length > 0) {
      return 'LOW RISK';
    }
    return 'SAFE';
  }
}
