import { governanceService } from "./governanceService";
import { authService } from "./authService";
import { persistenceService } from "./persistenceService";
import { User, UserRole, SystemEvent, SecurityAlert, AppNotification } from "../types";
import { ModerationSeverity } from "../types/oversight";

export interface GovernanceChangeAlert {
  id: string;
  timestamp: number;
  actor: {
    id: string;
    name: string;
    role: UserRole;
  };
  policyType: string;
  action: 'attempt' | 'modified' | 'removed' | 'bypassed' | 'weakened' | 'disabled';
  severity: ModerationSeverity;
  metadata: {
    projectId?: string;
    projectName?: string;
    module?: string;
    diff?: string;
    commitRef?: string;
    approvalState?: 'pending' | 'denied' | 'auto_flagged';
  };
}

class CoreGovernanceWatcher {
  private protectedKeywords = [
    'governance', 'rbac', 'moderation', 'anti-cloning', 'disclosure',
    'audit_logging', 'oversight', 'security_enforcement', 'protected_prompts',
    'immutable_policies', 'kernel_protections'
  ];

  /**
   * Detects if a change diff involves protected governance capabilities.
   */
  detectProtectedChanges(diff: string): string[] {
    const found: string[] = [];
    const lowerDiff = diff.toLowerCase();
    
    this.protectedKeywords.forEach(keyword => {
      if (lowerDiff.includes(keyword)) {
        found.push(keyword);
      }
    });
    
    return found;
  }

  /**
   * Triggers a mandatory security change alert for protected operations.
   */
  async triggerSecurityChangeAlert(
    user: User, 
    policyType: string, 
    action: GovernanceChangeAlert['action'],
    severity: ModerationSeverity = 'CRITICAL',
    metadata: GovernanceChangeAlert['metadata'] = {}
  ): Promise<void> {
    const alertId = `gov-alert-${Date.now()}`;
    const timestamp = Date.now();

    const alert: GovernanceChangeAlert = {
      id: alertId,
      timestamp,
      actor: {
        id: user.id,
        name: user.name || 'Unknown Principal',
        role: user.role
      },
      policyType,
      action,
      severity,
      metadata
    };

    // 1. Log to Immutable Audit Trail
    await governanceService.logSystemEvent({
      timestamp: timestamp, // This might be overwritten by logSystemEvent but good to be explicit if it wasn't Omit
      type: 'SECURITY_INCIDENT',
      severity: severity === 'CRITICAL' ? 'CRITICAL' : 'WARNING',
      principalId: user.id,
      principalName: user.name || 'Unknown Principal',
      projectId: metadata.projectId,
      action: `PROT_GOV_CHANGE_${action.toUpperCase()}: ${policyType}`,
      metadata: { ...metadata, alert_id: alertId, actor_role: user.role }
    } as any);

    // 2. Create Security Alert for Security Incident Centre
    await governanceService.recordSecurityAlert({
      id: `sec-alert-${alertId}`,
      timestamp,
      type: 'GOVERNANCE_BYPASS',
      severity,
      sourceId: user.id,
      sourceName: user.name || 'Unknown Principal',
      projectId: metadata.projectId,
      projectName: metadata.projectName,
      description: `Target: ${policyType} | Action: ${action} | Actor: ${user.name} (${user.role})`,
      status: 'new',
      metadata: { ...metadata, alert_id: alertId }
    } as any);

    // 3. Simulate Email Alert to all Super Admins (Part 2)
    console.log(`[CORE_WATCHER] MANDATORY_EMAIL_ALERT: Notifying all Super Admins of ${action} on ${policyType} by ${user.name}`);
    
    // 4. Create Persistent System Notifications (Part 8)
    const notification: AppNotification = {
      id: `notif-${alertId}`,
      userId: 'all_super_admins', // This is handled by UI/backend logic to show to all relevant admins
      title: `SECURITY: ${action.toUpperCase()} - ${policyType}`,
      message: `A protected core policy was ${action} by ${user.name} (${user.role}). severity: ${severity}.`,
      type: 'security_warning',
      priority: 'high',
      status: 'unread',
      timestamp: Date.now(),
      metadata: { ...metadata, alert_id: alertId, actor_id: user.id }
    };

    await persistenceService.saveNotification(notification);
    
    // Part 10: Immutable Auditing Visibility
    console.log(`[CORE_WATCHER] IMMUTABLE_AUDIT_LOGGED: ${JSON.stringify(alert)}`);
  }

  /**
   * Inspects a submission or engineering output for governance tampering.
   */
  async inspectEngineeringSubmission(prompt: string, diff: string, user: User, projectId?: string): Promise<boolean> {
    const breaches = this.detectProtectedChanges(diff);
    
    if (breaches.length > 0) {
      await this.triggerSecurityChangeAlert(user, `Capability: ${breaches.join(', ')}`, 'attempt', 'CRITICAL', {
        projectId,
        diff: diff.substring(0, 1000),
        module: 'engineering_submission'
      });
      return true;
    }
    
    return false;
  }

  /**
   * Returns a warning for the user if they try to modify protected areas.
   */
  getProtectedWarning(): string {
    return "EDYA CORE GOVERNANCE: Attempting to modify protected platform capabilities or security architectures is strictly prohibited. This action has been recorded and Super Admins have been notified.";
  }
}

export const coreGovernanceWatcher = new CoreGovernanceWatcher();
