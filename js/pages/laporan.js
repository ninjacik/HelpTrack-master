/* Disaster report wizard */
import { LaporanService } from '../services/laporan.service.js';

const reportState = {
  step: 1,
  data: {
    type: 'Banjir',
    tingkat: 'oranye',
    kabupaten: 'Karangasem',
    kecamatan: 'Abang',
    desa: '',
    waktu: new Date().toISOString().slice(0, 16),
    ppl: 0,
    anak: 0,
    lansia: 0,
    difabel: 0,
    bumil: 0,
    akses: 'normal',
    desc: '',
    needs: [],
    lat: -8.3506,
    lng: 115.6086,
    photos: [],
  },
};

registerPage('laporan', function() {
  if (!requireAuth('pelapor')) return;
  const el = document.getElementById('page-laporan');
  el.innerHTML = `
    <main class="laporan-page">
      <div class="laporan-box">
        <div class="section-header">
          <span class="label">Laporan Terverifikasi</span>
          <h1 class="heading-1 mt-sm">Laporkan Bencana</h1>
          <p>Ikuti alur Stitch HelpTrack: lokasi, kondisi, dokumentasi, lalu tinjau sebelum dikirim ke admin.</p>
        </div>
        <section class="wizard-card">
          ${renderStepIndicator()}
          <form id="laporan-form" onsubmit="submitLaporan(event)">
            <div id="laporan-step">${renderLaporanStep()}</div>
            <div class="wizard-nav">
              <button type="button" class="btn btn-ghost" onclick="prevLaporanStep()" ${reportState.step === 1 ? 'disabled' : ''}>Kembali</button>
              ${reportState.step < 4
                ? '<button type="button" class="btn btn-primary" onclick="nextLaporanStep()">Lanjut</button>'
                : '<button type="submit" class="btn btn-coral">Kirim Laporan</button>'}
            </div>
          </form>
        </section>
      </div>
    </main>`;
});

function renderStepIndicator() {
  const labels = ['Lokasi', 'Kondisi', 'Dokumentasi', 'Tinjau'];
  return `<div class="step-indicator">${labels.map((label, index) => {
    const step = index + 1;
    const state = step < reportState.step ? 'done' : step === reportState.step ? 'active' : 'pending';
    return `
      <div class="step-item">
        <div class="step-col">
          <div class="step-circle ${state}">${step < reportState.step ? window.htIcon('check') : step}</div>
          <div class="step-label ${step === reportState.step ? 'active' : ''}">${label}</div>
        </div>
        ${step < labels.length ? `<div class="step-line ${step < reportState.step ? 'done' : ''}"></div>` : ''}
      </div>`;
  }).join('')}</div>`;
}

