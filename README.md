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
  admin/page.tsx           # halaman admin (/admin), dilindungi password
  layout.tsx, globals.css  # font Inter, warna, animasi fade-in
  api/pengaduan/route.ts   # POST laporan (validasi + simpan)
  api/admin/...            # login, logout, ubah status laporan
components/                # satu komponen per section (+ components/admin)
lib/pengaduan.ts           # daftar gedung, jenis masalah, status, validasi bersama
lib/supabase.ts            # inisialisasi & validasi client Supabase (server only)
lib/db.ts                  # simpan/baca laporan (Supabase atau memori saat dev)
lib/auth.ts                # sesi admin (cookie bertanda tangan HMAC)
supabase/schema.sql        # skema tabel — jalankan di SQL Editor Supabase
```

## Menyambungkan Supabase

1. Buat project di https://supabase.com.
2. Buka **SQL Editor → New query**, tempel seluruh isi `supabase/schema.sql`, klik **Run**.
   Ini membuat tabel `laporan` (RLS aktif) dan bucket foto private `foto-laporan`.
3. Ambil **Project URL** dan **secret key** (`sb_secret_...`, menu **API Keys**) atau
   **service_role key** lama (`eyJ...`, menu **Legacy API Keys**). Jangan pakai anon/publishable key.
4. Isi environment variables (lihat `.env.example`):
   - Lokal: salin `.env.example` menjadi `.env.local`, lalu isi.
   - Vercel: **Project → Settings → Environment Variables**, lalu **Redeploy**.

| Variabel | Keterangan |
| --- | --- |
| `SUPABASE_URL` | URL project Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Kunci rahasia server: `sb_secret_...` atau JWT service_role. Boleh juga diisi lewat nama `SUPABASE_SECRET_KEY`. Jangan diberi prefix `NEXT_PUBLIC_`. |
| `ADMIN_PASSWORD` | Password/PIN halaman `/admin`. Wajib di produksi. |

Tanpa Supabase, `npm run dev` menyimpan laporan di memori (hilang saat restart).
Di produksi, tanpa Supabase pengiriman laporan ditolak dengan pesan jelas (503).
Jika penyimpanan gagal, respons API dan form menampilkan detail error asli Supabase
(`message`, `details`, `hint`, `code`) beserta saran penyebabnya.

## Halaman admin

Buka `/admin`, masukkan `ADMIN_PASSWORD` (saat development tanpa variabel ini: `123456`).
Admin bisa melihat semua laporan terbaru, memfilter per gedung/status, membuka foto,
dan mengubah status **Menunggu → Diproses → Selesai** (bisa dikembalikan satu langkah).
Sesi berlaku 8 jam; mengganti `ADMIN_PASSWORD` membatalkan semua sesi.

## Catatan

- Konten placeholder (format NIM, FAQ, dampak) ditandai `TODO`.
  Cari dengan: `grep -rn TODO app components lib`
