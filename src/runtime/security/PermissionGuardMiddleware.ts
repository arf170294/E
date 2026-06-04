// EDYA Security Kernels - Permission & Active Authorization Guard
export type UserRole = 'super_admin' | 'admin' | 'developer' | 'reviewer' | 'public_user';

export interface UserContext {
  id: string;
  email: string;
  role: UserRole;
}

export type SecureOperation =
  | 'save_runtime_configuration'
  | 'trigger_hardware_outage'
  | 'force_node_rebalance'
  | 'configure_infra_secrets'
  | 'view_orchestration_dashboard'
  | 'run_local_model_discovery'
  | 'deploy_self_hosted_clones';

export class PermissionGuardMiddleware {
  private static instance: PermissionGuardMiddleware;

  static getInstance(): PermissionGuardMiddleware {
    if (!PermissionGuardMiddleware.instance) {
      PermissionGuardMiddleware.instance = new PermissionGuardMiddleware();
    }
    return PermissionGuardMiddleware.instance;
  }

  /**
   * Evaluates if a specified role possesses authority to invoke a secure engine operation.
   * Ensures Public Users can browse EDYA components but cannot edit.
   */
  hasAuthority(role: UserRole, operation: SecureOperation): boolean {
    switch (operation) {
      case 'view_orchestration_dashboard':
        // EDYA Engine remaining visible and accessible for ALL users
        return true;

      case 'run_local_model_discovery':
      case 'save_runtime_configuration':
        // Only developers and admins can adjust active weights and discover edge packages
        return ['super_admin', 'admin', 'developer'].includes(role);

      case 'trigger_hardware_outage':
      case 'force_node_rebalance':
      case 'configure_infra_secrets':
      case 'deploy_self_hosted_clones':
        // Critical overrides require absolute administrative status
        return ['super_admin', 'admin'].includes(role);

      default:
        return false;
    }
  }

  /**
   * Throws a structured alert error if user context fails validation.
   */
  enforceOperation(role: UserRole, operation: SecureOperation): void {
    const authorized = this.hasAuthority(role, operation);
    if (!authorized) {
      const errorMsg = `EDYA Security Rejection: Operation "${operation}" is restricted to privileged roles. Role "${role}" does not possess sufficient administrative authorization.`;
      
      // Post mock warning alert to document.body if running inside a browser environment
      if (typeof window !== 'undefined' && typeof document !== 'undefined') {
        const warning = document.createElement('div');
        warning.className = 'fixed top-4 left-1/2 -translate-x-1/2 bg-red-950 border-2 border-red-500 text-red-200 px-6 py-4 rounded-2xl text-xs font-bold shadow-2xl z-[1010] flex items-center gap-3 animate-bounce';
        warning.innerHTML = `
          <div class="w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center font-black">!</div>
          <div>
            <div class="font-black">RBAC CEILING VIOLATION</div>
            <div class="text-[10px] opacity-80 mt-0.5">${errorMsg}</div>
          </div>
        `;
        document.body.appendChild(warning);
        setTimeout(() => warning.remove(), 4500);
      }

      throw new Error(errorMsg);
    }
  }
}
