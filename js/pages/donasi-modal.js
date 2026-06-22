/* Donation bottom sheet - Stitch parity */
import { DonasiService } from '../services/donasi.service.js';

const donationState = {
  disId: null,
  step: 1,
  mode: 'barang',
  amount: 100000,
  method: 'QRIS',
  items: {},
  code: '',
};

function openDonasi(disId) {
  const disaster = store.disasters.find((d) => String(d.id) === String(disId)) || store.disasters[0];
  if (!disaster) return;
  donationState.disId = disaster.id;
  donationState.step = 1;
  donationState.mode = 'barang';
  donationState.items = {};
  donationState.code = '';
  renderDonasiSheet();
}

function renderDonasiSheet() {
  const overlay = document.getElementById('donasi-sheet-overlay');
  const content = document.getElementById('donasi-content');
  const disaster = store.disasters.find((d) => d.id === donationState.disId);
  if (!overlay || !content || !disaster) return;

  content.innerHTML = `
    <div class="donasi-panel">
      <div class="flex-between mb-md">
        <div>
          <span class="label">Kirim Bantuan</span>
          <h3 class="heading-2 mt-sm">${disaster.nama}</h3>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="closeDonasi()">Tutup</button>
      </div>
      ${renderDonationSteps()}
      <form onsubmit="submitDonasiStep(event)">
        ${donationState.step === 1 ? renderDonationMode(disaster) : donationState.step === 2 ? renderDonationDetail(disaster) : renderDonationConfirm(disaster)}
        <div class="wizard-nav donation-nav">
          <button class="btn btn-ghost" type="button" onclick="prevDonationStep()" ${donationState.step === 1 ? 'disabled' : ''}>Kembali</button>
          <button class="btn btn-coral" type="submit">${donationState.step === 3 ? 'Selesai' : 'Lanjut'}</button>
        </div>
      </form>
    </div>`;
  overlay.classList.add('open');
}

function renderDonationSteps() {
  return `<div class="mini-steps">
    ${['Jenis', 'Detail', 'Kode'].map((label, index) => `
      <div class="mini-step ${index + 1 <= donationState.step ? 'active' : ''}">
        <span>${index + 1 < donationState.step ? window.htIcon('check') : index + 1}</span>${label}
      </div>`).join('')}
  </div>`;
}

function renderDonationMode(disaster) {
  const posko = window.findNearestPosko(getCurrentUser()?.kabupaten || disaster.kabupaten, store.poskoList);
  return `
    <div class="payment-tabs">
      <button type="button" class="payment-tab ${donationState.mode === 'barang' ? 'active' : ''}" onclick="setDonationMode('barang')">${window.htIcon('package')} Barang</button>
      <button type="button" class="payment-tab ${donationState.mode === 'dana' ? 'active' : ''}" onclick="setDonationMode('dana')">${window.htIcon('donation')} Dana</button>
    </div>
    <div class="alert-banner info mt-md">
      ${window.htIcon('location')} Posko rekomendasi: <strong>${posko?.name || disaster.posko}</strong>
    </div>`;
}

function renderDonationDetail(disaster) {
  if (donationState.mode === 'dana') {
    const amounts = [50000, 100000, 250000, 500000];
    return `
      <div class="amount-chips mt-md">
        ${amounts.map((amount) => `<button class="amount-chip ${donationState.amount === amount ? 'selected' : ''}" type="button" onclick="setDonationAmount(${amount})">Rp ${amount.toLocaleString('id-ID')}</button>`).join('')}
      </div>
      <div class="form-group">
        <label class="form-label">Nominal Donasi</label>
        <input class="form-input" id="donation-amount" name="amount" type="number" min="10000" value="${donationState.amount}">
      </div>
      ${['QRIS','Transfer Bank','E-wallet'].map((method) => `
        <label class="payment-option ${donationState.method === method ? 'selected' : ''}" onclick="setDonationMethod('${method}')">
          <span class="po-icon">${window.htIcon(method === 'QRIS' ? 'donation' : 'shield')}</span>
          <span><strong>${method}</strong><br><small>Simulasi pembayaran HelpTrack</small></span>
          <span class="po-check">${donationState.method === method ? window.htIcon('check') : ''}</span>
        </label>`).join('')}`;
  }

  const sorted = [...disaster.needs].sort((a, b) => (a.got / a.need) - (b.got / b.need));
  return `
    <div class="alert-banner warning mt-md">${window.htIcon('alert')} Item diurutkan dari kekurangan paling tinggi.</div>
    ${sorted.map((need) => `
      <div class="donation-item">
        <div>
          <strong>${window.iconForNeed(need.n)} ${need.n}</strong>
          <div class="caption">Butuh ${Math.max(0, need.need - need.got)} ${need.u} lagi</div>
        </div>
        <div class="qty-stepper">
          <button type="button" class="qty-btn" onclick="stepDonationQty('${need.n}', -1)">-</button>
          <input class="qty-val" id="donation-qty-${slug(need.n)}" value="${donationState.items[need.n] || 0}" inputmode="numeric" onchange="setDonationQty('${need.n}', this.value)">
          <button type="button" class="qty-btn" onclick="stepDonationQty('${need.n}', 1)">+</button>
        </div>
      </div>`).join('')}`;
}

