# Katalog UMKM Desa Banyuglugur

Website katalog UMKM untuk Desa Banyuglugur, Kecamatan Banyuglugur, Kabupaten
Situbondo. Dibangun dengan Next.js 15 (App Router) + TypeScript + Tailwind CSS
+ Supabase (PostgreSQL & Storage).

## Fitur

- Katalog produk publik dengan filter kategori & pencarian
- Detail produk dengan galeri foto & tombol hubungi WhatsApp langsung
- Panel admin dengan login (tambah/edit/hapus/sembunyikan produk, upload foto)
- Statistik (jumlah produk, UMKM, kategori, dusun) dihitung otomatis dari data
- Script import massal dari CSV untuk 100+ data UMKM sekaligus

## 1. Persiapan Awal

### a. Buat project Supabase
Daftar/masuk ke [supabase.com](https://supabase.com), buat project baru.

### b. Jalankan skema database
Buka **SQL Editor** di dashboard Supabase, jalankan isi file:
```
supabase/schema.sql
```
File ini membuat semua tabel (`umkm`, `categories`, `umkm_images`),
aturan keamanan (RLS), bucket Storage `umkm-images` untuk foto, dan
seed data 7 kategori/sektor dasar (Kuliner, Perdagangan, Jasa,
Kerajinan & Industri Pengolahan, Pertanian & Perkebunan, Peternakan,
Lainnya).

**Catatan**: dataset sumber (Sheet2) hanya punya kolom "Desa" yang
seragam ("Banyuglugur") untuk semua baris -- yang berperan sebagai
dusun/kampung (Krajan, Pesisir, dst.) adalah kolom `hamlet`, yang
diekstrak otomatis dari teks alamat saat import (lihat bagian 3).

### c. Buat akun admin
Di dashboard Supabase: **Authentication -> Users -> Add user**, isi email &
password untuk login ke panel admin. Tidak ada halaman pendaftaran publik
(sengaja), jadi akun admin harus dibuat manual di sini.

### d. Ambil kredensial API
Di **Settings -> API**, catat: Project URL, `anon` `public` key, dan
`service_role` key.

## 2. Setup Project di Komputer

```bash
npm install
cp .env.local.example .env.local
```

Buka `.env.local`, isi 3 baris dengan kredensial dari langkah 1.d.

Juga edit `image-hosts.config.mjs`, ganti `xxxxxxxxxxx.supabase.co` dengan
project ref Supabase kamu sendiri (lihat di Project URL) -- ini wajib
supaya foto produk dari Supabase Storage bisa tampil.

```bash
npm run dev
```
Buka `http://localhost:4028` untuk katalog publik, atau
`http://localhost:4028/admin` untuk panel admin (akan diminta login).

## 3. Mengisi Data UMKM (Import Massal dari Excel)

Struktur data mengikuti dataset resmi pendataan UMKM (kolom: Nama
Perusahaan, Nama Usaha, Alamat, RT, RW, Kode Pos, Telepon, Kecamatan,
Desa, Alamat Usaha, Telp Usaha, Keterangan). Untuk import 80-100+ data
sekaligus:

1. Pastikan `.env.local` sudah diisi (termasuk `SUPABASE_SERVICE_ROLE_KEY`).
2. Jalankan **dulu dalam mode simulasi** (tidak menulis ke database, aman
   dicoba berkali-kali) untuk mengecek hasil tebakan kategori dan
   normalisasi data:
   ```bash
   npm run import-umkm -- "nama-file-excel-kamu.xlsx" --dry-run
   ```
   Script otomatis membaca sheet `Sheet2` (atau sheet pertama kalau
   `Sheet2` tidak ada), menebak kategori/sektor dari kata kunci di
   "Nama Usaha", menormalisasi nomor telepon ke format `62xxxxxxxxxx`,
   dan mengekstrak nama dusun/kampung dari teks alamat (pola "KP. ...").
3. Kalau hasilnya sudah sesuai, jalankan **tanpa** `--dry-run` untuk
   benar-benar mengimpor ke Supabase:
   ```bash
   npm run import-umkm -- "nama-file-excel-kamu.xlsx"
   ```
4. Setelah import, buka `/admin` untuk **mengoreksi kategori** yang
   tebakannya kurang tepat (kategori "Lainnya" biasanya perlu
   dikoreksi manual, karena nama usaha tidak mengandung kata kunci
   yang dikenali), dan melengkapi foto/deskripsi/harga kalau mau.

Script ini juga bisa membaca file `.csv` (lihat `scripts/template-umkm.csv`
untuk formatnya) kalau kamu lebih suka menyiapkan data lewat Google
Sheets/Excel lalu export sebagai CSV.

**Catatan**: script ini tidak mendeteksi duplikat. Kalau menjalankan file
yang sama dua kali tanpa `--dry-run`, data akan tercatat dobel. Hapus
dulu data lama lewat panel admin kalau perlu impor ulang.

## 4. Struktur Folder Penting

```
src/
  app/
    page.tsx                 -> Halaman direktori UMKM publik
    layout.tsx                -> Root layout
    components/                -> Komponen publik (UMKMCard, FilterBar, UMKMModal, dll)
    admin/
      login/page.tsx          -> Halaman login admin
      page.tsx                 -> Dashboard daftar UMKM (stats, search, filter)
      products/
        UMKMForm.tsx            -> Form tambah/edit (nama folder tetap 'products' agar path stabil)
        new/page.tsx           -> Halaman tambah UMKM
        [id]/edit/page.tsx     -> Halaman edit UMKM
        actions.ts              -> Server Actions (create/update/delete/toggle)
  data/umkm.ts                  -> Fungsi ambil data UMKM dari Supabase (dipakai halaman publik)
  lib/supabase/
    client.ts                  -> Client publik (anon key, read-only)
    server.ts                   -> Client server-side (untuk admin, tahu sesi login)
supabase/schema.sql            -> Skema database lengkap (tabel umkm, categories, umkm_images)
scripts/
  import-umkm.mjs              -> Script import massal dari Excel/CSV (dengan --dry-run)
  template-umkm.csv            -> Contoh format CSV alternatif
middleware.ts                  -> Melindungi rute /admin (wajib login)
```

**Catatan penamaan**: folder `src/app/admin/products/` sengaja tidak
diganti namanya jadi `umkm` supaya path routing (`/admin/products/new`,
dst) tidak berubah dari versi sebelumnya -- isinya sudah sepenuhnya
memakai struktur data UMKM baru.

## 5. Deploy ke Produksi

Rekomendasi: [Vercel](https://vercel.com) (gratis untuk skala kecil,
terintegrasi native dengan Next.js).

1. Push project ini ke GitHub.
2. Import repo di Vercel.
3. Tambahkan environment variables yang sama seperti `.env.local` di
   pengaturan project Vercel.
4. Deploy.

## Catatan Keamanan

- Jangan pernah commit file `.env.local` ke git (sudah masuk `.gitignore`).
- `SUPABASE_SERVICE_ROLE_KEY` punya akses penuh ke database, hanya dipakai
  di server (Server Actions, script import), tidak pernah di kode client.
- Akun admin dibuat manual lewat Supabase Dashboard, tidak ada pendaftaran
  publik -- jaga kerahasiaan email/password admin.
