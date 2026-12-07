// Akses data laporan. HANYA untuk kode server (API route & server component) —
// jangan di-import dari komponen "use client", karena memakai service role key.
//
// - Jika SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di-set: data disimpan di Supabase.
// - Jika tidak di-set dan mode development: data disimpan di memori (hilang saat restart),
//   supaya website tetap bisa dicoba tanpa Supabase.
// - Jika tidak di-set di produksi: error, agar laporan tidak hilang diam-diam.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomBytes, randomUUID } from "crypto";
import type { DataPengaduan, StatusLaporan } from "./pengaduan";

export const BUCKET_FOTO = "foto-laporan";

export type Laporan = {
  id: string;
  nomor_tiket: string;
  nama: string;
  nim: string;
  gedung: string;
  kamar: string;
  jenis: string;
  deskripsi: string;
  foto_path: string | null;
  status: StatusLaporan;
  dibuat_pada: string;
  diperbarui_pada: string;
};

export class DatabaseBelumSiapError extends Error {}

let supabase: SupabaseClient | null = null;

function db(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    supabase ??= createClient(url, key, { auth: { persistSession: false } });
    return supabase;
  }
  if (process.env.NODE_ENV === "production") {
    throw new DatabaseBelumSiapError(
      "SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum di-set di environment variables.",
    );
  }
  return null; // mode memori (development)
}

// Penyimpanan memori untuk development; disimpan di globalThis agar tidak reset saat hot reload.
const g = globalThis as unknown as { __laporanMemori?: Laporan[] };
const memori = (g.__laporanMemori ??= []);

export function modePenyimpanan(): "supabase" | "memori" {
  return db() ? "supabase" : "memori";
}

/** Nomor tiket, contoh: LAP-20261207-7A7BD7 */
function buatNomorTiket(): string {
  const tgl = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `LAP-${tgl}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

const EKSTENSI: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function simpanLaporan(data: DataPengaduan, foto: File | null): Promise<string> {
  const client = db();
  const nomor_tiket = buatNomorTiket();

  if (!client) {
    const now = new Date().toISOString();
    memori.unshift({
      id: randomUUID(),
      nomor_tiket,
      ...data,
      foto_path: null, // mode memori tidak menyimpan foto
      status: "Menunggu",
      dibuat_pada: now,
      diperbarui_pada: now,
    });
    return nomor_tiket;
  }

  let foto_path: string | null = null;
  if (foto) {
    foto_path = `${nomor_tiket}/${randomUUID()}.${EKSTENSI[foto.type] ?? "jpg"}`;
    const { error } = await client.storage
      .from(BUCKET_FOTO)
      .upload(foto_path, Buffer.from(await foto.arrayBuffer()), { contentType: foto.type });
    if (error) throw new Error(`Gagal mengunggah foto: ${error.message}`);
  }

  const { error } = await client.from("laporan").insert({ nomor_tiket, ...data, foto_path });
  if (error) {
    if (foto_path) await client.storage.from(BUCKET_FOTO).remove([foto_path]);
    throw new Error(`Gagal menyimpan laporan: ${error.message}`);
  }
  return nomor_tiket;
}

/** Laporan terbaru beserta signed URL foto (berlaku 1 jam). */
export async function daftarLaporan(
  batas = 500,
): Promise<(Laporan & { foto_url: string | null })[]> {
  const client = db();
  if (!client) return memori.slice(0, batas).map((l) => ({ ...l, foto_url: null }));

  const { data, error } = await client
    .from("laporan")
    .select("*")
    .order("dibuat_pada", { ascending: false })
    .limit(batas);
  if (error) throw new Error(`Gagal membaca laporan: ${error.message}`);
  const rows = (data ?? []) as Laporan[];

  const paths = rows.map((r) => r.foto_path).filter((p): p is string => !!p);
  const urls = new Map<string, string>();
  if (paths.length > 0) {
    const { data: signed } = await client.storage.from(BUCKET_FOTO).createSignedUrls(paths, 3600);
    signed?.forEach((s) => s.path && s.signedUrl && urls.set(s.path, s.signedUrl));
  }
  return rows.map((r) => ({ ...r, foto_url: r.foto_path ? urls.get(r.foto_path) ?? null : null }));
}

export async function ubahStatus(id: string, status: StatusLaporan): Promise<Laporan | null> {
  const client = db();
  if (!client) {
    const l = memori.find((x) => x.id === id);
    if (!l) return null;
    l.status = status;
    l.diperbarui_pada = new Date().toISOString();
    return l;
  }
  const { data, error } = await client
    .from("laporan")
    .update({ status })
    .eq("id", id)
    .select()
    .maybeSingle();
  if (error) throw new Error(`Gagal mengubah status: ${error.message}`);
  return data as Laporan | null;
}
