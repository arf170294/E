import { supabase } from '../../lib/supabase';

export class AuditService {
  async log(userId: string, action: string, entityType: string, entityId: string, details: any = {}) {
    const { error } = await supabase.from('audit_logs').insert({
      user_id: userId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      details,
      timestamp: new Date().toISOString(),
    });
    
    if (error) {
      console.error('[AuditService] Failed to log action:', error);
    }
  }

  async listLogs(filters: { userId?: string; action?: string; limit?: number } = {}) {
    let query = supabase.from('audit_logs').select('*').order('timestamp', { ascending: false });
    
    if (filters.userId) query = query.eq('user_id', filters.userId);
    if (filters.action) query = query.eq('action', filters.action);
    if (filters.limit) query = query.limit(filters.limit);
    
    const { data, error } = await query;
    return { data, error };
  }
}

export const auditService = new AuditService();
