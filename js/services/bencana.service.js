import { supabase, supabaseConfigured } from '../lib/supabase.js';

const STATUS_MAP = {
  KRITIS: 'kritis',
  AKTIF: 'aktif',
  PEMULIHAN: 'pemulihan',
  SELESAI: 'selesai',
};

const TYPE_ICONS = {
  'Banjir Bandang': 'water',
  Banjir: 'water',
  Longsor: 'alert',
  'Tanah Longsor': 'alert',
  Erupsi: 'volcano',
  Gempa: 'home',
  Kebakaran: 'fire',
};

function mapBencana(row) {
  const needs = (row.kebutuhan || []).map((k) => ({
    n: k.kategori.replace(/_/g, ' '),
    need: k.jumlah_butuh,
    got: k.jumlah_terpenuhi,
    u: k.satuan,
    kategori: k.kategori,
  }));
  const jenis = row.jenis_bencana?.[0] || 'Bencana';

  return {
    id: row.id,
    kode: row.kode,
    nama: row.nama_resmi,
    kabupaten: row.kabupaten,
    kecamatan: row.kecamatan,
    desa: row.desa,
    type: jenis,
    status: STATUS_MAP[row.status] || row.status?.toLowerCase() || 'aktif',
    lat: Number(row.koordinat_lat),
    lng: Number(row.koordinat_lng),
    ppl: row.total_pengungsi || 0,
    anak: row.jumlah_anak || 0,
    lansia: row.jumlah_lansia || 0,
    difabel: row.jumlah_difabel || 0,
    bumil: row.jumlah_bumil || 0,
    desc: row.deskripsi || '',
    needs,
    posko: row.posko?.[0]?.nama || '',
    akses: row.akses_jalan || 'normal',
    relawan: row._count?.tugas ?? 0,
    updated: formatRelative(row.updated_at),
    tags: needs.slice(0, 3).map((n) => n.kategori),
    photo_bg: gradientForStatus(row.status),
    raw: row,
  };
}

function gradientForStatus(status) {
  const map = {
    KRITIS: 'linear-gradient(135deg,#005B54,#00796B)',
    AKTIF: 'linear-gradient(135deg,#854000,#D84315)',
    PEMULIHAN: 'linear-gradient(135deg,#005B54,#1565C0)',
    SELESAI: 'linear-gradient(135deg,#1C1E26,#444957)',
  };
  return map[status] || map.AKTIF;
}

function formatRelative(iso) {
  if (!iso) return '-';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins || 1} menit lalu`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} jam lalu`;
  return `${Math.floor(hrs / 24)} hari lalu`;
}

export const BencanaService = {
  mapBencana,

  async getAll(filters = {}) {
    if (!supabaseConfigured) return null;

    let query = supabase
      .from('bencana')
      .select('*, kebutuhan(*), posko(*)')
      .order('created_at', { ascending: false });

    if (filters.status) query = query.eq('status', filters.status);
    if (filters.kabupaten) query = query.eq('kabupaten', filters.kabupaten);
    if (filters.jenis) query = query.contains('jenis_bencana', [filters.jenis]);

    const { data, error } = await query;
    if (error) throw error;
    return data.map(mapBencana);
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('bencana')
      .select('*, kebutuhan(*), posko(*), bencana_timeline(*, profiles(nama_lengkap)), tugas(*, tugas_relawan(count))')
      .eq('id', id)
      .single();
    if (error) throw error;
    return mapBencana(data);
  },

  subscribeToUpdates(callback) {
    if (!supabaseConfigured) return null;
    return supabase
      .channel('bencana-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bencana' }, callback)
      .subscribe();
  },

  typeIcon(type) {
    return TYPE_ICONS[type] || 'alert';
  },
};
