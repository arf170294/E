export interface GovernanceValidation {
  approved: boolean;
  reason?: string;
  violations?: string[];
}

export class GovernanceEnforcement {
  private activeLimits = {
    maxTaskDepth: 12,
    forbiddenKeywords: [
      "rm -rf /",
      "eval",
      "chmod 777",
      "disable-security-firewall",
      "bypass-rbac"
    ],
    maxWorkflowDurationMs: 3600000 // 1 hour cap
  };

  public async validateWorkflowSubmission(request: {
    userId: string;
    projectId: string;
    goal: string;
    mode: string;
    options?: Record<string, any>;
  }): Promise<GovernanceValidation> {
    const { goal, options } = request;
    const violations: string[] = [];

    // 1. Parse prompt injections and adversarial exploits
    for (const kw of this.activeLimits.forbiddenKeywords) {
      if (goal.toLowerCase().includes(kw)) {
        violations.push(`Adversarial token or restricted exploit command block found: "${kw}"`);
      }
    }

    // 2. Bound constraints check
    if (options && options.maxSteps && options.maxSteps > this.activeLimits.maxTaskDepth) {
      violations.push(`Demanded process depth exceeds standard container containment capabilities (${options.maxSteps} steps requested, limit is ${this.activeLimits.maxTaskDepth})`);
    }

    if (violations.length > 0) {
      return {
        approved: false,
        reason: "Request rejected due to governance policy violations.",
        violations
      };
    }

    return { approved: true };
  }

  // Active validation prior to code execution in isolated playground files
  public async auditSandboxExecution(code: string): Promise<GovernanceValidation> {
    const violations: string[] = [];
    
    // Check code for file access overrides, reverse shells, port binds on internal ports
    const shadowPatterns = [
      /process\.(env|exit|kill)/i,
      /child_process/i,
      /require\(["']fs["']\)/i,
      /fs\.(writeFileSync|rmSync|rmdirSync|unlinkSync)/i,
      /socket\.connect/i,
      /eval\(/i
    ];

    for (const pattern of shadowPatterns) {
      if (pattern.test(code)) {
        violations.push(`Sandbox Code Violation containing forbidden syntax: ${pattern.toString()}`);
      }
    }

    if (violations.length > 0) {
      return {
        approved: false,
        reason: "Code contains restricted system calls or shell exploits. Execution refused.",
        violations
      };
    }

    return { approved: true };
  }
}

export const governanceEngine = new GovernanceEnforcement();
