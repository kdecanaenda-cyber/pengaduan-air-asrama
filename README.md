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
data/                      # pengaduan.json & uploads/ (dibuat otomatis, di-.gitignore)
```

## Catatan

- Laporan disimpan sementara ke `data/pengaduan.json` dan foto ke `data/uploads/`.
  Tempat menyambungkan database ditandai `TODO: SAMBUNGKAN DATABASE DI SINI`
  di `app/api/pengaduan/route.ts`. Penyimpanan file tidak bekerja di hosting serverless.
- Konten placeholder (gedung, format NIM, kontak, FAQ, dampak) ditandai `TODO`.
  Cari dengan: `grep -rn TODO app components lib`
