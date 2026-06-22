/* HelpTrack — Auth (Supabase + demo fallback) */
import { supabaseConfigured } from './lib/supabase.js';
import { AuthService } from './services/auth.service.js';

function getCurrentUser() {
  return store.currentUser;
}
function isLoggedIn() {
  return !!store.currentUser;
}
function hasRole(role) {
  return store.currentUser && String(store.currentUser.role).toLowerCase() === role;
}

function dashboardPathFor(role) {
  return AuthService.getDashboardPath(role);
}

async function login(email, password, remember = true) {
  // Demo login first — always check local users regardless of Supabase
  const demoUser = findDemoUser(email, password);
  if (demoUser) return activateDemoUser(demoUser, remember);

  if (supabaseConfigured) {
    try {
      // Wrap Supabase call with 5-second timeout to prevent eternal "Memproses..."
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Koneksi database timeout. Periksa koneksi Supabase.')), 5000)
      );
      const u = await Promise.race([
        AuthService.loginWithProfile({ email, password }),
        timeoutPromise,
      ]);
      store.currentUser = u;
      if (remember) {
        window.saveStore(store);
        sessionStorage.removeItem('helptrack_session');
      } else {
        window.saveStore(store, { excludeCurrentUser: true });
        sessionStorage.setItem('helptrack_session', JSON.stringify(u));
      }
      return { ok: true, user: u };
    } catch (err) {
      console.warn('Supabase login gagal:', err.message);
      return { ok: false, msg: err.message || 'Email atau password salah.' };
    }
  }

  if (!demoUser) return { ok: false, msg: 'Email atau password salah.' };
  return activateDemoUser(demoUser, remember);
}

async function logout() {
  if (supabaseConfigured) {
    try {
      await AuthService.logout();
    } catch (err) {
      console.warn('Gagal logout Supabase:', err.message);
    }
  }
  store.currentUser = null;
  window.saveStore(store, { excludeCurrentUser: true });
  sessionStorage.removeItem('helptrack_session');
  renderNavAuth();
  router.navigate('/');
}

async function register(data) {
  if (supabaseConfigured) {
    try {
      await AuthService.register(data);
      const result = await login(data.email, data.password);
      return result.ok ? { ok: true, user: result.user } : { ok: false, msg: result.msg };
    } catch (err) {
      return { ok: false, msg: err.message || 'Gagal registrasi. Silakan coba lagi.' };
    }
  }

  return registerDemoUser(data);
}

function registerDemoUser(data) {
  if (store.users.find((u) => u.email === data.email)) return { ok: false, msg: 'Email sudah terdaftar.' };
  const u = {
    id: Date.now(),
    ...data,
    avatar: (data.nama_lengkap || data.nama)
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2),
    status: data.role === 'relawan' ? 'pending' : 'active',
  };
  store.users.push(u);
  store.currentUser = u;
  window.saveStore(store);
  return { ok: true, user: u };
}

