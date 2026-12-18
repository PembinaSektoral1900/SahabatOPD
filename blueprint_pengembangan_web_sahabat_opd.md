# PROJECT_PLAN.md — Migrasi Website SAHABAT OPD

Dokumen ini adalah *blueprint* teknis dan fungsional untuk membangun ulang portal **SAHABAT OPD** (Sistem Akselerasi dan Harmonisasi Pembinaan Statistik Sektoral Organisasi Perangkat Daerah — BPS Provinsi Kepulauan Bangka Belitung) dari Canva Site menjadi aplikasi web modern, ringan, gratis, dan dapat diakses publik tanpa VPN.

---

## 1. Tech Stack & Arsitektur
**PENTING:** Proyek ini **tidak menggunakan backend PHP/Laravel/Node.js server** agar dapat di-host secara gratis dan statis di GitHub Pages / Cloudflare Pages.

- **Frontend:** HTML5, CSS3, Bootstrap 5 (via CDN), Bootstrap Icons (via CDN).
- **Logika / Interaksi:** Vanilla JavaScript (ES Modules).
- **Backend-as-a-Service (BaaS):** **Supabase** (`@supabase/supabase-js` v2 via CDN).
  - **Database:** PostgreSQL (Supabase Free Tier).
  - **Auth:** Supabase Auth (Email + Password) dengan manajemen *role*.
  - **Storage:** Supabase Storage (khusus *thumbnail* dan foto dokumentasi WebP terkompresi).
- **Hybrid Storage untuk File Besar:** PDF materi berat, undangan bertanda tangan, dan rekaman video **tidak di-upload ke Supabase Storage**. Cukup simpan URL Google Drive atau link/embed YouTube di kolom database.
- **Hosting:** GitHub Pages atau Cloudflare Pages.

---

## 2. Role & Hak Akses Pengguna
1. **Publik (Tanpa Login):**
   - Dapat mengakses halaman Beranda, melihat informasi umum, *timeline* 2026, daftar layanan daring (ROMANTIK, INDAH, SIRUSA, SPESIAL), serta daftar berita.
   - Akses halaman tertentu (seperti mengunduh materi penuh atau internalisasi) dapat dikonfigurasi apakah publik atau wajib login.
2. **User Terdaftar (`bps` dan `opd`):**
   - Login menggunakan akun masing-masing.
   - Akses penuh ke halaman Pembelajaran Mandiri, arsip Kegiatan, Internalisasi, dan ARMADA.
   - Aktivitas akses halaman otomatis dicatat ke tabel `visit_logs`.
3. **Admin (`admin`):**
   - Akses penuh ke **Panel Admin (`admin.html`)**.
   - CRUD (Create, Read, Update, Delete) untuk Berita, Materi, Kegiatan, Layanan ARMADA, dan manajemen role User.
   - Melihat *dashboard* monitoring pengunjung dan statistik akses materi.

---

## 3. Struktur Halaman & File Proyek
```text
/sahabat-opd
├── index.html              # Beranda (Hero, Timeline 2026, Identifikasi & Daftar Data, 4 Layanan Daring, Berita Terbaru)
├── materi.html             # Katalog Pembelajaran Mandiri (Grid card + Search + Filter Kategori)
├── kegiatan.html           # Arsip Kegiatan Terpadu (Filter Tahun: 2025, 2026, dst. & Filter Jenis)
├── armada.html             # Halaman Khusus ARMADA (Ajukan Permohonan, Respon Feedback, Panduan & Metadata)
├── login.html              # Halaman Login User (BPS, OPD, Admin)
├── admin.html              # Backend / Dashboard Admin (CRUD & Statistik Pengunjung)
├── assets/
│   ├── css/
│   │   └── style.css       # Kustomisasi warna tema (Navy #0f1740, Aksen Pink/Biru/Krem)
│   ├── js/
│   │   ├── config.js       # Inisialisasi Supabase Client (URL & ANON KEY)
│   │   ├── auth.js         # Fungsi login, logout, cek sesi, proteksi halaman
│   │   ├── tracker.js      # Fungsi pencatatan visit_logs
│   │   └── utils.js        # Helper format tanggal Indonesia, alert, kompresi gambar
│   └── img/                # Logo BPS, ikon statis, ilustrasi ringan (WebP/SVG)
└── supabase_schema.sql     # Skrip SQL untuk dijalankan di Supabase SQL Editor
```

---

## 4. Skema Database PostgreSQL (Supabase)
Agent harus membuat file `supabase_schema.sql` dengan struktur tabel berikut:

1. **`profiles`** (terhubung dengan `auth.users`)
   - `id` (UUID, Primary Key, references `auth.users.id`)
   - `full_name` (TEXT)
   - `instansi` (TEXT — misal: BPS Prov. Babel / nama OPD)
   - `role` (TEXT — `'admin'`, `'bps'`, `'opd'`, default `'opd'`)
   - `created_at` (TIMESTAMPTZ)

