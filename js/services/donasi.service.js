import { supabase, supabaseConfigured } from '../lib/supabase.js';

function mapDonation(row) {
  return {
    id: row.id,
    kode: row.kode,
    dis_id: row.dis_id,
    user_id: row.user_id,
    nama: row.nama,
    type: row.type,
    jumlah: row.jumlah,
    method: row.method,
    items: row.items || [],
    total_items: row.total_items || 0,
    status: row.status,
    waktu: row.waktu || row.created_at,
  };
}

function toDbPayload(donation) {
  return {
    kode: donation.kode,
    dis_id: String(donation.dis_id),
    user_id: donation.user_id || null,
    nama: donation.nama,
    type: donation.type,
    jumlah: donation.jumlah || null,
    method: donation.method || null,
    items: donation.items || [],
    total_items: donation.total_items || 0,
    status: donation.status,
    waktu: donation.waktu || new Date().toISOString(),
  };
}

export const DonasiService = {
  async getAll() {
    if (!supabaseConfigured) return null;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return null;
    const { data, error } = await supabase
      .from('donasi')
      .select('*')
      .order('waktu', { ascending: false });
    if (error) throw error;
    return data.map(mapDonation);
  },

  async create(donation) {
    if (!supabaseConfigured) return null;
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) return null;
    const { data, error } = await supabase
      .from('donasi')
      .insert(toDbPayload(donation))
      .select()
      .single();
    if (error) throw error;
    return mapDonation(data);
  },
};
