"use client";

import { useRef, useState } from "react";
import FadeIn from "./FadeIn";
import SectionHeading from "./SectionHeading";
import {
  GEDUNG_ASRAMA,
  JENIS_MASALAH,
  validasiPengaduan,
  type DataPengaduan,
  type ErrorPengaduan,
} from "@/lib/pengaduan";

const KOSONG: DataPengaduan = { nama: "", nim: "", gedung: "", kamar: "", jenis: "", deskripsi: "" };

const inputCls = (err?: string) =>
  `mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-base text-ink placeholder:text-neutral-400 transition-colors focus:outline-none focus:ring-2 ${
    err ? "border-accent focus:ring-accent/25" : "border-line focus:border-ink/40 focus:ring-ink/10"
  }`;

function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label} {optional && <span className="font-normal text-muted">(opsional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-accent-dark">
          {error}
        </p>
      )}
    </div>
  );
}

export default function FormPengaduan() {
  const [data, setData] = useState<DataPengaduan>(KOSONG);
  const [foto, setFoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<ErrorPengaduan>({});
  const [status, setStatus] = useState<"idle" | "loading" | "sukses" | "gagal">("idle");
  const [nomorLaporan, setNomorLaporan] = useState("");
  const [pesanGagal, setPesanGagal] = useState<{ judul: string; detail: string[] }>({
    judul: "",
    detail: [],
  });
  const fotoRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const set =
    (k: keyof DataPengaduan) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setData((d) => ({ ...d, [k]: e.target.value }));
      if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
    };

  const describedBy = (id: keyof ErrorPengaduan, hint = false) =>
    errors[id] ? `${id}-error` : hint ? `${id}-hint` : undefined;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validasiPengaduan(data, foto);
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      // Fokuskan field pertama yang bermasalah
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
      return;
    }

    setStatus("loading");
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => fd.append(k, v.trim()));
      if (foto) fd.append("foto", foto);
      const res = await fetch("/api/pengaduan", { method: "POST", body: fd });

      // Respons bisa saja bukan JSON (mis. 413 dari platform hosting), jadi parse dengan aman.
      const json: {
        id?: string;
        message?: string;
        errors?: ErrorPengaduan;
        detail?: Partial<Record<"langkah" | "message" | "details" | "hint" | "code" | "saran", string | null>>;
      } = await res
        .json()
        .catch(() => ({}));

      if (!res.ok || !json.id) {
        const fieldErrors = json.errors ?? {};
        setErrors(fieldErrors);
        setPesanGagal({
          judul:
            res.status === 413
              ? "Ukuran foto terlalu besar untuk dikirim. Gunakan foto maksimal 4 MB."
              : json.message ?? `Laporan gagal dikirim (kode ${res.status}). Coba lagi beberapa saat lagi.`,
          detail: [
            ...Object.values(fieldErrors).filter((v): v is string => !!v),
            // Detail error dari server/Supabase (jika ada) agar penyebabnya terlihat jelas.
            ...(
              [
                ["Tahap", json.detail?.langkah],
                ["Pesan", json.detail?.message],
                ["Detail", json.detail?.details],
                ["Hint", json.detail?.hint],
                ["Kode", json.detail?.code],
                ["Saran", json.detail?.saran],
              ] as const
            )
              .filter(([, v]) => !!v)
              .map(([k, v]) => `${k}: ${v}`),
          ],
        });
        setStatus("gagal");
        return;
      }

      setNomorLaporan(json.id);
      setStatus("sukses");
      setData(KOSONG);
      setFoto(null);
      if (fotoRef.current) fotoRef.current.value = "";
    } catch {
      setPesanGagal({
        judul: "Tidak dapat terhubung ke server. Periksa koneksi internet kamu lalu coba lagi.",
        detail: [],
      });
      setStatus("gagal");
    }
  }

  return (
    <section id="form" aria-labelledby="judul-form" className="border-y border-line bg-white px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <SectionHeading
            id="judul-form"
            eyebrow="Form Pengaduan"
            title="Laporkan masalah air"
            description="Semua kolom wajib diisi kecuali foto. Data kamu hanya digunakan untuk keperluan tindak lanjut laporan."
          />
        </FadeIn>

        <FadeIn delay={100}>
          {status === "sukses" ? (
            <div
              role="status"
              className="mt-12 max-w-2xl rounded-2xl border border-line bg-paper p-8"
            >
              <div
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h3 className="mt-5 text-xl font-semibold text-ink">Laporan berhasil dikirim</h3>
              <p className="mt-2 leading-relaxed text-muted">
                Terima kasih! Nomor laporanmu <strong className="font-semibold text-ink">{nomorLaporan}</strong>.
                Simpan nomor ini untuk menanyakan status laporan ke pengelola.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-6 rounded-xl border border-line bg-white px-5 py-3 text-sm font-medium text-ink hover:border-ink/30"
              >
                Buat laporan lain
              </button>
            </div>
          ) : (
            <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-12 grid max-w-2xl gap-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <Field id="nama" label="Nama lengkap" error={errors.nama}>
                  <input
                    id="nama"
                    name="nama"
                    autoComplete="name"
                    value={data.nama}
                    onChange={set("nama")}
                    aria-invalid={!!errors.nama}
                    aria-describedby={describedBy("nama")}
                    className={inputCls(errors.nama)}
                  />
                </Field>
                <Field id="nim" label="NIM" error={errors.nim} hint="10–12 digit angka">
                  <input
                    id="nim"
                    name="nim"
                    inputMode="numeric"
                    value={data.nim}
                    onChange={set("nim")}
                    aria-invalid={!!errors.nim}
                    aria-describedby={describedBy("nim", true)}
                    className={inputCls(errors.nim)}
                  />
                </Field>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field id="gedung" label="Gedung asrama" error={errors.gedung}>
                  <select
                    id="gedung"
                    name="gedung"
                    value={data.gedung}
                    onChange={set("gedung")}
                    aria-invalid={!!errors.gedung}
                    aria-describedby={describedBy("gedung")}
                    className={inputCls(errors.gedung)}
                  >
                    <option value="">Pilih gedung</option>
                    {GEDUNG_ASRAMA.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="kamar" label="Nomor kamar" error={errors.kamar}>
                  <input
                    id="kamar"
                    name="kamar"
                    placeholder="Contoh: 203"
                    value={data.kamar}
                    onChange={set("kamar")}
                    aria-invalid={!!errors.kamar}
                    aria-describedby={describedBy("kamar")}
                    className={inputCls(errors.kamar)}
                  />
                </Field>
              </div>

              <fieldset aria-describedby={describedBy("jenis")}>
                <legend className="text-sm font-medium text-ink">Jenis masalah</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {JENIS_MASALAH.map((j, i) => (
                    <label
                      key={j.value}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink/20 ${
                        data.jenis === j.value
                          ? "border-accent bg-accent-soft text-accent-dark"
                          : "border-line bg-white text-ink hover:border-ink/30"
                      }`}
                    >
                      <input
                        type="radio"
                        name="jenis"
                        id={i === 0 ? "jenis" : undefined}
                        value={j.value}
                        checked={data.jenis === j.value}
                        onChange={set("jenis")}
                        className="sr-only"
                      />
                      {j.label}
                    </label>
                  ))}
                </div>
                {errors.jenis && (
                  <p id="jenis-error" className="mt-1.5 text-sm text-accent-dark">
                    {errors.jenis}
                  </p>
                )}
              </fieldset>

              <Field
                id="deskripsi"
                label="Deskripsi masalah"
                error={errors.deskripsi}
                hint={`Sejak kapan, seberapa sering, dan di titik mana (kamar mandi, wastafel, dll). ${data.deskripsi.length}/1000`}
              >
                <textarea
                  id="deskripsi"
                  name="deskripsi"
                  rows={5}
                  maxLength={1000}
                  value={data.deskripsi}
                  onChange={set("deskripsi")}
                  aria-invalid={!!errors.deskripsi}
                  aria-describedby={describedBy("deskripsi", true)}
                  className={inputCls(errors.deskripsi)}
                />
              </Field>

              <Field id="foto" label="Foto" optional error={errors.foto} hint="JPG, PNG, atau WEBP, maksimal 4 MB">
                <input
                  ref={fotoRef}
                  id="foto"
                  name="foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    setFoto(e.target.files?.[0] ?? null);
                    setErrors((er) => ({ ...er, foto: undefined }));
                  }}
                  aria-invalid={!!errors.foto}
                  aria-describedby={describedBy("foto", true)}
                  className="mt-2 block w-full text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-paper file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-ink hover:file:bg-line"
                />
              </Field>

              {status === "gagal" && (
                <div role="alert" className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent-dark">
                  <p className="font-medium">{pesanGagal.judul}</p>
                  {pesanGagal.detail.length > 0 && (
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                      {pesanGagal.detail.map((d) => (
                        <li key={d} className="break-words">
                          {d}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full rounded-xl bg-accent px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 sm:w-auto"
                >
                  {status === "loading" ? "Mengirim…" : "Kirim Laporan"}
                </button>
              </div>
            </form>
          )}
        </FadeIn>
      </div>
    </section>
  );
}
