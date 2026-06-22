/* HelpTrack — Data Store */
const HT_KEY = 'helptrack_v3';
const HT_SESSION_KEY = 'helptrack_session';

const KABUPATEN = ['Denpasar','Badung','Gianyar','Tabanan','Buleleng','Karangasem','Klungkung','Bangli','Jembrana'];

const KECAMATAN = {
  Denpasar:['Denpasar Barat','Denpasar Timur','Denpasar Selatan','Denpasar Utara'],
  Badung:['Kuta','Kuta Selatan','Kuta Utara','Mengwi','Abiansemal','Petang'],
  Gianyar:['Gianyar','Blahbatuh','Sukawati','Ubud','Tampaksiring','Tegallalang','Payangan'],
  Tabanan:['Tabanan','Kerambitan','Marga','Penebel','Baturiti','Pupuan','Selemadeg','Kediri'],
  Buleleng:['Singaraja','Sukasada','Buleleng','Sawan','Kubutambahan','Tejakula','Gerokgak','Seririt','Banjar'],
  Karangasem:['Karangasem','Abang','Bebandem','Manggis','Sidemen','Rendang','Selat','Kubu'],
  Klungkung:['Klungkung','Banjarangkan','Dawan','Nusa Penida'],
  Bangli:['Bangli','Susut','Tembuku','Kintamani'],
  Jembrana:['Jembrana','Mendoyo','Pekutatan','Melaya','Negara']
};

