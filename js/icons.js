const ICONS = {
  alert: '<path d="M12 9v4m0 4h.01M10.3 3.9 2.7 17a2 2 0 0 0 1.7 3h15.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
  archive: '<path d="M4 7h16M6 7v12h12V7M9 11h6M5 4h14v3H5V4Z"/>',
  bus: '<path d="M7 17h10M7 17v2m10-2v2M6 6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v11H6V6Zm2 4h8M8 14h.01M16 14h.01"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  clipboard: '<path d="M9 4h6l1 2h3v15H5V6h3l1-2Zm0 6h6M9 14h6M9 18h4"/>',
  dashboard: '<path d="M4 5h7v7H4V5Zm9 0h7v4h-7V5ZM4 14h7v5H4v-5Zm9-3h7v8h-7v-8Z"/>',
  donation: '<path d="M12 21s-7-4.5-9.2-8.5C1 9.2 3 5.5 6.7 5.5c2 0 3.4 1 4.3 2.3.9-1.3 2.3-2.3 4.3-2.3 3.7 0 5.7 3.7 3.9 7C19 16.5 12 21 12 21Z"/>',
  eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="m3 3 18 18M9.9 5.2A9.8 9.8 0 0 1 12 5c6 0 9.5 7 9.5 7a16 16 0 0 1-3 4M6.6 6.7C4 8.3 2.5 12 2.5 12s3.5 7 9.5 7a9.7 9.7 0 0 0 4.2-.9M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  fire: '<path d="M12 22c4 0 7-2.8 7-6.8 0-3.2-2-5.7-4.6-8.5-.5 2.4-1.8 3.8-3.3 5.1.2-2.9-1.2-5.4-3.1-7.8C7.8 8 5 11 5 15.2 5 19.2 8 22 12 22Z"/>',
  firstAid: '<path d="M9 3h6v4h4v14H5V7h4V3Zm0 10h6M12 10v6"/>',
  food: '<path d="M6 3v18M10 3v7a4 4 0 0 1-8 0V3m14 0v18m0-18c3 2 5 5 5 9h-5"/>',
  hand: '<path d="M7 11V6a2 2 0 1 1 4 0v4M11 10V5a2 2 0 1 1 4 0v7M15 11V8a2 2 0 1 1 4 0v6c0 5-3 8-7 8h-1a7 7 0 0 1-6-3.4L3 15a2 2 0 0 1 3.5-2l1.5 2"/>',
  home: '<path d="m3 11 9-8 9 8v10h-6v-6H9v6H3V11Z"/>',
  info: '<path d="M12 17v-6m0-4h.01"/><circle cx="12" cy="12" r="9"/>',
  location: '<path d="M12 21s7-5.3 7-11a7 7 0 1 0-14 0c0 5.7 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  map: '<path d="m9 18-6 3V6l6-3 6 3 6-3v15l-6 3-6-3Zm0 0V3m6 18V6"/>',
  medical: '<path d="M12 3v18M3 12h18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  package: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9"/>',
  people: '<path d="M16 19a4 4 0 0 0-8 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6 8a3 3 0 0 0-2-2.8M18 7a3 3 0 0 1 0 6M6 19a3 3 0 0 1 2-2.8M6 7a3 3 0 0 0 0 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  report: '<path d="M7 3h8l4 4v14H7V3Zm8 0v5h5M10 12h6M10 16h6"/>',
  search: '<path d="m21 21-4.3-4.3M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0 5 5L11 20H6v-5l8.7-8.7Z"/>',
  truck: '<path d="M3 7h11v10H3V7Zm11 3h4l3 3v4h-7v-7ZM7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',
  volcano: '<path d="M3 21h18L14 9l-2 4-2-4-7 12ZM12 3v3m4-1-2 2M8 5l2 2"/>',
  water: '<path d="M12 22a7 7 0 0 0 7-7c0-4-7-13-7-13S5 11 5 15a7 7 0 0 0 7 7Z"/>',
};

function htIcon(name, className = 'icon') {
  const path = ICONS[name] || ICONS.info;
  return `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
}

function iconForType(type) {
  const key = String(type || '').toLowerCase();
  if (key.includes('banjir')) return htIcon('water', 'icon icon-lg');
  if (key.includes('longsor')) return htIcon('alert', 'icon icon-lg');
  if (key.includes('erupsi')) return htIcon('volcano', 'icon icon-lg');
  if (key.includes('gempa')) return htIcon('home', 'icon icon-lg');
  if (key.includes('kebakaran')) return htIcon('fire', 'icon icon-lg');
  return htIcon('alert', 'icon icon-lg');
}

function iconForNeed(name) {
  const key = String(name || '').toLowerCase();
  if (key.includes('makan')) return htIcon('food', 'icon');
  if (key.includes('air') || key.includes('pompa') || key.includes('perahu')) return htIcon('water', 'icon');
  if (key.includes('obat') || key.includes('medis') || key.includes('masker') || key.includes('kacamata')) return htIcon('firstAid', 'icon');
  if (key.includes('tenda') || key.includes('selimut') || key.includes('material')) return htIcon('home', 'icon');
  if (key.includes('bus') || key.includes('transportasi')) return htIcon('bus', 'icon');
  if (key.includes('excavator') || key.includes('alat') || key.includes('sar')) return htIcon('tool', 'icon');
  return htIcon('package', 'icon');
}

window.htIcon = htIcon;
window.iconForType = iconForType;
window.iconForNeed = iconForNeed;

export { htIcon, iconForType, iconForNeed };
