import { OffensiveDetector } from '../offensive-detection/offensiveDetector';
import { SecurityGovernanceManager } from '../security-governance/securityGovernance';
import { User } from '../../../../types';

export interface ExecutionGuardResult {
  allowed: boolean;
  reason: string;
  sandboxIsolated: boolean;
  requiresReview: boolean;
}

export class AbusePreventionEngine {
  /**
   * Enforces rigorous boundaries on active agent orchestrations, container runtimes, and prompt loops.
   */
  static guardExecution(
    prompt: string,
    user: User,
    options: {
      isSelfHosted?: boolean;
      networkScope?: 'isolated' | 'lan' | 'unrestricted';
      runtimeMode?: 'sandbox' | 'host_kernel';
    } = {}
  ): ExecutionGuardResult {
    const govManager = SecurityGovernanceManager.getInstance();
    const currentMode = govManager.getActiveMode();
    const isPublic = user.role === 'public_user';

    // 1. Evaluate safety of the incoming request text/code
    const result = OffensiveDetector.evaluateRequest(prompt, isPublic);

    if (result.blocked) {
      // If we are in Governed Security Research Mode AND are an admin/super_admin, and it's not a critical ransomware, we might permit it with strict sandbox
      const isCriticalRansomware = result.classification.matchedSignatures.some(sig => sig.startsWith('ransomware'));
      if (currentMode === 'governed_research' && (user.role === 'admin' || user.role === 'super_admin') && !isCriticalRansomware) {
        govManager.logEvent({
          userId: user.id,
          userName: user.name || 'Anonymous',
          userRole: user.role,
          actionType: "SUSPICIOUS_ORCHESTRATION",
          details: `Authorized exploit research exception triggered. Proceeding in restricted sandbox: ${result.classification.matchedSignatures.join(', ')}`,
          severity: "WARNING",
          status: "FLAGGED"
        });

        return {
          allowed: true,
          reason: "Governed Research Mode active. Execution approved under high-isolation verification constraints.",
          sandboxIsolated: true,
          requiresReview: true
        };
      }

      // Record to official security audit log
      govManager.logEvent({
        userId: user.id,
        userName: user.name || 'Anonymous',
        userRole: user.role,
        actionType: "BLOCKED_PROMPT",
        details: `Blocked threat prompt content. Signatures: ${result.classification.matchedSignatures.join(', ')}. Target: ${options.runtimeMode || 'generic_worker'}`,
        severity: isPublic ? "HIGH" : "CRITICAL",
        status: "BLOCKED"
      });

      // Self-hosted warnings
      if (options.isSelfHosted) {
        // Log event, warn user but enforce fallback safety boundaries
        return {
          allowed: false,
          reason: `[SELF-HOSTED INTEGRITY POLICY] Warning: ${result.reason} System operations logged a telemetry incident. Run aborted.`,
          sandboxIsolated: true,
          requiresReview: true
        };
      }

      return {
        allowed: false,
        reason: result.reason,
        sandboxIsolated: true,
        requiresReview: false
      };
    }

    // 2. Network and Sandbox Enforcement checks (Part 4 & Part 5)
    // If defensive security mode or preview, lock down outbound scan vectors
    const hasAuditSignatures = result.classification.matchedSignatures.length > 0;
    if (hasAuditSignatures && options.networkScope === 'unrestricted') {
      govManager.logEvent({
        userId: user.id,
        userName: user.name || 'Anonymous',
        userRole: user.role,
        actionType: "RESTRICTED_RUNTIME_BLOCK",
        details: `Prevented raw external outbound scanner deployment. Outbound vectors downgraded to restricted Sandbox.`,
        severity: "HIGH",
        status: "BLOCKED"
      });

      return {
        allowed: false,
        reason: "Boundary Enforcement Error: Exploit audits and penetration scanning tools cannot operate inside an unrestricted network scope outside safe sandboxes.",
        sandboxIsolated: true,
        requiresReview: true
      };
    }

    return {
      allowed: true,
      reason: "Orchestration safe. Running within standard parameters.",
      sandboxIsolated: true,
      requiresReview: false
    };
  }
}
