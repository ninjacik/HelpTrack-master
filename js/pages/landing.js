/* Landing Page */
import { supabaseConfigured } from '../lib/supabase.js';
import { BencanaService } from '../services/bencana.service.js';

registerPage('landing', async function() {
  const el = document.getElementById('page-landing');
  if (supabaseConfigured) {
    try {
      const list = await BencanaService.getAll();
      if (list?.length) store.disasters = list.filter((d) => d.raw.status !== 'SELESAI');
    } catch (e) {
      console.warn(e);
    }
  }
  const disasters = store.disasters;
  const kritis = disasters.filter(d=>d.status==='kritis').length;
  const totalPpl = disasters.reduce((a,d)=>a+d.ppl,0);
  const totalRelawan = disasters.reduce((a,d)=>a+d.relawan,0);

  el.innerHTML = `
  <!-- HERO -->
  <section class="hero">
    <div class="hero-bg"></div>
    <div class="hero-bg-img"></div>
    <div class="hero-overlay"></div>
    <div class="hero-content container">
      <div class="hero-eyebrow">${window.htIcon('alert')} Sistem Aktif &bull; ${kritis} Bencana Kritis</div>
      <h1 class="display-1">Bersama Kita<br>Pulihkan Bali</h1>
      <p class="hero-sub">Platform manajemen logistik bencana terpadu untuk Provinsi Bali. Laporkan, koordinasi, dan salurkan bantuan secara real-time.</p>
      <div class="hero-ctas">
        <a href="#/laporan" class="btn btn-coral btn-lg">${window.htIcon('report')} Laporkan Bencana</a>
        <a href="#/peta" class="btn btn-lg" style="background:rgba(255,255,255,.15);color:#fff;border:2px solid rgba(255,255,255,.4);backdrop-filter:blur(8px)">${window.htIcon('map')} Lihat Lokasi Bencana</a>
      </div>
    </div>
    <div class="hero-stats-bar">
      <div class="hero-stats-inner">
        <div class="hero-stat"><span class="hero-stat-val" id="stat-ppl">${totalPpl.toLocaleString('id-ID')}</span><span class="hero-stat-label">Jiwa Terdampak</span></div>
        <div class="hero-stat-div"></div>
        <div class="hero-stat"><span class="hero-stat-val">${disasters.length}</span><span class="hero-stat-label">Bencana Aktif</span></div>
        <div class="hero-stat-div"></div>
        <div class="hero-stat"><span class="hero-stat-val">${totalRelawan}</span><span class="hero-stat-label">Relawan Aktif</span></div>
        <div class="hero-stat-div"></div>
        <div class="hero-stat"><span class="hero-stat-val">9</span><span class="hero-stat-label">Kabupaten Terpantau</span></div>
      </div>
    </div>
  </section>

  <!-- CARA KERJA -->
  <section class="cara-kerja">
    <div class="container">
      <div class="section-header">
        <span class="label" style="color:var(--teal)">Cara Kerja</span>
        <h2 class="heading-1 mt-sm">Empat Langkah Sederhana</h2>
        <p>Dari laporan hingga bantuan tersalurkan, semua terkoordinasi dalam satu platform.</p>
      </div>
      <div class="steps-grid">
        <div class="step-card"><div class="step-num">1</div><div class="step-title">Laporkan Bencana</div><p class="step-desc">Warga atau petugas lapangan melaporkan kejadian bencana lengkap dengan foto dan lokasi GPS.</p></div>
        <div class="step-card"><div class="step-num">2</div><div class="step-title">Verifikasi Admin</div><p class="step-desc">Admin BPBD memverifikasi laporan, menentukan koordinator, dan mengaktifkan posko.</p></div>
        <div class="step-card"><div class="step-num">3</div><div class="step-title">Koordinasi Bantuan</div><p class="step-desc">Donatur mengirim bantuan, relawan mengambil tugas sesuai keahlian dan lokasi.</p></div>
        <div class="step-card"><div class="step-num">4</div><div class="step-title">Bantuan Tersalurkan</div><p class="step-desc">Sistem memantau distribusi bantuan hingga semua kebutuhan pengungsi terpenuhi.</p></div>
      </div>
    </div>
  </section>

  <!-- ACTIVE DISASTERS -->
  <section class="section-disasters">
    <div class="container">
      <div class="flex-between mb-lg">
        <div><span class="label" style="color:var(--coral)">Situasi Terkini</span><h2 class="heading-1 mt-sm">Bencana Aktif di Bali</h2></div>
        <a href="#/peta" class="btn btn-outline">Lihat Semua di Peta</a>
      </div>
      <div class="disasters-grid">
        ${disasters.slice(0,3).map(d=>renderDisasterCard(d)).join('')}
      </div>
    </div>
  </section>

  <!-- CONTRIBUTE -->
  <section class="section-contribute">
    <div class="container">
      <div class="section-header">
        <span class="label" style="color:var(--teal)">Ikut Berkontribusi</span>
        <h2 class="heading-1 mt-sm">Pilih Cara Anda Membantu</h2>
      </div>
      <div class="contrib-grid">
        <div class="contrib-card" onclick="router.navigate('/laporan')">
          <div class="contrib-photo" style="background-image:url('https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=600&q=80')">
            <div class="contrib-overlay"></div>
            <div class="contrib-body"><div class="contrib-icon">${window.htIcon('report','icon icon-xl')}</div><div class="contrib-title">Pelapor</div><div class="contrib-desc">Laporkan kondisi bencana dari lapangan secara real-time</div><span class="badge badge-green">Akun Langsung Aktif</span></div>
          </div>
        </div>
        <div class="contrib-card" onclick="router.navigate('/register?role=relawan')">
          <div class="contrib-photo" style="background-image:url('https://images.unsplash.com/photo-1594712815433-1bf7432c24c4?w=600&q=80')">
            <div class="contrib-overlay"></div>
            <div class="contrib-body"><div class="contrib-icon">${window.htIcon('hand','icon icon-xl')}</div><div class="contrib-title">Relawan</div><div class="contrib-desc">Bergabung dan ambil tugas di lokasi bencana terdekat</div><span class="badge badge-orange">Perlu Persetujuan Admin</span></div>
          </div>
        </div>
        <div class="contrib-card" onclick="router.navigate('/register?role=donatur')">
          <div class="contrib-photo" style="background-image:url('https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=600&q=80')">
            <div class="contrib-overlay"></div>
            <div class="contrib-body"><div class="contrib-icon">${window.htIcon('donation','icon icon-xl')}</div><div class="contrib-title">Donatur</div><div class="contrib-desc">Kirim bantuan barang atau dana langsung ke posko</div><span class="badge badge-teal">Akun Langsung Aktif</span></div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- IMPACT -->
  <section class="section-impact">
    <div class="container text-center">
      <span class="label" style="color:rgba(255,255,255,.6)">Dampak Nyata</span>
      <h2 class="heading-1 mt-sm" style="color:#fff;margin-bottom:var(--sp-2xl)">Bersama Kita Telah Melakukan Lebih</h2>
      <div class="impact-grid">
        <div><span class="impact-val">12.847</span><div class="impact-label">Jiwa Terbantu</div></div>
        <div><span class="impact-val">284</span><div class="impact-label">Relawan Aktif</div></div>
        <div><span class="impact-val">Rp 4.2M</span><div class="impact-label">Dana Terkumpul</div></div>
        <div><span class="impact-val">38</span><div class="impact-label">Bencana Ditangani</div></div>
      </div>
    </div>
  </section>

  <!-- FOOTER -->
  <footer>
    <div class="container">
      <div class="footer-grid">
        <div>
          <div style="display:flex;align-items:center;gap:10px"><div class="logo-icon">HT</div><span style="font-weight:700;font-size:1.1rem;color:#fff">HelpTrack</span></div>
          <p class="footer-brand-desc">Platform manajemen logistik bencana terpadu untuk Provinsi Bali, Indonesia. Didukung BPBD Bali dan PMI.</p>
        </div>
        <div><div class="footer-col-title">Platform</div><a class="footer-link" href="#/peta">Peta Bencana</a><a class="footer-link" href="#/laporan">Laporkan Bencana</a><a class="footer-link" href="#/register">Daftar Relawan</a></div>
        <div><div class="footer-col-title">Informasi</div><a class="footer-link" href="#/">Cara Kerja</a><a class="footer-link" href="#/">Tentang Kami</a><a class="footer-link" href="#/">Kontak</a></div>
        <div><div class="footer-col-title">Darurat</div><a class="footer-link" href="#">BPBD Bali: 0361-225631</a><a class="footer-link" href="#">PMI Bali: 0361-427300</a><a class="footer-link" href="#">Call Center: 119</a></div>
      </div>
      <div class="footer-bottom"><span>&copy; 2026 HelpTrack Bali</span><span>Sistem aktif 24/7 &bull; Update real-time</span></div>
    </div>
  </footer>`;
});

