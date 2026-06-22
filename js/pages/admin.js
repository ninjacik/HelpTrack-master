/* Admin dashboard */
import { LaporanService } from '../services/laporan.service.js';

registerPage('admin', function() {
  if (!requireAuth('admin')) return;
  const el = document.getElementById('page-admin');
  const reportsNew = store.reports.filter((r) => ['BARU','DIREVIEW'].includes(r.status));
  const pendingVolunteers = store.users.filter((u) => u.role === 'relawan' && u.status === 'pending');
  const affected = store.disasters.reduce((sum, d) => sum + d.ppl, 0);
  const urgentNeeds = store.disasters.flatMap((d) => d.needs.map((n) => ({ ...n, disaster: d.nama })))
    .sort((a, b) => (a.got / a.need) - (b.got / b.need))
    .slice(0, 5);

  el.innerHTML = `
    <div class="sidebar-layout">
      ${renderSidebar('admin')}
      <main class="sidebar-content">
        <header class="admin-header">
          <div class="admin-greeting">Pusat Komando HelpTrack</div>
          <p class="admin-sub">Pantau laporan, kebutuhan logistik, dan aktivitas bantuan lintas Bali.</p>
        </header>
        <section class="admin-metrics">
          ${metricCard(store.disasters.length, 'Bencana aktif', '+2 hari ini')}
          ${metricCard(reportsNew.length, 'Laporan perlu review', 'Prioritas admin')}
          ${metricCard(affected.toLocaleString('id-ID'), 'Jiwa terdampak', 'Data terverifikasi')}
          ${metricCard(store.donations.length, 'Donasi tercatat', 'Barang dan dana')}
        </section>
        <section class="admin-content">
          <div class="admin-grid">
            <div class="card">
              <div class="card-body">
                <div class="flex-between mb-md">
                  <div><span class="label">Antrean Verifikasi</span><h2 class="heading-2 mt-sm">Laporan Masuk</h2></div>
                  <a class="btn btn-outline btn-sm" href="#/admin/review">Review Fokus</a>
                </div>
                <div class="table-wrap">
                  <table>
                    <thead><tr><th>Kode</th><th>Lokasi</th><th>Jenis</th><th>Status</th><th>Aksi</th></tr></thead>
                    <tbody>${store.reports.slice(0, 6).map(renderReportRow).join('')}</tbody>
                  </table>
                </div>
              </div>
            </div>
            <aside class="flex-col gap-md">
              <div class="card">
                <div class="card-body">
                  <span class="label">Kebutuhan Kritis</span>
                  <div class="stock-list mt-md">${urgentNeeds.map((n) => renderNeedShort(n)).join('')}</div>
                </div>
              </div>
              <div class="card">
                <div class="card-body">
                  <span class="label">Aktivitas Terbaru</span>
                  <div class="activity-feed mt-md">
                    ${store.donations.slice(0, 5).map((donation) => `
                      <div class="activity-item">
                        <strong>${donation.nama}</strong> mengirim ${donation.type === 'dana' ? formatMoney(donation.jumlah) : `${donation.total_items} item`}
                        <div class="activity-time">${new Date(donation.waktu).toLocaleString('id-ID')}</div>
                      </div>`).join('')}
                  </div>
                </div>
              </div>
              <div class="card">
                <div class="card-body">
                  <span class="label">Approval Relawan</span>
                  <div class="activity-feed mt-md">
                    ${pendingVolunteers.map((user) => `
                      <div class="activity-item">
                        <strong>${user.nama}</strong>
                        <div>${user.kabupaten || 'Kabupaten belum diisi'} - menunggu verifikasi</div>
                        <button class="btn btn-primary btn-sm mt-sm" onclick="approveVolunteer(${user.id})">${window.htIcon('check')} Setujui</button>
                      </div>`).join('') || '<div class="empty-state-text">Tidak ada relawan pending.</div>'}
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </div>`;
});

function renderReportRow(report) {
  return `
    <tr>
      <td><strong>${report.id}</strong></td>
      <td>${report.desa || '-'}, ${report.kabupaten}</td>
      <td>${report.type}</td>
      <td><span class="status-chip ${report.status === 'BARU' ? 'badge-orange' : report.status === 'DISETUJUI' ? 'badge-green' : 'badge-gray'}">${report.status}</span></td>
      <td>
        ${report.status === 'DISETUJUI'
          ? '<span class="caption">Selesai</span>'
          : `<button class="btn btn-primary btn-sm" onclick="approveReport('${report.id}')">Setujui</button>`}
      </td>
    </tr>`;
}

