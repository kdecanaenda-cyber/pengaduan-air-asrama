"use client";

import { useState } from "react";
import FadeIn from "./FadeIn";
import SectionHeading from "./SectionHeading";

// TODO: sesuaikan jawaban dengan SOP pengelola asrama.
const FAQS = [
  {
    q: "Berapa lama laporan saya ditindaklanjuti?",
    a: "Laporan diverifikasi maksimal 1×24 jam pada hari kerja. Waktu perbaikan bergantung pada jenis masalah dan ketersediaan teknisi.",
  },
  {
    q: "Apakah saya harus melampirkan foto?",
    a: "Tidak wajib, tetapi foto sangat membantu teknisi memahami kondisi air sebelum datang ke lokasi.",
  },
  {
    q: "Bagaimana cara mengetahui status laporan saya?",
    a: "Simpan nomor laporan yang muncul setelah mengirim form, lalu tanyakan statusnya ke kontak pengelola di bawah.",
  },
  {
    q: "Apakah data pribadi saya aman?",
    a: "Data hanya digunakan oleh pengelola asrama untuk menindaklanjuti laporan dan tidak dibagikan ke pihak lain.",
  },
  {
    q: "Bagaimana jika air bermasalah di seluruh gedung?",
    a: "Tetap kirim laporan. Laporan dari beberapa penghuni membantu pengelola memastikan bahwa masalah berasal dari sumber utama.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="judul-faq" className="px-5 py-20 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <FadeIn>
          <SectionHeading id="judul-faq" eyebrow="FAQ" title="Pertanyaan yang sering diajukan" />
        </FadeIn>

        <FadeIn delay={100}>
          <ul className="mt-12 max-w-2xl divide-y divide-line border-y border-line">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q}>
                  <h3>
                    <button
                      type="button"
                      id={`faq-btn-${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left font-medium text-ink"
                    >
                      {f.q}
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-transform duration-300 ${
                          isOpen ? "rotate-45 border-accent text-accent" : ""
                        }`}
                      >
                        +
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${i}`}
                    role="region"
                    aria-labelledby={`faq-btn-${i}`}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden" inert={!isOpen}>
                      <p className="pb-5 pr-10 leading-relaxed text-muted">{f.a}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </FadeIn>
      </div>
    </section>
  );
}