function renderDisasterCard(d) {
  const pct = calcPct(d);
  const statusColors = {kritis:'badge-red',aktif:'badge-orange',pemulihan:'badge-green'};
  return `<div class="disaster-card" onclick="router.navigate('/bencana/${d.id}')">
    <div class="dc-photo" style="${d.photo_bg}">
      <div class="dc-type-icon">${window.iconForType(d.type)}</div>
      <div style="position:absolute;top:12px;left:12px"><span class="badge ${statusColors[d.status]||'badge-gray'} badge-pulse">${d.status.toUpperCase()}</span></div>
      <div style="position:absolute;top:12px;right:12px;background:rgba(0,0,0,.55);color:#fff;font-size:.75rem;font-weight:700;padding:4px 10px;border-radius:var(--r-pill)">${d.ppl.toLocaleString('id-ID')} jiwa</div>
    </div>
    <div class="dc-body">
      <div class="dc-location">${window.htIcon('location')} ${d.kabupaten}, Bali</div>
      <div class="dc-title">${d.nama}</div>
      <div class="dc-needs">${d.tags.map(t=>`<span class="dc-need-chip">${t}</span>`).join('')}</div>
      <div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:.75rem;color:var(--ink3);margin-bottom:4px"><span>Kebutuhan terpenuhi</span><span style="font-weight:700;color:${pct<40?'var(--red)':pct<70?'var(--orange)':'var(--green)'}">${pct}%</span></div>
      <div class="progress"><div class="progress-fill ${pct<40?'progress-red':pct<70?'progress-orange':'progress-green'}" style="width:${pct}%"></div></div></div>
      <div class="dc-stat-row"><span>${window.htIcon('info')} ${d.updated}</span><span>${window.htIcon('check')} ${d.verified}</span></div>
      <button class="btn btn-primary btn-full btn-sm" onclick="event.stopPropagation();openDonasi(${d.id})">${window.htIcon('donation')} Bantu Sekarang</button>
    </div>
  </div>`;
}

function calcPct(d) {
  const t=d.needs.reduce((a,n)=>a+n.need,0);
  const g=d.needs.reduce((a,n)=>a+n.got,0);
  return t?Math.round(g/t*100):0;
}
function typeIcon(t) {
  return window.iconForType(t);
}
window.renderDisasterCard = renderDisasterCard;
window.calcPct = calcPct;
window.typeIcon = typeIcon;
