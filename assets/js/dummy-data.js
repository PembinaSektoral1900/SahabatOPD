/**
 * Data Fallback Lokal (Dummy) jika koneksi Supabase belum diisi.
 */

export const DUMMY_BERITA = [
  {
    id: 'b-1',
    judul: 'Kick-Off Pembinaan Statistik Sektoral Provinsi Kep. Bangka Belitung 2026',
    ringkasan: 'BPS Provinsi Kepulauan Bangka Belitung membuka rangkaian pembinaan statistik sektoral tahun 2026 bersama seluruh OPD.',
    konten: 'Kegiatan Kick-Off dihadiri oleh perwakilan seluruh Organisasi Perangkat Daerah (OPD) tingkat provinsi. Fokus utama tahun 2026 adalah peningkatan kualitas metadata statistik, rekomendasi kegiatan statistik melalui ROMANTIK, serta penguatan tata kelola Satu Data Indonesia di daerah.',
    gambar_url: 'assets/img/placeholder-card.svg',
    tanggal_publikasi: '2026-02-12'
  },
  {
    id: 'b-2',
    judul: 'Evaluasi Penyelenggaraan Statistik Sektoral (EPSS) Raih Predikat Baik',
    ringkasan: 'Sinergi pembinaan antara BPS dan OPD mendorong peningkatan skor Indeks Pembangunan Statistik (IPS) daerah.',
    konten: 'Melalui pendampingan intensif pada lokus prioritas dan layanan ARMADA, beberapa OPD berhasil melengkapi dokumen bukti dukung lima domain EPSS secara tepat waktu dan terstandar.',
    gambar_url: 'assets/img/placeholder-card.svg',
    tanggal_publikasi: '2026-03-04'
  },
  {
    id: 'b-3',
    judul: 'Sosialisasi Pemutakhiran Metadata pada Aplikasi INDAH & SIRUSA',
    ringkasan: 'OPD didorong untuk rutin memperbarui metadata indikator dan variabel sektoral agar mudah diakses publik.',
    konten: 'Dalam sesi sosialisasi daring ini, peserta mendapatkan panduan teknis pengisian metadata kegiatan, variabel, serta indikator pada portal INDAH dan SIRUSA.',
    gambar_url: 'assets/img/placeholder-card.svg',
    tanggal_publikasi: '2026-04-10'
  }
];

export const DUMMY_MATERI = [
  {
    id: 'm-1',
    judul: 'Pedoman Umum Penyelenggaraan Statistik Sektoral (EPSS)',
    kategori: 'Kebijakan',
    deskripsi: 'Panduan lengkap mengenai kerangka kerja Evaluasi Penyelenggaraan Statistik Sektoral dan lima domain penilaian IPS.',
    thumbnail_url: 'assets/img/placeholder-card.svg',
    file_url: 'https://drive.google.com/'
  },
  {
    id: 'm-2',
    judul: 'Juknis Pengajuan Rekomendasi Kegiatan Statistik (ROMANTIK)',
    kategori: 'Rekomendasi',
    deskripsi: 'Langkah demi langkah pengisian formulir rekomendasi statistik sektoral secara daring melalui layanan ROMANTIK BPS.',
    thumbnail_url: 'assets/img/placeholder-card.svg',
    file_url: 'https://drive.google.com/'
  },
  {
    id: 'm-3',
    judul: 'Penyusunan Standar Data Statistik Nasional (SDSN)',
    kategori: 'Standar Data',
    deskripsi: 'Konsep, definisi, klasifikasi, ukuran, dan satuan dalam penyusunan standar data untuk mendukung Satu Data Indonesia.',
    thumbnail_url: 'assets/img/placeholder-card.svg',
    file_url: 'https://drive.google.com/'
  },
  {
    id: 'm-4',
    judul: 'Generic Statistical Business Process Model (GSBPM) untuk OPD',
    kategori: 'Proses Bisnis',
    deskripsi: 'Penerapan 8 fase proses bisnis statistik mulai dari identifikasi kebutuhan hingga evaluasi penyelenggaraan survei/kompilasi.',
    thumbnail_url: 'assets/img/placeholder-card.svg',
    file_url: 'https://drive.google.com/'
  },
  {
    id: 'm-5',
    judul: 'Penjaminan Kualitas Data & Pengisian Metadata di INDAH',
    kategori: 'Kualitas Data',
    deskripsi: 'Teknik pemeriksaan konsistensi data sektoral dan tata cara input metadata variabel serta indikator pada aplikasi INDAH.',
    thumbnail_url: 'assets/img/placeholder-card.svg',
    file_url: 'https://drive.google.com/'
  },
  {
    id: 'm-6',
    judul: 'Sistem Statistik Nasional (SSN) dan Peran Walidata Daerah',
    kategori: 'SSN',
    deskripsi: 'Penguatan koordinasi antara Pembina Data, Walidata (Diskominfo), dan Produsen Data (OPD) di Kepulauan Bangka Belitung.',
    thumbnail_url: 'assets/img/placeholder-card.svg',
    file_url: 'https://drive.google.com/'
  }
];

