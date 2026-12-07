import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { validasiPengaduan, type DataPengaduan } from "@/lib/pengaduan";

// Penyimpanan sementara: file JSON lokal di /data.
// Catatan: cara ini hanya untuk pengembangan. Di hosting serverless (mis. Vercel)
// sistem file bersifat read-only/sementara, jadi gunakan database.
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "pengaduan.json");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

const EKSTENSI: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ message: "Format data tidak valid." }, { status: 400 });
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
    return NextResponse.json({ message: "Data belum valid.", errors }, { status: 422 });
  }

  const id = `LAP-${Date.now().toString(36).toUpperCase()}`;

  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });

    let namaFoto: string | null = null;
    if (foto) {
      // TODO: ganti dengan object storage (S3, Cloudinary, Supabase Storage, dll).
      namaFoto = `${id}-${randomUUID()}.${EKSTENSI[foto.type]}`;
      await fs.writeFile(path.join(UPLOAD_DIR, namaFoto), Buffer.from(await foto.arrayBuffer()));
    }

    const laporan = {
      id,
      ...data,
      foto: namaFoto,
      status: "menunggu-verifikasi",
      dibuatPada: new Date().toISOString(),
    };

    // ------------------------------------------------------------------
    // TODO: SAMBUNGKAN DATABASE DI SINI.
    // Ganti blok baca-tulis file JSON di bawah dengan insert ke database,
    // contoh dengan Prisma:
    //   await prisma.pengaduan.create({ data: laporan });
    // atau Supabase:
    //   await supabase.from("pengaduan").insert(laporan);
    // ------------------------------------------------------------------
    let semua: unknown[] = [];
    try {
      semua = JSON.parse(await fs.readFile(DATA_FILE, "utf8"));
    } catch {
      // File belum ada — mulai dari array kosong.
    }
    semua.push(laporan);
    await fs.writeFile(DATA_FILE, JSON.stringify(semua, null, 2));

    console.log("[pengaduan] laporan baru:", laporan.id, laporan.gedung, laporan.kamar, laporan.jenis);

    // TODO: kirim notifikasi ke pengelola (email/WhatsApp) bila diperlukan.

    return NextResponse.json({ id }, { status: 201 });
  } catch (err) {
    console.error("[pengaduan] gagal menyimpan:", err);
    return NextResponse.json({ message: "Gagal menyimpan laporan." }, { status: 500 });
  }
}