function renderLaporanStep() {
  const d = reportState.data;
  if (reportState.step === 1) {
    return `
      <div class="form-row">
        ${selectField('Jenis Bencana', 'type', ['Banjir','Longsor','Erupsi','Gempa','Kebakaran','Banjir Rob'], d.type)}
        ${selectField('Tingkat Urgensi', 'tingkat', ['kuning','oranye','merah'], d.tingkat)}
      </div>
      <div class="form-row">
        ${selectField('Kabupaten/Kota', 'kabupaten', KABUPATEN, d.kabupaten, 'updateKecamatanOptions()')}
        <div class="form-group">
          <label class="form-label">Kecamatan <span class="req">*</span></label>
          <select class="form-select" name="kecamatan" id="laporan-kecamatan">${(KECAMATAN[d.kabupaten] || []).map((k) => `<option ${k === d.kecamatan ? 'selected' : ''}>${k}</option>`).join('')}</select>
        </div>
      </div>
      ${inputField('Desa/Kelurahan', 'desa', d.desa, 'Contoh: Desa Culik')}
      ${inputField('Waktu Kejadian', 'waktu', d.waktu, '', 'datetime-local')}
      <div class="form-row">
        ${inputField('Latitude', 'lat', d.lat, '-8.3506', 'number')}
        ${inputField('Longitude', 'lng', d.lng, '115.6086', 'number')}
      </div>
      <div class="map-container laporan-map-preview">
        <div class="map-pin-preview">${window.htIcon('location','icon icon-lg')}</div>
        <div>
          <strong>${d.desa || 'Lokasi belum diisi'}</strong>
          <p class="caption">${d.kecamatan}, ${d.kabupaten} - koordinat dapat disesuaikan manual untuk demo.</p>
        </div>
      </div>`;
  }

  if (reportState.step === 2) {
    return `
      <div class="form-row">
        ${inputField('Total warga terdampak', 'ppl', d.ppl, '0', 'number')}
        ${inputField('Anak-anak', 'anak', d.anak, '0', 'number')}
      </div>
      <div class="form-row">
        ${inputField('Lansia', 'lansia', d.lansia, '0', 'number')}
        ${inputField('Difabel', 'difabel', d.difabel, '0', 'number')}
      </div>
      <div class="form-row">
        ${inputField('Ibu hamil', 'bumil', d.bumil, '0', 'number')}
        ${selectField('Akses Jalan', 'akses', ['normal','terbatas','terputus'], d.akses)}
      </div>
      <div class="form-group">
        <label class="form-label">Deskripsi Kondisi <span class="req">*</span></label>
        <textarea class="form-textarea" name="desc" placeholder="Ceritakan kondisi lapangan, dampak, dan risiko lanjutan.">${d.desc}</textarea>
      </div>`;
  }

  if (reportState.step === 3) {
    const needs = ['Makanan siap saji','Air bersih','Obat-obatan','Selimut','Tenda darurat','Masker','Perahu karet','Alat berat'];
    return `
      <div class="alert-banner warning">${window.htIcon('alert')} Dokumentasi lapangan wajib untuk akuntabilitas laporan.</div>
      <div class="check-group">
        ${needs.map((need) => `
          <label class="check-option ${d.needs.includes(need) ? 'selected' : ''}">
            <input type="checkbox" name="needs" value="${need}" ${d.needs.includes(need) ? 'checked' : ''} onchange="this.closest('.check-option').classList.toggle('selected', this.checked)">
            <span>${need}</span>
          </label>`).join('')}
      </div>
      <div class="upload-zone mt-lg">
        <div class="upload-zone-icon">${window.htIcon('plus','icon icon-xl')}</div>
        <div class="upload-zone-text">Pilih foto dokumentasi. Demo menyimpan nama file sebagai bukti laporan.</div>
        <input class="form-input mt-md" type="file" name="photos" accept="image/*" multiple onchange="previewReportFiles(this)">
      </div>
      <div id="report-file-list" class="file-pill-list mt-md">
        ${d.photos.map((name) => `<span class="file-pill">${window.htIcon('archive')} ${name}</span>`).join('')}
      </div>`;
  }

  return `
    <div class="review-summary">
      ${summaryRow('Jenis', d.type)}
      ${summaryRow('Lokasi', `${d.desa || '-'}, ${d.kecamatan}, ${d.kabupaten}`)}
      ${summaryRow('Urgensi', d.tingkat.toUpperCase())}
      ${summaryRow('Warga terdampak', `${Number(d.ppl).toLocaleString('id-ID')} jiwa`)}
      ${summaryRow('Kebutuhan', d.needs.join(', ') || '-')}
      ${summaryRow('Dokumentasi', `${d.photos.length} file`)}
      ${summaryRow('Koordinat', `${d.lat}, ${d.lng}`)}
      ${summaryRow('Akses', d.akses)}
      ${summaryRow('Deskripsi', d.desc || '-')}
    </div>
    <div class="alert-banner warning mt-lg">Laporan akan masuk antrean admin dengan status BARU.</div>`;
}

function collectLaporanStep() {
  const form = document.getElementById('laporan-form');
  if (!form) return;
  const fd = new FormData(form);
  Object.assign(reportState.data, {
    type: fd.get('type') || reportState.data.type,
    tingkat: fd.get('tingkat') || reportState.data.tingkat,
    kabupaten: fd.get('kabupaten') || reportState.data.kabupaten,
    kecamatan: fd.get('kecamatan') || reportState.data.kecamatan,
    desa: fd.get('desa') || reportState.data.desa,
    waktu: fd.get('waktu') || reportState.data.waktu,
    ppl: Number(fd.get('ppl') || reportState.data.ppl || 0),
    anak: Number(fd.get('anak') || reportState.data.anak || 0),
    lansia: Number(fd.get('lansia') || reportState.data.lansia || 0),
    difabel: Number(fd.get('difabel') || reportState.data.difabel || 0),
    bumil: Number(fd.get('bumil') || reportState.data.bumil || 0),
    akses: fd.get('akses') || reportState.data.akses,
    desc: fd.get('desc') || reportState.data.desc,
    lat: Number(fd.get('lat') || reportState.data.lat || -8.4095),
    lng: Number(fd.get('lng') || reportState.data.lng || 115.1889),
  });
  if (form.querySelector('[name="needs"]')) reportState.data.needs = fd.getAll('needs');
}

