registerPage('forgot-password', function() {
  const el = document.getElementById('page-forgot-password');
  el.innerHTML = `
  <div class="container" style="padding:var(--sp-3xl) var(--sp-lg)">
    <div class="section-header text-center" style="max-width:640px;margin:0 auto var(--sp-2xl)">
      <span class="label" style="color:var(--teal)">Lupa Password</span>
      <h1 class="heading-1 mt-sm">Reset Password</h1>
      <p>Masukkan email yang digunakan saat mendaftar. Kami akan mengirim instruksi reset password melalui email.</p>
    </div>
    <div class="card" style="max-width:520px;margin:0 auto;padding:var(--sp-xl)">
      <form id="forgot-password-form">
        <div class="form-group">
          <label class="form-label">Email</label>
          <input class="form-input" type="email" id="fp-email" required placeholder="email@example.com" autocomplete="email">
        </div>
        <div id="forgot-password-error" class="form-error" style="display:none;margin-bottom:12px"></div>
        <div id="forgot-password-success" class="form-success" style="display:none;margin-bottom:12px"></div>
        <button type="submit" class="btn btn-primary btn-full btn-lg">Kirim Instruksi Reset</button>
      </form>
      <p style="text-align:center;margin-top:20px;color:var(--ink3)">Sudah ingat password? <a href="#/login" style="color:var(--teal);font-weight:600">Masuk kembali</a></p>
    </div>
  </div>`;

  const form = document.getElementById('forgot-password-form');
  const errorEl = document.getElementById('forgot-password-error');
  const successEl = document.getElementById('forgot-password-success');
  const btn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.style.display = 'none';
    successEl.style.display = 'none';
    errorEl.textContent = '';
    successEl.textContent = '';

    const email = document.getElementById('fp-email').value.trim();
    if (!email) {
      errorEl.textContent = 'Email harus diisi.';
      errorEl.style.display = 'block';
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errorEl.textContent = 'Format email tidak valid.';
      errorEl.style.display = 'block';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Mengirim...';

    const result = await resetPassword(email);

    btn.disabled = false;
    btn.textContent = 'Kirim Instruksi Reset';

    if (result.ok) {
      successEl.textContent = 'Instruksi reset password telah dikirim. Periksa email Anda.';
      successEl.style.display = 'block';
    } else {
      errorEl.textContent = result.msg;
      errorEl.style.display = 'block';
    }
  });
});
