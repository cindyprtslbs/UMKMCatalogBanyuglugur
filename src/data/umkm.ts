import { supabase } from '@/lib/supabase/client';

// ============================================================
// TIPE DATA
// ============================================================
export type Category = string; // Sektor usaha bersifat dinamis (tabel 'categories'), bukan union tetap

export interface UMKM {
  id: string;
  ownerName: string; // Nama Perusahaan
  businessName: string; // Nama Usaha
  category: string; // Sektor usaha (ditebak otomatis, bisa dikoreksi admin)
  homeAddress: string | null;
  rt: string | null;
  rw: string | null;
  postalCode: string | null;
  hamlet: string | null; // Kampung/dusun
  district: string; // Kecamatan
  village: string; // Desa
  businessAddress: string | null;
  ownerPhone: string | null; // format 62xxxxxxxxxx
  businessPhone: string | null; // format 62xxxxxxxxxx, kontak utama
  statusNote: string | null; // 'BARU' | 'PERBAIKAN' | null
  shortDescription: string | null;
  fullDescription: string | null;
  price: number | null;
  priceUnit: string | null;
  featured: boolean;
  tags: string[];
  images?: { url: string; alt: string }[];
}

interface UMKMRow {
  id: string;
  owner_name: string;
  business_name: string;
  home_address: string | null;
  rt: string | null;
  rw: string | null;
  postal_code: string | null;
  hamlet: string | null;
  district: string;
  village: string;
  business_address: string | null;
  owner_phone: string | null;
  business_phone: string | null;
  status_note: string | null;
  short_description: string | null;
  full_description: string | null;
  price: number | null;
  price_unit: string | null;
  featured: boolean;
  tags: string[];
  categories: { name: string } | null;
  umkm_images: {
    image_url: string;
    image_alt: string;
    is_cover: boolean;
    sort_order: number;
  }[];
}

const UMKM_SELECT_QUERY = `
  id,
  owner_name,
  business_name,
  home_address,
  rt,
  rw,
  postal_code,
  hamlet,
  district,
  village,
  business_address,
  owner_phone,
  business_phone,
  status_note,
  short_description,
  full_description,
  price,
  price_unit,
  featured,
  tags,
  categories ( name ),
  umkm_images ( image_url, image_alt, is_cover, sort_order )
`;

