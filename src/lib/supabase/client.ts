import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Supabase URL/Anon Key belum diset. Cek file .env.local (lihat .env.local.example).'
  );
}

// Client ini pakai ANON KEY -> aman dipakai di Server Component maupun
// Client Component, karena RLS di database hanya mengizinkan operasi
// SELECT pada baris dengan is_active = true (lihat schema_katalog_umkm.sql).
// Client ini TIDAK BOLEH dipakai untuk insert/update/delete data produk.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
