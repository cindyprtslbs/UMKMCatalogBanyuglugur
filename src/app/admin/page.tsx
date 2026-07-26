import AdminHeader from './AdminHeader';
import AdminStats from './AdminStats';
import AdminUMKMClient from './AdminProductsClient';
import { getAdminUMKM } from './data';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const items = await getAdminUMKM();

  const total = items.length;
  const active = items.filter((p) => p.is_active).length;
  const hidden = total - active;
  const featured = items.filter((p) => p.featured).length;
  const totalCategories = new Set(items.map((p) => p.categories?.name).filter(Boolean)).size;
  const totalHamlets = new Set(items.map((p) => p.hamlet).filter(Boolean)).size;

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-foreground">Kelola Data UMKM</h1>
          <p className="text-muted-foreground text-sm">
            Ringkasan dan daftar seluruh UMKM yang terdata di direktori
          </p>
        </div>

        <AdminStats
          total={total}
          active={active}
          hidden={hidden}
          featured={featured}
          totalCategories={totalCategories}
          totalHamlets={totalHamlets}
        />

        <AdminUMKMClient items={items} />
      </main>
    </div>
  );
}
