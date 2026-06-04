/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserRole } from '../../types';
import { configService } from '../../services/configService';
import { domainValidationService } from '../../services/domainValidationService';
import { RoleAuthorityProvider } from '../../security/RoleAuthorityProvider';

/**
 * Roles supported under the EDYA Enterprise Visibility Framework
 */
export type EnterpriseRole = UserRole | 'infra_admin' | 'designer' | 'qa' | 'client';

/**
 * Structural definition for a protected navigational feature/panel
 */
export interface NavigationItem {
  id: string;
  label: string;
  icon: any;
  shortcut?: string;
  badge?: number;
}

/**
 * 1. VISIBILITY POLICY ENGINE
 * Centralized governance module checking visibility permissions dynamically.
 * Standardizes whether structural layouts, keys, or telemetry components are visible.
 */
export class VisibilityPolicyEngine {
  private static instance: VisibilityPolicyEngine;

  private constructor() {}

  public static getInstance(): VisibilityPolicyEngine {
    if (!VisibilityPolicyEngine.instance) {
      VisibilityPolicyEngine.instance = new VisibilityPolicyEngine();
    }
    return VisibilityPolicyEngine.instance;
  }

  /**
   * Internal EDYA Hub Access verification integrating staff/domain checks
   */
  private validateEDYAHubAccess(role: EnterpriseRole, email?: string): boolean {
    const normalizedRole = String(role).toLowerCase();
    
    // 1. Authenticated role check
    const allowedRoles = ['super_admin', 'admin', 'developer', 'reviewer', 'infra_admin', 'designer', 'qa', 'system_user'];
    const hasRoleAuth = allowedRoles.includes(normalizedRole);
    if (!hasRoleAuth) return false;

    // 2. Organisation scope check
    const emailDomain = email ? email.split('@')[1]?.toLowerCase() : '';
    const isInternalOrg = ['edya.ai', 'wozeq.com', 'external.com'].includes(emailDomain) || 
                          email === 'wozeq.recaptcha@gmail.com' || 
                          email === 'super@edya.ai';

    // If they are an internal org staff member with an authorised role, they ALWAYS bypass environmental restrictions across all previews.
    const isDev = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV;
    const isPublicRuntime = configService ? configService.isPublicRuntime : false;
    const isAuthorizedStaffInstance = hasRoleAuth && (isInternalOrg || isDev || !isPublicRuntime);

    // Ensure EDYA Hub features are permitted in this environment, unless bypassed by authorized staff
    if (!isAuthorizedStaffInstance && configService && !configService.isEdyaHubFeatureAllowed()) {
      return false;
    }

    // 3. Comparison with system domains via validation service matching rules
    const domainCheck = domainValidationService ? domainValidationService.validateConnectionDomain(normalizedRole as any, email || '') : { isValid: true };
    const hasDomainPermission = domainCheck.isValid || isInternalOrg || isDev || !isPublicRuntime;

    // 4. Runtime authority level
    const authorityLevels: Record<string, number> = {
      super_admin: 4,
      admin: 3,
      infra_admin: 3,
      developer: 2,
      reviewer: 1,
      qa: 1,
      designer: 1,
      system_user: 2,
      client: 0,
      system_agent: 0,
      public_user: 0
    };
    const authorityLevel = authorityLevels[normalizedRole] || 0;
    const hasRuntimeAuthority = authorityLevel >= 1; // Minimally reviewer level

    return hasRoleAuth && (isInternalOrg || isDev || !isPublicRuntime) && hasDomainPermission && hasRuntimeAuthority;
  }

