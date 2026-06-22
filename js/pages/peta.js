/* Public disaster map */
let petaMap = null;
let petaMarkers = [];
let activeStatus = 'semua';
let activeType = 'semua';

registerPage('peta', function() {
  const el = document.getElementById('page-peta');
  const disasters = getFilteredDisasters();

  el.innerHTML = `
  <div class="peta-layout">
    <aside class="peta-sidebar">
      <div class="peta-sidebar-header">
        <div class="peta-sidebar-title">Peta Bencana Bali</div>
        <p class="caption">Pantau titik bencana aktif, kebutuhan utama, dan posko terdekat.</p>
        <div class="peta-legend mt-md">
          <span class="peta-legend-item"><span style="width:12px;height:12px;border-radius:50%;background:#EF4444;display:inline-block;box-shadow:0 0 0 3px rgba(239,68,68,.3)"></span>Kritis</span>
          <span class="peta-legend-item"><span style="width:12px;height:12px;border-radius:50%;background:#F97316;display:inline-block"></span>Aktif</span>
          <span class="peta-legend-item"><span style="width:12px;height:12px;border-radius:50%;background:#22C55E;display:inline-block"></span>Pemulihan</span>
        </div>
        <div class="filter-chips mt-md">
          ${['semua','kritis','aktif','pemulihan'].map((s) => `
            <button class="filter-chip ${activeStatus === s ? 'active' : ''}" onclick="setPetaStatus('${s}')">${labelStatus(s)}</button>
          `).join('')}
        </div>
        <select class="form-select" onchange="setPetaType(this.value)">
          <option value="semua">Semua jenis bencana</option>
          ${[...new Set(store.disasters.map((d) => d.type))].map((type) => `
            <option value="${type}" ${activeType === type ? 'selected' : ''}>${type}</option>
          `).join('')}
        </select>
      </div>
      <div class="peta-cards">
        ${disasters.map(renderPetaCard).join('') || `
          <div class="empty-state">
            <div class="empty-state-icon">!</div>
            <div class="empty-state-text">Tidak ada bencana untuk filter ini.</div>
          </div>`}
      </div>
    </aside>
    <main class="peta-map">
      <div class="peta-top-bar">
        <strong>${disasters.length} titik terpantau</strong>
        <span>Update data demo real-time lokal</span>
      </div>
      <div id="map-peta"></div>
    </main>
  </div>`;

  setTimeout(() => renderPetaMap(disasters), 0);
});

function getFilteredDisasters() {
  return store.disasters.filter((d) => {
    const statusOk = activeStatus === 'semua' || d.status === activeStatus;
    const typeOk = activeType === 'semua' || d.type === activeType;
    return statusOk && typeOk;
  });
}

function renderPetaCard(d) {
  const pct = window.calcPct(d);
  return `
    <article class="peta-card" id="peta-card-${d.id}" onclick="focusPetaDisaster(${d.id})">
      <div class="peta-card-title">${window.iconForType(d.type)} ${d.nama}</div>
      <div class="peta-card-loc">${d.desa}, ${d.kecamatan}, ${d.kabupaten}</div>
      <div class="peta-card-chips">
        <span class="badge ${statusBadge(d.status)}">${d.status}</span>
        <span class="badge badge-gray">${d.ppl.toLocaleString('id-ID')} jiwa</span>
        <span class="badge ${pct < 40 ? 'badge-red' : pct < 70 ? 'badge-orange' : 'badge-green'}">${pct}% terpenuhi</span>
      </div>
    </article>`;
}

function createColoredMarker(status) {
  const palette = {
    kritis:    { fill: '#EF4444', ring: '#FCA5A5' },
    aktif:     { fill: '#F97316', ring: '#FCD34D' },
    pemulihan: { fill: '#22C55E', ring: '#86EFAC' },
  };
  const { fill, ring } = palette[status] || { fill: '#6B7280', ring: '#D1D5DB' };
  const pulse = status === 'kritis'
    ? `<div style="position:absolute;inset:-6px;border-radius:50%;background:${fill};opacity:.35;animation:pulse 1.8s infinite"></div>`
    : '';
  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative;width:22px;height:22px">
        ${pulse}
        <div style="width:22px;height:22px;border-radius:50%;background:${fill};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.45);position:relative;z-index:1"></div>
      </div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -14],
  });
}

function renderPetaMap(disasters) {
  if (!window.L) return;
  if (petaMap) {
    petaMap.remove();
    petaMap = null;
  }
  petaMarkers = [];
  petaMap = L.map('map-peta', { zoomControl: true }).setView([-8.4095, 115.1889], 9);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(petaMap);

  disasters.forEach((d) => {
    const marker = L.marker([d.lat, d.lng], { icon: createColoredMarker(d.status) }).addTo(petaMap);
    const pct = window.calcPct ? window.calcPct(d) : 0;
    const pctColor = pct < 40 ? '#EF4444' : pct < 70 ? '#F97316' : '#22C55E';
    marker.bindPopup(`
      <div style="min-width:180px">
        <strong style="font-size:.9rem">${d.nama}</strong><br>
        <span style="color:#6B7280;font-size:.78rem">${d.desa}, ${d.kabupaten}</span><br>
        <span style="color:#6B7280;font-size:.78rem">${d.ppl.toLocaleString('id-ID')} jiwa terdampak</span><br>
        <div style="margin:6px 0;background:#e5e7eb;border-radius:4px;height:6px">
          <div style="width:${pct}%;height:6px;background:${pctColor};border-radius:4px"></div>
        </div>
        <span style="font-size:.75rem;color:${pctColor};font-weight:700">${pct}% kebutuhan terpenuhi</span><br>
        <a href="#/bencana/${d.id}" style="display:inline-block;margin-top:8px;font-size:.8rem;font-weight:600;color:#0369A1">Buka detail →</a>
      </div>
    `);
    marker.on('click', () => highlightPetaCard(d.id));
    petaMarkers.push({ id: d.id, marker });
  });

  if (disasters.length) {
    const bounds = L.latLngBounds(disasters.map((d) => [d.lat, d.lng]));
    petaMap.fitBounds(bounds.pad(0.2));
  }
}

function focusPetaDisaster(id) {
  const found = petaMarkers.find((m) => String(m.id) === String(id));
  const disaster = store.disasters.find((d) => String(d.id) === String(id));
  if (!found || !disaster) return;
  highlightPetaCard(id);
  petaMap.setView([disaster.lat, disaster.lng], 12);
  found.marker.openPopup();
}

function highlightPetaCard(id) {
  document.querySelectorAll('.peta-card').forEach((card) => card.classList.remove('active'));
  document.getElementById(`peta-card-${id}`)?.classList.add('active');
}

function setPetaStatus(status) {
  activeStatus = status;
  router.resolve();
}

function setPetaType(type) {
  activeType = type;
  router.resolve();
}

function labelStatus(status) {
  return status === 'semua' ? 'Semua' : status[0].toUpperCase() + status.slice(1);
}

function statusBadge(status) {
  return { kritis: 'badge-red', aktif: 'badge-orange', pemulihan: 'badge-green' }[status] || 'badge-gray';
}

window.focusPetaDisaster = focusPetaDisaster;
window.setPetaStatus = setPetaStatus;
window.setPetaType = setPetaType;
