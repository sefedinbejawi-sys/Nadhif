import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url!, anonKey!, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
      realtime: { params: { eventsPerSecond: 10 } },
    })
  : null;

export interface SupabaseConfigStatus {
  isConfigured: boolean;
  url?: string;
  storageMode: 'unconfigured' | 'live_supabase';
}

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase غير مهيأ. أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY قبل تنفيذ العملية.');
  }
  return supabase;
}

export function getStorageStatus(): SupabaseConfigStatus {
  return {
    isConfigured: Boolean(supabase),
    url: url || undefined,
    storageMode: supabase ? 'live_supabase' : 'unconfigured',
  };
}
