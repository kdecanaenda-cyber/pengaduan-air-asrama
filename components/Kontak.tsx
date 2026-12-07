import FadeIn from "./FadeIn";
import SectionHeading from "./SectionHeading";

const KONTAK = [
  { label: "WhatsApp", nilai: "0813-4912-2258", href: "https://wa.me/6281349122258" },
  { label: "Kantor", nilai: "Gedung Pengelola Asrama Telkom University", href: null },
  {
    label: "Jam layanan",
    nilai: (
      <>
        Senin–Jumat, <span className="whitespace-nowrap">08.00–16.00 WIB</span>
      </>
    ),
    href: null,
  },
];

export default function Kontak() {
  return (
    <section id="kontak" aria-labelledby="judul-kontak" className="border-t border-line bg-white px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <SectionHeading
            id="judul-kontak"
            eyebrow="Kontak"
            title="Hubungi pengelola asrama"
            description="Untuk keadaan darurat seperti pipa bocor besar, hubungi pengelola secara langsung."
          />
        </FadeIn>
        <FadeIn delay={100}>
          <dl className="mt-12 grid gap-4 sm:grid-cols-3">
            {KONTAK.map((k) => (
              <div key={k.label} className="h-full rounded-2xl border border-line bg-paper p-6">
                <dt className="text-sm text-muted">{k.label}</dt>
                <dd className="mt-1 font-medium text-ink">
                  {k.href ? (
                    <a href={k.href} className="underline-offset-4 hover:text-accent hover:underline">
                      {k.nilai}
                    </a>
                  ) : (
                    k.nilai
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </FadeIn>
      </div>
    </section>
  );
}