function mapRowToUMKM(row: UMKMRow): UMKM {
  const sortedImages = [...(row.umkm_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);

  return {
    id: row.id,
    ownerName: row.owner_name,
    businessName: row.business_name,
    category: row.categories?.name ?? 'Lainnya',
    homeAddress: row.home_address,
    rt: row.rt,
    rw: row.rw,
    postalCode: row.postal_code,
    hamlet: row.hamlet,
    district: row.district,
    village: row.village,
    businessAddress: row.business_address,
    ownerPhone: row.owner_phone,
    businessPhone: row.business_phone,
    statusNote: row.status_note,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    price: row.price,
    priceUnit: row.price_unit,
    featured: row.featured,
    tags: row.tags ?? [],
    images: sortedImages.map((img) => ({ url: img.image_url, alt: img.image_alt })),
  };
}

/**
 * Ambil semua UMKM aktif dari Supabase. Dipanggil dari Server
 * Component (src/app/page.tsx). Mengandalkan RLS policy
 * "Publik bisa lihat UMKM aktif" (is_active = true).
 */
export async function getUMKM(): Promise<UMKM[]> {
  const { data, error } = await supabase
    .from('umkm')
    .select(UMKM_SELECT_QUERY)
    .order('featured', { ascending: false })
    .order('created_at', { ascending: false })
    .returns<UMKMRow[]>();

  if (error) {
    console.error('Gagal mengambil data UMKM dari Supabase:', error.message);
    throw new Error(`Gagal memuat data UMKM: ${error.message}`);
  }

  return (data ?? []).map(mapRowToUMKM);
}

/**
 * Ambil satu UMKM berdasarkan ID untuk halaman detail publik
 * (src/app/umkm/[id]/page.tsx). Hanya mengembalikan data kalau
 * is_active = true (RLS publik), null kalau tidak ditemukan/nonaktif.
 */
export async function getUMKMById(id: string): Promise<UMKM | null> {
  const { data, error } = await supabase
    .from('umkm')
    .select(UMKM_SELECT_QUERY)
    .eq('id', id)
    .maybeSingle()
    .returns<UMKMRow>();

  if (error) {
    console.error('Gagal mengambil detail UMKM dari Supabase:', error.message);
    return null;
  }
  if (!data) return null;

  return mapRowToUMKM(data);
}

/**
 * Statistik ringan untuk footer -- HANYA ambil kolom yang dibutuhkan
 * (tanpa foto/deskripsi/harga), jauh lebih cepat daripada memanggil
 * getUMKM() penuh. Dipakai di halaman detail supaya tidak perlu
 * menarik ulang seluruh data + foto hanya untuk menghitung angka.
 */
export async function getDirectoryStats(): Promise<{
  totalUMKM: number;
  totalOwners: number;
  totalCategories: number;
  totalHamlets: number;
}> {
  const { data, error } = await supabase
    .from('umkm')
    .select('owner_name, hamlet, categories ( name )')
    .eq('is_active', true)
    .returns<{ owner_name: string; hamlet: string | null; categories: { name: string } | null }[]>();

  if (error || !data) {
    return { totalUMKM: 0, totalOwners: 0, totalCategories: 0, totalHamlets: 0 };
  }

  return {
    totalUMKM: data.length,
    totalOwners: new Set(data.map((p) => p.owner_name)).size,
    totalCategories: new Set(data.map((p) => p.categories?.name).filter(Boolean)).size,
    totalHamlets: new Set(data.map((p) => p.hamlet).filter(Boolean)).size,
  };
}

/**
 * Ambil daftar nama kategori/sektor dari tabel 'categories',
 * diurutkan sesuai sort_order. Dipakai untuk FilterBar -- dinamis,
 * jadi kalau admin tambah kategori baru lewat database, otomatis
 * muncul tanpa perlu ubah kode.
 */
export async function getCategories(): Promise<string[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('name')
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('Gagal mengambil data kategori dari Supabase:', error.message);
    return ['Kuliner', 'Perdagangan', 'Jasa', 'Kerajinan & Industri Pengolahan', 'Pertanian & Perkebunan', 'Peternakan', 'Lainnya'];
  }

  return (data ?? []).map((c) => c.name);
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

/** Kontak utama untuk dihubungi: prioritaskan Telp Usaha, fallback ke Telepon pribadi. */
export function getPrimaryPhone(umkm: Pick<UMKM, 'businessPhone' | 'ownerPhone'>): string | null {
  return umkm.businessPhone || umkm.ownerPhone || null;
}

export function buildWhatsAppUrl(phone: string, businessName: string, ownerName: string): string {
  const message = encodeURIComponent(
    `Halo ${ownerName}, saya ingin bertanya mengenai usaha *${businessName}* yang terdaftar di Direktori UMKM Desa Banyuglugur. Boleh saya tanya lebih lanjut? Terima kasih 🙏`
  );
  return `https://wa.me/${phone}?text=${message}`;
}

/** Susun alamat lengkap yang enak dibaca dari komponen alamat terpisah. */
export function formatFullAddress(umkm: Pick<UMKM, 'businessAddress' | 'homeAddress' | 'rt' | 'rw' | 'postalCode' | 'village' | 'district'>): string {
  const base = umkm.businessAddress || umkm.homeAddress || '';
  const parts = [base];
  if (umkm.rt && umkm.rw) parts.push(`RT ${umkm.rt}/RW ${umkm.rw}`);
  parts.push(`Desa ${umkm.village}`, `Kec. ${umkm.district}`);
  if (umkm.postalCode) parts.push(umkm.postalCode);
  return parts.filter(Boolean).join(', ');
}

export const STATUS_NOTE_LABELS: Record<string, { label: string; tint: string }> = {
  BARU: { label: 'Baru Terdaftar', tint: 'bg-blue-50 text-blue-700 border-blue-200' },
  PERBAIKAN: { label: 'Data Diperbarui', tint: 'bg-amber-50 text-amber-700 border-amber-200' },
};
