"use client";

import { useState } from "react";

const MENU = [
  { href: "#beranda", label: "Beranda" },
  { href: "#tentang", label: "Tentang" },
  { href: "#cara-lapor", label: "Cara Lapor" },
  { href: "#form", label: "Form" },
  { href: "#faq", label: "FAQ" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/85 backdrop-blur">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5"
      >
        <a href="#beranda" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
          Lapor Air Asrama
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {MENU.map((m) => (
            <li key={m.href}>
              <a
                href={m.href}
                className="rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-black/[0.04] hover:text-ink"
              >
                {m.label}
              </a>
            </li>
          ))}
          <li className="ml-2">
            <a
              href="/admin"
              className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
            >
              Admin
            </a>
          </li>
        </ul>

        <button
          type="button"
          className="-mr-2 rounded-lg p-2 text-ink md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <ul id="menu-mobile" className="border-t border-line/70 px-5 pb-4 pt-2 md:hidden">
          {MENU.map((m) => (
            <li key={m.href}>
              <a
                href={m.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-2 py-3 text-base text-ink hover:bg-black/[0.04]"
              >
                {m.label}
              </a>
            </li>
          ))}
          <li className="mt-2 border-t border-line/70 pt-3">
            <a
              href="/admin"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-lg px-2 py-3 text-base font-medium text-ink hover:bg-black/[0.04]"
            >
              Admin
              <span aria-hidden="true" className="text-muted">→</span>
            </a>
          </li>
        </ul>
      )}
    </header>
  );
}
