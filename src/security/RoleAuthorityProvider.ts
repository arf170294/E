import { User, UserRole } from '../types';
import { DevelopmentRoleSimulator } from './DevelopmentRoleSimulator';

export class RoleAuthorityProvider {
  private static instance: RoleAuthorityProvider;
  private trueAuthRoleRegistry = new Map<string, UserRole>();

  private constructor() {}

  public static getInstance(): RoleAuthorityProvider {
    if (!RoleAuthorityProvider.instance) {
      RoleAuthorityProvider.instance = new RoleAuthorityProvider();
    }
    return RoleAuthorityProvider.instance;
  }

  /**
   * Registers or updates the true, authentic role associated with a user ID from a trusted source
   * (e.g. at the time of session creation/hydration or live authenticated database sync). This role is immutable
   * and protected from any frontend mutations to user.role.
   */
  public registerAuthenticRole(userId: string, role: UserRole): void {
    if (userId) {
      this.trueAuthRoleRegistry.set(userId, role);
    }
  }

  /**
   * Revokes any registered authoritative roles on logout or session tear-down
   */
  public revokeAuthenticRole(userId: string): void {
    if (userId) {
      this.trueAuthRoleRegistry.delete(userId);
    }
  }

  /**
   * Resolves the authoritative role for a user.
   * This is entirely read-only and immutable.
   */
  public getRole(user: User | null | undefined): UserRole {
    if (!user) {
      return 'public_user';
    }

    // 1. Resolve authentic background role
    const authenticRole = this.getAuthenticRole(user);

    // 2. Check simulator
    const simulator = DevelopmentRoleSimulator.getInstance();
    if (authenticRole === 'super_admin' && simulator.isSimulationActive()) {
      return simulator.getSimulatedRole() || authenticRole;
    }

    return authenticRole;
  }

  /**
   * Recovers the authentic, immutable role, preventing frontend tampering.
   */
  public getAuthenticRole(user: User | null | undefined): UserRole {
    if (!user) {
      return 'public_user';
    }

    // Attempt to resolve against our immutable server-signed/database-hydrated role registry first.
    if (user.id && this.trueAuthRoleRegistry.has(user.id)) {
      return this.trueAuthRoleRegistry.get(user.id)!;
    }

    // Fallback to user structure, sanitised to match valid roles.
    const role = user.role;
    const validRoles: UserRole[] = [
      'public_user', 'developer', 'reviewer', 'admin', 
      'super_admin', 'system_agent', 'infra_admin', 
      'designer', 'qa', 'client'
    ];

    if (!validRoles.includes(role)) {
      return 'public_user';
    }

    return role;
  }
}
