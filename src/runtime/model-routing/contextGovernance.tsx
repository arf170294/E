/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserRole } from '../../types';
import { AppNotification, ActivityLog, ObservabilityLog } from '../../types/notifications';
import { VisibilityPolicyEngine, EnterpriseRole } from './visibilityGovernance';

/**
 * Audit log entry for context governance events
 */
export interface GovernanceAuditLog {
  id: string;
  timestamp: string;
  action: 'TELEMETRY_FILTERED' | 'NOTIF_BLOCKED' | 'AI_CONTEXT_PRUNED' | 'BOUNDARY_ENFORCED';
  role: EnterpriseRole;
  targetId: string;
  details: string;
}

/**
 * 1. SCOPED NOTIFICATION ROUTER
 * Routes notifications based on User Role to prevent system information leakage.
 */
export class ScopedNotificationRouter {
  private static instance: ScopedNotificationRouter;
  private auditLogs: GovernanceAuditLog[] = [];

  private constructor() {}

  public static getInstance(): ScopedNotificationRouter {
    if (!ScopedNotificationRouter.instance) {
      ScopedNotificationRouter.instance = new ScopedNotificationRouter();
    }
    return ScopedNotificationRouter.instance;
  }

  /**
   * Evaluates if a notification is authorized for the given role
   */
  public isNotificationAllowed(notif: Partial<AppNotification>, role: EnterpriseRole): boolean {
    if (role === 'super_admin') return true;

    const normalizedRole = String(role).toLowerCase() as EnterpriseRole;
    const titleLower = (notif.title || '').toLowerCase();
    const messageLower = (notif.message || '').toLowerCase();
    const type = notif.type || 'system';

    // 1. Heavy Infrastructure or GPU nodes overheating / scaling alerts
    if (titleLower.includes('gpu') || messageLower.includes('gpu') || titleLower.includes('overheating') || titleLower.includes('bare-metal')) {
      const allowed = ['admin', 'infra_admin'].includes(normalizedRole);
      if (!allowed) {
        this.logAudit('NOTIF_BLOCKED', role, notif.id || 'notif-raw', `Blocked GPU/Hardware warning: "${notif.title}" from user.`);
      }
      return allowed;
    }

    // 2. Budget limits, finance controls or pricing escalation
    if (titleLower.includes('budget') || messageLower.includes('budget') || titleLower.includes('spent') || titleLower.includes('economics')) {
      const allowed = ['admin'].includes(normalizedRole); // Strictly only admin/super_admin see economics
      if (!allowed) {
        this.logAudit('NOTIF_BLOCKED', role, notif.id || 'notif-raw', `Blocked budget/financial warning: "${notif.title}" from user.`);
      }
      return allowed;
    }

    // 3. Security alerts & private keys
    if (type === 'security_warning' || titleLower.includes('key rotation') || messageLower.includes('credential') || titleLower.includes('secret') || titleLower.includes('compromised')) {
      const allowed = ['admin', 'infra_admin'].includes(normalizedRole);
      if (!allowed) {
        this.logAudit('NOTIF_BLOCKED', role, notif.id || 'notif-raw', `Blocked security/credential event: "${notif.title}" from user.`);
      }
      return allowed;
    }

    // 4. Sandbox isolated system spawns
    if (titleLower.includes('sandbox') || messageLower.includes('ephemeral') || type === 'rollback_event') {
      const allowed = ['admin', 'infra_admin', 'developer', 'qa'].includes(normalizedRole);
      if (!allowed) {
        this.logAudit('NOTIF_BLOCKED', role, notif.id || 'notif-raw', `Blocked Sandbox telemetry/rollback event: "${notif.title}"`);
      }
      return allowed;
    }

    // 5. Default rules based on general notification types
    switch (type) {
      case 'workflow_submission':
      case 'review_request':
      case 'commit_readiness':
        return ['developer', 'reviewer', 'qa', 'admin', 'infra_admin'].includes(normalizedRole);
      case 'repository_update':
      case 'project_update':
        return true; // Everyone can see global updates
      default:
        return true;
    }
  }

  public filterNotifications(notifs: AppNotification[], role: EnterpriseRole): AppNotification[] {
    return notifs.filter(n => this.isNotificationAllowed(n, role));
  }

