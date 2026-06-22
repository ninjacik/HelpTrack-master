/* Login Page */
registerPage('login', function() {
  if (isLoggedIn()) { const u=getCurrentUser(); router.navigate(dashboardPathFor(u.role)); return; }
  const el = document.getElementById('page-login');
  el.style.paddingTop = '0';
  el.innerHTML = `
  <div class="login-layout">
    <div class="login-left">
      <div class="login-left-bg"></div>
      <div class="login-left-overlay"></div>
      <div class="login-left-content">
        <div class="nav-logo" style="margin-bottom:32px"><div class="logo-icon">HT</div><span style="color:#fff;font-size:1.2rem">HelpTrack</span></div>
        <h2 class="display-2" style="color:#fff;margin-bottom:16px">Selamat Datang<br>Kembali</h2>
        <p style="color:rgba(255,255,255,.75);font-size:1rem;line-height:1.7;max-width:360px">Bergabung bersama ribuan relawan, donatur, dan petugas lapangan yang membantu pemulihan Bali.</p>
        <div style="margin-top:32px;display:flex;flex-wrap:wrap;gap:12px">
          <div style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:12px 16px;text-align:center;color:#fff;min-width:100px"><div style="font-size:1.4rem;font-weight:800">284</div><div style="font-size:.7rem;opacity:.7">Relawan Aktif</div></div>
          <div style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:12px 16px;text-align:center;color:#fff;min-width:100px"><div style="font-size:1.4rem;font-weight:800">6</div><div style="font-size:.7rem;opacity:.7">Bencana Aktif</div></div>
          <div style="background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:12px 16px;text-align:center;color:#fff;min-width:100px"><div style="font-size:1.4rem;font-weight:800">24/7</div><div style="font-size:.7rem;opacity:.7">Sistem Aktif</div></div>
        </div>
      </div>
    </div>
    <div class="login-right">
      <div class="login-form-box">
        <h2 class="heading-1">Masuk ke HelpTrack</h2>
        <p>Semua role login melalui halaman ini.</p>
        <div class="alert-banner info login-demo" style="margin-top:16px;margin-bottom:0;font-size:.8rem">
          ${window.htIcon('info')} <span>Demo:</span>
          <button type="button" onclick="fillDemoLogin('admin@helptrack.id','admin123')">Admin</button>
          <button type="button" onclick="fillDemoLogin('dona@example.com','demo123')">Donatur</button>
          <button type="button" onclick="fillDemoLogin('relawan@example.com','demo123')">Relawan</button>
          <button type="button" onclick="fillDemoLogin('pelapor@example.com','demo123')">Pelapor</button>
        </div>
        <div style="margin-top:8px;text-align:right">
          <button type="button" onclick="resetDemoData()" style="font-size:.72rem;color:var(--ink4);background:none;border:none;cursor:pointer;text-decoration:underline">⟳ Reset data demo</button>
        </div>
        <form id="login-form" style="margin-top:24px">
          <div class="form-group">
            <label class="form-label">Email <span class="req">*</span></label>
            <input class="form-input" type="email" id="l-email" required placeholder="email@example.com" autocomplete="email">
          </div>
          <div class="form-group">
            <label class="form-label">Password <span class="req">*</span></label>
            <div style="position:relative">
              <input class="form-input" type="password" id="l-pass" required placeholder="Password Anda" style="padding-right:44px">
              <button type="button" onclick="togglePw()" class="icon-btn pw-toggle" id="pw-toggle" aria-label="Tampilkan password">${window.htIcon('eye')}</button>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
            <label style="display:flex;align-items:center;gap:8px;font-size:.85rem;cursor:pointer;color:var(--ink2)"><input type="checkbox" id="l-remember" style="accent-color:var(--teal)"> Ingat saya</label>
            <a href="#/forgot-password" style="font-size:.85rem;color:var(--teal);font-weight:600">Lupa password?</a>
          </div>
          <div id="login-error" class="form-error" style="margin-bottom:12px;display:none"></div>
          <button type="submit" class="btn btn-primary btn-full btn-lg" id="login-btn">${window.htIcon('shield')} Masuk</button>
        </form>
        <div class="divider-text" style="margin:20px 0">akses</div>
        <p style="text-align:center;font-size:.875rem;color:var(--ink3)">Belum punya akun? <a href="#/register" style="color:var(--teal);font-weight:600">Daftar sekarang</a></p>
      </div>
    </div>
  </div>`;

  document.getElementById('login-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const email = document.getElementById('l-email').value.trim();
    const password = document.getElementById('l-pass').value.trim();
    const remember = document.getElementById('l-remember').checked;
    const err = document.getElementById('login-error');
    err.style.display = 'none';
    err.textContent = '';

    if (!email || !password) {
      err.textContent = 'Email dan password harus diisi.';
      err.style.display = 'block';
      return;
    }

    const btn = document.getElementById('login-btn');
    btn.disabled = true;
    btn.textContent = 'Memproses...';
    const resetLoginButton = () => {
      btn.disabled = false;
      btn.textContent = 'Masuk';
    };
    const stuckGuard = setTimeout(() => {
      err.textContent = 'Login terlalu lama. Coba lagi atau gunakan akun demo.';
      err.style.display = 'block';
      resetLoginButton();
    }, 7000);

    try {
      const result = await login(email, password, remember);
      clearTimeout(stuckGuard);
      if (result.ok) {
        showToast('Selamat datang, '+result.user.nama.split(' ')[0]+'!','success');
        renderNavAuth();
        router.navigate(dashboardPathFor(result.user.role));
      } else {
        err.textContent = result.msg;
        err.style.display = 'block';
        resetLoginButton();
      }
    } catch (error) {
      clearTimeout(stuckGuard);
      err.textContent = error.message || 'Login gagal. Silakan coba lagi.';
      err.style.display = 'block';
      resetLoginButton();
    }
  });
});

function togglePw() {
  const inp = document.getElementById('l-pass');
  const btn = document.getElementById('pw-toggle');
  if (inp.type==='password') { inp.type='text'; btn.innerHTML=window.htIcon('eyeOff'); }
  else { inp.type='password'; btn.innerHTML=window.htIcon('eye'); }
}
function fillDemoLogin(email, password) {
  document.getElementById('l-email').value = email;
  document.getElementById('l-pass').value = password;
}
window.togglePw = togglePw;
window.fillDemoLogin = fillDemoLogin;
