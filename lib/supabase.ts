// Inisialisasi client Supabase untuk SERVER saja (jangan di-import dari komponen "use client").
//
// Kunci yang diterima (salah satu, pakai kunci RAHASIA milik server):
//   - SUPABASE_SERVICE_ROLE_KEY  : JWT lama "service_role" (eyJ...) ATAU kunci baru "sb_secret_..."
//   - SUPABASE_SECRET_KEY        : alias, untuk kunci baru "sb_secret_..."
// URL yang diterima: SUPABASE_URL (atau NEXT_PUBLIC_SUPABASE_URL sebagai cadangan).
//
// Kunci publik (anon / "sb_publishable_...") DITOLAK, karena tabel laporan dikunci RLS
// sehingga insert dengan kunci publik pasti gagal.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Konfigurasi Supabase belum di-set atau salah. Pesannya aman ditampilkan (tidak memuat isi kunci). */
export class KonfigurasiSupabaseError extends Error {}

/** Hilangkan spasi, baris baru, dan tanda kutip yang sering ikut tersalin saat mengisi env di Vercel. */
function bersihkan(v: string | undefined): string {
  return (v ?? "").trim().replace(/^['"]|['"]$/g, "").trim();
}

function normalisasiUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new KonfigurasiSupabaseError(
      `SUPABASE_URL tidak valid ("${raw.slice(0, 60)}"). Contoh yang benar: https://abcdefgh.supabase.co`,
    );
  }
  // Alamat website/dashboard Supabase (supabase.com) BUKAN alamat API project.
  // Jika berupa URL dashboard (/dashboard/project/<ref>), ubah otomatis ke https://<ref>.supabase.co.
  const host = url.hostname.toLowerCase();
  if (host === "supabase.com" || host.endsWith(".supabase.com")) {
    const ref = url.pathname.match(/\/project\/([a-z0-9]{10,40})(?:\/|$)/i)?.[1];
    if (ref) {
      const benar = `https://${ref.toLowerCase()}.supabase.co`;
      console.warn(
        `[supabase] SUPABASE_URL berisi alamat dashboard; memakai ${benar}. Sebaiknya perbarui env di Vercel.`,
      );
      return benar;
    }
    throw new KonfigurasiSupabaseError(
      `SUPABASE_URL berisi alamat website Supabase (${url.origin}), bukan alamat API project. ` +
        "Gunakan Project URL berbentuk https://<project-ref>.supabase.co dari Project Settings → Data API.",
    );
  }
  // Orang sering menyalin URL REST API lengkap; yang dibutuhkan hanya origin project-nya.
  if (url.pathname !== "/" && url.pathname !== "") {
    console.warn(`[supabase] path "${url.pathname}" pada SUPABASE_URL diabaikan; memakai ${url.origin}`);
  }
  return url.origin;
}

function payloadJwt(key: string): { role?: string } | null {
  const parts = key.split(".");
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export type JenisKunci = "sb_secret" | "service_role_jwt";

function periksaKunci(key: string): JenisKunci {
  if (key.startsWith("sb_secret_")) return "sb_secret";
  if (key.startsWith("sb_publishable_")) {
    throw new KonfigurasiSupabaseError(
      "Kunci yang di-set adalah publishable key (sb_publishable_...). Gunakan secret key (sb_secret_...) " +
        "dari Project Settings → API Keys.",
    );
  }
  const jwt = payloadJwt(key);
  if (jwt?.role === "service_role") return "service_role_jwt";
  if (jwt?.role === "anon") {
    throw new KonfigurasiSupabaseError(
      "Kunci yang di-set adalah anon key. Gunakan service_role key (atau secret key sb_secret_...) " +
        "dari Project Settings → API.",
    );
  }
  throw new KonfigurasiSupabaseError(
    "Format SUPABASE_SERVICE_ROLE_KEY tidak dikenali. Harus berupa secret key (sb_secret_...) " +
      "atau JWT service_role (diawali eyJ...). Pastikan tidak ada karakter yang terpotong saat disalin.",
  );
}

let cache: { client: SupabaseClient; sidikJari: string; jenisKunci: JenisKunci } | null = null;

/**
 * Mengembalikan client Supabase, atau null jika Supabase sama sekali belum dikonfigurasi
 * (dipakai lib/db.ts untuk fallback memori saat development).
 * Melempar KonfigurasiSupabaseError jika konfigurasinya ada tetapi salah/tidak lengkap.
 */
export function supabaseServer(): { client: SupabaseClient; jenisKunci: JenisKunci } | null {
  const urlRaw = bersihkan(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = bersihkan(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY);

  if (!urlRaw && !key) return null;
  if (!urlRaw) throw new KonfigurasiSupabaseError("SUPABASE_URL belum di-set.");
  if (!key) {
    throw new KonfigurasiSupabaseError(
      "SUPABASE_SERVICE_ROLE_KEY (atau SUPABASE_SECRET_KEY) belum di-set.",
    );
  }

  const url = normalisasiUrl(urlRaw);
  const sidikJari = `${url}|${key.length}|${key.slice(-6)}`;
  if (cache?.sidikJari === sidikJari) return cache;

  const jenisKunci = periksaKunci(key);
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  cache = { client, sidikJari, jenisKunci };
  return cache;
}
