/* Volunteer location task list */
registerPage('relawan-lokasi', function(params = {}) {
  if (!requireAuth('relawan')) return;
  const el = document.getElementById('page-relawan-lokasi');
  const id = params.id || window.location.hash.split('/')[3];
  const disaster = store.disasters.find((d) => String(d.id) === String(id)) || store.disasters[0];
  const tasks = store.tasks.filter((task) => !disaster || task.dis_id === disaster.id);

  el.innerHTML = `
    <div class="sidebar-layout">
      ${window.renderRelawanSidebar('lokasi')}
      <main class="sidebar-content">
        <section class="lokasi-hero" style="${disaster?.photo_bg || 'background:var(--teal)'}">
          <div class="detail-hero-overlay"></div>
          <div class="detail-hero-content">
            <span class="badge ${disaster?.status === 'kritis' ? 'badge-red' : 'badge-orange'}">${disaster?.status || 'aktif'}</span>
            <h1 class="display-2" style="color:#fff;margin-top:10px">${disaster?.nama || 'Lokasi Tugas'}</h1>
            <p style="color:rgba(255,255,255,.82)">${disaster?.posko || 'Posko utama'} · ${disaster?.akses || 'akses normal'}</p>
          </div>
        </section>
        <section class="relawan-content">
          <div class="flex-between mb-lg">
            <div><span class="label">Daftar Tugas</span><h2 class="heading-2 mt-sm">${tasks.length} tugas tersedia</h2></div>
            <a class="btn btn-outline" href="#/relawan">Kembali</a>
          </div>
          <div class="tasks-grid">
            ${tasks.map(window.renderTaskCard).join('') || '<div class="empty-state-text">Belum ada tugas untuk lokasi ini.</div>'}
          </div>
        </section>
      </main>
    </div>`;
});
