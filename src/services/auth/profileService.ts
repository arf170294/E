import { supabase } from '../../lib/supabase';
import { User, UserRole } from '../../types';
import { auditService } from './auditService';
import { authService } from './authService';

export class ProfileService {
  async updateProfile(profileId: string, updates: Partial<User>) {
    const requester = authService.getCurrentUser();
    if (!requester) throw new Error('Unauthorized');

    // RBAC Permissions Check
    const isSelf = requester.id === profileId;
    const isAdmin = requester.role === 'admin' || requester.role === 'super_admin';
    const currentProfile = await this.getProfile(profileId);

    if (!currentProfile) throw new Error('Profile not found');

    // Rule: Developer/Reviewer cannot edit their own email/full_name
    const isRestrictedRole = currentProfile.role === 'developer' || currentProfile.role === 'reviewer';
    
    if (!isAdmin && isSelf && isRestrictedRole) {
      if (updates.email || updates.name) {
        throw new Error('Forbidden: Developers and Reviewers cannot update their email or name. Please contact an admin.');
      }
    }

    if (!isAdmin && !isSelf) {
      throw new Error('Forbidden: You can only update your own profile.');
    }

    const dbUpdates: any = {
      updated_at: new Date().toISOString(),
    };

    if (updates.name) dbUpdates.full_name = updates.name;
    if (updates.avatar) dbUpdates.avatar_url = updates.avatar;
    if (updates.email && (isAdmin || (isSelf && currentProfile.role === 'public_user'))) {
      dbUpdates.email = updates.email;
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(dbUpdates)
      .eq('id', profileId)
      .select()
      .single();

    if (!error) {
      await auditService.log(requester.id, 'Update Profile', 'Profile', profileId, { updates: dbUpdates });
    }

    return { data, error };
  }

  async getProfile(id: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single();
    return data;
  }

  async setRole(userId: string, role: UserRole) {
    const requester = authService.getCurrentUser();
    if (!requester || (requester.role !== 'admin' && requester.role !== 'super_admin')) {
      throw new Error('Forbidden: Only admins can change roles.');
    }

    const { error } = await supabase
      .from('profiles')
      .update({ role, updated_at: new Date().toISOString() })
      .eq('id', userId);

    if (!error) {
      await auditService.log(requester.id, 'Change Role', 'Profile', userId, { newRole: role });
    }

    return { error };
  }
}

export const profileService = new ProfileService();
