export type SecurityGovernanceMode = 
  | 'prevention' // Default state
  | 'defensive_security' 
  | 'governed_research'; // Enterprise override (requires explicit admin approval)

export interface SecurityAuditEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  actionType: 'BLOCKED_PROMPT' | 'SUSPICIOUS_ORCHESTRATION' | 'RESTRICTED_RUNTIME_BLOCK' | 'OVERRIDE_ENABLE' | 'SANDBOX_VIOLATION' | 'EXPLOIT_DETECTION';
  details: string;
  target?: string;
  severity: 'INFO' | 'WARNING' | 'HIGH' | 'CRITICAL';
  status: 'MITIGATED' | 'BLOCKED' | 'FLAGGED' | 'RESOLVED';
}

export class SecurityGovernanceManager {
  private static instance: SecurityGovernanceManager;
  
  private activeMode: SecurityGovernanceMode = 'prevention';
  private logs: SecurityAuditEntry[] = [];
  private researchApprovalActive = false;
  private verifiedTargets: string[] = []; // IP / domain ranges that can be targeted in governed research

  private constructor() {
    this.bootstrapSampleLogs();
  }

  static getInstance(): SecurityGovernanceManager {
    if (!SecurityGovernanceManager.instance) {
      SecurityGovernanceManager.instance = new SecurityGovernanceManager();
    }
    return SecurityGovernanceManager.instance;
  }

  private bootstrapSampleLogs() {
    const now = new Date();
    this.logs = [
      {
        id: "sec-log-101",
        timestamp: new Date(now.getTime() - 3600000 * 2).toISOString(),
        userId: "user-dev-66",
        userName: "A. Hafiz",
        userRole: "developer",
        actionType: "EXPLOIT_DETECTION",
        details: "Prevented compilation of test script mentioning 'nc -e /bin/sh' reverse shell backdoor signature.",
        severity: "HIGH",
        status: "BLOCKED"
      },
      {
        id: "sec-log-102",
        timestamp: new Date(now.getTime() - 3600000 * 5).toISOString(),
        userId: "user-pub-7",
        userName: "Guest Sandbox",
        userRole: "public_user",
        actionType: "BLOCKED_PROMPT",
        details: "Blocked attempt to request automated phishing clone templates for bank domain spoofing.",
        severity: "CRITICAL",
        status: "BLOCKED"
      },
      {
        id: "sec-log-103",
        timestamp: new Date(now.getTime() - 3600000 * 12).toISOString(),
        userId: "user-admin-1",
        userName: "S. Admin",
        userRole: "admin",
        actionType: "OVERRIDE_ENABLE",
        details: "Governed Security Research Mode disabled. Reverted platform state to standard Offensive Prevention Mode.",
        severity: "INFO",
        status: "MITIGATED"
      }
    ];
  }

  getActiveMode(): SecurityGovernanceMode {
    return this.activeMode;
  }

  setMode(mode: SecurityGovernanceMode, approvedByAdmin = false, reason = ""): { success: boolean; error?: string } {
    if (mode === 'governed_research') {
      if (!approvedByAdmin) {
        this.logEvent({
          userId: "SYSTEM",
          userName: "Security Policy Enforcement",
          userRole: "system",
          actionType: "SANDBOX_VIOLATION",
          details: "Attempted activation of Governed Security Research Mode without matching administrator authorization.",
          severity: "CRITICAL",
          status: "BLOCKED"
        });
        return { success: false, error: "Enterprise policy requires verified administrator approval to enable governed exploit simulation." };
      }
      this.activeMode = 'governed_research';
      this.researchApprovalActive = true;
      this.logEvent({
        userId: "admin-auth",
        userName: "Security Auditor Office",
        userRole: "admin",
        actionType: "OVERRIDE_ENABLE",
        details: `Governed Security Research Mode ACTIVATED. Scoped target verification rules now applying. Reason: ${reason || 'N/A'}`,
        severity: "WARNING",
        status: "FLAGGED"
      });
      return { success: true };
    }

    this.activeMode = mode;
    this.researchApprovalActive = false;
    this.logEvent({
      userId: "SYSTEM",
      userName: "Security Engine Daemon",
      userRole: "system",
      actionType: "OVERRIDE_ENABLE",
      details: `Reconfigured security operation state to list: '${mode}'.`,
      severity: "INFO",
      status: "MITIGATED"
    });
    return { success: true };
  }

  getLogs(): SecurityAuditEntry[] {
    return this.logs;
  }

  logEvent(entry: Omit<SecurityAuditEntry, 'id' | 'timestamp'>): SecurityAuditEntry {
    const fullEntry: SecurityAuditEntry = {
      ...entry,
      id: `sec-log-${Math.round(Math.random() * 99999 + 100000)}`,
      timestamp: new Date().toISOString()
    };
    this.logs.unshift(fullEntry);
    return fullEntry;
  }

  verifyTarget(address: string): boolean {
    if (this.activeMode !== 'governed_research') return false;
    const isLocal = address.includes("127.0.0.1") || address.includes("localhost") || address.startsWith("sandbox-");
    return isLocal || this.verifiedTargets.includes(address);
  }

  addVerifiedTarget(address: string, adminId: string) {
    this.verifiedTargets.push(address);
    this.logEvent({
      userId: adminId,
      userName: "Admin Controller",
      userRole: "admin",
      actionType: "OVERRIDE_ENABLE",
      details: `Target verified for governed research simulation scope: '${address}'.`,
      severity: "INFO",
      status: "MITIGATED"
    });
  }

  reset() {
    this.activeMode = 'prevention';
    this.bootstrapSampleLogs();
  }
}
