import { notFound } from 'next/navigation';
import AdminHeader from '../../../AdminHeader';
import UMKMForm from '../../UMKMForm';
import { getAdminUMKMById, getCategoryOptions } from '../../../data';

export default async function EditUMKMPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [item, categories] = await Promise.all([getAdminUMKMById(id), getCategoryOptions()]);

  if (!item) notFound();

  const sortedImages = [...(item.umkm_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-xl font-bold text-foreground mb-6">Edit Data UMKM</h1>
        <UMKMForm
          mode="edit"
          umkmId={item.id}
          categories={categories}
          initialData={{
            ownerName: item.owner_name,
            businessName: item.business_name,
            categoryName: item.categories?.name ?? categories[0]?.name ?? '',
            homeAddress: item.home_address ?? '',
            rt: item.rt ?? '',
            rw: item.rw ?? '',
            postalCode: item.postal_code ?? '',
            hamlet: item.hamlet ?? '',
            businessAddress: item.business_address ?? '',
            ownerPhone: item.owner_phone ?? '',
            businessPhone: item.business_phone ?? '',
            statusNote: item.status_note ?? '',
            shortDescription: item.short_description ?? '',
            fullDescription: item.full_description ?? '',
            price: item.price,
            priceUnit: item.price_unit ?? '/ pcs',
            featured: item.featured,
            isActive: item.is_active,
            tags: item.tags ?? [],
            images: sortedImages.map((img) => ({
              url: img.image_url,
              alt: img.image_alt,
              isCover: img.is_cover,
            })),
          }}
        />
      </main>
    </div>
  );
}
