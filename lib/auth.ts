// Proteksi sederhana halaman admin dengan satu password (ADMIN_PASSWORD).
// Setelah login, browser menyimpan cookie httpOnly berisi token bertanda tangan HMAC.
// Mengganti ADMIN_PASSWORD otomatis membatalkan semua sesi yang sudah ada.

import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE_ADMIN = "admin_sesi";
export const DURASI_SESI_DETIK = 8 * 60 * 60; // 8 jam

// PIN default HANYA berlaku saat development (npm run dev).
// Di produksi (Vercel), ADMIN_PASSWORD WAJIB di-set; jika tidak, halaman admin terkunci.
const PIN_DEFAULT_DEV = "123456";

export function passwordAdmin(): string | null {
  const pw = process.env.ADMIN_PASSWORD?.trim();
  if (pw) return pw;
  return process.env.NODE_ENV === "production" ? null : PIN_DEFAULT_DEV;
}

function kunci(pw: string) {
  return createHash("sha256").update(`lapor-air-admin:${pw}`).digest();
}

function tandaTangan(payload: string, pw: string) {
  return createHmac("sha256", kunci(pw)).update(payload).digest("base64url");
}

function samaPersis(a: string, b: string) {
  const ba = createHash("sha256").update(a).digest();
  const bb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ba, bb);
}

export function cekPassword(input: string): boolean {
  const pw = passwordAdmin();
  return !!pw && samaPersis(input, pw);
}

export function buatToken(): string {
  const pw = passwordAdmin();
  if (!pw) throw new Error("ADMIN_PASSWORD belum di-set.");
  const exp = String(Math.floor(Date.now() / 1000) + DURASI_SESI_DETIK);
  return `${exp}.${tandaTangan(exp, pw)}`;
}

export function tokenValid(token: string | undefined): boolean {
  const pw = passwordAdmin();
  if (!pw || !token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return samaPersis(sig, tandaTangan(exp, pw));
}

/** Dipakai di server component & API route admin. */
export async function sudahLogin(): Promise<boolean> {
  const store = await cookies();
  return tokenValid(store.get(COOKIE_ADMIN)?.value);
}
