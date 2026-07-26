/**
 * Image Hosts Configuration (add your image hosts here)
 *
 * PENTING: tambahkan/ganti 'xxxxxxxxxxx' di bawah dengan project ref
 * Supabase kamu sendiri (lihat di Project URL, contoh:
 * https://abcdefghijk.supabase.co -> project ref = abcdefghijk).
 * Tanpa ini, next/image akan menolak menampilkan foto produk yang
 * di-upload lewat panel admin (disimpan di Supabase Storage).
 */

export const imageHosts = [
  {
    protocol: 'https',
    hostname: 'images.unsplash.com',
  },
  {
    protocol: 'https',
    hostname: 'images.pexels.com',
  },
  {
    protocol: 'https',
    hostname: 'images.pixabay.com',
  },
  {
    protocol: 'https',
    hostname: 'hikeefokfxadfogkyxdj.supabase.co', // <-- GANTI dengan project ref Supabase kamu
  },
];
