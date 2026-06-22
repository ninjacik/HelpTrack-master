/* Admin report review — multi-laporan list */
import { LaporanService } from '../services/laporan.service.js';

let selectedReviewId = null;

registerPage('admin-review', function() {
  if (!requireAuth('admin')) return;
  const el = document.getElementById('page-admin-review');

  // Auto-select first pending report
  const pending = store.reports.filter((r) => r.status !== 'DISETUJUI');
  if (!selectedReviewId || !store.reports.find((r) => r.id === selectedReviewId)) {
    selectedReviewId = pending[0]?.id || store.reports[0]?.id || null;
  }
  const report = store.reports.find((r) => r.id === selectedReviewId);

  el.innerHTML = `
    <div class="sidebar-layout">
      ${window.renderSidebar('review')}
      <main class="sidebar-content">
        <section class="review-layout">
          <div class="review-header-card">
            <span class="label">Review Laporan</span>
            <h1 class="heading-1 mt-sm">Verifikasi Kondisi Lapangan</h1>
            <p>Pilih laporan dari daftar, lalu verifikasi dan beri keputusan admin.</p>
          </div>
          <div class="review-split">
            <!-- Daftar Laporan -->
            <aside class="review-list-panel">
              <div class="review-list-header">
                <span class="label">Semua Laporan</span>
                <span class="badge badge-orange">${pending.length} pending</span>
              </div>
              <div class="review-list-items">
                ${store.reports.map(renderReviewListItem).join('') || '<div class="empty-state-text">Belum ada laporan.</div>'}
              </div>
            </aside>
            <!-- Detail Laporan -->
            <div class="review-detail-panel">
              ${report ? renderReviewReport(report) : `
                <div class="empty-state">
                  <div class="empty-state-icon">📋</div>
                  <div class="empty-state-text">Pilih laporan dari daftar untuk memulai review.</div>
                </div>`}
            </div>
          </div>
        </section>
      </main>
    </div>`;
});

function renderReviewListItem(report) {
  const isSelected = report.id === selectedReviewId;
  const statusColor = report.status === 'BARU' ? 'badge-blue' : report.status === 'DISETUJUI' ? 'badge-green' : 'badge-orange';
  const urgencyColor = report.tingkat === 'merah' ? '#EF4444' : report.tingkat === 'oranye' ? '#F97316' : '#EAB308';
  return `
    <div class="review-list-item ${isSelected ? 'active' : ''}" onclick="selectReviewReport('${report.id}')">
      <div class="review-list-item-header">
        <span class="review-list-id">${report.id}</span>
        <span class="badge ${statusColor}" style="font-size:.65rem">${report.status}</span>
      </div>
      <div class="review-list-title">${report.type} — ${report.kabupaten}</div>
      <div class="review-list-meta">
        <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${urgencyColor};margin-right:4px"></span>
        ${report.desa || '-'}, ${report.kecamatan}
      </div>
      <div class="review-list-time">${new Date(report.submitted).toLocaleString('id-ID', {day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</div>
    </div>`;
}

