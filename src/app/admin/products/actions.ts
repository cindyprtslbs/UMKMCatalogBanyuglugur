'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export interface UMKMFormData {
  ownerName: string;
  businessName: string;
  categoryName: string;
  homeAddress: string;
  rt: string;
  rw: string;
  postalCode: string;
  hamlet: string;
  businessAddress: string;
  ownerPhone: string;
  businessPhone: string;
  statusNote: string; // '' | 'BARU' | 'PERBAIKAN'
  shortDescription: string;
  fullDescription: string;
  price: number | null;
  priceUnit: string;
  featured: boolean;
  isActive: boolean;
  tags: string[];
  images: { url: string; alt: string; isCover: boolean }[];
}

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

async function requireAdmin(supabase: SupabaseClient) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('Sesi login sudah berakhir. Silakan login ulang.');
  }
}

async function resolveCategoryId(supabase: SupabaseClient, name: string) {
  const { data, error } = await supabase.from('categories').select('id').eq('name', name).maybeSingle();
  if (error || !data) throw new Error(`Kategori "${name}" tidak ditemukan.`);
  return data.id as string;
}

function toDbPayload(formData: UMKMFormData, categoryId: string) {
  return {
    owner_name: formData.ownerName,
    business_name: formData.businessName,
    category_id: categoryId,
    home_address: formData.homeAddress || null,
    rt: formData.rt || null,
    rw: formData.rw || null,
    postal_code: formData.postalCode || null,
    hamlet: formData.hamlet || null,
    business_address: formData.businessAddress || null,
    owner_phone: formData.ownerPhone || null,
    business_phone: formData.businessPhone || null,
    status_note: formData.statusNote || null,
    short_description: formData.shortDescription || null,
    full_description: formData.fullDescription || null,
    price: formData.price,
    price_unit: formData.priceUnit || null,
    featured: formData.featured,
    is_active: formData.isActive,
    tags: formData.tags,
  };
}

async function replaceImages(supabase: SupabaseClient, umkmId: string, images: UMKMFormData['images']) {
  await supabase.from('umkm_images').delete().eq('umkm_id', umkmId);
  if (images.length === 0) return;

  const { error } = await supabase.from('umkm_images').insert(
    images.map((img, idx) => ({
      umkm_id: umkmId,
      image_url: img.url,
      image_alt: img.alt || 'Foto UMKM',
      is_cover: img.isCover,
      sort_order: idx,
    }))
  );
  if (error) throw new Error(`Data tersimpan, tapi foto gagal disimpan: ${error.message}`);
}

export async function createUMKM(formData: UMKMFormData) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  const categoryId = await resolveCategoryId(supabase, formData.categoryName);

  const { data: umkm, error } = await supabase
    .from('umkm')
    .insert(toDbPayload(formData, categoryId))
    .select('id')
    .single();

  if (error || !umkm) {
    throw new Error(`Gagal menyimpan data UMKM: ${error?.message ?? 'unknown error'}`);
  }

  await replaceImages(supabase, umkm.id, formData.images);

  revalidatePath('/');
  revalidatePath('/admin');
  redirect('/admin');
}

export async function updateUMKM(id: string, formData: UMKMFormData) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  const categoryId = await resolveCategoryId(supabase, formData.categoryName);

  const { error } = await supabase.from('umkm').update(toDbPayload(formData, categoryId)).eq('id', id);
  if (error) throw new Error(`Gagal memperbarui data UMKM: ${error.message}`);

  await replaceImages(supabase, id, formData.images);

  revalidatePath('/');
  revalidatePath('/admin');
  redirect('/admin');
}

export async function deleteUMKM(id: string) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  const { error } = await supabase.from('umkm').delete().eq('id', id);
  if (error) throw new Error(`Gagal menghapus data UMKM: ${error.message}`);

  revalidatePath('/');
  revalidatePath('/admin');
}

export async function toggleActive(id: string, isActive: boolean) {
  const supabase = await createClient();
  await requireAdmin(supabase);

  const { error } = await supabase.from('umkm').update({ is_active: isActive }).eq('id', id);
  if (error) throw new Error(`Gagal mengubah status UMKM: ${error.message}`);

  revalidatePath('/');
  revalidatePath('/admin');
}
