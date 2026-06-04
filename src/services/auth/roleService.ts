import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { UserRole, Permission } from '../../types/auth';

export class RoleService {
  async getUserRole(userId: string): Promise<UserRole | null> {
    if (!isSupabaseConfigured) return 'public_user';
    const { data, error } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return data.role as UserRole;
  }

  async setUserRole(userId: string, role: UserRole) {
    if (!isSupabaseConfigured) return { error: null };
    const { error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', userId);

    return { error };
  }

  hasPermission(role: UserRole, permission: Permission): boolean {
    const roleHierarchy: Record<UserRole, number> = {
      'super_admin': 100,
      'admin': 80,
      'infra_admin': 80,
      'developer': 60,
      'reviewer': 40,
      'qa': 45,
      'designer': 45,
      'client': 20,
      'public_user': 20,
      'system_agent': 10,
    };

    // simplified check for demo
    if (role === 'super_admin' || role === 'admin') return true;
    
    if (role === 'developer') {
      const devAllowed: Permission[] = [
        'repo:read', 'repo:write', 'upload:create', 'runtime:use', 
        'workflow:execute', 'commit:push', 'merge:request', 'deploy:execute'
      ];
      return devAllowed.includes(permission);
    }

    return false;
  }
}

export const roleService = new RoleService();
