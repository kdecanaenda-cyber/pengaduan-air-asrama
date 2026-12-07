import type { Metadata } from "next";
import { passwordAdmin, sudahLogin } from "@/lib/auth";
import { daftarLaporan, modePenyimpanan } from "@/lib/db";
import LoginAdmin from "@/components/admin/LoginAdmin";
import DashboardAdmin from "@/components/admin/DashboardAdmin";

export const metadata: Metadata = {
  title: "Admin — Lapor Air Asrama",
  robots: { index: false, follow: false },
};

// Selalu ambil data terbaru, jangan di-cache.
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await sudahLogin())) {
    return <LoginAdmin belumDikonfigurasi={!passwordAdmin()} />;
  }

  try {
    const laporan = await daftarLaporan();
    return <DashboardAdmin laporanAwal={laporan} mode={modePenyimpanan()} />;
  } catch (err) {
    console.error("[admin] gagal memuat laporan:", err);
    return (
      <main className="mx-auto max-w-lg px-5 py-24">
        <h1 className="text-2xl font-semibold text-ink">Gagal memuat laporan</h1>
        <p role="alert" className="mt-3 leading-relaxed text-muted">
          {err instanceof Error ? err.message : "Terjadi kesalahan."} Periksa konfigurasi Supabase
          (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) dan pastikan supabase/schema.sql sudah dijalankan.
        </p>
      </main>
    );
  }
}
