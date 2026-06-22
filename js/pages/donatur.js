/* Donor dashboard */
registerPage('donatur', function() {
  if (!requireAuth('donatur')) return;
  const el = document.getElementById('page-donatur');
  const user = getCurrentUser();
  const donations = store.donations.filter((d) => !user || d.user_id === user.id || d.nama === user.nama);
  const totalDana = donations.filter((d) => d.type === 'dana').reduce((sum, d) => sum + Number(d.jumlah || 0), 0);
  const totalBarang = donations.filter((d) => d.type === 'barang').reduce((sum, d) => sum + Number(d.total_items || 0), 0);

  el.innerHTML = `
    <div class="sidebar-layout">
      ${renderDonaturSidebar()}
      <main class="sidebar-content">
        <header class="donatur-header">
          <span class="label">Dashboard Donatur</span>
          <h1 class="heading-1 mt-sm">Halo, ${user?.nama || 'Donatur'}</h1>
          <p>Pantau dampak donasi dan bantu kebutuhan prioritas yang masih terbuka.</p>
        </header>
        <section class="donatur-content">
          <div class="donatur-summary-grid">
            ${metricCard(formatMoney(totalDana), 'Dana terkirim', 'Transparan')}
            ${metricCard(totalBarang.toLocaleString('id-ID'), 'Barang tercatat', 'Dalam distribusi')}
            ${metricCard(donations.length, 'Transaksi bantuan', 'Riwayat personal')}
          </div>
          <div class="admin-grid">
            <section class="card">
              <div class="card-body">
                <div class="flex-between mb-md">
                  <div><span class="label">Prioritas Bantuan</span><h2 class="heading-2 mt-sm">Bencana Aktif</h2></div>
                  <a class="btn btn-outline btn-sm" href="#/peta">Lihat Peta</a>
                </div>
                <div class="disasters-grid dashboard-disasters">
                  ${store.disasters.slice(0, 3).map((d) => window.renderDisasterCard(d)).join('')}
                </div>
              </div>
            </section>
            <aside class="card">
              <div class="card-body">
                <span class="label">Riwayat Donasi</span>
                <div class="activity-feed mt-md">
                  ${donations.map(renderDonationActivity).join('') || '<div class="empty-state-text">Belum ada donasi.</div>'}
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </div>`;
});

function renderDonationActivity(donation) {
  const disaster = store.disasters.find((d) => d.id === donation.dis_id);
  return `
    <div class="activity-item">
      <strong>${donation.type === 'dana' ? formatMoney(donation.jumlah) : `${donation.total_items} item barang`}</strong>
      <div>${disaster?.nama || 'Bencana'}</div>
      <div class="activity-time">${donation.status} · ${new Date(donation.waktu).toLocaleString('id-ID')}</div>
    </div>`;
}

function renderDonaturSidebar() {
  const user = getCurrentUser();
  return `
    <aside class="sidebar">
      <div class="sidebar-logo"><div class="sidebar-logo-icon">HT</div><div class="sidebar-logo-text">HelpTrack</div></div>
      <nav class="sidebar-menu">
        <div class="sidebar-section-label">Donatur</div>
        <a class="sidebar-item active" href="#/donatur"><span class="item-icon">${window.htIcon('dashboard')}</span>Dashboard</a>
        <a class="sidebar-item" href="#/peta"><span class="item-icon">${window.htIcon('map')}</span>Peta Bencana</a>
        <a class="sidebar-item" href="#/"><span class="item-icon">${window.htIcon('home')}</span>Beranda</a>
      </nav>
      <div class="sidebar-user"><div class="sidebar-avatar">${user?.avatar || 'DN'}</div><div><strong style="color:#fff">${user?.nama || 'Donatur'}</strong><div class="caption">Donatur</div></div></div>
    </aside>`;
}

function metricCard(value, label, trend) {
  return `<div class="metric-card"><div class="metric-value">${value}</div><div class="metric-label">${label}</div><div class="metric-trend up">${trend}</div></div>`;
}

function formatMoney(n) {
  return `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
}
