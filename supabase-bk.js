import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://nuiqjytgdibjjrcswfds.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_ouVgABvFsG7vMASL7oqw7Q_-AmUcpbf";
const LOCAL_KEY = "bk_catatan_v1";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export function bacaLokal() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
}

export function simpanLokal(rows) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(rows));
}

export async function simpanCatatanBK(payload) {
  const { data: { session } } = await supabase.auth.getSession();
  const rowLokal = {
    nis: String(payload.nis || "").trim(),
    nama: String(payload.nama || "").trim(),
    kelas: String(payload.kelas || "").trim(),
    jenis_layanan: String(payload.jenis_layanan || "").trim(),
    catatan: String(payload.catatan || "").trim(),
    created_at: new Date().toISOString(),
    synced: false
  };

  if (!session?.user) {
    const current = bacaLokal();
    current.unshift(rowLokal);
    simpanLokal(current);
    return { ok: true, mode: "local_only", reason: "Belum login Supabase" };
  }

  const { data, error } = await supabase
    .from("catatan_bk")
    .insert({
      nis: rowLokal.nis,
      nama: rowLokal.nama,
      kelas: rowLokal.kelas,
      jenis_layanan: rowLokal.jenis_layanan,
      catatan: rowLokal.catatan,
      guru_id: session.user.id
    })
    .select()
    .single();

  if (error) {
    const current = bacaLokal();
    current.unshift(rowLokal);
    simpanLokal(current);
    return { ok: false, mode: "queued_local", error };
  }

  return { ok: true, mode: "supabase", data };
}

export async function ambilCatatanBK() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.user) {
    return { source: "local", rows: bacaLokal() };
  }

  const { data, error } = await supabase
    .from("catatan_bk")
    .select("id, nis, nama, kelas, jenis_layanan, catatan, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    return { source: "local_fallback", rows: bacaLokal(), error };
  }

  return { source: "supabase", rows: data || [] };
}
export async function ambilProgramBK() {
  const { data, error } = await supabase
    .from("program_bk")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return { ok: false, rows: [], error };
  return { ok: true, rows: data || [] };
}
export async function hapusCatatanBK(id) {
  const { error } = await supabase
    .from("catatan_bk")
    .delete()
    .eq("id", id);

  if (error) return { ok: false, error };
  return { ok: true };
}
export async function simpanProgramBK(payload) {
  const { data, error } = await supabase
    .from("program_bk")
    .insert([payload])
    .select();
  if (error) return { ok: false, error };
  return { ok: true, data };
}

export async function ubahStatusProgramBK(id, statusBaru) {
  const { error } = await supabase
    .from("program_bk")
    .update({ status: statusBaru })
    .eq("id", id);
  if (error) return { ok: false, error };
  return { ok: true };
}export async function hapusProgramBK(id) {
  const { error } = await supabase
    .from("program_bk")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, error };
  return { ok: true };
} {
  const { data, error } = await supabase
    .from("catatan_bk")
    .select("*")
    .order("created_at", { ascending: false });
 }