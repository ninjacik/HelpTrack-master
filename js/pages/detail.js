/* Disaster detail */
let detailMap = null;

registerPage('detail', function(params = {}) {
  const el = document.getElementById('page-detail');
  const id = params.id || window.location.hash.split('/')[2];
  const d = store.disasters.find((item) => String(item.id) === String(id)) || store.disasters[0];
  if (!d) {
    el.innerHTML = `<div class="empty-state"><div class="empty-state-text">Data bencana tidak ditemukan.</div></div>`;
    return;
  }

  const pct = window.calcPct(d);
  el.innerHTML = `
    <section class="detail-hero">
      <div class="detail-hero-img" style="${d.photo_bg}"></div>
      <div class="detail-hero-overlay"></div>
      <div class="detail-hero-content container">
        <div class="breadcrumb" style="color:rgba(255,255,255,.8)">
          <a href="#/peta" style="color:#fff">Peta Bencana</a><span>/</span><span>${d.kabupaten}</span>
        </div>
        <span class="badge ${statusBadge(d.status)}">${d.status}</span>
        <h1 class="display-2" style="color:#fff;margin-top:10px">${d.nama}</h1>
        <p style="color:rgba(255,255,255,.82);max-width:760px">${d.desc}</p>
      </div>
    </section>

    <div class="detail-layout">
      <main class="detail-main">
        <div class="stat-row">
          ${statBox(d.ppl.toLocaleString('id-ID'), 'Jiwa terdampak')}
          ${statBox(d.anak.toLocaleString('id-ID'), 'Anak')}
          ${statBox(d.lansia.toLocaleString('id-ID'), 'Lansia')}
          ${statBox(d.relawan.toLocaleString('id-ID'), 'Relawan')}
        </div>

        <section class="card mb-lg">
          <div class="card-body">
            <div class="flex-between mb-md">
              <div>
                <span class="label">Kebutuhan Bantuan</span>
                <h2 class="heading-2 mt-sm">Pemenuhan ${pct}%</h2>
              </div>
              <button class="btn btn-primary" onclick="openDonasi(${d.id})">Bantu Sekarang</button>
            </div>
            <div class="progress mb-lg"><div class="progress-fill ${pct < 40 ? 'progress-red' : pct < 70 ? 'progress-orange' : 'progress-green'}" style="width:${pct}%"></div></div>
            <div class="need-list">
              ${d.needs.map(renderNeedRow).join('')}
            </div>
          </div>
        </section>

        <section class="card">
          <div class="card-body">
            <span class="label">Kronologi</span>
            <h2 class="heading-2 mt-sm mb-lg">Update Lapangan</h2>
            <div class="timeline">
              ${(d.timeline || []).map((item) => `
                <div class="timeline-item">
                  <div class="timeline-dot">${timelineIcon(item.type)}</div>
                  <div class="timeline-body">
                    <div class="timeline-time">${item.time}</div>
                    <div class="timeline-title">${item.title}</div>
                    <div class="timeline-desc">${item.desc}</div>
                  </div>
                </div>`).join('') || '<p class="text-muted">Belum ada update kronologi.</p>'}
            </div>
          </div>
        </section>
      </main>

      <aside class="detail-sidebar">
        <section class="card">
          <div class="card-body">
            <span class="label">Posko Utama</span>
            <h3 class="heading-3 mt-sm">${d.posko}</h3>
            <p class="body-sm mt-sm">${d.desa}, ${d.kecamatan}, ${d.kabupaten}</p>
            <hr class="divider">
            <p class="body-sm"><strong>Akses:</strong> ${d.akses}</p>
            <p class="body-sm"><strong>Koordinator:</strong> ${d.koordinator || 'Menunggu admin'}</p>
            <p class="body-sm"><strong>Kontak:</strong> ${d.hp_koordinator || '-'}</p>
          </div>
        </section>

        <section class="card">
          <div class="card-body">
            <span class="label">Lokasi</span>
            <div class="map-container mt-md" style="height:260px"><div id="map-detail"></div></div>
            <a class="btn btn-outline btn-full mt-md" href="#/peta">Buka di Peta</a>
          </div>
        </section>

        <section class="alert-banner info">
          <span>${window.htIcon('info')}</span>
          <span>Data diverifikasi oleh ${d.verified || 'admin HelpTrack'} dan diperbarui ${d.updated}.</span>
        </section>
      </aside>
    </div>`;

  setTimeout(() => renderDetailMap(d), 0);
});

function statBox(value, label) {
  return `<div class="stat-box"><div class="stat-box-val">${value}</div><div class="stat-box-label">${label}</div></div>`;
}

function renderNeedRow(n) {
  const pct = n.need ? Math.min(100, Math.round((n.got / n.need) * 100)) : 0;
  return `
    <div class="stock-item">
      <div class="stock-name"><span>${window.iconForNeed(n.n)} ${n.n}</span><span>${n.got}/${n.need} ${n.u}</span></div>
      <div class="progress"><div class="progress-fill ${pct < 40 ? 'progress-red' : pct < 70 ? 'progress-orange' : 'progress-green'}" style="width:${pct}%"></div></div>
    </div>`;
}

function renderDetailMap(d) {
  if (!window.L) return;
  if (detailMap) {
    detailMap.remove();
    detailMap = null;
  }
  detailMap = L.map('map-detail', { zoomControl: false, dragging: true }).setView([d.lat, d.lng], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
  }).addTo(detailMap);
  L.marker([d.lat, d.lng]).addTo(detailMap).bindPopup(d.nama);
}

function timelineIcon(type) {
  return window.htIcon({ alert: 'alert', evakuasi: 'truck', bantuan: 'package' }[type] || 'info');
}

function statusBadge(status) {
  return { kritis: 'badge-red', aktif: 'badge-orange', pemulihan: 'badge-green' }[status] || 'badge-gray';
}
