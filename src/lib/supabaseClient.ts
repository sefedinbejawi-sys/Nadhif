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

export type MunicipalityRole = 'reception' | 'cleanliness_manager' | 'field_manager' | 'municipality_manager' | 'system_admin';

export const MUNICIPALITY_ROLES: MunicipalityRole[] = [
  'reception',
  'cleanliness_manager',
  'field_manager',
  'municipality_manager',
  'system_admin',
];

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase غير مهيأ. أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY قبل تنفيذ العملية.');
  }
  return supabase;
}

export async function signInMunicipality(email: string, password: string) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`تعذر تسجيل الدخول: ${error.message}`);
  if (!data.session) throw new Error('لم يتم إنشاء جلسة إدارية صالحة.');

  const { data: role, error: roleError } = await client.rpc('current_role');
  if (roleError) {
    await client.auth.signOut();
    throw new Error(`تعذر التحقق من صلاحية الحساب: ${roleError.message}`);
  }
  if (!MUNICIPALITY_ROLES.includes(role as MunicipalityRole)) {
    await client.auth.signOut();
    throw new Error('هذا الحساب لا يملك دوراً بلدياً مصرحاً له بالدخول إلى لوحة الإدارة.');
  }
  return { session: data.session, role: role as MunicipalityRole };
}

export function getStorageStatus(): SupabaseConfigStatus {
  return {
    isConfigured: Boolean(supabase),
    url: url || undefined,
    storageMode: supabase ? 'live_supabase' : 'unconfigured',
  };
}
