import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export class SessionService {
  onAuthStateChange(callback: (event: string, session: any) => void) {
    if (!isSupabaseConfigured) return { data: { subscription: { unsubscribe: () => {} } } } as any;
    return supabase.auth.onAuthStateChange((event, session) => {
      callback(event, session);
    });
  }

  async getSession() {
    if (!isSupabaseConfigured) return { data: { session: null }, error: null };
    return await supabase.auth.getSession();
  }

  async refreshSession() {
    if (!isSupabaseConfigured) return { data: { session: null }, error: null };
    return await supabase.auth.refreshSession();
  }
}

export const sessionService = new SessionService();