function renderNavAuth() {
  const u = getCurrentUser();
  const navArea = document.getElementById('nav-auth-area');
  const mobileArea = document.getElementById('mobile-nav-auth');
  if (!navArea) return;
  if (!u) {
    navArea.innerHTML = `<a href="#/login" class="btn btn-ghost btn-sm">${window.htIcon('shield')} Masuk</a><a href="#/register" class="btn btn-primary btn-sm">${window.htIcon('plus')} Daftar</a>`;
    if (mobileArea)
      mobileArea.innerHTML = `<a href="#/login" class="mobile-nav-link" style="color:var(--teal);font-weight:700">Masuk / Daftar</a>`;
  } else {
    const dash = `#${dashboardPathFor(u.role)}`;
    const isAdmin = String(u.role).toLowerCase() === 'admin';
    // notification bell (admin only)
    const notifItems = window.notifState?.items || [];
    const unreadCount = notifItems.filter((n) => n.unread).length;
    const bellHtml = isAdmin ? `
      <div style="position:relative">
        <button class="notif-bell" onclick="toggleNotif()" title="Notifikasi">
          ${window.htIcon('alert')}
          ${unreadCount > 0 ? `<span class="notif-badge">${unreadCount > 9 ? '9+' : unreadCount}</span>` : ''}
        </button>
        ${window.notifState?.open ? `
          <div class="notif-dropdown">
            <div class="notif-dropdown-header">🔔 Notifikasi${unreadCount > 0 ? ` · ${unreadCount} baru` : ''}</div>
            ${notifItems.length ? notifItems.map((n) => `
              <div class="notif-item ${n.unread ? 'unread' : ''}" onclick="openNotifReport('${n.id}')">
                <span class="notif-item-title">${n.title}</span>
                <span class="notif-item-time">${n.time}</span>
              </div>`).join('') : '<div class="notif-item" style="color:var(--ink3)">Tidak ada notifikasi baru.</div>'}
          </div>` : ''}
      </div>` : '';
    navArea.innerHTML = `
      ${bellHtml}
      <a href="${dash}" class="btn btn-ghost btn-sm" style="display:flex;align-items:center;gap:8px">
        <span style="width:28px;height:28px;border-radius:50%;background:var(--teal);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700">${u.avatar}</span>
        ${u.nama.split(' ')[0]}
      </a>
      <a href="${dash}" class="btn btn-outline btn-sm">Dashboard</a>
      <button class="btn btn-ghost btn-sm" onclick="logout()">${window.htIcon('shield')} Keluar</button>`;
    if (mobileArea)
      mobileArea.innerHTML = `<a href="${dash}" class="mobile-nav-link" style="color:var(--teal);font-weight:700">Dashboard Saya</a><button class="mobile-nav-link" onclick="logout()" style="text-align:left;background:none;border:none;cursor:pointer;color:var(--coral)">Keluar</button>`;
  }
}

async function resetPassword(email) {
  if (!email) return { ok: false, msg: 'Email harus diisi.' };
  if (supabaseConfigured) {
    try {
      await AuthService.resetPassword(email);
      return { ok: true };
    } catch (err) {
      return { ok: false, msg: err.message || 'Gagal mengirim instruksi reset password.' };
    }
  }
  return { ok: false, msg: 'Mode demo tidak mendukung lupa password. Gunakan akun demo yang tersedia.' };
}

function requireAuth(role) {
  if (!isLoggedIn()) {
    router.navigate('/login');
    return false;
  }
  if (role && !hasRole(role)) {
    showToast('Akses tidak diizinkan', 'error');
    router.navigate('/');
    return false;
  }
  return true;
}

function toggleMobileNav() {
  document.getElementById('mobile-nav').classList.toggle('open');
}

function findDemoUser(email, password) {
  return store.users.find((x) => x.email === email && x.password === password);
}

function activateDemoUser(user, remember = true) {
  store.currentUser = user;
  if (remember) {
    window.saveStore(store);
    sessionStorage.removeItem('helptrack_session');
  } else {
    window.saveStore(store, { excludeCurrentUser: true });
    sessionStorage.setItem('helptrack_session', JSON.stringify(user));
  }
  return { ok: true, user };
}

function resetDemoData() {
  if (confirm('Reset semua data demo ke kondisi awal? Data yang diubah akan hilang.')) {
    localStorage.removeItem('helptrack_v3');
    sessionStorage.removeItem('helptrack_session');
    window.location.reload();
  }
}

window.login = login;
window.logout = logout;
window.register = register;
window.resetPassword = resetPassword;
window.getCurrentUser = getCurrentUser;
window.isLoggedIn = isLoggedIn;
window.hasRole = hasRole;
window.dashboardPathFor = dashboardPathFor;
window.requireAuth = requireAuth;
window.renderNavAuth = renderNavAuth;
window.toggleMobileNav = toggleMobileNav;
window.resetDemoData = resetDemoData;

export { login, logout, register, resetPassword, getCurrentUser, isLoggedIn, hasRole, requireAuth, renderNavAuth, resetDemoData, dashboardPathFor };