2. **`materi`** (Halaman Pembelajaran Mandiri)
   - `id` (UUID, Primary Key)
   - `judul` (TEXT)
   - `kategori` (TEXT — misal: Kebijakan, Juknis, Standar Data, Proses Bisnis, Kualitas Data, Rekomendasi, SSN)
   - `deskripsi` (TEXT)
   - `thumbnail_url` (TEXT — dari Supabase Storage)
   - `file_url` (TEXT — link Google Drive)
   - `created_at` (TIMESTAMPTZ)

3. **`kegiatan`** (Arsip Kegiatan Multi-Tahun & Internalisasi)
   - `id` (UUID, Primary Key)
   - `judul` (TEXT)
   - `tahun` (INTEGER — misal: 2025, 2026)
   - `jenis` (TEXT — `'Pembinaan'`, `'Lokus Prioritas'`, `'Internalisasi'`)
   - `tanggal` (DATE)
   - `lokasi` (TEXT, nullable)
   - `deskripsi` (TEXT)
   - `foto_url` (TEXT — dari Supabase Storage)
   - `links` (JSONB — array/objek tombol dinamis, misal: `{"undangan": "...", "materi": "...", "daftar_hadir": "...", "notulen": "...", "dokumentasi": "...", "youtube": "...", "survei": "..."}`)
   - `created_at` (TIMESTAMPTZ)

4. **`berita`**
   - `id` (UUID, Primary Key)
   - `judul` (TEXT)
   - `ringkasan` (TEXT)
   - `konten` (TEXT)
   - `gambar_url` (TEXT)
   - `tanggal_publikasi` (DATE)
   - `created_at` (TIMESTAMPTZ)

5. **`armada_sessions`**
   - `id` (UUID, Primary Key)
   - `kode_sesi` (TEXT — misal: `ARMADA#1`)
   - `nama_opd` (TEXT)
   - `tanggal` (DATE)
   - `materi_url` (TEXT)
   - `metadata_url` (TEXT)
   - `feedback_url` (TEXT)
   - `created_at` (TIMESTAMPTZ)

6. **`visit_logs`** (Monitoring Penggunaan)
   - `id` (BIGSERIAL, Primary Key)
   - `user_id` (UUID, nullable, references `profiles.id`)
   - `halaman` (TEXT — misal: `index.html`, `materi.html`)
   - `keterangan` (TEXT, nullable — misal: judul materi yang diklik)
   - `visited_at` (TIMESTAMPTZ, default `now()`)

---

## 5. Keamanan (Row Level Security / RLS)
- Aktifkan **RLS** pada semua tabel di Supabase.
- **SELECT:** Publik dapat membaca `berita`, `kegiatan`, `materi`, `armada_sessions` (sesuaikan jika materi/kegiatan ingin dibatasi khusus user yang sudah login).
- **INSERT / UPDATE / DELETE:** Hanya user dengan `profiles.role = 'admin'` yang boleh mengubah data di tabel konten.
- **`visit_logs`:** Semua pengunjung/user boleh melakukan `INSERT`, tetapi hanya `admin` yang boleh melakukan `SELECT`.

---

## 6. Panduan Desain Visual (UI/UX)
- Menyederhanakan tampilan Canva Site agar lebih bersih, konsisten, dan responsif di mobile maupun desktop.
- **Palet Warna:**
  - Primer: Navy Blue (`#0f1740`) — merujuk identitas utama SAHABAT OPD.
  - Sekunder / Aksen: Biru Cerah (`#2563eb`), Pink Aksen (`#e11d74`), dan Kuning/Emas lembut (`#f59e0b`).
  - Latar: Putih bersih (`#ffffff`) dan Abu-abu/Krem sangat muda (`#f8fafc`).
- Gunakan komponen *Card*, *Badge*, dan *Modal* bawaan Bootstrap 5 agar tampilan rapi dan mudah dirawat.

---

## 7. Tahapan Eksekusi untuk Agent
1. **Fase 1:** Buat `supabase_schema.sql` lengkap dengan kebijakan RLS dan bucket storage `media`.
2. **Fase 2:** Buat struktur folder proyek, `assets/css/style.css`, dan konfigurasi dasar `assets/js/config.js`, `auth.js`, dan `tracker.js`.
3. **Fase 3:** Bangun halaman publik (`index.html`, `materi.html`, `kegiatan.html`, `armada.html`) dengan *dummy fallback* yang rapi jika koneksi Supabase belum diisi.
4. **Fase 4:** Bangun `login.html` dan `admin.html` (lengkap dengan tab CRUD Berita, Materi, Kegiatan, ARMADA, dan grafik ringkas `visit_logs` menggunakan Chart.js CDN).