function renderDonationConfirm(disaster) {
  if (!donationState.code) donationState.code = `DON-${String(Date.now()).slice(-4)}-${Math.floor(100 + Math.random() * 900)}`;
  const payload = window.generateQRData(donationState.code, getCurrentUser()?.nama || 'Donatur Publik', disaster.nama, donationState.mode === 'dana' ? donationState.amount : donationState.items);
  return `
    <div class="donation-confirm">
      <div class="qr-demo">${payload.slice(0, 32)}<br>${payload.slice(32, 64)}</div>
      <h3 class="heading-3">${donationState.code}</h3>
      <p class="body-sm">Tunjukkan kode ini ke posko saat menyerahkan bantuan atau setelah menyelesaikan pembayaran.</p>
      <div class="review-summary mt-md">
        ${summaryRow('Bencana', disaster.nama)}
        ${summaryRow('Jenis Donasi', donationState.mode === 'dana' ? 'Dana' : 'Barang')}
        ${summaryRow('Detail', donationState.mode === 'dana' ? `Rp ${Number(donationState.amount).toLocaleString('id-ID')} via ${donationState.method}` : Object.entries(donationState.items).filter(([, qty]) => qty > 0).map(([name, qty]) => `${name}: ${qty}`).join(', '))}
      </div>
    </div>`;
}

function submitDonasiStep(event) {
  event.preventDefault();
  if (donationState.step === 2) {
    if (donationState.mode === 'dana') {
      donationState.amount = Number(document.getElementById('donation-amount')?.value || donationState.amount);
      if (!donationState.amount || donationState.amount < 10000) {
        showToast('Masukkan nominal donasi minimal Rp 10.000.', 'warning');
        return;
      }
    } else if (!Object.values(donationState.items).some((qty) => Number(qty) > 0)) {
      showToast('Isi minimal satu jumlah bantuan.', 'warning');
      return;
    }
  }
  if (donationState.step < 3) {
    donationState.step += 1;
    renderDonasiSheet();
    return;
  }
  finalizeDonation();
}

async function finalizeDonation() {
  const disaster = store.disasters.find((d) => d.id === donationState.disId);
  const user = getCurrentUser();
  if (!disaster) return;
  let donation;
  if (donationState.mode === 'dana') {
    donation = {
      id: Date.now(),
      kode: donationState.code,
      dis_id: disaster.id,
      user_id: user?.id || null,
      nama: user?.nama || 'Donatur Publik',
      type: 'dana',
      jumlah: donationState.amount,
      method: donationState.method,
      status: 'menunggu_konfirmasi',
      waktu: new Date().toISOString(),
    };
  } else {
    const items = Object.entries(donationState.items).filter(([, qty]) => Number(qty) > 0).map(([n, qty]) => ({ n, qty: Number(qty) }));
    disaster.needs.forEach((need) => {
      const item = items.find((i) => i.n === need.n);
      if (item) need.got = Math.min(need.need, need.got + item.qty);
    });
    donation = {
      id: Date.now(),
      kode: donationState.code,
      dis_id: disaster.id,
      user_id: user?.id || null,
      nama: user?.nama || 'Donatur Publik',
      type: 'barang',
      items,
      total_items: items.reduce((sum, item) => sum + item.qty, 0),
      status: 'menunggu_posko',
      waktu: new Date().toISOString(),
    };
  }

  try {
    const savedDonation = await DonasiService.create(donation);
    store.donations.unshift(savedDonation || donation);
  } catch (error) {
    showToast(error.message || 'Gagal menyimpan donasi ke database.', 'error');
    return;
  }

  window.saveStore(store);
  closeDonasi();
  showToast(`Bantuan tercatat dengan kode ${donationState.code}.`);
  router.resolve();
}

function prevDonationStep() {
  if (donationState.step > 1) donationState.step -= 1;
  renderDonasiSheet();
}

function setDonationMode(mode) {
  donationState.mode = mode;
  renderDonasiSheet();
}

function setDonationMethod(method) {
  donationState.method = method;
  renderDonasiSheet();
}

function stepDonationQty(name, delta) {
  donationState.items[name] = Math.max(0, Number(donationState.items[name] || 0) + delta);
  renderDonasiSheet();
}

function setDonationQty(name, value) {
  donationState.items[name] = Math.max(0, Number(value || 0));
  renderDonasiSheet();
}

function setDonationAmount(amount) {
  donationState.amount = Math.max(10000, Number(amount || 10000));
  renderDonasiSheet();
}

function slug(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function summaryRow(label, value) {
  return `<div class="summary-row"><span>${label}</span><strong>${value || '-'}</strong></div>`;
}

window.openDonasi = openDonasi;
window.submitDonasiStep = submitDonasiStep;
window.prevDonationStep = prevDonationStep;
window.setDonationMode = setDonationMode;
window.setDonationMethod = setDonationMethod;
window.stepDonationQty = stepDonationQty;
window.setDonationQty = setDonationQty;
window.setDonationAmount = setDonationAmount;