const SEED_DISASTERS = [
  {id:1, nama:'Bencana Banjir Karangasem', kabupaten:'Karangasem', kecamatan:'Abang', desa:'Desa Culik',
   type:'Banjir', status:'kritis', lat:-8.3506, lng:115.6086, ppl:2840, anak:680, lansia:320, difabel:45, bumil:28,
   desc:'Banjir bandang melanda wilayah Abang akibat luapan Sungai Telaga. Ratusan rumah terendam, akses jalan putus.',
   needs:[{n:'Makanan Siap Saji',e:'food',need:500,got:180,u:'paket'},{n:'Air Bersih',e:'water',need:1000,got:340,u:'liter'},{n:'Obat-obatan',e:'firstAid',need:80,got:28,u:'box'},{n:'Selimut',e:'home',need:400,got:120,u:'lembar'},{n:'Tenda Darurat',e:'home',need:60,got:18,u:'unit'}],
   posko:'SDN 1 Culik, Jl. Raya Culik No.5', akses:'Terbatas - jalan utama tergenang 40cm',
   koordinator:'I Wayan Suartha', hp_koordinator:'08123456789', photo_bg:'linear-gradient(135deg,#1a4a6b,#2563EB)',
   relawan:18, timeline:[{time:'08:00 WITA',title:'Banjir mulai melanda',type:'alert',desc:'Air mulai masuk pemukiman'},{time:'10:30 WITA',title:'Evakuasi warga dimulai',type:'evakuasi',desc:'180 warga berhasil dievakuasi'},{time:'14:00 WITA',title:'Bantuan PMI tiba',type:'bantuan',desc:'Tim PMI Karangasem tiba dengan 3 perahu'}],
   updated:'10 menit lalu', verified:'PMI Karangasem', durasi_est:'5-7 hari', tags:['pangan','air','medis']},

  {id:2, nama:'Longsor Tabanan Baturiti', kabupaten:'Tabanan', kecamatan:'Baturiti', desa:'Desa Batunya',
   type:'Longsor', status:'aktif', lat:-8.2789, lng:115.1722, ppl:420, anak:95, lansia:67, difabel:12, bumil:8,
   desc:'Longsor terjadi di lereng Gunung Batukaru akibat hujan deras 3 hari berturut-turut. 4 rumah tertimbun.',
   needs:[{n:'Excavator',e:'tool',need:2,got:1,u:'unit'},{n:'Tenda Pengungsi',e:'home',need:30,got:22,u:'unit'},{n:'Makanan',e:'food',need:200,got:140,u:'paket'},{n:'Tim SAR',e:'medical',need:10,got:7,u:'orang'}],
   posko:'Balai Desa Batunya', akses:'Hati-hati - longsor susulan masih mungkin',
   koordinator:'Ni Luh Sari Dewi', hp_koordinator:'08234567890', photo_bg:'linear-gradient(135deg,#4a3728,#7B5E3A)',
   relawan:24, timeline:[{time:'06:30 WITA',title:'Longsor terjadi',type:'alert',desc:'Longsor menutup jalan desa'},{time:'09:00 WITA',title:'Tim BPBD tiba',type:'bantuan',desc:'BPBD Tabanan menurunkan 15 personel'}],
   updated:'25 menit lalu', verified:'BPBD Tabanan', durasi_est:'3-5 hari', tags:['shelter','pangan']},

  {id:3, nama:'Erupsi Gunung Agung Bangli', kabupaten:'Bangli', kecamatan:'Kintamani', desa:'Desa Batur',
   type:'Erupsi', status:'kritis', lat:-8.2424, lng:115.3757, ppl:1580, anak:320, lansia:215, difabel:38, bumil:22,
   desc:'Gunung Agung mengalami peningkatan aktivitas vulkanik. Radius 5km dievakuasi paksa.',
   needs:[{n:'Masker N95',e:'firstAid',need:2000,got:800,u:'buah'},{n:'Kacamata Pelindung',e:'firstAid',need:500,got:180,u:'buah'},{n:'Bus Evakuasi',e:'bus',need:12,got:8,u:'unit'},{n:'Makanan',e:'food',need:600,got:220,u:'paket'},{n:'Obat Saluran Napas',e:'firstAid',need:100,got:35,u:'box'}],
   posko:'GOR Kintamani, Jl. Raya Kintamani', akses:'Radius 5km DILARANG - abu tebal',
   koordinator:'I Made Artha', hp_koordinator:'08345678901', photo_bg:'linear-gradient(135deg,#6b3a2a,#991B1B)',
   relawan:35, timeline:[{time:'03:00 WITA',title:'Peningkatan aktivitas vulkanik',type:'alert',desc:'PVMBG naikkan status ke Siaga III'},{time:'05:30 WITA',title:'Evakuasi paksa dimulai',type:'evakuasi',desc:'14 desa dalam radius 5km dievakuasi'}],
   updated:'5 menit lalu', verified:'PVMBG', durasi_est:'7-14 hari', tags:['evakuasi','pangan','medis']},

  {id:4, nama:'Kebakaran Hutan Buleleng', kabupaten:'Buleleng', kecamatan:'Sukasada', desa:'Desa Wanagiri',
   type:'Kebakaran', status:'aktif', lat:-8.1716, lng:115.0978, ppl:280, anak:62, lansia:44, difabel:8, bumil:5,
   desc:'Kebakaran hutan melalap 340 hektar lahan di kawasan Wanagiri. Asap tebal mengganggu visibility.',
   needs:[{n:'Water Bombing',e:'water',need:3,got:1,u:'unit'},{n:'Alat Pemadam',e:'fire',need:50,got:18,u:'unit'},{n:'Masker',e:'firstAid',need:500,got:200,u:'buah'},{n:'Makanan',e:'food',need:150,got:80,u:'paket'}],
   posko:'Kantor Camat Sukasada', akses:'Hati-hati - asap tebal, visibilitas rendah',
   koordinator:'Ketut Wirawan', hp_koordinator:'08456789012', photo_bg:'linear-gradient(135deg,#7c2d12,#DC2626)',
   relawan:42, timeline:[{time:'11:00 WITA',title:'Kebakaran terdeteksi',type:'alert',desc:'Hotspot terdeteksi LAPAN'},{time:'13:00 WITA',title:'Helikopter water bombing aktif',type:'bantuan',desc:'1 unit heli BNPB mulai operasi'}],
   updated:'1 jam lalu', verified:'BNPB', durasi_est:'2-4 hari', tags:['evakuasi','medis']},

  {id:5, nama:'Gempa Klungkung Nusa Penida', kabupaten:'Klungkung', kecamatan:'Nusa Penida', desa:'Desa Ped',
   type:'Gempa', status:'pemulihan', lat:-8.7272, lng:115.5432, ppl:190, anak:45, lansia:32, difabel:6, bumil:3,
   desc:'Gempa M5.2 mengguncang Nusa Penida. 48 rumah mengalami kerusakan ringan-sedang.',
   needs:[{n:'Material Bangunan',e:'home',need:200,got:165,u:'paket'},{n:'Alat Pertukangan',e:'tool',need:40,got:34,u:'set'},{n:'Makanan',e:'food',need:100,got:88,u:'paket'}],
   posko:'Kantor Desa Ped, Nusa Penida', akses:'Normal - akses via kapal dari Padangbai',
   koordinator:'I Nengah Sudiarta', hp_koordinator:'08567890123', photo_bg:'linear-gradient(135deg,#1e3a5f,#1D4ED8)',
   relawan:28, timeline:[{time:'07:42 WITA',title:'Gempa M5.2',type:'alert',desc:'Getaran dirasakan di seluruh Nusa Penida'},{time:'09:00 WITA',title:'Asesmen kerusakan',type:'bantuan',desc:'BPBD melakukan pendataan rumah rusak'},{time:'14:00 WITA',title:'Bantuan tiba',type:'bantuan',desc:'Kapal logistik pertama berlabuh di Nusa Penida'}],
   updated:'3 jam lalu', verified:'BPBD Klungkung', durasi_est:'14-30 hari', tags:['shelter','pangan']},

  {id:6, nama:'Banjir Rob Jembrana Melaya', kabupaten:'Jembrana', kecamatan:'Melaya', desa:'Desa Tukadaya',
   type:'Banjir Rob', status:'aktif', lat:-8.2338, lng:114.6289, ppl:340, anak:78, lansia:55, difabel:10, bumil:7,
   desc:'Banjir rob merendam pemukiman nelayan akibat gelombang tinggi dan pasang purnama.',
   needs:[{n:'Perahu Karet',e:'water',need:8,got:3,u:'unit'},{n:'Pompa Air',e:'water',need:5,got:2,u:'unit'},{n:'Makanan',e:'food',need:200,got:90,u:'paket'},{n:'Obat',e:'firstAid',need:40,got:15,u:'box'}],
   posko:'Balai Desa Tukadaya', akses:'Terbatas - rob masih aktif 50-80cm',
   koordinator:'I Ketut Supartha', hp_koordinator:'08678901234', photo_bg:'linear-gradient(135deg,#0c4a6e,#0369A1)',
   relawan:14, timeline:[{time:'18:00 WITA',title:'Rob mulai naik',type:'alert',desc:'Air laut masuk ke pemukiman'},{time:'20:00 WITA',title:'Evakuasi warga rentan',type:'evakuasi',desc:'78 anak dan 55 lansia dievakuasi ke balai desa'}],
   updated:'45 menit lalu', verified:'BPBD Jembrana', durasi_est:'2-3 hari', tags:['pangan','air']}
];

