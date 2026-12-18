/**
 * Modul Autentikasi & Manajemen Sesi SAHABAT OPD
 */
import { supabase, isSupabaseConfigured } from './config.js';
import { escapeHtml } from './utils.js';

export async function getSession() {
  if (!isSupabaseConfigured()) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data.session;
}

export async function getCurrentUserProfile() {
  if (!isSupabaseConfigured()) return null;
  const session = await getSession();
  if (!session?.user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single();

  if (error) {
    return {
      id: session.user.id,
      email: session.user.email,
      full_name: session.user.email,
      instansi: '-',
      role: 'opd'
    };
  }

  return { ...data, email: session.user.email };
}

export async function loginWithEmail(email, password) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase belum dikonfigurasi di assets/js/config.js.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function registerWithEmail({ email, password, fullName, instansi }) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase belum dikonfigurasi di assets/js/config.js.');
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        instansi
      }
    }
  });
  if (error) throw error;
  return data;
}

export async function logout() {
  if (!isSupabaseConfigured()) {
    window.location.href = 'login.html';
    return;
  }
  await supabase.auth.signOut();
  window.location.href = 'login.html';
}

/**
 * Proteksi halaman berdasarkan daftar role yang diizinkan.
 * @param {string[]} allowedRoles misal ['admin'] atau ['admin', 'bps', 'opd']
 * @returns {Promise<object|null>} profil user jika lolos
 */
export async function requireAuth(allowedRoles = ['admin', 'bps', 'opd']) {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const profile = await getCurrentUserProfile();
  if (!profile) {
    const redirect = encodeURIComponent(window.location.pathname.split('/').pop() || 'index.html');
    window.location.href = `login.html?redirect=${redirect}`;
    return null;
  }

  if (allowedRoles.length && !allowedRoles.includes(profile.role)) {
    window.location.href = 'index.html?denied=1';
    return null;
  }

  return profile;
}

/**
 * Memperbarui elemen navbar (#navAuthArea) sesuai status login saat ini.
 */
export async function initNavbarAuth() {
  const authArea = document.getElementById('navAuthArea');
  if (!authArea) return;

  const profile = await getCurrentUserProfile();
  if (!profile) {
    authArea.innerHTML = `
      <a href="login.html" class="btn btn-so-gold btn-sm px-3">
        <i class="bi bi-box-arrow-in-right me-1"></i>Masuk
      </a>
    `;
    return;
  }

  const adminLink = profile.role === 'admin'
    ? `<a href="admin.html" class="btn btn-outline-light btn-sm"><i class="bi bi-speedometer2 me-1"></i>Panel Admin</a>`
    : '';

  authArea.innerHTML = `
    <div class="d-flex align-items-center gap-2 flex-wrap">
      ${adminLink}
      <span class="badge bg-light text-dark py-2 px-3">
        <i class="bi bi-person-circle me-1"></i>${escapeHtml(profile.full_name || profile.email)}
        <span class="text-uppercase ms-1 badge bg-primary">${escapeHtml(profile.role)}</span>
      </span>
      <button id="btnNavLogout" type="button" class="btn btn-sm btn-outline-warning">
        <i class="bi bi-box-arrow-right"></i> Keluar
      </button>
    </div>
  `;

  document.getElementById('btnNavLogout')?.addEventListener('click', logout);
}

