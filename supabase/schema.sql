-- ============================================================
-- SKEMA DATABASE: Direktori UMKM Desa Banyuglugur (v2)
-- Direstrukturisasi mengikuti atribut dataset resmi pendataan UMKM
-- (Sheet2: Nama Perusahaan, Nama Usaha, Alamat, RT, RW, Kode Pos,
--  Telepon, Kecamatan, Desa, Alamat Usaha, Telp Usaha, Keterangan)
--
-- CATATAN PENTING: dataset sumber TIDAK memuat harga, deskripsi
-- produk, foto, atau kategori/sektor per baris. Field-field itu
-- tetap disediakan tapi NULLABLE (opsional) -- diisi manual lewat
-- panel admin kalau memang mau dilengkapi.
-- ============================================================

-- 1. KATEGORI / SEKTOR USAHA
-- Ditebak otomatis dari kata kunci di "Nama Usaha" saat import,
-- admin bisa koreksi manual kapan saja lewat panel admin.
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

insert into categories (name, slug, sort_order) values
  ('Kuliner', 'kuliner', 1),
  ('Perdagangan', 'perdagangan', 2),
  ('Jasa', 'jasa', 3),
  ('Kerajinan & Industri Pengolahan', 'kerajinan-industri', 4),
  ('Pertanian & Perkebunan', 'pertanian-perkebunan', 5),
  ('Peternakan', 'peternakan', 6),
  ('Lainnya', 'lainnya', 99);

-- 2. TABEL UTAMA: UMKM (mengganti 'products')
create table umkm (
  id uuid primary key default gen_random_uuid(),

  -- Identitas (langsung dari dataset)
  owner_name text not null,               -- Nama Perusahaan
  business_name text not null,            -- Nama Usaha
  category_id uuid not null references categories(id) on delete restrict,

  -- Alamat rumah pemilik
  home_address text,                      -- Alamat
  rt text,
  rw text,
  postal_code text,                       -- Kode Pos
  hamlet text,                            -- Kampung/dusun (di-ekstrak dari teks alamat, mis. "Krajan")

  -- Wilayah administratif (di dataset ini seragam untuk semua baris)
  district text not null default 'Banyuglugur',   -- Kecamatan
  village text not null default 'Banyuglugur',    -- Desa

  -- Alamat & kontak usaha
  business_address text,                  -- Alamat Usaha
  owner_phone text,                       -- Telepon (pribadi) -- format 62xxxxxxxxxx
  business_phone text,                    -- Telp Usaha -- format 62xxxxxxxxxx, kontak utama

  -- Status pendataan (Keterangan: 'BARU', 'PERBAIKAN', atau NULL = data lama/terverifikasi)
  status_note text,

  -- Info produk/katalog -- OPSIONAL, tidak ada di dataset sumber,
  -- diisi manual lewat panel admin kalau UMKM mau ditonjolkan lebih detail.
  short_description text,
  full_description text,
  price numeric(12,2) check (price is null or price >= 0),
  price_unit text default '/ pcs',

  -- Status tampilan
  featured boolean not null default false,
  is_active boolean not null default true,

  tags text[] not null default '{}',

  -- Audit
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. FOTO UMKM (opsional, one-to-many)
create table umkm_images (
  id uuid primary key default gen_random_uuid(),
  umkm_id uuid not null references umkm(id) on delete cascade,
  image_url text not null,
  image_alt text not null default '',
  sort_order int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- INDEX
-- ============================================================
create index idx_umkm_category on umkm(category_id);
create index idx_umkm_active on umkm(is_active) where is_active = true;
create index idx_umkm_featured on umkm(featured) where featured = true;
create index idx_umkm_hamlet on umkm(hamlet);
create index idx_umkm_images_umkm on umkm_images(umkm_id);

alter table umkm add column search_vector tsvector
  generated always as (
    to_tsvector('indonesian',
      coalesce(business_name, '') || ' ' ||
      coalesce(owner_name, '') || ' ' ||
      coalesce(short_description, '') || ' ' ||
      coalesce(full_description, '') || ' ' ||
      coalesce(hamlet, '')
    )
  ) stored;
create index idx_umkm_search on umkm using gin(search_vector);

-- ============================================================
-- TRIGGER: auto-update updated_at
-- ============================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_umkm_updated_at
before update on umkm
for each row execute function set_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table umkm enable row level security;
alter table categories enable row level security;
alter table umkm_images enable row level security;

-- Publik: hanya baca UMKM aktif
create policy "Publik bisa lihat UMKM aktif"
on umkm for select
using (is_active = true);

create policy "Publik bisa lihat kategori"
on categories for select
using (true);

create policy "Publik bisa lihat foto UMKM"
on umkm_images for select
using (true);

-- Admin (authenticated): akses penuh
create policy "Admin bisa lihat semua UMKM"
on umkm for select
to authenticated
using (true);

create policy "Admin bisa tambah UMKM"
on umkm for insert
to authenticated
with check (true);

create policy "Admin bisa update UMKM"
on umkm for update
to authenticated
using (true)
with check (true);

create policy "Admin bisa hapus UMKM"
on umkm for delete
to authenticated
using (true);

create policy "Admin bisa kelola foto UMKM"
on umkm_images for all
to authenticated
using (true)
with check (true);

-- ============================================================
-- STORAGE BUCKET untuk foto UMKM
-- ============================================================
insert into storage.buckets (id, name, public)
values ('umkm-images', 'umkm-images', true)
on conflict (id) do nothing;

create policy "Publik bisa lihat foto UMKM (storage)"
on storage.objects for select
using (bucket_id = 'umkm-images');

create policy "Admin bisa upload foto UMKM (storage)"
on storage.objects for insert
to authenticated
with check (bucket_id = 'umkm-images');

create policy "Admin bisa hapus foto UMKM (storage)"
on storage.objects for delete
to authenticated
using (bucket_id = 'umkm-images');

create policy "Admin bisa update foto UMKM (storage)"
on storage.objects for update
to authenticated
using (bucket_id = 'umkm-images');

-- ============================================================
-- CATATAN: siapapun yang berhasil login (auth.uid() ada) dianggap
-- admin. Buat akun admin HANYA lewat Supabase Dashboard ->
-- Authentication -> Users -> Add user, jangan buat halaman
-- pendaftaran publik.
-- ============================================================