const SEED_POSKOLIST = [
  {id:1,dis_id:1,name:'Posko Utama SDN 1 Culik',kabupaten:'Karangasem',address:'Jl. Raya Culik No.5, Abang',lat:-8.3510,lng:115.6090,jam:'24 jam',dist:'2.3 km'},
  {id:2,dis_id:2,name:'Posko Balai Desa Batunya',kabupaten:'Tabanan',address:'Jl. Raya Baturiti, Tabanan',lat:-8.2791,lng:115.1725,jam:'06.00-22.00',dist:'8.1 km'},
  {id:3,dis_id:3,name:'Posko GOR Kintamani',kabupaten:'Bangli',address:'Jl. Raya Kintamani, Bangli',lat:-8.2420,lng:115.3750,jam:'24 jam',dist:'5.2 km'},
  {id:4,dis_id:4,name:'Posko Camat Sukasada',kabupaten:'Buleleng',address:'Jl. A.Yani No.1, Singaraja',lat:-8.1720,lng:115.0980,jam:'06.00-20.00',dist:'12.4 km'},
  {id:5,dis_id:5,name:'Posko Desa Ped',kabupaten:'Klungkung',address:'Jl. Raya Ped, Nusa Penida',lat:-8.7275,lng:115.5435,jam:'08.00-18.00',dist:'1.1 km'},
  {id:6,dis_id:6,name:'Posko Desa Tukadaya',kabupaten:'Jembrana',address:'Jl. Nelayan No.3, Melaya',lat:-8.2340,lng:114.6292,jam:'24 jam',dist:'3.7 km'}
];

