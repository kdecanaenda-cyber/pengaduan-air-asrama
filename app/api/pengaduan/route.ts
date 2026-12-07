import { NextResponse } from "next/server";
import { validasiPengaduan, type DataPengaduan } from "@/lib/pengaduan";
import { DatabaseBelumSiapError, simpanLaporan } from "@/lib/db";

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
    const belumSiap = err instanceof DatabaseBelumSiapError;
    return NextResponse.json(
      {
        message: belumSiap
          ? "Layanan laporan belum siap (database belum dikonfigurasi). Hubungi pengelola asrama."
          : "Terjadi kesalahan di server saat menyimpan laporan. Coba lagi beberapa saat lagi.",
      },
      { status: belumSiap ? 503 : 500 },
    );
  }
}
