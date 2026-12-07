import { NextResponse } from "next/server";
import { sudahLogin } from "@/lib/auth";
import { ubahStatus } from "@/lib/db";
import { STATUS_LAPORAN, type StatusLaporan } from "@/lib/pengaduan";

export const runtime = "nodejs";

/** PATCH /api/admin/laporan/:id  body: { status: "Menunggu" | "Diproses" | "Selesai" } */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await sudahLogin())) {
    return NextResponse.json({ message: "Sesi admin berakhir. Silakan login lagi." }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (!STATUS_LAPORAN.includes(body.status)) {
    return NextResponse.json({ message: "Status tidak valid." }, { status: 400 });
  }

  try {
    const laporan = await ubahStatus(id, body.status as StatusLaporan);
    if (!laporan) return NextResponse.json({ message: "Laporan tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ laporan });
  } catch (err) {
    console.error("[admin] gagal mengubah status:", err);
    return NextResponse.json({ message: "Gagal mengubah status. Coba lagi." }, { status: 500 });
  }
}
