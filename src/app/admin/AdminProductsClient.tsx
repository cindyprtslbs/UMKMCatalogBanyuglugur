'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, X, SlidersHorizontal, PackageSearch } from 'lucide-react';
import ProductRow from './ProductRow';
import type { AdminUMKMListItem } from './data';

type StatusFilter = 'semua' | 'aktif' | 'disembunyikan';

interface AdminUMKMClientProps {
  items: AdminUMKMListItem[];
}

export default function AdminUMKMClient({ items }: AdminUMKMClientProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Semua');
  const [status, setStatus] = useState<StatusFilter>('semua');

  const categories = useMemo(() => {
    const set = new Set(items.map((p) => p.categories?.name).filter(Boolean) as string[]);
    return ['Semua', ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((p) => {
      if (category !== 'Semua' && p.categories?.name !== category) return false;
      if (status === 'aktif' && !p.is_active) return false;
      if (status === 'disembunyikan' && p.is_active) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const match = p.business_name.toLowerCase().includes(q) || p.owner_name.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [items, query, category, status]);

  const hasActiveFilter = query.trim() !== '' || category !== 'Semua' || status !== 'semua';

  return (
    <div>
      <div className="bg-card border border-border rounded-2xl p-3 sm:p-4 mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama usaha atau pemilik..."
            className="w-full pl-9 pr-8 py-2.5 text-sm bg-input border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label="Hapus pencarian">
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <SlidersHorizontal size={15} className="text-muted-foreground hidden sm:block" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="border border-border rounded-xl px-3 py-2.5 text-sm bg-input focus:outline-none focus:ring-2 focus:ring-ring">
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className="border border-border rounded-xl px-3 py-2.5 text-sm bg-input focus:outline-none focus:ring-2 focus:ring-ring">
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="disembunyikan">Disembunyikan</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between mb-3">
        <p className="text-muted-foreground text-sm">
          Menampilkan <span className="font-semibold text-foreground font-tabular">{filtered.length}</span> dari{' '}
          <span className="font-tabular">{items.length}</span> UMKM
        </p>
        {hasActiveFilter && (
          <button
            onClick={() => {
              setQuery('');
              setCategory('Semua');
              setStatus('semua');
            }}
            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
          >
            <X size={12} />
            Reset filter
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-card border border-dashed border-border rounded-2xl p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <PackageSearch size={28} className="text-muted-foreground" />
          </div>
          {items.length === 0 ? (
            <p className="text-muted-foreground">
              Belum ada data UMKM.{' '}
              <Link href="/admin/products/new" className="text-primary font-medium underline">
                Tambah UMKM pertama
              </Link>{' '}
              atau jalankan{' '}
              <code className="bg-muted px-1 py-0.5 rounded">npm run import-umkm</code> untuk import massal.
            </p>
          ) : (
            <p className="text-muted-foreground">Tidak ada UMKM yang cocok dengan filter ini.</p>
          )}
        </div>
      ) : (
        <div className="bg-card border border-border rounded-2xl overflow-x-auto">
          <table className="w-full text-sm min-w-[600px]">
            <thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
              <tr>
                <th className="text-left px-4 py-3">UMKM</th>
                <th className="text-left px-4 py-3 hidden sm:table-cell">Kategori</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Dusun</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-right px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <ProductRow key={p.id} item={p} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
