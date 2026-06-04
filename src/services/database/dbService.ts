import { supabase } from '../../lib/supabase';
import { PostgrestResponse } from '@supabase/supabase-js';

export class DbService {
  async getOne<T>(table: string, id: string): Promise<{ data: T | null; error: any }> {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('id', id)
      .single();
    
    return { data, error };
  }

  async getAll<T>(table: string, query?: (q: any) => any): Promise<{ data: T[] | null; error: any }> {
    let q = supabase.from(table).select('*');
    if (query) q = query(q);
    
    const { data, error } = await q;
    return { data, error };
  }

  async insert<T>(table: string, payload: any): Promise<{ data: T | null; error: any }> {
    const { data, error } = await supabase
      .from(table)
      .insert(payload)
      .select()
      .single();
    
    return { data, error };
  }

  async update<T>(table: string, id: string, payload: any): Promise<{ data: T | null; error: any }> {
    const { data, error } = await supabase
      .from(table)
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    
    return { data, error };
  }

  async delete(table: string, id: string): Promise<{ error: any }> {
    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', id);
    
    return { error };
  }

  async upsert<T>(table: string, payload: any): Promise<{ data: T | null; error: any }> {
    const { data, error } = await supabase
      .from(table)
      .upsert(payload)
      .select()
      .single();
    
    return { data, error };
  }
}

export const dbService = new DbService();