async function approveReport(id) {
  const report = store.reports.find((r) => r.id === id);
  if (!report) return;
  report.status = 'DISETUJUI';
  report.admin_notes = report.admin_notes || 'Disetujui dari dashboard admin.';
  if (!report.dis_id) {
    const coords = coordsForKabupaten(report.kabupaten);
    const disId = Date.now();
    report.dis_id = disId;
    store.disasters.unshift({
      id: disId,
      nama: report.nama_resmi || `${report.type} ${report.kabupaten}`,
      kabupaten: report.kabupaten,
      kecamatan: report.kecamatan,
      desa: report.desa,
      type: report.type,
      status: report.tingkat === 'merah' ? 'kritis' : 'aktif',
      lat: coords[0],
      lng: coords[1],
      ppl: Number(report.ppl || 0),
      anak: Number(report.anak || 0),
      lansia: Number(report.lansia || 0),
      difabel: Number(report.difabel || 0),
      bumil: Number(report.bumil || 0),
      desc: report.desc,
      needs: (report.needs || ['Makanan']).map((n) => ({ n, e: '', need: 100, got: 0, u: 'unit' })),
      posko: report.posko || `Balai ${report.desa || report.kecamatan}`,
      akses: report.akses,
      koordinator: report.koordinator || 'Koordinator BPBD',
      hp_koordinator: '-',
      photo_bg: 'linear-gradient(135deg,#005B54,#00796B)',
      relawan: 0,
      timeline: [{ time: 'Baru', title: 'Laporan disetujui', type: 'bantuan', desc: 'Bencana aktif dibuat dari laporan warga.' }],
      updated: 'baru saja',
      verified: 'Admin HelpTrack',
      durasi_est: '3-7 hari',
      tags: (report.needs || []).slice(0, 3),
    });
  }
  try {
    const savedReport = await LaporanService.update(report, {
      status: report.status,
      admin_notes: report.admin_notes,
      nama_resmi: report.nama_resmi,
      koordinator: report.koordinator,
      posko: report.posko,
      dis_id: report.dis_id,
    });
    Object.assign(report, savedReport || {});
  } catch (error) {
    showToast(error.message || 'Gagal menyimpan persetujuan laporan ke database.', 'error');
    return;
  }

  window.saveStore(store);
  showToast(`Laporan ${id} disetujui.`);
  router.resolve();
}

function renderNeedShort(n) {
  const rawPct = n.need ? Math.round((n.got / n.need) * 100) : 0;
  const pct = Math.max(0, Math.min(rawPct, 100));
  return `<div class="stock-item">
    <div class="stock-name"><span>${n.n}</span><span>${pct}%</span></div>
    <div class="caption">${n.disaster}</div>
    <div class="progress mt-sm"><div class="progress-fill ${pct < 40 ? 'progress-red' : 'progress-orange'}" style="width:${pct}%"></div></div>
  </div>`;
}

function metricCard(value, label, trend) {
  return `<div class="metric-card"><div class="metric-value">${value}</div><div class="metric-label">${label}</div><div class="metric-trend up">${trend}</div></div>`;
}

function coordsForKabupaten(kabupaten) {
  const map = {
    Denpasar: [-8.65, 115.2167], Badung: [-8.5819, 115.1771], Gianyar: [-8.5442, 115.325],
    Tabanan: [-8.5403, 115.1252], Buleleng: [-8.1152, 115.0882], Karangasem: [-8.45, 115.6167],
    Klungkung: [-8.5389, 115.4045], Bangli: [-8.4542, 115.3545], Jembrana: [-8.3619, 114.6418],
  };
  return map[kabupaten] || [-8.4095, 115.1889];
}

function formatMoney(n) {
  return `Rp ${Number(n || 0).toLocaleString('id-ID')}`;
}

function renderSidebar(active) {
  const user = getCurrentUser();
  return `
    <aside class="sidebar">
      <div class="sidebar-logo"><div class="sidebar-logo-icon">HT</div><div class="sidebar-logo-text">HelpTrack</div></div>
      <nav class="sidebar-menu">
        <div class="sidebar-section-label">Operasional</div>
        <a class="sidebar-item ${active === 'admin' ? 'active' : ''}" href="#/admin"><span class="item-icon">${window.htIcon('dashboard')}</span>Dashboard</a>
        <a class="sidebar-item ${active === 'review' ? 'active' : ''}" href="#/admin/review"><span class="item-icon">${window.htIcon('check')}</span>Review Laporan</a>
        <a class="sidebar-item" href="#/peta"><span class="item-icon">${window.htIcon('map')}</span>Peta Publik</a>
      </nav>
      <div class="sidebar-user"><div class="sidebar-avatar">${user?.avatar || 'AD'}</div><div><strong style="color:#fff">${user?.nama || 'Admin'}</strong><div class="caption">Admin</div></div></div>
    </aside>`;
}

window.approveReport = approveReport;
window.renderSidebar = renderSidebar;

function approveVolunteer(userId) {
  const user = store.users.find((u) => String(u.id) === String(userId));
  if (!user) return;
  user.status = 'active';
  if (store.currentUser?.id === user.id) store.currentUser.status = 'active';
  window.saveStore(store);
  showToast(`${user.nama} disetujui sebagai relawan.`);
  router.resolve();
}

window.approveVolunteer = approveVolunteer;