function nextLaporanStep() {
  collectLaporanStep();
  if (reportState.step === 1 && !reportState.data.desa?.trim()) {
    showToast('Isi Desa/Kelurahan terlebih dahulu.', 'warning');
    return;
  }
  if (reportState.step === 2 && !reportState.data.desc?.trim()) {
    showToast('Isi Deskripsi Kondisi untuk melanjutkan.', 'warning');
    return;
  }
  if (reportState.step < 4) reportState.step += 1;
  router.resolve();
}

function prevLaporanStep() {
  collectLaporanStep();
  if (reportState.step > 1) reportState.step -= 1;
  router.resolve();
}

async function submitLaporan(event) {
  event.preventDefault();
  collectLaporanStep();
  if (!reportState.data.desa?.trim()) {
    showToast('Isi Desa/Kelurahan laporan.', 'warning');
    return;
  }
  if (!reportState.data.desc?.trim()) {
    showToast('Isi Deskripsi Kondisi laporan.', 'warning');
    return;
  }
  const user = getCurrentUser();
  const submitBtn = event.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Mengirim...';
  }

  const id = LaporanService.generateReportId();
  const localReport = {
    id,
    dis_id: null,
    reporter_id: user?.id || null,
    reporter_nama: user?.nama || 'Pelapor Publik',
    reporter_peran: user?.role || 'pelapor',
    ...reportState.data,
    dokumentasi: [...reportState.data.photos],
    status: 'BARU',
    admin_notes: '',
    koordinator: '',
    posko: '',
    nama_resmi: '',
    submitted: new Date().toISOString(),
  };

  try {
    const savedReport = await LaporanService.create(localReport);
    store.reports.unshift(savedReport || localReport);
    window.saveStore(store);
  } catch (error) {
    showToast(error.message || 'Gagal mengirim laporan ke database.', 'error');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Kirim Laporan';
    }
    return;
  }

  showToast(`Laporan ${id} terkirim untuk review admin.`);
  reportState.step = 1;
  reportState.data = {
    type: 'Banjir',
    tingkat: 'oranye',
    kabupaten: 'Karangasem',
    kecamatan: 'Abang',
    desa: '',
    waktu: new Date().toISOString().slice(0, 16),
    ppl: 0,
    anak: 0,
    lansia: 0,
    difabel: 0,
    bumil: 0,
    akses: 'normal',
    desc: '',
    needs: [],
    lat: -8.3506,
    lng: 115.6086,
    photos: [],
  };
  router.navigate('/cek-laporan');
}

function updateKecamatanOptions() {
  const kab = document.querySelector('[name="kabupaten"]')?.value;
  const select = document.getElementById('laporan-kecamatan');
  if (!kab || !select) return;
  const current = select.value || reportState.data.kecamatan;
  select.innerHTML = (KECAMATAN[kab] || []).map((k) => `<option value="${k}" ${k === current ? 'selected' : ''}>${k}</option>`).join('');
  if (!Array.from(select.options).some((option) => option.selected)) {
    select.value = select.options[0]?.value || '';
  }
}

function inputField(label, name, value, placeholder = '', type = 'text') {
  return `
    <div class="form-group">
      <label class="form-label">${label} <span class="req">*</span></label>
      <input class="form-input" type="${type}" name="${name}" value="${value ?? ''}" placeholder="${placeholder}">
    </div>`;
}

function selectField(label, name, options, value, onchange = '') {
  return `
    <div class="form-group">
      <label class="form-label">${label} <span class="req">*</span></label>
      <select class="form-select" name="${name}" ${onchange ? `onchange="${onchange}"` : ''}>
        ${options.map((option) => `<option value="${option}" ${option === value ? 'selected' : ''}>${option}</option>`).join('')}
      </select>
    </div>`;
}

function summaryRow(label, value) {
  return `<div class="summary-row"><span>${label}</span><strong>${value}</strong></div>`;
}

function previewReportFiles(input) {
  reportState.data.photos = Array.from(input.files || []).map((file) => file.name);
  const list = document.getElementById('report-file-list');
  if (list) {
    list.innerHTML = reportState.data.photos
      .map((name) => `<span class="file-pill">${window.htIcon('archive')} ${name}</span>`)
      .join('');
  }
}

window.nextLaporanStep = nextLaporanStep;
window.prevLaporanStep = prevLaporanStep;
window.submitLaporan = submitLaporan;
window.updateKecamatanOptions = updateKecamatanOptions;
window.previewReportFiles = previewReportFiles;
