/**
 * Modul Pencatatan Aktivitas (visit_logs) SAHABAT OPD
 */
import { supabase, isSupabaseConfigured } from './config.js';
import { getSession } from './auth.js';

/**
 * Mencatat kunjungan halaman atau klik materi ke tabel visit_logs.
 * Aman dipanggil meski Supabase belum dikonfigurasi (no-op).
 */
export async function trackVisit(halaman, keterangan = null) {
  if (!isSupabaseConfigured()) return;
  try {
    const session = await getSession();
    const payload = {
      user_id: session?.user?.id ?? null,
      halaman,
      keterangan
    };
    await supabase.from('visit_logs').insert([payload]);
  } catch (err) {
    console.warn('Gagal mencatat visit_logs:', err?.message || err);
  }
}