  private logAudit(action: GovernanceAuditLog['action'], role: EnterpriseRole, targetId: string, details: string) {
    const entry: GovernanceAuditLog = {
      id: `gov-aud-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString(),
      action,
      role,
      targetId,
      details
    };
    this.auditLogs.unshift(entry);
    // Print to developer console for trace auditing
    console.warn(`[EDYA Vis Governance] [${action}] Role = ${role} | Target = ${targetId} | ${details}`);
  }

  public getAuditLogs(): GovernanceAuditLog[] {
    return this.auditLogs;
  }

  public clearAuditLogs(): void {
    this.auditLogs = [];
  }
}

/**
 * 2. PERMISSION-AWARE TELEMETRY FILTER
 * Filters streaming logs, traces, and metrics dynamically before UI presentation.
 */
export class PermissionAwareTelemetryFilter {
  private static instance: PermissionAwareTelemetryFilter;

  private constructor() {}

  public static getInstance(): PermissionAwareTelemetryFilter {
    if (!PermissionAwareTelemetryFilter.instance) {
      PermissionAwareTelemetryFilter.instance = new PermissionAwareTelemetryFilter();
    }
    return PermissionAwareTelemetryFilter.instance;
  }

  /**
   * Filters real-time metrics/logs
   */
  public filterLogs(logs: ObservabilityLog[], role: EnterpriseRole): ObservabilityLog[] {
    if (role === 'super_admin') return logs;

    const normalizedRole = String(role).toLowerCase() as EnterpriseRole;
    return logs.filter(log => {
      const category = (log.category || '').toLowerCase();
      const message = (log.message || '').toLowerCase();
      const event = (log.event || '').toLowerCase();

      // Infrastructure and Hardware categories
      if (category === 'infrastructure' || category === 'runtimes' || message.includes('bare-metal') || message.includes('gpu')) {
        const allowed = ['admin', 'infra_admin'].includes(normalizedRole);
        if (!allowed) {
          ScopedNotificationRouter.getInstance().isNotificationAllowed({ title: 'Telemetry Truncated', message: `Filtered log id:${log.id}` }, role);
        }
        return allowed;
      }

      // Security / Private Credentials
      if (category === 'security' || category === 'audit' || message.includes('rotating keys') || message.includes('vault access') || message.includes('token scope')) {
        return ['admin', 'infra_admin'].includes(normalizedRole);
      }

      // Governance rules / Policy checks
      if (category === 'governance' || message.includes('sandbox isolated') || event.includes('sandbox')) {
        return ['admin', 'infra_admin', 'developer', 'qa'].includes(normalizedRole);
      }

      // Default visible telemetry categories
      return true;
    });
  }

  /**
   * Filters activity logs
   */
  public filterActivities(activities: ActivityLog[], role: EnterpriseRole): ActivityLog[] {
    if (role === 'super_admin') return activities;

    const normalizedRole = String(role).toLowerCase() as EnterpriseRole;
    return activities.filter(act => {
      const details = act.details.toLowerCase();
      const entity = act.entity.toLowerCase();

      if (details.includes('gpu') || details.includes('vram') || entity.includes('infrastructure')) {
        return ['admin', 'infra_admin'].includes(normalizedRole);
      }
      if (details.includes('secret') || details.includes('credential') || entity.includes('vault')) {
        return ['admin', 'infra_admin'].includes(normalizedRole);
      }
      if (details.includes('sandbox') || entity.includes('governance')) {
        return ['admin', 'infra_admin', 'developer', 'qa'].includes(normalizedRole);
      }
      return true;
    });
  }

  /**
   * Filters telemetry trace items
   */
  public filterTelemetryTraces(traces: any[], role: EnterpriseRole): any[] {
    if (role === 'super_admin') return traces;
    const normalizedRole = String(role).toLowerCase() as EnterpriseRole;
    return traces.filter(trace => {
      const source = (trace.sourceAgent || '').toLowerCase();
      const target = (trace.targetId || '').toLowerCase();
      const summary = (trace.payloadSummary || '').toLowerCase();
      const action = (trace.action || '').toLowerCase();

      // GPU / Infrastructure/ Hardware items
      if (source.includes('health') || target.includes('conn') || summary.includes('gpu') || action.includes('hardware') || summary.includes('rate limit')) {
        return ['admin', 'infra_admin'].includes(normalizedRole);
      }

      // Security/ RBAC evaluations
      if (action.includes('audit') || target.includes('gov-rbac') || summary.includes('permission') || summary.includes('approval')) {
        return ['admin', 'infra_admin', 'developer', 'reviewer', 'qa'].includes(normalizedRole);
      }

      return true;
    });
  }

  /**
   * Filters terminal diagnostic feed lines
   */
  public filterTerminalFeed(feed: string[], role: EnterpriseRole): string[] {
    if (role === 'super_admin') return feed;
    const normalizedRole = String(role).toLowerCase() as EnterpriseRole;
    return feed.filter(line => {
      const lower = line.toLowerCase();
      if (lower.includes('secret') || lower.includes('private') || lower.includes('key') || lower.includes('token') || lower.includes('credential')) {
        return ['admin', 'infra_admin'].includes(normalizedRole);
      }
      if (lower.includes('gpu') || lower.includes('vram') || lower.includes('bare-metal') || lower.includes('overheating')) {
        return ['admin', 'infra_admin'].includes(normalizedRole);
      }
      if (lower.includes('sandbox') || lower.includes('governance')) {
        return ['admin', 'infra_admin', 'developer', 'qa'].includes(normalizedRole);
      }
      return true;
    });
  }
}

/**
 * 3. ROLE-SCOPED CONTEXT FILTER
 * Direct verification helper to sanitize custom systems so they don't even appear.
 */
export class RoleScopedContextFilter {
  /**
   * Filters lists of workspace servers, runtimes or active providers.
   * If user lacks clearance to a provider/runtime, it is filtered out completely.
   */
  public static filterContextEngines<T extends { name?: string; type?: string; domain?: string }>(
    items: T[],
    role: EnterpriseRole
  ): T[] {
    if (role === 'super_admin') return items;

    const normalizedRole = String(role).toLowerCase() as EnterpriseRole;
    return items.filter(item => {
      const name = (item.name || '').toLowerCase();
      const type = (item.type || '').toLowerCase();
      const domain = (item.domain || '').toLowerCase();

      // Private core engine cluster isolation
      if (name.includes('gpu') || type.includes('bare-metal') || domain.includes('infra')) {
        return ['admin', 'infra_admin'].includes(normalizedRole);
      }

      // Private sandboxed isolation spaces
      if (name.includes('sandbox') || type.includes('isolated') || domain.includes('governance')) {
        return ['admin', 'infra_admin', 'developer', 'qa'].includes(normalizedRole);
      }

      return true;
    });
  }
}

/**
 * 4. AI REASONING VISIBILITY LAYER
 * Pre-processes prompt inputs, AI messages, or workspace memory states to purge restricted information.
 * Erases traces of private keys, overheating nodes, or governance bounds from lower-privileged chat threads.
 */
export class AIReasoningVisibilityLayer {
  private static regexFilters = [
    /VRAM|80GB|Bare-Metal GPU/gi,
    /Sandbox-[a-f0-9-]{12,}/gi,
    /GPU-DGX-0[1-9]/gi,
    /Credentials (Rotating|Compromised|Vault)/gi,
    /SSL Connector (?:https:\/\/[^\s]+)/gi,
    /API_KEY_[A-Z0-9_]+/gi
  ];

  /**
   * Scrubs prompts/responses to enforce strict context borders at the semantic layer
   */
  public static scrubReasoningContext(contextText: string, role: EnterpriseRole): string {
    if (role === 'super_admin') return contextText;

    const normalizedRole = String(role).toLowerCase() as EnterpriseRole;
    let scrubbed = contextText;

    // Standard Users must not receive hints of restricted names or topologies
    if (!['admin', 'infra_admin'].includes(normalizedRole)) {
      AIReasoningVisibilityLayer.regexFilters.forEach(reg => {
        scrubbed = scrubbed.replace(reg, '[FILTERED_BY_GOVERNANCE]');
      });

      // Simple keywords replacing
      scrubbed = scrubbed
        .replace(/Bare-metal/g, 'Standard Environment')
        .replace(/GPU DGX/g, 'Standard Cluster')
        .replace(/RTX/g, 'Standard Core');
    }

    return scrubbed;
  }
}

/**
 * 5. CONTEXT BOUNDARY RESOLVER
 * Ensures multi-workspace boundaries are respected during message flow.
 */
export class ContextBoundaryResolver {
  /**
   * Checks if an event crossing a boundary is authorized
   */
  public static canCrossBoundary(
    sourceWorkspaceId: string,
    targetWorkspaceId: string,
    role: EnterpriseRole
  ): boolean {
    if (role === 'super_admin') return true;

    // Crossing into core bare-metal GPU from sandbox is forbidden for lower privilege roles
    if (targetWorkspaceId === 'ws-infra' && sourceWorkspaceId !== 'ws-infra') {
      return ['admin', 'infra_admin'].includes(role);
    }

    return true;
  }
}

/**
 * 6. RUNTIME VISIBILITY CONTEXT & PROVIDER
 * React Context wrapping the system to distribute real-time role state
 */
export interface RuntimeVisibilityConfig {
  activeRole: EnterpriseRole;
  activeWorkspace: string;
  auditLogs: GovernanceAuditLog[];
}

interface RuntimeVisibilityContextProps {
  config: RuntimeVisibilityConfig;
  setRoleOverride: (role: EnterpriseRole) => void;
  setWorkspaceOverride: (workspace: string) => void;
  isAllowed: (featureId: string) => boolean;
  filterTelemetry: (logs: ObservabilityLog[]) => ObservabilityLog[];
  filterActivities: (acts: ActivityLog[]) => ActivityLog[];
  clearLogs: () => void;
}

const RuntimeVisibilityContext = createContext<RuntimeVisibilityContextProps | undefined>(undefined);

export const RuntimeVisibilityProvider: React.FC<{
  initialRole: EnterpriseRole;
  initialWorkspace: string;
  children: React.ReactNode;
}> = ({ initialRole, initialWorkspace, children }) => {
  const [activeRole, setActiveRole] = useState<EnterpriseRole>(initialRole);
  const [activeWorkspace, setActiveWorkspace] = useState<string>(initialWorkspace);
  const [auditLogs, setAuditLogs] = useState<GovernanceAuditLog[]>([]);

  useEffect(() => {
    setActiveRole(initialRole);
  }, [initialRole]);

  useEffect(() => {
    setActiveWorkspace(initialWorkspace);
  }, [initialWorkspace]);

  useEffect(() => {
    const handleUpdate = () => {
      setAuditLogs([...ScopedNotificationRouter.getInstance().getAuditLogs()]);
    };
    // Polling simulation or observer can trigger lists update
    const timer = setInterval(handleUpdate, 1500);
    return () => clearInterval(timer);
  }, []);

  const setRoleOverride = (role: EnterpriseRole) => {
    setActiveRole(role);
  };

  const setWorkspaceOverride = (workspaceOrId: string) => {
    setActiveWorkspace(workspaceOrId);
  };

  const isAllowed = (featureId: string): boolean => {
    return VisibilityPolicyEngine.getInstance().isFeatureVisible(featureId, activeRole);
  };

  const filterTelemetry = (logs: ObservabilityLog[]): ObservabilityLog[] => {
    return PermissionAwareTelemetryFilter.getInstance().filterLogs(logs, activeRole);
  };

  const filterActivities = (acts: ActivityLog[]): ActivityLog[] => {
    return PermissionAwareTelemetryFilter.getInstance().filterActivities(acts, activeRole);
  };

  const clearLogs = () => {
    ScopedNotificationRouter.getInstance().clearAuditLogs();
    setAuditLogs([]);
  };

  return (
    <RuntimeVisibilityContext.Provider
      value={{
        config: { activeRole, activeWorkspace, auditLogs },
        setRoleOverride,
        setWorkspaceOverride,
        isAllowed,
        filterTelemetry,
        filterActivities,
        clearLogs
      }}
    >
      {children}
    </RuntimeVisibilityContext.Provider>
  );
};

export const useRuntimeVisibility = () => {
  const context = useContext(RuntimeVisibilityContext);
  if (!context) {
    throw new Error('useRuntimeVisibility must be used within RuntimeVisibilityProvider');
  }
  return context;
};
