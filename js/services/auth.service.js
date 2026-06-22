import { supabase, supabaseConfigured } from '../lib/supabase.js';

const ROLE_ROUTES = {
  admin: '/admin',
  donatur: '/donatur',
  relawan: '/relawan',
  pelapor: '/laporan',
};

function normalizeRole(role) {
  return String(role || '').trim().toLowerCase();
}

function initialsFromName(name = 'User') {
  return String(name || 'User')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'U';
}

export const AuthService = {
  async register({ email, password, role, nama_lengkap, nomor_hp, kabupaten, ...extraData }) {
    if (!supabaseConfigured) throw new Error('Supabase belum dikonfigurasi. Isi file .env terlebih dahulu.');

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { role, nama_lengkap },
      },
    });
    if (error) throw error;
    if (!data?.user?.id) throw new Error('Registrasi Supabase gagal: data pengguna tidak lengkap.');

    const profilePayload = {
      id: data.user.id,
      role,
      nama_lengkap,
      nomor_hp,
      kabupaten,
      relawan_status: role === 'relawan' ? 'pending' : null,
      ...extraData,
    };

    const { error: profileError } = await supabase.from('profiles').upsert(profilePayload, { onConflict: 'id' });
    if (profileError) throw profileError;
    return data;
  },

  async uploadKTP(userId, file) {
    const path = `ktp/${userId}/${Date.now()}_ktp.jpg`;
    const { error } = await supabase.storage.from('foto-ktp').upload(path, file);
    if (error) throw error;

    const { data: urlData } = supabase.storage.from('foto-ktp').getPublicUrl(path);

    await supabase.from('profiles').update({ foto_ktp_url: urlData.publicUrl }).eq('id', userId);

    return urlData.publicUrl;
  },

  async login({ email, password }) {
    if (!supabaseConfigured) throw new Error('Supabase belum dikonfigurasi. Isi file .env terlebih dahulu.');

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  async loginWithProfile({ email, password }) {
    const data = await this.login({ email, password });
    if (!data?.user?.id) throw new Error('Login berhasil, tetapi data user tidak lengkap.');

    return this.userFromAuthUser(data.user);
  },

  async resetPassword(email) {
    if (!supabaseConfigured) throw new Error('Supabase belum dikonfigurasi. Isi file .env terlebih dahulu.');
    const redirectTo = window.location.origin + '/#/login';
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw error;
    return data;
  },

  async logout() {
    if (supabaseConfigured) await supabase.auth.signOut();
  },

  async getSession() {
    if (!supabaseConfigured) return null;
    const { data } = await supabase.auth.getSession();
    return data.session;
  },

  async getProfile(userId) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (error) throw error;
    return data;
  },

  async getProfileMaybe(userId) {
    const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (error) throw error;
    return data;
  },

  async userFromAuthUser(authUser) {
    const profile = await this.getProfileMaybe(authUser.id);
    const metadata = authUser.user_metadata || {};
    const role = normalizeRole(profile?.role || metadata.role);

    if (!role) {
      throw new Error('Role pengguna belum tersedia di database. Isi kolom role pada tabel profiles atau user_metadata.');
    }

    const mergedProfile = {
      ...(profile || {}),
      id: authUser.id,
      email: authUser.email,
      role,
      nama_lengkap: profile?.nama_lengkap || metadata.nama_lengkap || metadata.name || authUser.email,
      nomor_hp: profile?.nomor_hp || metadata.nomor_hp || '',
      kabupaten: profile?.kabupaten || metadata.kabupaten || '',
      relawan_status: profile?.relawan_status || (role === 'relawan' ? 'pending' : null),
    };

    return this.profileToUser(mergedProfile, authUser.email);
  },

  redirectByRole(role) {
    window.router.navigate(this.getDashboardPath(role));
  },

  getDashboardPath(role) {
    return ROLE_ROUTES[normalizeRole(role)] || '/';
  },

  async requireAuth(allowedRoles = []) {
    const session = await this.getSession();
    if (!session) {
      window.router.navigate('/login');
      return null;
    }

    const user = await this.userFromAuthUser(session.user);
    if (allowedRoles.length && !allowedRoles.includes(normalizeRole(user.role))) {
      window.router.navigate('/login');
      return null;
    }
    return { session, profile: user.profile, user };
  },

  profileToUser(profile, email) {
    const nama = profile.nama_lengkap || profile.nama || email || 'User';
    return {
      id: profile.id,
      email,
      nama,
      role: normalizeRole(profile.role),
      avatar: initialsFromName(nama),
      status: profile.relawan_status === 'pending' ? 'pending' : 'active',
      kabupaten: profile.kabupaten,
      profile,
    };
  },

  async restoreSession() {
    if (!supabaseConfigured) return null;
    const session = await this.getSession();
    if (!session) return null;
    try {
      const user = await this.userFromAuthUser(session.user);
      window.store.currentUser = user;
      return user;
    } catch {
      return null;
    }
  },
};
