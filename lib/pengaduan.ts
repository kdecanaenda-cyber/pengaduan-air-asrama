// Konstanta & validasi yang dipakai bersama oleh form (client) dan API route (server).

// Daftar gedung asrama, dikelompokkan untuk dropdown (<optgroup>).
export const KELOMPOK_GEDUNG = [
  {
    label: "Gedung Putri (A – F)",
    gedung: ["Gedung A", "Gedung B", "Gedung C", "Gedung D", "Gedung E", "Gedung F"],
  },
  {
    label: "Gedung Putra (1 – 12)",
    gedung: Array.from({ length: 12 }, (_, i) => `Gedung ${i + 1}`),
  },
] as const;

// Daftar datar seluruh gedung — dipakai untuk validasi di client & server.
export const GEDUNG_ASRAMA: readonly string[] = KELOMPOK_GEDUNG.flatMap((k) => k.gedung);

export const JENIS_MASALAH = [
  { value: "keruh", label: "Keruh" },
  { value: "berbau", label: "Berbau" },
  { value: "berwarna", label: "Berwarna" },
  { value: "tidak-mengalir", label: "Tidak mengalir" },
  { value: "lainnya", label: "Lainnya" },
] as const;

// Vercel membatasi body request serverless ±4,5 MB, jadi batas foto dibuat 4 MB.
export const MAX_FOTO_BYTES = 4 * 1024 * 1024; // 4 MB
export const TIPE_FOTO = ["image/jpeg", "image/png", "image/webp"];

export type DataPengaduan = {
  nama: string;
  nim: string;
  gedung: string;
  kamar: string;
  jenis: string;
  deskripsi: string;
};

export type ErrorPengaduan = Partial<Record<keyof DataPengaduan | "foto", string>>;

export function validasiPengaduan(
  d: DataPengaduan,
  foto?: { size: number; type: string } | null,
): ErrorPengaduan {
  const e: ErrorPengaduan = {};
  if (d.nama.trim().length < 3) e.nama = "Nama minimal 3 karakter.";
  // TODO: sesuaikan format NIM Telkom University (saat ini: 10–12 digit angka).
  if (!/^\d{10,12}$/.test(d.nim.trim())) e.nim = "NIM harus 10–12 digit angka.";
  if (!GEDUNG_ASRAMA.includes(d.gedung))
    e.gedung = "Pilih gedung asrama.";
  if (!/^[A-Za-z0-9-]{1,10}$/.test(d.kamar.trim()))
    e.kamar = "Isi nomor kamar, contoh: 203 atau B-12.";
  if (!JENIS_MASALAH.some((j) => j.value === d.jenis)) e.jenis = "Pilih jenis masalah.";
  const panjang = d.deskripsi.trim().length;
  if (panjang < 20) e.deskripsi = "Deskripsi minimal 20 karakter agar mudah ditindaklanjuti.";
  else if (panjang > 1000) e.deskripsi = "Deskripsi maksimal 1000 karakter.";
  if (foto && foto.size > 0) {
    if (!TIPE_FOTO.includes(foto.type)) e.foto = "Format foto harus JPG, PNG, atau WEBP.";
    else if (foto.size > MAX_FOTO_BYTES) e.foto = "Ukuran foto maksimal 4 MB.";
  }
  return e;
}
