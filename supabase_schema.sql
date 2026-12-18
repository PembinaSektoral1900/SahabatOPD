-- ============================================================================
-- SAHABAT OPD - Skema Database PostgreSQL & Kebijakan RLS (Supabase)
-- BPS Provinsi Kepulauan Bangka Belitung
-- Jalankan skrip ini di Supabase SQL Editor.
-- ============================================================================

-- Ekstensi UUID (biasanya sudah aktif di Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABEL PROFILES (Terhubung dengan auth.users)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  instansi TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'opd' CHECK (role IN ('admin', 'bps', 'opd')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Fungsi helper untuk mengecek apakah user saat ini adalah admin (SECURITY DEFINER agar tidak rekursif di RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- Trigger otomatis membuat baris di public.profiles saat user baru mendaftar di auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, instansi, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'instansi', 'OPD'),
    'opd'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 2. TABEL MATERI (Pembelajaran Mandiri)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.materi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  kategori TEXT NOT NULL,
  deskripsi TEXT NOT NULL DEFAULT '',
  thumbnail_url TEXT DEFAULT '',
  file_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. TABEL KEGIATAN (Arsip Kegiatan Multi-Tahun & Internalisasi)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.kegiatan (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  tahun INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM now())::INTEGER,
  jenis TEXT NOT NULL CHECK (jenis IN ('Pembinaan', 'Lokus Prioritas', 'Internalisasi')),
  tanggal DATE NOT NULL,
  lokasi TEXT,
  deskripsi TEXT NOT NULL DEFAULT '',
  foto_url TEXT DEFAULT '',
  links JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 4. TABEL BERITA
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.berita (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  ringkasan TEXT NOT NULL DEFAULT '',
  konten TEXT NOT NULL DEFAULT '',
  gambar_url TEXT DEFAULT '',
  tanggal_publikasi DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 5. TABEL ARMADA_SESSIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.armada_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kode_sesi TEXT NOT NULL,
  nama_opd TEXT NOT NULL,
  tanggal DATE NOT NULL,
  materi_url TEXT DEFAULT '',
  metadata_url TEXT DEFAULT '',
  feedback_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 6. TABEL VISIT_LOGS (Monitoring Penggunaan)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.visit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  halaman TEXT NOT NULL,
  keterangan TEXT,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_visit_logs_visited_at ON public.visit_logs (visited_at DESC);
CREATE INDEX IF NOT EXISTS idx_visit_logs_halaman ON public.visit_logs (halaman);
CREATE INDEX IF NOT EXISTS idx_kegiatan_tahun_jenis ON public.kegiatan (tahun, jenis);
CREATE INDEX IF NOT EXISTS idx_materi_kategori ON public.materi (kategori);

-- ============================================================================
-- 7. AKTIFKAN ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kegiatan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.berita ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.armada_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visit_logs ENABLE ROW LEVEL SECURITY;

-- Kebijakan PROFILES
DROP POLICY IF EXISTS "User dapat melihat profil sendiri atau admin lihat semua" ON public.profiles;
CREATE POLICY "User dapat melihat profil sendiri atau admin lihat semua"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "User dapat update profil sendiri (non-role) atau admin update semua" ON public.profiles;
CREATE POLICY "User dapat update profil sendiri (non-role) atau admin update semua"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() = id
      AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
    )
  );

DROP POLICY IF EXISTS "Admin dapat menghapus profil" ON public.profiles;
CREATE POLICY "Admin dapat menghapus profil"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- Kebijakan MATERI (Publik SELECT, Admin INSERT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Publik dapat membaca materi" ON public.materi;
CREATE POLICY "Publik dapat membaca materi"
  ON public.materi FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin dapat mengelola materi" ON public.materi;
CREATE POLICY "Admin dapat mengelola materi"
  ON public.materi FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Kebijakan KEGIATAN (Publik SELECT, Admin INSERT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Publik dapat membaca kegiatan" ON public.kegiatan;
CREATE POLICY "Publik dapat membaca kegiatan"
  ON public.kegiatan FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin dapat mengelola kegiatan" ON public.kegiatan;
CREATE POLICY "Admin dapat mengelola kegiatan"
  ON public.kegiatan FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Kebijakan BERITA (Publik SELECT, Admin INSERT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Publik dapat membaca berita" ON public.berita;
CREATE POLICY "Publik dapat membaca berita"
  ON public.berita FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin dapat mengelola berita" ON public.berita;
CREATE POLICY "Admin dapat mengelola berita"
  ON public.berita FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Kebijakan ARMADA_SESSIONS (Publik SELECT, Admin INSERT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Publik dapat membaca armada_sessions" ON public.armada_sessions;
CREATE POLICY "Publik dapat membaca armada_sessions"
  ON public.armada_sessions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin dapat mengelola armada_sessions" ON public.armada_sessions;
CREATE POLICY "Admin dapat mengelola armada_sessions"
  ON public.armada_sessions FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Kebijakan VISIT_LOGS (Semua pengunjung dapat INSERT, hanya Admin dapat SELECT)
DROP POLICY IF EXISTS "Semua pengunjung dapat mencatat visit_logs" ON public.visit_logs;
CREATE POLICY "Semua pengunjung dapat mencatat visit_logs"
  ON public.visit_logs FOR INSERT
  WITH CHECK (user_id IS NULL OR user_id = auth.uid());

DROP POLICY IF EXISTS "Hanya admin yang dapat membaca visit_logs" ON public.visit_logs;
CREATE POLICY "Hanya admin yang dapat membaca visit_logs"
  ON public.visit_logs FOR SELECT
  USING (public.is_admin());

-- ============================================================================
-- 8. STORAGE BUCKET 'media' (Untuk Thumbnail & Foto Dokumentasi WebP)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true,
  2097152, -- Maksimal 2 MB per file
  ARRAY['image/webp', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Publik dapat melihat file di bucket media" ON storage.objects;
CREATE POLICY "Publik dapat melihat file di bucket media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

DROP POLICY IF EXISTS "Admin dapat mengunggah file ke bucket media" ON storage.objects;
CREATE POLICY "Admin dapat mengunggah file ke bucket media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin dapat mengubah file di bucket media" ON storage.objects;
CREATE POLICY "Admin dapat mengubah file di bucket media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'media' AND public.is_admin())
  WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin dapat menghapus file di bucket media" ON storage.objects;
CREATE POLICY "Admin dapat menghapus file di bucket media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'media' AND public.is_admin());

