/**
 * Supabase client connector and mockable storage adapter.
 * For local testing and demo, automatically falls back to localStorage.
 * To activate live Supabase: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.
 */

export const isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
);

export interface SupabaseConfigStatus {
  isConfigured: boolean;
  url?: string;
  storageMode: 'localStorage_demo' | 'live_supabase';
}

export function getStorageStatus(): SupabaseConfigStatus {
  return {
    isConfigured: isSupabaseConfigured,
    url: import.meta.env.VITE_SUPABASE_URL || undefined,
    storageMode: isSupabaseConfigured ? 'live_supabase' : 'localStorage_demo',
  };
}
