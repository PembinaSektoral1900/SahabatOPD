/**
 * Helper utilitas umum: format tanggal Indonesia, escape HTML, toast alert,
 * dan kompresi gambar ke WebP sebelum diunggah ke Supabase Storage.
 */

const BULAN_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export function formatTanggalID(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  return `${d.getDate()} ${BULAN_ID[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatWaktuID(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatTanggalID(d)} • ${hh}:${mm}`;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function showAlert(message, type = 'info') {
  let container = document.querySelector('.toast-container-so');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container-so d-flex flex-column gap-2';
    document.body.appendChild(container);
  }

  const colorMap = {
    success: 'text-bg-success',
    danger: 'text-bg-danger',
    warning: 'text-bg-warning',
    info: 'text-bg-primary'
  };

  const toastEl = document.createElement('div');
  toastEl.className = `toast align-items-center border-0 show ${colorMap[type] || colorMap.info}`;
  toastEl.setAttribute('role', 'alert');
  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Tutup"></button>
    </div>
  `;

  toastEl.querySelector('.btn-close').addEventListener('click', () => toastEl.remove());
  container.appendChild(toastEl);

  setTimeout(() => {
    toastEl.remove();
  }, 4500);
}

/**
 * Mengompres file gambar di browser menjadi WebP ringan sebelum upload.
 * @param {File} file
 * @param {number} maxWidth
 * @param {number} quality (0 - 1)
 * @returns {Promise<Blob>}
 */
export function compressImageToWebP(file, maxWidth = 1200, quality = 0.8) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar.'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Gagal mengompres gambar ke WebP.'));
              return;
            }
            resolve(blob);
          },
          'image/webp',
          quality
        );
      };
      img.onerror = () => reject(new Error('Gagal membaca dimensi gambar.'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Menampilkan banner info kecil jika Supabase belum dikonfigurasi.
 */
export function renderFallbackBanner(containerSelector = 'main') {
  const target = document.querySelector(containerSelector);
  if (!target || document.querySelector('.fallback-banner')) return;

  const banner = document.createElement('div');
  banner.className = 'fallback-banner py-2 px-3 text-center';
  banner.innerHTML = `
    <i class="bi bi-info-circle-fill me-1"></i>
    <strong>Mode Demo Lokal:</strong> Koneksi Supabase belum dikonfigurasi di <code>assets/js/config.js</code>. Data yang ditampilkan adalah contoh (fallback).
  `;
  target.prepend(banner);
}