function renderReviewReport(report) {
  return `
    <div class="grid-2">
      <section class="card">
        <div class="card-body">
          <div class="flex-between mb-md">
            <div><span class="label">${report.id}</span><h2 class="heading-2 mt-sm">${report.type} ${report.kabupaten}</h2></div>
            <span class="badge ${report.tingkat === 'merah' ? 'badge-red' : report.tingkat === 'oranye' ? 'badge-orange' : 'badge-yellow'}">${report.tingkat}</span>
          </div>
          <div class="review-summary">
            ${summaryLine('Pelapor', `${report.reporter_nama} <span class="caption">(${report.reporter_peran})</span>`)}
            ${summaryLine('Lokasi', `${report.desa || '-'}, ${report.kecamatan}, ${report.kabupaten}`)}
            ${summaryLine('Waktu Kejadian', new Date(report.waktu).toLocaleString('id-ID'))}
            ${summaryLine('Dilaporkan', new Date(report.submitted).toLocaleString('id-ID'))}
            ${summaryLine('Terdampak', `${Number(report.ppl || 0).toLocaleString('id-ID')} jiwa`)}
            ${summaryLine('Kelompok Rentan', `${report.anak||0} anak · ${report.lansia||0} lansia · ${report.difabel||0} difabel · ${report.bumil||0} ibu hamil`)}
            ${summaryLine('Kebutuhan', (report.needs || []).join(', ') || '-')}
            ${summaryLine('Akses Jalan', report.akses)}
          </div>
          <hr class="divider">
          <p>${report.desc || '-'}</p>
          ${report.admin_notes ? `<div class="alert-banner info mt-md">${window.htIcon('info')} Catatan sebelumnya: ${report.admin_notes}</div>` : ''}
        </div>
      </section>
      <aside class="decision-panel">
        <h3 class="heading-3">Keputusan Admin</h3>
        ${report.status === 'DISETUJUI' ? `
          <div class="alert-banner" style="background:rgba(34,197,94,.12);border-color:rgba(34,197,94,.3);color:#15803d;margin-bottom:16px">
            ${window.htIcon('check')} Laporan ini sudah disetujui dan bencana aktif dibuat.
          </div>` : ''}
        <div class="form-group">
          <label class="form-label">Nama Resmi Bencana</label>
          <input class="form-input" id="review-name" value="${report.nama_resmi || `${report.type} ${report.kabupaten}`}">
        </div>
        <div class="form-group">
          <label class="form-label">Koordinator</label>
          <input class="form-input" id="review-koordinator" value="${report.koordinator || 'Koordinator BPBD'}">
        </div>
        <div class="form-group">
          <label class="form-label">Posko Utama</label>
          <input class="form-input" id="review-posko" value="${report.posko || `Balai ${report.desa || report.kecamatan}`}">
        </div>
        <div class="form-group">
          <label class="form-label">Catatan Admin</label>
          <textarea class="form-textarea" id="review-notes">${report.admin_notes || ''}</textarea>
        </div>
        ${report.status !== 'DISETUJUI' ? `
          <button class="btn btn-primary btn-full" onclick="approveFocusedReport('${report.id}')">${window.htIcon('check')} Setujui dan Aktifkan</button>
          <button class="btn btn-ghost btn-full mt-md" onclick="markReportReview('${report.id}')">${window.htIcon('info')} Tandai Sedang Direview</button>
        ` : `<button class="btn btn-outline btn-full" onclick="selectReviewReport(null)">← Pilih Laporan Lain</button>`}
      </aside>
    </div>`;
}

function selectReviewReport(id) {
  selectedReviewId = id;
  router.resolve();
}

async function approveFocusedReport(id) {
  const report = store.reports.find((r) => r.id === id);
  if (!report) return;
  report.nama_resmi = document.getElementById('review-name')?.value || report.nama_resmi;
  report.koordinator = document.getElementById('review-koordinator')?.value || report.koordinator;
  report.posko = document.getElementById('review-posko')?.value || report.posko;
  report.admin_notes = document.getElementById('review-notes')?.value || report.admin_notes;
  await window.approveReport(id);
}

async function markReportReview(id) {
  const report = store.reports.find((r) => r.id === id);
  if (!report) return;
  report.status = 'DIREVIEW';
  report.admin_notes = document.getElementById('review-notes')?.value || 'Sedang diverifikasi admin.';
  try {
    const savedReport = await LaporanService.update(report, {
      status: report.status,
      admin_notes: report.admin_notes,
    });
    Object.assign(report, savedReport || {});
  } catch (error) {
    showToast(error.message || 'Gagal memperbarui status laporan.', 'error');
    return;
  }
  window.saveStore(store);
  showToast(`Laporan ${id} ditandai sedang direview.`);
  router.resolve();
}

function summaryLine(label, value) {
  return `<div class="summary-row"><span>${label}</span><strong>${value}</strong></div>`;
}

window.approveFocusedReport = approveFocusedReport;
window.markReportReview = markReportReview;
window.selectReviewReport = selectReviewReport;
