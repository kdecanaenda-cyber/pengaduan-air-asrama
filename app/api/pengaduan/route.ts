import { NextResponse } from "next/server";
import { validasiPengaduan, type DataPengaduan } from "@/lib/pengaduan";
import { DatabaseBelumSiapError, SupabaseOperasiError, simpanLaporan } from "@/lib/db";

// Tidak menulis ke filesystem — aman untuk Vercel. Data disimpan ke Supabase (lihat lib/db.ts).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { message: "Format data tidak valid. Muat ulang halaman lalu coba lagi." },
      { status: 400 },
    );
  }

  const str = (k: string) => String(form.get(k) ?? "").trim();
  const data: DataPengaduan = {
    nama: str("nama"),
    nim: str("nim"),
    gedung: str("gedung"),
    kamar: str("kamar"),
    jenis: str("jenis"),
    deskripsi: str("deskripsi"),
  };
  const fotoRaw = form.get("foto");
  const foto = fotoRaw instanceof File && fotoRaw.size > 0 ? fotoRaw : null;

  // Validasi ulang di server — jangan hanya mengandalkan validasi di browser.
  const errors = validasiPengaduan(data, foto);
  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ message: "Beberapa isian belum sesuai:", errors }, { status: 422 });
  }

  try {
    const id = await simpanLaporan(data, foto);
    console.log("[pengaduan] laporan baru:", id, data.gedung, data.kamar, data.jenis);
    // TODO: kirim notifikasi ke pengelola (email/WhatsApp) bila diperlukan.
    return NextResponse.json({ id, message: "Laporan berhasil dikirim." }, { status: 201 });
  } catch (err) {
    console.error("[pengaduan] gagal menyimpan laporan:", err);

    // Konfigurasi Supabase belum di-set / salah (pesan ini tidak memuat isi kunci).
    if (err instanceof DatabaseBelumSiapError) {
      return NextResponse.json(
        {
          message: "Layanan laporan belum siap (konfigurasi database belum benar).",
          detail: { langkah: "Konfigurasi Supabase", message: err.message },
        },
        { status: 503 },
      );
    }

    // Error asli dari Supabase (message, details, hint, code) + saran penyebab.
    // TODO: setelah semuanya berjalan stabil, pertimbangkan untuk menyembunyikan `detail`
    // dari pengunjung umum (cukup dicatat di log Vercel).
    if (err instanceof SupabaseOperasiError) {
      return NextResponse.json(
        { message: "Terjadi kesalahan di server saat menyimpan laporan.", detail: err.detail },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        message: "Terjadi kesalahan di server saat menyimpan laporan.",
        detail: {
          langkah: "Server",
          message: err instanceof Error ? err.message : String(err),
        },
      },
      { status: 500 },
    );
  }
}