export const DUMMY_KEGIATAN = [
  {
    id: 'k-1',
    judul: 'Rapat Koordinasi Awal Pembinaan Statistik Sektoral Tahun 2026',
    tahun: 2026,
    jenis: 'Pembinaan',
    tanggal: '2026-02-18',
    lokasi: 'Aula BPS Provinsi Kep. Bangka Belitung / Zoom',
    deskripsi: 'Penyelarasan jadwal pembinaan 2026, identifikasi daftar data prioritas OPD, dan target rekomendasi statistik.',
    foto_url: 'assets/img/placeholder-card.svg',
    links: {
      undangan: 'https://drive.google.com/',
      materi: 'https://drive.google.com/',
      daftar_hadir: 'https://docs.google.com/',
      notulen: 'https://drive.google.com/',
      youtube: 'https://www.youtube.com/'
    }
  },
  {
    id: 'k-2',
    judul: 'Pendampingan Lokus Prioritas EPSS: Dinas Kesehatan & Dinas Pendidikan',
    tahun: 2026,
    jenis: 'Lokus Prioritas',
    tanggal: '2026-03-25',
    lokasi: 'Ruang Rapat Diskominfo Prov. Babel',
    deskripsi: 'Reviu bukti dukung domain Kualitas Data dan Proses Bisnis Statistik untuk persiapan penilaian EPSS 2026.',
    foto_url: 'assets/img/placeholder-card.svg',
    links: {
      materi: 'https://drive.google.com/',
      notulen: 'https://drive.google.com/',
      dokumentasi: 'https://drive.google.com/',
      survei: 'https://docs.google.com/'
    }
  },
  {
    id: 'k-3',
    judul: 'Internalisasi Agen Pembinaan Statistik BPS Kabupaten/Kota',
    tahun: 2026,
    jenis: 'Internalisasi',
    tanggal: '2026-01-29',
    lokasi: 'Hybrid (Pangkalpinang)',
    deskripsi: 'Penyamaan persepsi tim pembina statistik sektoral BPS se-Bangka Belitung terkait standar pendampingan OPD.',
    foto_url: 'assets/img/placeholder-card.svg',
    links: {
      undangan: 'https://drive.google.com/',
      materi: 'https://drive.google.com/',
      youtube: 'https://www.youtube.com/'
    }
  },
  {
    id: 'k-4',
    judul: 'Workshop Metadata & Rekomendasi Statistik Sektoral Tahun 2025',
    tahun: 2025,
    jenis: 'Pembinaan',
    tanggal: '2025-09-14',
    lokasi: 'Hotel Santika Bangka',
    deskripsi: 'Pelatihan langsung pengisian metadata kegiatan, variabel, dan indikator bagi admin produsen data OPD.',
    foto_url: 'assets/img/placeholder-card.svg',
    links: {
      materi: 'https://drive.google.com/',
      daftar_hadir: 'https://docs.google.com/',
      dokumentasi: 'https://drive.google.com/'
    }
  }
];

export const DUMMY_ARMADA = [
  {
    id: 'a-1',
    kode_sesi: 'ARMADA#1',
    nama_opd: 'Dinas Komunikasi dan Informatika Prov. Kep. Babel',
    tanggal: '2026-02-24',
    materi_url: 'https://drive.google.com/',
    metadata_url: 'https://drive.google.com/',
    feedback_url: 'https://docs.google.com/'
  },
  {
    id: 'a-2',
    kode_sesi: 'ARMADA#2',
    nama_opd: 'Dinas Pertanian dan Ketahanan Pangan Prov. Kep. Babel',
    tanggal: '2026-03-10',
    materi_url: 'https://drive.google.com/',
    metadata_url: 'https://drive.google.com/',
    feedback_url: 'https://docs.google.com/'
  },
  {
    id: 'a-3',
    kode_sesi: 'ARMADA#3',
    nama_opd: 'Dinas Pariwisata, Kebudayaan dan Kepemudaan Olahraga',
    tanggal: '2026-03-27',
    materi_url: 'https://drive.google.com/',
    metadata_url: 'https://drive.google.com/',
    feedback_url: 'https://docs.google.com/'
  }
];

