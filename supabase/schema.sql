-- =====================================================================
-- Skema database Lapor Air Asrama
-- Jalankan seluruh isi file ini sekali di Supabase: SQL Editor -> New query -> Run.
-- Aman dijalankan ulang (memakai IF NOT EXISTS / ON CONFLICT).
-- =====================================================================

create table if not exists public.laporan (
  id              uuid primary key default gen_random_uuid(),
  nomor_tiket     text not null unique,                 -- contoh: LAP-20261207-7A7BD7
  nama            text not null,
  nim             text not null,                        -- NIM / kontak pelapor
  gedung          text not null,
  kamar           text not null,
  jenis           text not null check (jenis in ('keruh','berbau','berwarna','tidak-mengalir','lainnya')),
  deskripsi       text not null,
  foto_path       text,                                 -- path file di bucket 'foto-laporan' (null jika tanpa foto)
  status          text not null default 'Menunggu'
                    check (status in ('Menunggu','Diproses','Selesai')),
  dibuat_pada     timestamptz not null default now(),   -- waktu lapor
  diperbarui_pada timestamptz not null default now()
);

create index if not exists laporan_dibuat_pada_idx on public.laporan (dibuat_pada desc);
create index if not exists laporan_status_idx      on public.laporan (status);
create index if not exists laporan_gedung_idx      on public.laporan (gedung);

-- Perbarui kolom diperbarui_pada otomatis setiap kali baris diubah.
create or replace function public.set_diperbarui_pada()
returns trigger language plpgsql as $$
begin
  new.diperbarui_pada = now();
  return new;
end;
$$;

drop trigger if exists laporan_set_diperbarui_pada on public.laporan;
create trigger laporan_set_diperbarui_pada
  before update on public.laporan
  for each row execute function public.set_diperbarui_pada();

-- KEAMANAN: aktifkan Row Level Security TANPA policy apa pun.
-- Artinya tabel TIDAK bisa dibaca/ditulis memakai anon key dari browser.
-- Website mengaksesnya hanya dari server memakai service role key.
alter table public.laporan enable row level security;

-- Bucket penyimpanan foto (private — foto dibuka admin lewat signed URL).
insert into storage.buckets (id, name, public)
values ('foto-laporan', 'foto-laporan', false)
on conflict (id) do nothing;
