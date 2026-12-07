"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Laporan } from "@/lib/db";
import { GEDUNG_ASRAMA, JENIS_MASALAH, STATUS_LAPORAN, type StatusLaporan } from "@/lib/pengaduan";

type LaporanAdmin = Laporan & { foto_url: string | null };

const LABEL_JENIS = Object.fromEntries(JENIS_MASALAH.map((j) => [j.value, j.label]));

const GAYA_STATUS: Record<StatusLaporan, string> = {
  Menunggu: "bg-accent-soft text-accent-dark",
  Diproses: "bg-ink text-white",
  Selesai: "border border-line bg-paper text-muted",
};

const STATUS_BERIKUT: Record<StatusLaporan, StatusLaporan | null> = {
  Menunggu: "Diproses",
  Diproses: "Selesai",
  Selesai: null,
};
const STATUS_SEBELUM: Record<StatusLaporan, StatusLaporan | null> = {
  Menunggu: null,
  Diproses: "Menunggu",
  Selesai: "Diproses",
};

const fmtWaktu = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

const selectCls =
  "mt-1.5 block w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink focus:border-ink/40 focus:outline-none focus:ring-2 focus:ring-ink/10";

export default function DashboardAdmin({
  laporanAwal,
  mode,
}: {
  laporanAwal: LaporanAdmin[];
  mode: "supabase" | "memori";
}) {
  const router = useRouter();
  const [laporan, setLaporan] = useState(laporanAwal);
  const [filterGedung, setFilterGedung] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [sibuk, setSibuk] = useState<string | null>(null);
  const [pesan, setPesan] = useState("");

  // Sinkronkan saat server mengirim data baru (setelah "Muat ulang").
  const [awalSebelumnya, setAwalSebelumnya] = useState(laporanAwal);
  if (awalSebelumnya !== laporanAwal) {
    setAwalSebelumnya(laporanAwal);
    setLaporan(laporanAwal);
  }

  const jumlah = useMemo(() => {
    const j: Record<string, number> = { Menunggu: 0, Diproses: 0, Selesai: 0 };
    laporan.forEach((l) => j[l.status]++);
    return j;
  }, [laporan]);

  const tampil = laporan.filter(
    (l) => (!filterGedung || l.gedung === filterGedung) && (!filterStatus || l.status === filterStatus),
  );

  async function gantiStatus(l: LaporanAdmin, status: StatusLaporan) {
    setSibuk(l.id);
    setPesan("");
    try {
      const res = await fetch(`/api/admin/laporan/${l.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) return router.refresh(); // sesi habis → kembali ke login
      if (!res.ok) throw new Error(json.message ?? "Gagal mengubah status.");
      setLaporan((all) => all.map((x) => (x.id === l.id ? { ...x, status } : x)));
      setPesan(`${l.nomor_tiket} diubah menjadi "${status}".`);
    } catch (e) {
      setPesan(e instanceof Error ? e.message : "Gagal mengubah status.");
    } finally {
      setSibuk(null);
    }
  }

  async function keluar() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <p className="flex items-center gap-2 font-semibold tracking-tight">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
            Admin Laporan
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => router.refresh()}
              className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-black/[0.04] hover:text-ink"
            >
              Muat ulang
            </button>
            <button
              type="button"
              onClick={keluar}
              className="rounded-lg px-3 py-2 text-sm text-muted hover:bg-black/[0.04] hover:text-ink"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Laporan masuk</h1>

        {mode === "memori" && (
          <p className="mt-4 rounded-xl border border-line bg-white px-4 py-3 text-sm leading-relaxed text-muted">
            Mode development: Supabase belum dikonfigurasi, data hanya disimpan di memori dan hilang
            saat server restart.
          </p>
        )}

        {/* Ringkasan per status — klik untuk memfilter */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {STATUS_LAPORAN.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filterStatus === s}
              onClick={() => setFilterStatus(filterStatus === s ? "" : s)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                filterStatus === s ? "border-accent bg-accent-soft" : "border-line bg-white hover:border-ink/30"
              }`}
            >
              <span className="block text-2xl font-semibold text-ink">{jumlah[s]}</span>
              <span className="mt-0.5 block text-xs text-muted sm:text-sm">{s}</span>
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
          <div>
            <label htmlFor="filter-gedung" className="text-sm font-medium text-ink">
              Gedung
            </label>
            <select
              id="filter-gedung"
              value={filterGedung}
              onChange={(e) => setFilterGedung(e.target.value)}
              className={selectCls}
            >
              <option value="">Semua gedung</option>
              {GEDUNG_ASRAMA.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-status" className="text-sm font-medium text-ink">
              Status
            </label>
            <select
              id="filter-status"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={selectCls}
            >
              <option value="">Semua status</option>
              {STATUS_LAPORAN.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p role="status" aria-live="polite" className="mt-6 min-h-5 text-sm text-muted">
          {pesan || `Menampilkan ${tampil.length} dari ${laporan.length} laporan.`}
        </p>

        {tampil.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">
            {laporan.length === 0 ? "Belum ada laporan masuk." : "Tidak ada laporan yang cocok dengan filter."}
          </div>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {tampil.map((l) => {
              const berikut = STATUS_BERIKUT[l.status];
              const sebelum = STATUS_SEBELUM[l.status];
              return (
                <li key={l.id} className="flex flex-col rounded-2xl border border-line bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-medium text-ink">{l.nomor_tiket}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        <time dateTime={l.dibuat_pada}>{fmtWaktu.format(new Date(l.dibuat_pada))} WIB</time>
                      </p>
                    </div>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${GAYA_STATUS[l.status]}`}>
                      {l.status}
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted">Lokasi</dt>
                      <dd className="font-medium text-ink">
                        {l.gedung} · Kamar {l.kamar}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">Masalah</dt>
                      <dd className="font-medium text-ink">{LABEL_JENIS[l.jenis] ?? l.jenis}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">Pelapor</dt>
                      <dd className="text-ink">{l.nama}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">NIM</dt>
                      <dd className="font-mono text-ink">{l.nim}</dd>
                    </div>
                  </dl>

                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted">{l.deskripsi}</p>

                  {l.foto_url && (
                    <a
                      href={l.foto_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block text-sm font-medium text-accent-dark underline underline-offset-4"
                    >
                      Lihat foto
                    </a>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                    {berikut && (
                      <button
                        type="button"
                        disabled={sibuk === l.id}
                        onClick={() => gantiStatus(l, berikut)}
                        className="rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-dark disabled:opacity-60"
                      >
                        {sibuk === l.id ? "Menyimpan…" : `Tandai ${berikut}`}
                      </button>
                    )}
                    {sebelum && (
                      <button
                        type="button"
                        disabled={sibuk === l.id}
                        onClick={() => gantiStatus(l, sebelum)}
                        className="rounded-xl border border-line px-4 py-2.5 text-sm text-muted transition-colors hover:border-ink/30 hover:text-ink disabled:opacity-60"
                      >
                        Kembalikan ke {sebelum}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
