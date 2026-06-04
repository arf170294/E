import { User, UserRole, Permission, AccessAuditLog, PermissionGrant } from "../types";

/**
 * EDYA Permission Service
 * Implements hardened RBAC and permission isolation.
 */
export class EDYAPermissionService {
  private readonly ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
    public_user: ['repo:read', 'upload:create', 'runtime:use', 'url:fetch'],
    developer: [
      'repo:read', 'repo:write', 'repo:import', 'upload:create', 'upload:execute', 
      'runtime:use', 'workflow:execute', 'commit:push', 'merge:request', 'url:fetch',
      'config:read'
    ],
    reviewer: [
      'repo:read', 'approval:grant', 'merge:approve', 'audit:read', 'config:read'
    ],
    admin: [
      'repo:read', 'repo:write', 'repo:admin', 'repo:import', 'upload:create', 'upload:execute',
      'upload:delete', 'runtime:use', 'runtime:admin', 'workflow:execute',
      'workflow:admin', 'approval:grant', 'approval:manage', 'commit:push',
      'merge:request', 'merge:approve', 'deploy:execute', 'infra:read',
      'infra:write', 'secret:read', 'config:read', 'audit:read', 'url:fetch'
    ],
    super_admin: [
      'repo:read', 'repo:write', 'repo:admin', 'repo:import', 'upload:create', 'upload:execute',
      'upload:delete', 'runtime:use', 'runtime:admin', 'workflow:execute',
      'workflow:admin', 'approval:grant', 'approval:manage', 'commit:push',
      'merge:request', 'merge:approve', 'deploy:execute', 'deploy:admin',
      'infra:read', 'infra:write', 'secret:read', 'secret:manage', 'config:read',
      'config:write', 'audit:read', 'url:fetch'
    ],
    infra_admin: [
      'repo:read', 'upload:create', 'runtime:use', 'runtime:admin', 'workflow:execute',
      'infra:read', 'infra:write', 'secret:read', 'secret:manage', 'config:read', 'audit:read'
    ],
    qa: [
      'repo:read', 'repo:write', 'upload:create', 'upload:execute', 'runtime:use', 
      'workflow:execute', 'config:read', 'audit:read'
    ],
    designer: [
      'repo:read', 'upload:create', 'runtime:use', 'config:read'
    ],
    client: [
      'repo:read', 'runtime:use', 'config:read'
    ],
    system_agent: [
      'repo:read', 'repo:write', 'repo:import', 'upload:create', 'runtime:use', 
      'workflow:execute', 'commit:push', 'audit:read'
    ]
  };

  /**
   * Checks if a user has a specific permission.
   */
  hasPermission(user: User, permission: Permission, resourceId?: string): boolean {
    // SECURITY PRINCIPLE: Agents must NOT inherit admin privileges
    if (user.role === 'system_agent' && this.isAdminPermission(permission)) {
      this.logAccess(user, permission, 'denied', resourceId, "Access Denied: Agents are prohibited from performing administrative/governance actions.");
      return false;
    }

    // SECURITY PRINCIPLE: Public users cannot access secrets or infra
    if (user.role === 'public_user' && (permission.startsWith('secret:') || permission.startsWith('infra:'))) {
        this.logAccess(user, permission, 'denied', resourceId, "Access Denied: Public users are prohibited from accessing infrastructure or secrets.");
        return false;
    }

    // Role-based check
    const permissions = this.ROLE_PERMISSIONS[user.role] || [];
    let allowed = permissions.includes(permission);

    // Individual grants check (Override/Extension)
    if (!allowed && user.permissions) {
      allowed = user.permissions.some(p => p.permission === permission && (!p.resourceId || p.resourceId === resourceId));
    }

    // Super Admin override (except for explicit security denials if we had any more)
    if (user.role === 'super_admin') allowed = true;

    if (!allowed) {
      this.logAccess(user, permission, 'denied', resourceId);
    } else {
      this.logAccess(user, permission, 'allowed', resourceId);
    }

    return allowed;
  }

  isAdminPermission(permission: Permission): boolean {
    const adminActions = ['admin', 'manage', 'config:write', 'deploy:admin', 'infra:write', 'secret:manage'];
    return adminActions.some(action => permission.includes(action));
  }

  /**
   * Checks if user has one of the specified roles
   */
  hasRole(user: User, roles: UserRole | UserRole[]): boolean {
    const roleList = Array.isArray(roles) ? roles : [roles];
    return roleList.includes(user.role);
  }

  /**
   * Checks if a user is permitted to see the Git integration visual indicators.
   * Centralized evaluation prevents hardcoded UI checks and supports specific system roles.
   */
  canAccessGit(user: User): boolean {
    if (!user) return false;
    const allowedRoles: string[] = [
      'super_admin',
      'admin',
      'developer',
      'reviewer',
      'system_user',
      'public_user'
    ];
    return allowedRoles.includes(user.role);
  }

  private logAccess(user: User, permission: Permission, status: 'allowed' | 'denied', resourceId?: string, error?: string) {
    const auditLog: AccessAuditLog = {
      id: `access_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      userId: user.id,
      userName: user.name,
      action: permission,
      resourceId,
      resourceType: permission.split(':')[0],
      status,
      errorDetails: error,
      role: user.role
    };

    // Emit to system console for observability (Reuse existing pattern)
    if (status === 'denied') {
      console.warn(`[EDYA-RBAC] ACCESS DENIED: ${user.name} (${user.role}) attempted ${permission}${resourceId ? ` on ${resourceId}` : ''}. ${error || ''}`);
    } else {
      // Periodic logging for success could be added here
    }
  }

  /**
   * Validates if a role can assign another role (Governance)
   */
  canAssignRole(assigner: User, targetRole: UserRole): boolean {
    if (assigner.role === 'super_admin') return true;
    if (assigner.role === 'admin') {
      // Admins cannot assign Super Admin
      return targetRole !== 'super_admin';
    }
    return false;
  }

  /**
   * Standardized permission gate for components
   */
  getAccessScope(user: User, resourceType: string): 'none' | 'read' | 'write' | 'admin' {
    if (user.role === 'super_admin') return 'admin';
    
    const readPerm = `${resourceType}:read` as Permission;
    const writePerm = `${resourceType}:write` as Permission;
    const adminPerm = `${resourceType}:admin` as Permission;

    if (this.hasPermission(user, adminPerm)) return 'admin';
    if (this.hasPermission(user, writePerm)) return 'write';
    if (this.hasPermission(user, readPerm)) return 'read';
    
    return 'none';
  }
}

export const permissionService = new EDYAPermissionService();
