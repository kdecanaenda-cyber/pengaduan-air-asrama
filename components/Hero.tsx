import FadeIn from "./FadeIn";

export default function Hero() {
  return (
    <section id="beranda" aria-labelledby="judul-hero" className="px-5 pb-20 pt-16 sm:pb-28 sm:pt-24">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            Asrama Telkom University
          </p>
          <h1
            id="judul-hero"
            className="mt-6 max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-6xl"
          >
            Air asrama keruh atau berbau? <span className="text-accent">Laporkan di sini.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Sampaikan keluhan kualitas air di kamar atau gedung asramamu dalam kurang dari dua menit.
            Setiap laporan diteruskan langsung ke pengelola asrama.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href="#form"
              className="inline-flex items-center justify-center rounded-xl bg-accent px-6 py-3.5 text-base font-medium text-white transition-colors hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Buat Laporan
            </a>
            <a
              href="#cara-lapor"
              className="inline-flex items-center justify-center rounded-xl border border-line bg-white px-6 py-3.5 text-base font-medium text-ink transition-colors hover:border-ink/30"
            >
              Lihat cara lapor
            </a>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
