import { createClient } from '@/lib/supabase/server';

export interface AdminUMKMListItem {
  id: string;
  business_name: string;
  owner_name: string;
  hamlet: string | null;
  is_active: boolean;
  featured: boolean;
  categories: { name: string } | null;
  umkm_images: { image_url: string; is_cover: boolean; sort_order: number }[];
}

export async function getAdminUMKM(): Promise<AdminUMKMListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('umkm')
    .select(
      `id, business_name, owner_name, hamlet, is_active, featured,
       categories ( name ),
       umkm_images ( image_url, is_cover, sort_order )`
    )
    .order('created_at', { ascending: false })
    .returns<AdminUMKMListItem[]>();

  if (error) throw new Error(`Gagal memuat daftar UMKM: ${error.message}`);
  return data ?? [];
}

export async function getCategoryOptions() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('categories')
    .select('id, name')
    .order('sort_order', { ascending: true });

  if (error) throw new Error(`Gagal memuat kategori: ${error.message}`);
  return data ?? [];
}

export interface AdminUMKMDetail {
  id: string;
  owner_name: string;
  business_name: string;
  home_address: string | null;
  rt: string | null;
  rw: string | null;
  postal_code: string | null;
  hamlet: string | null;
  business_address: string | null;
  owner_phone: string | null;
  business_phone: string | null;
  status_note: string | null;
  short_description: string | null;
  full_description: string | null;
  price: number | null;
  price_unit: string | null;
  featured: boolean;
  is_active: boolean;
  tags: string[];
  categories: { name: string } | null;
  umkm_images: { image_url: string; image_alt: string; is_cover: boolean; sort_order: number }[];
}

export async function getAdminUMKMById(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('umkm')
    .select(
      `id, owner_name, business_name, home_address, rt, rw, postal_code, hamlet,
       business_address, owner_phone, business_phone, status_note,
       short_description, full_description, price, price_unit, featured, is_active, tags,
       categories ( name ),
       umkm_images ( image_url, image_alt, is_cover, sort_order )`
    )
    .eq('id', id)
    .maybeSingle()
    .returns<AdminUMKMDetail>();

  if (error) throw new Error(`Gagal memuat data UMKM: ${error.message}`);
  return data;
}
