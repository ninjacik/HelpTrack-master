/* Register — role selection + form */
import { AuthService } from '../services/auth.service.js';

registerPage('register', function() {
  const el = document.getElementById('page-register');
  const hash = window.location.hash;
  const roleParam = new URLSearchParams(hash.split('?')[1] || '').get('role') || '';
  let selectedRole = roleParam || '';

  el.innerHTML = `
  <div class="container" style="padding:var(--sp-3xl) var(--sp-lg)">
    <div class="section-header text-center" style="max-width:640px;margin:0 auto var(--sp-2xl)">
      <span class="label" style="color:var(--teal)">Daftar Akun</span>
      <h1 class="heading-1 mt-sm">Pilih Peran Anda</h1>
      <p>Bergabung sebagai pelapor, relawan, atau donatur untuk membantu pemulihan Bali.</p>
    </div>
    <div class="contrib-grid" style="max-width:960px;margin:0 auto">
      ${['donatur','relawan','pelapor'].map(r => `
        <div class="role-card ${selectedRole===r?'selected':''}" data-role="${r}">
          <div class="role-check">${window.htIcon('check')}</div>
          <div class="role-card-icon" style="background:${r==='relawan'?'var(--amber-light)':r==='donatur'?'var(--coral-light)':'var(--teal-light)'};color:${r==='relawan'?'var(--orange)':r==='donatur'?'var(--coral)':'var(--teal)'}">
            ${window.htIcon(r==='donatur'?'donation':r==='relawan'?'hand':'report','icon icon-xl')}
          </div>
          <h2 class="heading-3" style="text-transform:capitalize">${r}</h2>
          <p class="body-sm mt-sm">${r==='donatur'?'Kirim barang dan dana ke posko prioritas.':r==='relawan'?'Ambil tugas lapangan setelah disetujui admin.':'Laporkan kondisi bencana dari lokasi.'}</p>
          <span class="badge ${r==='relawan'?'badge-orange':'badge-green'} mt-md">${r==='relawan'?'Perlu Persetujuan Admin':'Langsung Aktif'}</span>
        </div>`).join('')}
    </div>
    <form id="register-form" style="max-width:480px;margin:var(--sp-2xl) auto 0;display:${selectedRole?'block':'none'}">
      <div class="form-group"><label class="form-label">Nama Lengkap</label><input class="form-input" id="r-nama" required></div>
      <div class="form-group"><label class="form-label">Email</label><input class="form-input" type="email" id="r-email" required></div>
      <div class="form-group"><label class="form-label">Password</label><input class="form-input" type="password" id="r-pass" required minlength="6"></div>
      <div class="form-group"><label class="form-label">Nomor HP</label><input class="form-input" id="r-hp"></div>
      <div class="form-group"><label class="form-label">Kabupaten</label>
        <select class="form-input" id="r-kab">${KABUPATEN.map(k=>`<option>${k}</option>`).join('')}</select>
      </div>
      <div id="relawan-extra" style="display:${selectedRole==='relawan'?'block':'none'}">
        <div class="form-group"><label class="form-label">Organisasi / Komunitas</label><input class="form-input" id="r-org" placeholder="PMI, komunitas relawan, atau independen"></div>
        <div class="form-group"><label class="form-label">Keahlian Utama</label>
          <select class="form-input" id="r-skill">
            <option>Logistik</option><option>Medis</option><option>SAR</option><option>Transportasi</option><option>Psikologi</option><option>Administrasi</option>
          </select>
        </div>
        <div class="upload-zone" style="padding:var(--sp-lg)">
          <div class="upload-zone-icon">${window.htIcon('archive','icon icon-lg')}</div>
          <div class="upload-zone-text">Upload KTP/Sertifikat relawan akan tersambung ke Supabase Storage. Demo menyimpan metadata pendaftaran.</div>
        </div>
      </div>
      <div id="register-error" class="form-error" style="display:none;margin-bottom:12px"></div>
      <button type="submit" class="btn btn-primary btn-full btn-lg">Daftar</button>
    </form>
  </div>`;

  el.querySelectorAll('.role-card').forEach(card => {
    card.addEventListener('click', () => {
      selectedRole = card.dataset.role;
      el.querySelectorAll('.role-card').forEach(c => c.classList.toggle('selected', c.dataset.role===selectedRole));
      document.getElementById('register-form').style.display = 'block';
      document.getElementById('relawan-extra').style.display = selectedRole === 'relawan' ? 'block' : 'none';
    });
  });

  const registerForm = document.getElementById('register-form');
  const registerError = document.getElementById('register-error');

  document.getElementById('register-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    registerError.style.display = 'none';
    registerError.textContent = '';

    if (!selectedRole) {
      showToast('Pilih role terlebih dahulu','error');
      return;
    }

    const nama = document.getElementById('r-nama').value.trim();
    const email = document.getElementById('r-email').value.trim();
    const password = document.getElementById('r-pass').value;
    const nomor_hp = document.getElementById('r-hp').value.trim();
    const kabupaten = document.getElementById('r-kab').value;
    const organisasi = document.getElementById('r-org')?.value.trim() || '';
    const keahlian = document.getElementById('r-skill')?.value || '';

    if (!nama || !email || !password) {
      registerError.textContent = 'Nama, email, dan password wajib diisi.';
      registerError.style.display = 'block';
      return;
    }
    if (password.length < 6) {
      registerError.textContent = 'Password minimal 6 karakter.';
      registerError.style.display = 'block';
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      registerError.textContent = 'Format email tidak valid.';
      registerError.style.display = 'block';
      return;
    }

    const payload = {
      email,
      password,
      role: selectedRole,
      nama_lengkap: nama,
      nomor_hp,
      kabupaten,
      organisasi,
      keahlian,
      nama,
    };

    const submitBtn = registerForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mendaftarkan...';

    const result = await register(payload);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Daftar';

    if (result.ok) {
      showToast('Registrasi berhasil!','success');
      renderNavAuth();
      AuthService.redirectByRole(result.user.role);
    } else {
      registerError.textContent = result.msg;
      registerError.style.display = 'block';
    }
  });
});
