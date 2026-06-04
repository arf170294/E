import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase'; // We'll create this or use any

const safeEnv: any = (typeof import.meta !== 'undefined' && import.meta.env)
  ? import.meta.env
  : {
      DEV: process.env.NODE_ENV !== 'production',
      PROD: process.env.NODE_ENV === 'production',
      MODE: process.env.NODE_ENV || 'development',
      ...process.env
    };

const supabaseUrl = safeEnv.VITE_SUPABASE_URL;
const supabaseAnonKey = safeEnv.VITE_SUPABASE_ANON_KEY;

// Use placeholders if variables are missing to avoid immediate constructor crash
// Note: This still requires a valid URL format for createClient to not throw
// We'll export a boolean to allow services to check availability
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

export const supabase = createClient<any>(
  supabaseUrl || 'https://placeholder-project.supabase.co', 
  supabaseAnonKey || 'placeholder-key'
);

export type SupabaseClient = typeof supabase;