  /**
   * Rule-based visibility validator
   * UX Governance layer (NOT security substitution) to hide unauthorized features entirely
   */
  public isFeatureVisible(featureId: string, role: EnterpriseRole, extraContext?: any): boolean {
    const userToResolve = extraContext?.user || { role } as any;
    const authoritativeRole = RoleAuthorityProvider.getInstance().getRole(userToResolve) as EnterpriseRole;
    
    // 1. Super Admins always see everything
    const normalizedRole = String(authoritativeRole).toLowerCase() as EnterpriseRole;
    if (normalizedRole === 'super_admin') {
      return true;
    }

    const email = extraContext?.email;

    switch (featureId) {
      // Main Top-level View Routing
      case 'view_builder':
        // EDYA Engine MUST remain DEFAULT + ACCESSIBLE for ALL users including:
        // public users, guests, reviewers, developers. Do NOT hide EDYA Engine again.
        return true; 
      
      case 'view_edya_maintenance':
        // Workspace maintenance is accessible to all users so they can perform workspace-local cleanups/diagnostics
        return true; 
      
      case 'view_edya_hub':
        // If they are public_user or client, they do NOT see the hub at all
        if (['client', 'public_user'].includes(normalizedRole)) {
          return false;
        }
        return this.validateEDYAHubAccess(role, email);

      case 'view_teamchat':
        return !['public_user', 'client'].includes(normalizedRole);

      case 'view_projects':
        return true; // Visible to everyone

      case 'view_settings':
        return true; // Profile & global parameters visible

      case 'view_activity':
        return !['public_user', 'client'].includes(normalizedRole);

      case 'view_onboarding':
      case 'view_feedback_management':
      case 'view_notifications_full':
        return true;

      // EDYA Hub Side-Panels Visibility Rules
      case 'hub_panel_workforce':
        if (['client', 'public_user'].includes(normalizedRole)) return false;
        if (!['admin', 'infra_admin', 'super_admin'].includes(normalizedRole)) {
          if (!['developer', 'reviewer', 'designer'].includes(normalizedRole)) {
            return false;
          }
        }
        return this.validateEDYAHubAccess(role, email);

      case 'hub_panel_operations':
        if (['client', 'public_user'].includes(normalizedRole)) return false;
        if (!['admin', 'infra_admin', 'super_admin'].includes(normalizedRole)) {
          if (!['developer', 'reviewer', 'qa'].includes(normalizedRole)) {
            return false;
          }
        }
        return this.validateEDYAHubAccess(role, email);

      case 'hub_panel_edya_core':
      case 'hub_panel_infra_control':
      case 'hub_panel_governance':
      case 'hub_panel_admin_panel':
      case 'workspace_users_tab':
        // "Developers MUST NOT see: Infrastructure & Keys, governance root controls, provider vaults, infra runtime controls, emergency controls, topology governance, root runtime policies."
        // Restricted to system administrators and infrastructure administrators
        return ['admin', 'infra_admin'].includes(normalizedRole) && this.validateEDYAHubAccess(role, email);

      case 'hub_panel_runtime':
        if (['client', 'public_user'].includes(normalizedRole)) return false;
        return ['super_admin', 'admin', 'infra_admin', 'developer', 'reviewer', 'system_user'].includes(normalizedRole) && this.validateEDYAHubAccess(role, email);

      case 'hub_panel_prompts':
        if (['client', 'public_user'].includes(normalizedRole)) return false;
        return ['developer', 'reviewer', 'admin', 'infra_admin', 'qa'].includes(normalizedRole) && this.validateEDYAHubAccess(role, email);

      case 'hub_panel_skill_studio':
        if (['client', 'public_user'].includes(normalizedRole)) return false;
        return ['developer', 'reviewer', 'admin', 'infra_admin'].includes(normalizedRole) && this.validateEDYAHubAccess(role, email);

      // Embedded Specific Features/Controls Hiding
      case 'finance_controls':
      case 'budget_editor':
      case 'runtime_economics':
        return false; // strictly super_admin (which is handled in early return)

      case 'keys_secrets':
      case 'provider_vault':
      case 'emergency_controls':
      case 'topology_governance':
      case 'root_runtime_policies':
      case 'infra_runtime_controls':
        return ['admin', 'infra_admin'].includes(normalizedRole);

      case 'deployment_execution_tools':
      case 'infrastructure_mutation':
        return ['admin', 'infra_admin'].includes(normalizedRole);

      case 'sandbox_creation':
      case 'sandbox_termination':
        return ['admin', 'infra_admin', 'developer', 'qa'].includes(normalizedRole);

      case 'telemetry_controls':
        return ['admin', 'infra_admin', 'qa'].includes(normalizedRole);

      case 'runtime_topology_tools':
        return ['admin', 'infra_admin', 'qa'].includes(normalizedRole);

      case 'chat-diagnostics':
        return ['super_admin', 'admin', 'system_user', 'developer', 'reviewer', 'infra_admin'].includes(normalizedRole);

      default:
        return true;
    }
  }

