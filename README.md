# Lapor Air Asrama — Telkom University

Website pengaduan kualitas air untuk asrama Telkom University.
Dibuat dengan Next.js (App Router), TypeScript, dan Tailwind CSS v4.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # mode produksi
```

Membutuhkan Node.js 18.18 atau lebih baru.

## Struktur

```
app/
  page.tsx                 # merangkai semua section
  layout.tsx, globals.css  # font Inter, warna, animasi fade-in
  api/pengaduan/route.ts   # POST laporan (validasi + simpan)
components/                # satu komponen per section
lib/pengaduan.ts           # daftar gedung, jenis masalah, validasi bersama
```

## Catatan

- API route tidak menulis ke filesystem, jadi kompatibel dengan Vercel.
  Laporan hanya disimpan sementara di memori server (hilang saat restart dan
  tidak dibagi antar-instance) dan dicatat lewat `console.log` (tab Logs di Vercel).
  Foto divalidasi (maks. 4 MB) tetapi belum diunggah ke mana pun.
  Tempat menyambungkan database dan object storage ditandai `TODO` di
  `app/api/pengaduan/route.ts`.
- Konten placeholder (format NIM, kontak, FAQ, dampak) ditandai `TODO`.
  Cari dengan: `grep -rn TODO app components lib`
