export const formatRupiah = (n) =>
  'Rp ' + Number(n).toLocaleString('id-ID');

export const formatTanggal = (iso) => {
  const d = new Date(iso);
  return (
    d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }) +
    ', ' +
    d
      .toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      .replace(':', '.') +
    ' WITA'
  );
};

export function showToast(pesan, tipe = 'success', durasi = 4000) {
  let c = document.getElementById('toast-container');
  if (!c) {
    c = document.createElement('div');
    c.id = 'toast-container';
    document.body.appendChild(c);
  }
  const t = document.createElement('div');
  t.className = `toast toast-${tipe}`;
  t.textContent = pesan;
  c.appendChild(t);
  setTimeout(() => t.remove(), durasi);
}

export function showSkeleton(container, count = 3) {
  container.innerHTML = Array(count)
    .fill('<div class="skeleton" style="height:120px;margin-bottom:12px"></div>')
    .join('');
}

export function findNearestPosko(kabupatenUser, poskoList) {
  return poskoList.find((p) => p.kabupaten === kabupatenUser) || poskoList[0];
}

export function generateQRData(kode, nama, bencana, items) {
  return JSON.stringify({ kode, nama, bencana, items, ts: Date.now() });
}

window.showToast = showToast;
window.generateQRData = generateQRData;
window.findNearestPosko = findNearestPosko;