  /**
   * Centralized tab-level visibility validator
   */
  public isTabVisible(tabId: string, role: EnterpriseRole, extraContext?: any): boolean {
    const userToResolve = extraContext?.user || { role } as any;
    const authoritativeRole = RoleAuthorityProvider.getInstance().getRole(userToResolve) as EnterpriseRole;
    const normalizedRole = String(authoritativeRole).toLowerCase() as EnterpriseRole;

    // Super Admins always see all tabs
    if (normalizedRole === 'super_admin') {
      return true;
    }

    const isProjectSelected = !!extraContext?.selectedWorkforceProjectId;

    switch (tabId) {
      // Secrets, Keys, and Provider Vaults (Infrastructure & Keys)
      case 'secrets':
      case 'runtime-providers':
      case 'external-workspace':
        return ['admin', 'infra_admin'].includes(normalizedRole);

      case 'chat-diagnostics':
        return ['super_admin', 'admin', 'system_user', 'developer', 'reviewer', 'infra_admin'].includes(normalizedRole);

      // Governance root controls, root runtime policies
      case 'policies':
      case 'safeguards':
      case 'repo-policies':
        return ['admin', 'infra_admin'].includes(normalizedRole);

      // Topology governance & infra runtime controls
      case 'infrastructure':
      case 'internal-services':
      case 'runtime-assignments':
        return ['admin', 'infra_admin'].includes(normalizedRole);

      default:
        // Operational, workforce, or Skill Studio tabs are allowed for developer/reviewer
        if (normalizedRole === 'developer') {
          return [
            'overview', 'workforce-analytics', 'agents', 
            'coding', 'agent-assignments', 'communication', 'triggers',
            'simulations', 'refinements',
            'model-registry', 'workflow-templates', 'datasets', 'training',
            'sandbox-rules', 'runtime', 'tool-registry', 'orchestration',
            'workspaces', 'memory-systems', 'execution-queues', 'chat-diagnostics'
          ].includes(tabId);
        }
        if (normalizedRole === 'public_user') {
          return ['model-registry', 'sandbox-rules', 'workflow-templates'].includes(tabId);
        }

        // Contextual checks for other roles if no project is active
        if (!isProjectSelected && normalizedRole !== 'admin' && normalizedRole !== 'infra_admin') {
          // Hide engineering / infra operations entirely
          if (['coding', 'infrastructure', 'runtime'].includes(tabId)) {
            return false;
          }
        }

        return true;
    }
  }
}

/**
 * 2. ROLE-SCOPED NAVIGATION RESOLVER
 * Resolves list items statically and ensures structural layouts rebalance seamlessly.
 */
export class RoleScopedNavigationResolver {
  /**
   * Filter and rebalance main sidebar sections
   */
  public static resolveMainNavigation(
    baseNavigation: NavigationItem[],
    role: EnterpriseRole
  ): NavigationItem[] {
    const engine = VisibilityPolicyEngine.getInstance();
    return baseNavigation.filter(item => {
      if (item.id === 'edya_chat') {
        return engine.isFeatureVisible('view_edya_chat', role);
      }
      if (item.id === 'builder') {
        return engine.isFeatureVisible('view_builder', role);
      }
      if (item.id === 'projects') {
        return engine.isFeatureVisible('view_projects', role);
      }
      if (item.id === 'teamchat') {
        return engine.isFeatureVisible('view_teamchat', role);
      }
      if (item.id === 'edya_maintenance') {
        return engine.isFeatureVisible('view_edya_maintenance', role);
      }
      return true;
    });
  }

  /**
   * Filter and resolve active EDYA Hub sub-panels
   */
  public static resolveHubPanels(
    basePanels: { id: string; label: string; icon: any }[],
    role: EnterpriseRole
  ): { id: string; label: string; icon: any }[] {
    const engine = VisibilityPolicyEngine.getInstance();
    return basePanels.filter(panel => {
      const featureKey = `hub_panel_${panel.id}`;
      return engine.isFeatureVisible(featureKey, role);
    });
  }
}

/**
 * 3. PERMISSION-AWARE COMPONENT GUARD
 * React component that renders child components only if the current role meets the strict layout permissions.
 */
interface ComponentGuardProps {
  featureId: string;
  role: EnterpriseRole;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const PermissionAwareComponentGuard: React.FC<ComponentGuardProps> = ({
  featureId,
  role,
  children,
  fallback = null
}) => {
  const isVisible = VisibilityPolicyEngine.getInstance().isFeatureVisible(featureId, role);
  if (!isVisible) {
    return <>{fallback}</>;
  }
  return <>{children}</>;
};

/**
 * 4. WORKSPACE VISIBILITY RESOLVER
 * Ensures settings and sandboxes adapt to active workspace scoping and roles.
 */
export class WorkspaceVisibilityResolver {
  /**
   * Checks if specific settings pane or config tool is visible within workspace context
   */
  public static isWorkspaceControlVisible(
    workspaceId: string,
    controlId: string,
    role: EnterpriseRole
  ): boolean {
    const policy = VisibilityPolicyEngine.getInstance();
    
    // In restricted sandbox workspaces, hide infrastructure or key configurations for non-admins
    if ((workspaceId === 'ws-ops' || workspaceId === 'ws-infra') && controlId === 'keys_secrets') {
      return false;
    }

    return policy.isFeatureVisible(controlId, role);
  }
}