const SEED_TASKS = [
  {id:1,dis_id:1,icon:'food',title:'Distribusi Makanan Pengungsi',desc:'Mendistribusikan paket makanan siap saji ke seluruh titik pengungsian di wilayah Abang.',priority:'mendesak',joined:3,max:8,skills:['Logistik','Transportasi'],durasi:'3-5 hari',status:'open'},
  {id:2,dis_id:1,icon:'firstAid',title:'Pelayanan Medis Posko',desc:'Memberikan pelayanan kesehatan dasar bagi pengungsi, screening penyakit pasca banjir.',priority:'mendesak',joined:2,max:5,skills:['Medis','Perawat'],durasi:'5-7 hari',status:'open'},
  {id:3,dis_id:1,icon:'home',title:'Pendataan Kerusakan Rumah',desc:'Mendata rumah yang rusak akibat banjir untuk keperluan klaim asuransi dan rehab.',priority:'normal',joined:1,max:4,skills:['Teknis','Administrasi'],durasi:'2-3 hari',status:'open'},
  {id:4,dis_id:1,icon:'water',title:'Operasi Evakuasi Perahu',desc:'Membantu operasi evakuasi warga yang masih terisolir menggunakan perahu karet.',priority:'mendesak',joined:4,max:6,skills:['SAR','Renang'],durasi:'1-2 hari',status:'open'},
  {id:5,dis_id:3,icon:'firstAid',title:'Distribusi APD Erupsi',desc:'Mendistribusikan masker N95 dan kacamata pelindung di titik evakuasi.',priority:'mendesak',joined:5,max:10,skills:['Logistik'],durasi:'7-14 hari',status:'open'},
  {id:6,dis_id:3,icon:'bus',title:'Koordinasi Transportasi Evakuasi',desc:'Mengkoordinasikan armada bus untuk evakuasi warga dari zona bahaya.',priority:'mendesak',joined:2,max:6,skills:['Transportasi','Koordinasi'],durasi:'7 hari',status:'open'},
  {id:7,dis_id:3,icon:'people',title:'Trauma Healing Pengungsi',desc:'Memberikan pendampingan psikologis bagi pengungsi, terutama anak-anak.',priority:'normal',joined:1,max:4,skills:['Psikologi'],durasi:'14 hari',status:'open'},
  {id:8,dis_id:2,icon:'tool',title:'Pencarian Korban Longsor',desc:'Operasi pencarian korban tertimbun menggunakan alat berat dan tangan.',priority:'mendesak',joined:8,max:10,skills:['SAR','Teknis'],durasi:'3-5 hari',status:'open'}
];

