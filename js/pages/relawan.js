/* Volunteer dashboard */
registerPage('relawan', function() {
  if (!requireAuth('relawan')) return;
  const el = document.getElementById('page-relawan');
  const user = getCurrentUser();
  const joined = store.volunteerTasks
    .filter((vt) => vt.user_id === user?.id)
    .map((vt) => ({ ...vt, task: store.tasks.find((t) => t.id === vt.task_id) }))
    .filter((item) => item.task);
  const openTasks = store.tasks.filter((task) => task.status === 'open').slice(0, 6);

  el.innerHTML = `
    <div class="sidebar-layout">
      ${renderRelawanSidebar('relawan')}
      <main class="sidebar-content">
        <header class="relawan-header">
          <span class="label">Dashboard Relawan</span>
          <h1 class="heading-1 mt-sm">Koordinasi Lapangan</h1>
          <p>Pilih tugas sesuai keahlian, lokasi, dan kebutuhan bencana aktif.</p>
        </header>
        <section class="relawan-content">
          ${user?.status === 'pending' ? renderPendingBanner() : ''}
          <div class="donatur-summary-grid">
            ${metricCard(joined.filter((j) => j.status === 'aktif').length, 'Tugas aktif', 'Sedang berjalan')}
            ${metricCard(joined.filter((j) => j.status === 'selesai').length, 'Tugas selesai', 'Terdokumentasi')}
            ${metricCard(openTasks.length, 'Tugas tersedia', 'Butuh relawan')}
          </div>
          <div class="admin-grid">
            <section class="card">
              <div class="card-body">
                <span class="label">Tugas Tersedia</span>
                <h2 class="heading-2 mt-sm mb-lg">Ambil Tugas Prioritas</h2>
                <div class="tasks-grid">
                  ${openTasks.map(renderTaskCard).join('')}
                </div>
              </div>
            </section>
            <aside class="card">
              <div class="card-body">
                <span class="label">Tugas Saya</span>
                <div class="activity-feed mt-md">
                  ${joined.map((item) => `
                    <div class="activity-item">
                      <strong>${item.task.title}</strong>
                      <div>${item.status}</div>
                      <div class="activity-time">${new Date(item.joined).toLocaleString('id-ID')}</div>
                    </div>`).join('') || '<div class="empty-state-text">Belum mengambil tugas.</div>'}
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </div>`;
});

function renderPendingBanner() {
  return `
    <div class="pending-banner">
      <span class="label">Menunggu Persetujuan</span>
      <h2 class="heading-2 mt-sm">Akun relawan sedang diverifikasi admin</h2>
      <p>Anda tetap dapat melihat kebutuhan lapangan, tetapi penugasan resmi aktif setelah admin menyetujui profil.</p>
      <div class="pending-steps">
        <div class="pending-step"><div class="pending-step-circle done">1</div><div class="caption">Daftar</div></div>
        <div class="pending-line done"></div>
        <div class="pending-step"><div class="pending-step-circle current">2</div><div class="caption">Review</div></div>
        <div class="pending-line"></div>
        <div class="pending-step"><div class="pending-step-circle future">3</div><div class="caption">Aktif</div></div>
      </div>
    </div>`;
}

function renderTaskCard(task) {
  const disaster = store.disasters.find((d) => d.id === task.dis_id);
  const pct = Math.round((task.joined / task.max) * 100);
  return `
    <article class="task-card">
      <div class="task-icon">${window.htIcon(task.icon || 'package', 'icon icon-lg')}</div>
      <div class="task-title">${task.title}</div>
      <div class="task-desc">${task.desc}</div>
      <div class="task-meta">
        <span class="badge ${task.priority === 'mendesak' ? 'badge-red' : 'badge-teal'}">${task.priority}</span>
        <span class="badge badge-gray">${task.durasi}</span>
      </div>
      <div class="caption">${disaster?.desa || 'Lokasi'} · ${task.skills.join(', ')}</div>
      <div class="task-progress mt-sm">${task.joined}/${task.max} relawan</div>
      <div class="progress mb-md"><div class="progress-fill progress-teal" style="width:${pct}%"></div></div>
      <button class="btn btn-primary btn-full btn-sm" onclick="joinTask(${task.id})">Ambil Tugas</button>
      <a class="btn btn-ghost btn-full btn-sm mt-sm" href="#/relawan/lokasi/${task.dis_id}">Lihat Lokasi</a>
    </article>`;
}

function joinTask(taskId) {
  const user = getCurrentUser();
  if (!user) {
    router.navigate('/login');
    return;
  }
  if (user.status === 'pending') {
    showToast('Akun relawan sedang diverifikasi admin. Tunggu persetujuan sebelum mengambil tugas.', 'warning');
    return;
  }
  const task = store.tasks.find((t) => t.id === taskId);
  if (!task) return;
  if (store.volunteerTasks.some((vt) => vt.user_id === user.id && vt.task_id === taskId)) {
    showToast('Tugas ini sudah ada di daftar Anda.', 'warning');
    return;
  }
  store.volunteerTasks.push({ task_id: taskId, user_id: user.id, status: 'aktif', joined: new Date().toISOString() });
  task.joined = Math.min(task.max, task.joined + 1);
  window.saveStore(store);
  showToast('Tugas ditambahkan ke dashboard relawan.');
  router.resolve();
}

function renderRelawanSidebar(active) {
  const user = getCurrentUser();
  return `
    <aside class="sidebar">
      <div class="sidebar-logo"><div class="sidebar-logo-icon">HT</div><div class="sidebar-logo-text">HelpTrack</div></div>
      <nav class="sidebar-menu">
        <div class="sidebar-section-label">Relawan</div>
        <a class="sidebar-item ${active === 'relawan' ? 'active' : ''}" href="#/relawan"><span class="item-icon">${window.htIcon('medical')}</span>Dashboard</a>
        <a class="sidebar-item ${active === 'lokasi' ? 'active' : ''}" href="#/relawan/lokasi"><span class="item-icon">${window.htIcon('location')}</span>Lokasi Tugas</a>
        <a class="sidebar-item" href="#/peta"><span class="item-icon">${window.htIcon('map')}</span>Peta Bencana</a>
      </nav>
      <div class="sidebar-user"><div class="sidebar-avatar">${user?.avatar || 'RL'}</div><div><strong style="color:#fff">${user?.nama || 'Relawan'}</strong><div class="caption">Relawan</div></div></div>
    </aside>`;
}

function metricCard(value, label, trend) {
  return `<div class="metric-card"><div class="metric-value">${value}</div><div class="metric-label">${label}</div><div class="metric-trend up">${trend}</div></div>`;
}

window.joinTask = joinTask;
window.renderRelawanSidebar = renderRelawanSidebar;
window.renderTaskCard = renderTaskCard;
