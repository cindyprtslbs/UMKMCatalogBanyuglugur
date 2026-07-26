import AdminHeader from '../../AdminHeader';
import UMKMForm from '../UMKMForm';
import { getCategoryOptions } from '../../data';

export default async function NewUMKMPage() {
  const categories = await getCategoryOptions();

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-xl font-bold text-foreground mb-6">Tambah Data UMKM</h1>
        {categories.length === 0 ? (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-xl p-4 max-w-2xl">
            Belum ada data kategori di database. Jalankan <code>supabase/schema.sql</code> terlebih dahulu.
          </div>
        ) : (
          <UMKMForm mode="create" categories={categories} />
        )}
      </main>
    </div>
  );
}
