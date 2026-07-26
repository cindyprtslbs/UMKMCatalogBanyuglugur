'use client';

import Link from 'next/link';
import { useTransition } from 'react';
import { Pencil, Trash2, Eye, EyeOff, Loader2, Star } from 'lucide-react';
import { deleteUMKM, toggleActive } from './products/actions';
import type { AdminUMKMListItem } from './data';

const CATEGORY_TINT: Record<string, string> = {
  Kuliner: 'bg-orange-50 text-orange-700 border-orange-200',
  Perdagangan: 'bg-blue-50 text-blue-700 border-blue-200',
  Jasa: 'bg-purple-50 text-purple-700 border-purple-200',
  'Kerajinan & Industri Pengolahan': 'bg-pink-50 text-pink-700 border-pink-200',
  'Pertanian & Perkebunan': 'bg-green-50 text-green-700 border-green-200',
  Peternakan: 'bg-yellow-50 text-yellow-700 border-yellow-200',
};

export default function UMKMRow({ item }: { item: AdminUMKMListItem }) {
  const [isPending, startTransition] = useTransition();
  const sortedImages = [...(item.umkm_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const cover = sortedImages.find((img) => img.is_cover) ?? sortedImages[0];
  const categoryTint = (item.categories?.name && CATEGORY_TINT[item.categories.name]) ?? 'bg-muted text-muted-foreground border-border';

  function handleDelete() {
    if (!confirm(`Hapus data "${item.business_name}"? Tindakan ini tidak bisa dibatalkan.`)) return;
    startTransition(() => {
      deleteUMKM(item.id);
    });
  }

  function handleToggle() {
    startTransition(() => {
      toggleActive(item.id, !item.is_active);
    });
  }

  return (
    <tr className="border-t border-border hover:bg-muted/30 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-muted overflow-hidden shrink-0 border border-border">
            {cover?.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cover.image_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-muted-foreground text-[10px] text-center px-1">
                Tanpa foto
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-medium text-foreground truncate max-w-[140px] sm:max-w-xs">{item.business_name}</p>
              {item.featured && <Star size={12} className="text-accent fill-accent shrink-0" />}
            </div>
            <p className="text-muted-foreground text-xs truncate">{item.owner_name}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 hidden sm:table-cell">
        {item.categories?.name && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${categoryTint}`}>{item.categories.name}</span>
        )}
      </td>
      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground text-sm">{item.hamlet ?? '-'}</td>
      <td className="px-4 py-3">
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            item.is_active ? 'bg-secondary/20 text-secondary' : 'bg-muted text-muted-foreground'
          }`}
        >
          {item.is_active ? 'Aktif' : 'Disembunyikan'}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1">
          {isPending ? (
            <Loader2 size={15} className="animate-spin text-muted-foreground" />
          ) : (
            <>
              <button
                onClick={handleToggle}
                title={item.is_active ? 'Sembunyikan dari katalog' : 'Tampilkan di katalog'}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
              >
                {item.is_active ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
              <Link href={`/admin/products/${item.id}/edit`} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors">
                <Pencil size={15} />
              </Link>
              <button onClick={handleDelete} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors">
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
