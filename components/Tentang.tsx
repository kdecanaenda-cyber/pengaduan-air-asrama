import FadeIn from "./FadeIn";
import SectionHeading from "./SectionHeading";

// TODO: ganti dengan dampak & data yang sudah diverifikasi pengelola asrama.
const DAMPAK = [
  {
    judul: "Kesehatan",
    isi: "Air yang tercemar dapat memicu iritasi kulit, gatal, dan gangguan pencernaan.",
  },
  {
    judul: "Kebersihan",
    isi: "Mandi, mencuci, dan bersih-bersih kamar jadi tidak maksimal dan meninggalkan noda.",
  },
  {
    judul: "Kenyamanan belajar",
    isi: "Masalah air yang berulang mengganggu rutinitas harian dan konsentrasi belajar.",
  },
];

export default function Tentang() {
  return (
    <section id="tentang" aria-labelledby="judul-tentang" className="border-t border-line bg-white px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <SectionHeading
            id="judul-tentang"
            eyebrow="Tentang"
            title="Satu tempat untuk melaporkan masalah air"
            description="Website ini dibuat agar penghuni asrama bisa melaporkan masalah air dengan cepat dan terdata rapi, sehingga pengelola dapat menemukan sumber masalah dan memperbaikinya lebih cepat."
          />
        </FadeIn>

        <ul className="mt-12 grid gap-4 sm:grid-cols-3">
          {DAMPAK.map((d, i) => (
            <li key={d.judul}>
              <FadeIn delay={i * 100} className="h-full">
                <div className="h-full rounded-2xl border border-line bg-paper p-6">
                  <h3 className="font-semibold text-ink">{d.judul}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{d.isi}</p>
                </div>
              </FadeIn>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
