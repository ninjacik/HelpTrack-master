import { supabase, supabaseConfigured } from '../lib/supabase.js';

function generateReportId() {
  return `HT-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
}

function mapReport(row) {
  return {
    id: row.kode || row.id,
    db_id: row.id,
    dis_id: row.dis_id || null,
    reporter_id: row.reporter_id,
    reporter_nama: row.reporter_nama || 'Pelapor',
    reporter_peran: row.reporter_peran || 'pelapor',
    kabupaten: row.kabupaten,
    kecamatan: row.kecamatan,
    desa: row.desa,
    type: row.type,
    waktu: row.waktu,
    tingkat: row.tingkat,
    ppl: row.ppl || 0,
    anak: row.anak || 0,
    lansia: row.lansia || 0,
    difabel: row.difabel || 0,
    bumil: row.bumil || 0,
    desc: row.deskripsi || '',
    needs: row.needs || [],
    dokumentasi: row.dokumentasi || [],
    photos: row.dokumentasi || [],
    akses: row.akses || 'normal',
    status: row.status || 'BARU',
    admin_notes: row.admin_notes || '',
    koordinator: row.koordinator || '',
    posko: row.posko || '',
    nama_resmi: row.nama_resmi || '',
    lat: Number(row.lat || 0),
    lng: Number(row.lng || 0),
    submitted: row.submitted_at || row.created_at,
  };
}

function toDbPayload(report) {
  return {
    kode: report.id || generateReportId(),
    dis_id: report.dis_id || null,
    reporter_id: report.reporter_id || null,
    reporter_nama: report.reporter_nama,
    reporter_peran: report.reporter_peran || 'pelapor',
    kabupaten: report.kabupaten,
    kecamatan: report.kecamatan,
    desa: report.desa,
    type: report.type,
    waktu: report.waktu,
    tingkat: report.tingkat,
    ppl: Number(report.ppl || 0),
    anak: Number(report.anak || 0),
    lansia: Number(report.lansia || 0),
    difabel: Number(report.difabel || 0),
    bumil: Number(report.bumil || 0),
    deskripsi: report.desc || report.deskripsi || '',
    needs: report.needs || [],
    dokumentasi: report.dokumentasi || report.photos || [],
    akses: report.akses || 'normal',
    status: report.status || 'BARU',
    admin_notes: report.admin_notes || '',
    koordinator: report.koordinator || '',
    posko: report.posko || '',
    nama_resmi: report.nama_resmi || '',
    lat: Number(report.lat || 0),
    lng: Number(report.lng || 0),
    submitted_at: report.submitted || new Date().toISOString(),
  };
}

export const LaporanService = {
  generateReportId,
  mapReport,

  async getAll() {
    if (!supabaseConfigured) return null;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return null;
    const { data, error } = await supabase
      .from('laporan_bencana')
      .select('*')
      .order('submitted_at', { ascending: false });
    if (error) throw error;
    return data.map(mapReport);
  },

  async create(report) {
    if (!supabaseConfigured) return null;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return null;
    const payload = toDbPayload({ ...report, id: report.id || generateReportId() });
    const { data, error } = await supabase
      .from('laporan_bencana')
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return mapReport(data);
  },

  async update(report, patch) {
    if (!supabaseConfigured) return null;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return null;
    const target = report.db_id ? { column: 'id', value: report.db_id } : { column: 'kode', value: report.id };
    const { data, error } = await supabase
      .from('laporan_bencana')
      .update(toDbPayload({ ...report, ...patch }))
      .eq(target.column, target.value)
      .select()
      .single();
    if (error) throw error;
    return mapReport(data);
  },
};