const SEED_REPORTS = [
  {id:'HT-2026-0847',dis_id:null,reporter_id:5,reporter_nama:'I Wayan Putra',reporter_peran:'Kepala Desa',kabupaten:'Badung',kecamatan:'Mengwi',desa:'Desa Bringkit',
   type:'Banjir',waktu:'2026-06-19T08:30:00',tingkat:'merah',ppl:150,anak:35,lansia:20,difabel:5,bumil:2,
   desc:'Banjir akibat saluran irigasi tersumbat. Air merendam 45 rumah setinggi 60cm.',
   needs:['Pompa air','Makanan siap saji','Terpal'],akses:'normal',status:'BARU',
   admin_notes:'',koordinator:'',posko:'',nama_resmi:'',submitted:'2026-06-19T08:45:00'},
  {id:'HT-2026-0846',dis_id:null,reporter_id:6,reporter_nama:'Ni Made Sari',reporter_peran:'Relawan PMI',kabupaten:'Gianyar',kecamatan:'Tegallalang',desa:'Desa Kenderan',
   type:'Longsor',waktu:'2026-06-19T06:00:00',tingkat:'oranye',ppl:60,anak:12,lansia:9,difabel:2,bumil:1,
   desc:'Longsor kecil menutup akses jalan desa. 3 rumah terkena.',
   needs:['Alat berat','Makanan'],akses:'terbatas',status:'DIREVIEW',
   admin_notes:'Menunggu konfirmasi lapangan',koordinator:'',posko:'',nama_resmi:'',submitted:'2026-06-19T07:00:00'},
  {id:'HT-2026-0845',dis_id:1,reporter_id:7,reporter_nama:'Putu Agus Wirawan',reporter_peran:'BPBD',kabupaten:'Karangasem',kecamatan:'Abang',desa:'Desa Culik',
   type:'Banjir',waktu:'2026-06-18T06:00:00',tingkat:'merah',ppl:2840,anak:680,lansia:320,difabel:45,bumil:28,
   desc:'Laporan awal bencana banjir bandang Karangasem.',
   needs:['Makanan','Air','Obat'],akses:'terbatas',status:'DISETUJUI',
   admin_notes:'Laporan valid, bencana dikonfirmasi.',koordinator:'I Wayan Suartha',posko:'SDN 1 Culik',nama_resmi:'Bencana Banjir Karangasem',submitted:'2026-06-18T07:00:00'}
];

const SEED_USERS = [
  {id:1,email:'admin@helptrack.id',password:'admin123',nama:'Admin HelpTrack',role:'admin',avatar:'AD',status:'active'},
  {id:2,email:'dona@example.com',password:'demo123',nama:'Ni Luh Donatur',role:'donatur',avatar:'ND',status:'active'},
  {id:3,email:'relawan@example.com',password:'demo123',nama:'I Gede Relawan',role:'relawan',avatar:'GR',status:'pending'},
  {id:4,email:'relawan2@example.com',password:'demo123',nama:'Ketut Volunteer',role:'relawan',avatar:'KV',status:'active'},
  {id:5,email:'pelapor@example.com',password:'demo123',nama:'I Wayan Putra',role:'pelapor',avatar:'WP',status:'active'},
  {id:6,email:'ni@example.com',password:'demo123',nama:'Ni Made Sari',role:'pelapor',avatar:'NS',status:'active'},
  {id:7,email:'putu@example.com',password:'demo123',nama:'Putu Agus Wirawan',role:'pelapor',avatar:'PA',status:'active'}
];

const SEED_DONATIONS = [
  {id:1,dis_id:1,user_id:2,nama:'Ni Luh Donatur',type:'barang',items:[{n:'Makanan',qty:50},{n:'Air Bersih',qty:100}],total_items:150,status:'tersalur',waktu:'2026-06-19T09:00:00'},
  {id:2,dis_id:3,user_id:2,nama:'Ni Luh Donatur',type:'dana',jumlah:500000,method:'QRIS',status:'diterima',waktu:'2026-06-18T14:00:00'},
  {id:3,dis_id:2,user_id:2,nama:'Ni Luh Donatur',type:'barang',items:[{n:'Makanan',qty:30}],total_items:30,status:'dalam_proses',waktu:'2026-06-17T10:00:00'}
];

const SEED_VOLUNTEER_TASKS = [
  {task_id:1,user_id:4,status:'aktif',joined:'2026-06-19T08:00:00'},
  {task_id:5,user_id:4,status:'selesai',joined:'2026-06-18T10:00:00'}
];

