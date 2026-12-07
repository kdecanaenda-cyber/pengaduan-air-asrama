import FadeIn from "./FadeIn";
import SectionHeading from "./SectionHeading";

const LANGKAH = [
  { judul: "Isi form", isi: "Lengkapi data diri, lokasi kamar, dan jelaskan masalah airnya." },
  { judul: "Verifikasi", isi: "Pengelola memeriksa laporanmu dan memastikan datanya valid." },
  { judul: "Ditindaklanjuti", isi: "Teknisi dijadwalkan untuk mengecek dan memperbaiki sumber masalah." },
  { judul: "Selesai", isi: "Laporan ditutup setelah air kembali normal dan kamu mendapat konfirmasi." },
];

export default function CaraLapor() {
  return (
    <section id="cara-lapor" aria-labelledby="judul-cara" className="px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <SectionHeading
            id="judul-cara"
            eyebrow="Cara Lapor"
            title="Empat langkah sederhana"
            description="Dari laporan masuk hingga masalah terselesaikan."
          />
        </FadeIn>

        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LANGKAH.map((l, i) => (
            <li key={l.judul}>
              <FadeIn delay={i * 100} className="h-full">
                <div className="h-full rounded-2xl border border-line bg-white p-6">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent-dark"
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-5 font-semibold text-ink">
                    <span className="sr-only">Langkah {i + 1}: </span>
                    {l.judul}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{l.isi}</p>
                </div>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
