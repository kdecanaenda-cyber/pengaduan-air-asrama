// Akses data laporan. HANYA untuk kode server (API route & server component) —
// jangan di-import dari komponen "use client", karena memakai service role key.
//
// - Jika SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di-set: data disimpan di Supabase.
// - Jika tidak di-set dan mode development: data disimpan di memori (hilang saat restart),
//   supaya website tetap bisa dicoba tanpa Supabase.
// - Jika tidak di-set di produksi: error, agar laporan tidak hilang diam-diam.

import type { SupabaseClient } from "@supabase/supabase-js";
import { randomBytes, randomUUID } from "crypto";
import type { DataPengaduan, StatusLaporan } from "./pengaduan";
import { KonfigurasiSupabaseError, supabaseServer } from "./supabase";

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

/** Detail error asli dari Supabase, untuk ditampilkan di respons API. */
export type DetailErrorSupabase = {
  langkah: string;
  message: string;
  details: string | null;
  hint: string | null;
  code: string | null;
  saran: string | null;
};

export class SupabaseOperasiError extends Error {
  constructor(public detail: DetailErrorSupabase) {
    super(`${detail.langkah}: ${detail.message}`);
  }
}

type ErrorMentah = {
  message?: string;
  details?: string | null;
  hint?: string | null;
  code?: string | null;
  status?: number | string;
  statusCode?: number | string;
  error?: string;
};

/** Tebakan penyebab umum berdasarkan kode/pesan error Supabase. */
function saranUntuk(e: ErrorMentah): string | null {
  const m = `${e.message ?? ""} ${e.details ?? ""} ${e.error ?? ""}`.toLowerCase();
  const code = String(e.code ?? "");
  if (code === "42501" || m.includes("row-level security"))
    return "Ditolak RLS: kunci yang dipakai bukan service_role/secret key. Periksa SUPABASE_SERVICE_ROLE_KEY di Vercel.";
  if (m.includes("invalid api key") || m.includes("invalid jwt") || m.includes("unauthorized") || m.includes("signature"))
    return "Kunci API ditolak: pastikan SUPABASE_SERVICE_ROLE_KEY lengkap dan berasal dari project yang sama dengan SUPABASE_URL.";
  if (code === "PGRST205" || code === "42P01" || m.includes("could not find the table") || m.includes("does not exist"))
    return "Tabel 'laporan' belum ada: jalankan supabase/schema.sql di SQL Editor Supabase.";
  if (code === "PGRST204" || m.includes("could not find the") && m.includes("column"))
    return "Nama kolom tidak cocok: jalankan ulang supabase/schema.sql agar struktur tabel sesuai.";
  if (code === "23514")
    return "Nilai melanggar CHECK constraint (jenis/status): pastikan schema.sql versi terbaru sudah dijalankan.";
  if (m.includes("bucket not found"))
    return "Bucket 'foto-laporan' belum ada: jalankan bagian bucket di supabase/schema.sql atau buat lewat menu Storage.";
  if (m.includes("fetch failed") || m.includes("enotfound") || m.includes("getaddrinfo"))
    return "Server Supabase tidak terjangkau: periksa SUPABASE_URL (contoh: https://abcdefgh.supabase.co) dan pastikan project tidak di-pause.";
  return null;
}

/** Balasan berupa halaman HTML berarti permintaan tidak sampai ke API Supabase. */
function balasanHtml(e: ErrorMentah): boolean {
  return /^\s*<(!doctype|html|head|body)/i.test(`${e.message ?? ""}${e.details ?? ""}`);
}

function bungkusError(langkah: string, e: ErrorMentah): SupabaseOperasiError {
  if (balasanHtml(e)) {
    return new SupabaseOperasiError({
      langkah,
      message: "Server membalas dengan halaman HTML, bukan respons API Supabase.",
      details: null,
      hint: null,
      code: e.code ? String(e.code) : null,
      saran:
        "SUPABASE_URL kemungkinan salah. Gunakan Project URL berbentuk https://<project-ref>.supabase.co " +
        "dari Project Settings → Data API (bukan alamat supabase.com atau dashboard).",
    });
  }
  return new SupabaseOperasiError({
    langkah,
    message: e.message || e.error || "Error tanpa pesan dari Supabase.",
    details: e.details ?? null,
    hint: e.hint ?? null,
    code: e.code ? String(e.code) : e.statusCode ? `HTTP ${e.statusCode}` : e.status ? `HTTP ${e.status}` : null,
    saran: saranUntuk(e),
  });
}

function db(): SupabaseClient | null {
  let conf;
  try {
    conf = supabaseServer();
  } catch (err) {
    if (err instanceof KonfigurasiSupabaseError) throw new DatabaseBelumSiapError(err.message);
    throw err;
  }
  if (conf) return conf.client;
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
    if (error) throw bungkusError("Upload foto ke Storage (bucket foto-laporan)", error as ErrorMentah);
  }

  const { error } = await client.from("laporan").insert({ nomor_tiket, ...data, foto_path });
  if (error) {
    if (foto_path) await client.storage.from(BUCKET_FOTO).remove([foto_path]);
    throw bungkusError("Insert ke tabel laporan", error);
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
  if (error) throw bungkusError("Membaca tabel laporan", error);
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
  if (error) throw bungkusError("Mengubah status laporan", error);
  return data as Laporan | null;
}