function getStore() {
  try {
    const d = localStorage.getItem(HT_KEY);
    const store = d ? migrateStore(JSON.parse(d)) : initStore();
    const sessionData = sessionStorage.getItem(HT_SESSION_KEY);
    if (sessionData) {
      try {
        const sessionUser = JSON.parse(sessionData);
        if (!store.currentUser || store.currentUser.id !== sessionUser.id) {
          store.currentUser = sessionUser;
        }
      } catch (e) {}
    }
    return store;
  } catch (e) {
    return initStore();
  }
}
function saveStore(s, { excludeCurrentUser = false } = {}) {
  const payload = excludeCurrentUser ? { ...s, currentUser: null } : s;
  localStorage.setItem(HT_KEY, JSON.stringify(payload));
}
function migrateStore(s) {
  if (!s || typeof s !== 'object') return initStore();
  s.users = Array.isArray(s.users) ? s.users : JSON.parse(JSON.stringify(SEED_USERS));
  s.disasters = Array.isArray(s.disasters) ? s.disasters : JSON.parse(JSON.stringify(SEED_DISASTERS));
  s.reports = Array.isArray(s.reports) ? s.reports : JSON.parse(JSON.stringify(SEED_REPORTS));
  s.donations = Array.isArray(s.donations) ? s.donations : JSON.parse(JSON.stringify(SEED_DONATIONS));
  s.tasks = Array.isArray(s.tasks) ? s.tasks : JSON.parse(JSON.stringify(SEED_TASKS));
  s.volunteerTasks = Array.isArray(s.volunteerTasks) ? s.volunteerTasks : JSON.parse(JSON.stringify(SEED_VOLUNTEER_TASKS));
  s.poskoList = Array.isArray(s.poskoList) ? s.poskoList : JSON.parse(JSON.stringify(SEED_POSKOLIST));
  s.users.forEach((u) => { if (u.role) u.role = String(u.role).toLowerCase(); });
  if (s.currentUser?.role) s.currentUser.role = String(s.currentUser.role).toLowerCase();
  s.disasters.forEach((d) => {
    d.needs?.forEach((n) => { n.e = normalizeIconKey(n.e, n.n); });
  });
  s.tasks.forEach((t) => { t.icon = normalizeIconKey(t.icon, t.title); });
  saveStore(s);
  return s;
}
function normalizeIconKey(icon, label) {
  const valid = ['food','water','firstAid','home','tool','medical','bus','fire','people','package'];
  if (valid.includes(icon)) return icon;
  const key = String(label || '').toLowerCase();
  if (key.includes('makan')) return 'food';
  if (key.includes('air') || key.includes('perahu')) return 'water';
  if (key.includes('obat') || key.includes('medis') || key.includes('masker')) return 'firstAid';
  if (key.includes('rumah') || key.includes('tenda') || key.includes('selimut')) return 'home';
  if (key.includes('bus')) return 'bus';
  if (key.includes('api') || key.includes('pemadam')) return 'fire';
  if (key.includes('trauma')) return 'people';
  if (key.includes('alat') || key.includes('excavator') || key.includes('sar')) return 'tool';
  return 'package';
}
function initStore() {
  const s = {
    disasters: JSON.parse(JSON.stringify(SEED_DISASTERS)),
    poskoList: JSON.parse(JSON.stringify(SEED_POSKOLIST)),
    tasks: JSON.parse(JSON.stringify(SEED_TASKS)),
    reports: JSON.parse(JSON.stringify(SEED_REPORTS)),
    users: JSON.parse(JSON.stringify(SEED_USERS)),
    donations: JSON.parse(JSON.stringify(SEED_DONATIONS)),
    volunteerTasks: JSON.parse(JSON.stringify(SEED_VOLUNTEER_TASKS)),
    currentUser: null
  };
  saveStore(s);
  return s;
}
function resetStore() { localStorage.removeItem(HT_KEY); sessionStorage.removeItem(HT_SESSION_KEY); window.store = initStore(); }

window.store = getStore();
window.KABUPATEN = KABUPATEN;
window.KECAMATAN = KECAMATAN;
window.saveStore = saveStore;
window.resetStore = resetStore;
