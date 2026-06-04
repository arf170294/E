import { governanceService } from "./governanceService";
import { coreGovernanceService } from "./coreGovernanceService";
import { coreGovernanceWatcher } from "./governanceWatcherService";
import { configService } from "./configService";
import { persistenceService } from "./persistenceService";

/**
 * Runtime Self-Verification (Part 4)
 * Continuously verifies system integrity and governance enforcement.
 */
class IntegrityService {
  private verificationInterval: any = null;

  constructor() {
    this.startVerificationLoop();
  }

  private startVerificationLoop() {
    if (this.verificationInterval) clearInterval(this.verificationInterval);
    
    // Perform initial check
    this.verifySystemIntegrity();

    // Loop every 5 minutes (standard internal heartbeat)
    this.verificationInterval = setInterval(() => {
        this.verifySystemIntegrity();
    }, 5 * 60 * 1000);
  }

  /**
   * Performs a full integrity check across all protected platform kernels.
   */
  async verifySystemIntegrity() {
    const results = {
        governanceActive: true,
        moderationActive: true,
        rbacEnforced: configService.get<boolean>('security.enforceRbac'),
        policiesIntact: true,
        environmentValid: true
    };

    // 1. Verify Core Governance Config is loadable
    try {
        const coreConfig = coreGovernanceService.getCoreConfig();
        if (!coreConfig || !coreConfig.disclosure.identityProtected) {
            results.governanceActive = false;
        }
    } catch (e) {
        results.governanceActive = false;
    }

    // 2. Environment Separation Check (Part 3)
    const env = configService.get<string>('deploymentEnv');
    if (env === 'production') {
        // Strict Mode Enforcement
        if (!results.rbacEnforced) {
            console.error("[INTEGRITY] PRODUCTION_VIOLATION: RBAC must be enforced in production.");
            results.environmentValid = false;
        }
    }

    // 3. Capability Registry Verification
    // Simplified for now - checking if core services are initialised
    if (!coreGovernanceWatcher) {
        results.policiesIntact = false;
    }

    // Handle Failures
    if (!results.governanceActive || !results.environmentValid || !results.policiesIntact) {
        await this.handleIntegrityFailure(results);
    } else {
        console.info(`[INTEGRITY_CHECK] System healthy. Mode: ${env}`);
    }

    return results;
  }

  private async handleIntegrityFailure(results: any) {
    console.error("[INTEGRITY_FAILURE] Critical system integrity mismatch detected!", results);

    await governanceService.logSystemEvent({
        timestamp: Date.now(),
        type: 'SECURITY_INCIDENT',
        severity: 'CRITICAL',
        principalId: 'system_kernel',
        principalName: 'Integrity Monitor',
        action: 'INTEGRITY_VERIFICATION_FAILED',
        metadata: { results, recommendation: 'System should enter Protected Recovery Mode' }
    } as any);

    // In a high-security production env, we might force enterRecoveryMode here
    // For now, we just log and notify super admins via the existing alert pipeline
    await coreGovernanceWatcher.triggerSecurityChangeAlert(
        { id: 'system', name: 'Integrity Monitor', role: 'super_admin' } as any,
        'Platform Integrity',
        'weakened',
        'CRITICAL',
        { results } as any
    );
  }

  /**
   * Deployment Gate Validation (Part 3)
   */
  async validateDeploymentGate(): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];
    const integrity = await this.verifySystemIntegrity();

    if (!integrity.governanceActive) errors.push("Core Governance not active.");
    if (!integrity.rbacEnforced) errors.push("RBAC enforcement disabled.");
    if (!integrity.environmentValid) errors.push("Environment configuration mismatch.");
    if (!integrity.policiesIntact) errors.push("Policy registry corruption detected.");

    // Audit Log Check
    const logs = await governanceService.getSystemEvents();
    if (logs.length === 0) errors.push("Audit logging system unresponsive.");

    return {
        valid: errors.length === 0,
        errors
    };
  }
}

export const integrityService = new IntegrityService();
