import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { validasiPengaduan, type DataPengaduan } from "@/lib/pengaduan";

// Route ini TIDAK menulis ke filesystem, sehingga aman dijalankan di Vercel
// (filesystem serverless Vercel bersifat read-only).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Laporan = DataPengaduan & {
  id: string;
  foto: { nama: string; tipe: string; ukuran: number } | null;
  status: "menunggu-verifikasi";
  dibuatPada: string;
};

// Penyimpanan sementara di memori.
// PERHATIAN: data ini HILANG saat server restart / instance serverless berganti,
// dan tidak dibagi antar-instance. Hanya untuk demo — gunakan database untuk produksi.
const laporanSementara: Laporan[] = [];
const MAKS_DI_MEMORI = 200;

/** Nomor tiket, contoh: LAP-20261207-7F3A9C */
function buatNomorTiket(): string {
  const tgl = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `LAP-${tgl}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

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
    return NextResponse.json(
      { message: "Beberapa isian belum sesuai:", errors },
      { status: 422 },
    );
  }

  try {
    const laporan: Laporan = {
      id: buatNomorTiket(),
      ...data,
      // Foto belum disimpan — hanya metadatanya yang dicatat.
      // TODO: unggah `foto` ke object storage (Vercel Blob, Cloudinary,
      // Supabase Storage, S3, dll) lalu simpan URL-nya di sini.
      foto: foto ? { nama: foto.name, tipe: foto.type, ukuran: foto.size } : null,
      status: "menunggu-verifikasi",
      dibuatPada: new Date().toISOString(),
    };

    // ------------------------------------------------------------------
    // TODO: SAMBUNGKAN DATABASE DI SINI.
    // Ganti penyimpanan di memori di bawah dengan insert ke database, contoh:
    //   Prisma:   await prisma.pengaduan.create({ data: laporan });
    //   Supabase: await supabase.from("pengaduan").insert(laporan);
    //   Vercel Postgres / Neon: await sql`INSERT INTO pengaduan ...`;
    // ------------------------------------------------------------------
    laporanSementara.push(laporan);
    if (laporanSementara.length > MAKS_DI_MEMORI) laporanSementara.shift();

    // console.log aman di Vercel — muncul di tab "Logs" pada dashboard project.
    console.log(
      "[pengaduan] laporan baru:",
      laporan.id,
      laporan.gedung,
      laporan.kamar,
      laporan.jenis,
    );

    // TODO: kirim notifikasi ke pengelola (email/WhatsApp) bila diperlukan.

    return NextResponse.json(
      { id: laporan.id, message: "Laporan berhasil dikirim." },
      { status: 201 },
    );
  } catch (err) {
    console.error("[pengaduan] gagal memproses laporan:", err);
    return NextResponse.json(
      { message: "Terjadi kesalahan di server saat memproses laporan. Coba lagi beberapa saat lagi." },
      { status: 500 },
    );
  }
}
