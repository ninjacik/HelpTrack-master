/* Public report tracking — with "Laporan Saya" filter */
let showMyReports = false;

registerPage('cek-laporan', function() {
  const el = document.getElementById('page-cek-laporan');
  const user = getCurrentUser();
  const myReports = user ? store.reports.filter((r) => r.reporter_id === user.id || r.reporter_nama === user.nama) : [];
  const latest = (showMyReports && myReports.length ? myReports[0]?.id : store.reports[0]?.id) || 'HT-2026-0847';

  el.innerHTML = `
    <main class="tracking-page">
      <div class="container-sm">
        <section class="tracking-hero">
          <span class="label">Tracking Laporan</span>
          <h1 class="heading-1 mt-sm">Cek Status Laporan Bencana</h1>
          <p>Masukkan nomor laporan untuk melihat status verifikasi, catatan admin, dan tindak lanjut.</p>
          <form class="tracking-form" onsubmit="trackReport(event)">
            <div class="search-input-wrap">
              <input class="form-input" id="track-code" value="${latest}" placeholder="Contoh: HT-2026-0847">
            </div>
            <button class="btn btn-primary" type="submit">${window.htIcon('search')} Cek Status</button>
          </form>
          ${user ? `
          <div class="my-reports-section mt-lg">
            <div class="flex-between mb-md">
              <span class="label">Laporan Saya</span>
              <button class="btn btn-sm ${showMyReports ? 'btn-primary' : 'btn-outline'}" onclick="toggleMyReports()">
                ${window.htIcon('report')} ${showMyReports ? 'Semua Laporan' : 'Tampilkan Laporan Saya'}
              </button>
            </div>
            ${showMyReports ? renderMyReportsList(myReports) : ''}
          </div>` : ''}
        </section>
        <section id="tracking-result"></section>
      </div>
    </main>`;
});

function renderMyReportsList(reports) {
  if (!reports.length) {
    return `<div class="alert-banner info">${window.htIcon('info')} Anda belum pernah mengirimkan laporan bencana.</div>`;
  }
  return `
    <div class="my-reports-list">
      ${reports.map((r) => {
        const statusColor = r.status === 'DISETUJUI' ? 'badge-green' : r.status === 'DIREVIEW' ? 'badge-orange' : 'badge-blue';
        const urgencyColor = r.tingkat === 'merah' ? '#EF4444' : r.tingkat === 'oranye' ? '#F97316' : '#EAB308';
        return `
          <div class="my-report-card" onclick="quickTrack('${r.id}')">
            <div class="my-report-header">
              <div>
                <span class="my-report-id">${r.id}</span>
                <span class="badge ${statusColor} ml-sm">${r.status}</span>
              </div>
              <span style="display:inline-flex;align-items:center;gap:6px;font-size:.75rem;color:var(--ink3)">
                <span style="width:8px;height:8px;border-radius:50%;background:${urgencyColor};display:inline-block"></span>
                ${r.tingkat}
              </span>
            </div>
            <div class="my-report-title">${r.type} — ${r.desa || '-'}, ${r.kecamatan}, ${r.kabupaten}</div>
            <div class="my-report-meta">
              <span>${window.htIcon('info')} ${new Date(r.submitted).toLocaleString('id-ID', {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})}</span>
              <span class="btn btn-ghost btn-sm" style="font-size:.7rem">Cek Detail →</span>
            </div>
          </div>`;
      }).join('')}
    </div>`;
}

function toggleMyReports() {
  showMyReports = !showMyReports;
  router.resolve();
}

function quickTrack(id) {
  const trackInput = document.getElementById('track-code');
  if (trackInput) trackInput.value = id;
  const fakeEvent = { preventDefault: () => {} };
  trackReport(fakeEvent, id);
  document.getElementById('tracking-result')?.scrollIntoView({ behavior: 'smooth' });
}

function trackReport(event, overrideId = null) {
  event.preventDefault();
  const code = overrideId || document.getElementById('track-code')?.value.trim();
  const result = document.getElementById('tracking-result');
  if (!result) return;
  if (!code) {
    result.innerHTML = `
      <div class="alert-banner warning mt-lg">
        ${window.htIcon('alert')} Masukkan nomor laporan terlebih dahulu.
      </div>`;
    return;
  }
  const report = store.reports.find((r) => r.id.toLowerCase() === code.toLowerCase());
  if (!report) {
    result.innerHTML = `
      <div class="alert-banner danger mt-lg">
        ${window.htIcon('alert')} Laporan tidak ditemukan. Periksa kembali nomor tracking.
      </div>`;
    return;
  }
  const steps = ['BARU', 'DIREVIEW', 'DISETUJUI'];
  const current = Math.max(0, steps.indexOf(report.status));
  const statusColor = report.status === 'DISETUJUI' ? 'badge-green' : report.status === 'DIREVIEW' ? 'badge-orange' : 'badge-blue';
  result.innerHTML = `
    <article class="card mt-lg">
      <div class="card-body">
        <div class="flex-between mb-md">
          <div>
            <span class="label">${report.id}</span>
            <h2 class="heading-2 mt-sm">${report.type} ${report.kabupaten}</h2>
          </div>
          <span class="badge ${statusColor}">${report.status}</span>
        </div>
        <div class="status-rail">
          ${steps.map((step, index) => `
            <div class="status-node ${index <= current ? 'active' : ''}">
              <span>${index < current ? window.htIcon('check') : index + 1}</span>
              <strong>${step}</strong>
            </div>`).join('')}
        </div>
        <div class="review-summary mt-lg">
          ${summaryRow('Pelapor', report.reporter_nama)}
          ${summaryRow('Lokasi', `${report.desa || '-'}, ${report.kecamatan}, ${report.kabupaten}`)}
          ${summaryRow('Jenis Bencana', report.type)}
          ${summaryRow('Terdampak', `${Number(report.ppl || 0).toLocaleString('id-ID')} jiwa`)}
          ${summaryRow('Kebutuhan', (report.needs || []).join(', ') || '-')}
          ${summaryRow('Dikirim', new Date(report.submitted).toLocaleString('id-ID'))}
          ${summaryRow('Catatan Admin', report.admin_notes || 'Belum ada catatan admin.')}
          ${report.koordinator ? summaryRow('Koordinator Ditunjuk', report.koordinator) : ''}
          ${report.posko ? summaryRow('Posko', report.posko) : ''}
        </div>
        ${report.dis_id ? `
          <div class="mt-lg">
            <a class="btn btn-primary" href="#/bencana/${report.dis_id}">${window.htIcon('map')} Lihat Bencana Aktif</a>
          </div>` : ''}
      </div>
    </article>`;
}

function summaryRow(label, value) {
  return `<div class="summary-row"><span>${label}</span><strong>${value}</strong></div>`;
}

window.trackReport = trackReport;
window.toggleMyReports = toggleMyReports;
window.quickTrack = quickTrack;
