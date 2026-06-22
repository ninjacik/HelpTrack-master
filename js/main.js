import './data.js';
import './utils.js';
import './icons.js';
import './auth.js';
import './router.js';
import './pages/landing.js';
import './pages/login.js';
import './pages/register.js';
import './pages/laporan.js';
import './pages/cek-laporan.js';
import './pages/peta.js';
import './pages/forgot-password.js';
import './pages/detail.js';
import './pages/admin.js';
import './pages/admin-review.js';
import './pages/donatur.js';
import './pages/relawan.js';
import './pages/relawan-lokasi.js';
import './pages/donasi-modal.js';
import { supabaseConfigured } from './lib/supabase.js';
import { AuthService } from './services/auth.service.js';
import { BencanaService } from './services/bencana.service.js';
import { LaporanService } from './services/laporan.service.js';
import { DonasiService } from './services/donasi.service.js';

async function loadDisastersFromSupabase() {
  if (!supabaseConfigured) return false;
  try {
    const list = await BencanaService.getAll({ status: undefined });
    const active = list.filter((d) => d.raw.status !== 'SELESAI');
    if (active.length) {
      store.disasters = active;
      return true;
    }
  } catch (err) {
    console.warn('Gagal memuat bencana dari Supabase:', err.message);
  }
  return false;
}

async function loadReportsFromSupabase() {
  if (!supabaseConfigured) return false;
  try {
    const list = await LaporanService.getAll();
    if (Array.isArray(list)) {
      store.reports = list;
      return true;
    }
  } catch (err) {
    console.warn('Gagal memuat laporan dari Supabase:', err.message);
  }
  return false;
}

async function loadDonationsFromSupabase() {
  if (!supabaseConfigured) return false;
  try {
    const list = await DonasiService.getAll();
    if (Array.isArray(list)) {
      store.donations = list;
      return true;
    }
  } catch (err) {
    console.warn('Gagal memuat donasi dari Supabase:', err.message);
  }
  return false;
}

function closeModal() {
  document.getElementById('modal-overlay')?.classList.remove('open');
}

function closeDonasi() {
  document.getElementById('donasi-sheet-overlay')?.classList.remove('open');
}

window.closeModal = closeModal;
window.closeDonasi = closeDonasi;

// ── NOTIFICATION SYSTEM (demo mode polling) ──
const notifState = {
  lastReportCount: 0,
  items: [],
  open: false,
};
window.notifState = notifState; // expose for auth.js renderNavAuth

function initNotifPolling() {
  notifState.lastReportCount = store.reports.length;
  // poll every 30s — detect new reports added by other tabs via localStorage
  setInterval(() => {
    try {
      const fresh = JSON.parse(localStorage.getItem('helptrack_v3') || '{}');
      const freshReports = fresh.reports || [];
      if (freshReports.length > notifState.lastReportCount) {
        const newOnes = freshReports.slice(0, freshReports.length - notifState.lastReportCount);
        newOnes.forEach((r) => {
          notifState.items.unshift({
            id: r.id,
            title: `Laporan baru: ${r.type} ${r.kabupaten}`,
            time: new Date().toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' }),
            unread: true,
          });
          showToast(`📋 Laporan baru masuk: ${r.id}`, 'warning', 5000);
        });
        // keep max 10 notifs
        notifState.items = notifState.items.slice(0, 10);
        notifState.lastReportCount = freshReports.length;
        store.reports = freshReports;
        renderNavAuth();
      }
    } catch (e) {}
  }, 30000);
}

function toggleNotif() {
  notifState.open = !notifState.open;
  if (notifState.open) {
    // mark all read
    notifState.items.forEach((n) => (n.unread = false));
  }
  renderNavAuth();
}

function openNotifReport(reportId) {
  notifState.open = false;
  router.navigate(`/admin/review`);
}

window.toggleNotif = toggleNotif;
window.openNotifReport = openNotifReport;

async function bootstrap() {
  if (supabaseConfigured) {
    await AuthService.restoreSession();
    await loadDisastersFromSupabase();
    await loadReportsFromSupabase();
    await loadDonationsFromSupabase();
    BencanaService.subscribeToUpdates(() => loadDisastersFromSupabase());
  }

  router.init();
  renderNavAuth();
  initNotifPolling();

  if (!supabaseConfigured) {
    showToast('Mode demo — isi .env untuk koneksi Supabase', 'warning', 6000);
  }
}

bootstrap();
