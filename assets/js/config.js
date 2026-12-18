/**
 * Konfigurasi Supabase Client untuk SAHABAT OPD
 * Ganti SUPABASE_URL dan SUPABASE_ANON_KEY dengan kredensial proyek Supabase Anda.
 */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

export const SUPABASE_URL = 'https://YOUR_PROJECT_ID.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
export const STORAGE_BUCKET = 'media';

/**
 * Mengecek apakah kredensial Supabase sudah diisi.
 * Jika belum, aplikasi akan menggunakan data dummy fallback secara otomatis.
 */
export function isSupabaseConfigured() {
  return (
    Boolean(SUPABASE_URL) &&
    Boolean(SUPABASE_ANON_KEY) &&
    !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE_ANON_KEY')
  );
}

export const supabase = isSupabaseConfigured()
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

