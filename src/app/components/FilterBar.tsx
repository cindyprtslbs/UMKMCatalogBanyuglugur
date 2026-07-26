'use client';

import React from 'react';
import { LayoutGrid, Search, X, ArrowUpDown } from 'lucide-react';

export type SortOption = 'terbaru' | 'harga-rendah' | 'harga-tinggi' | 'nama';

interface FilterBarProps {
  categories: string[]; // dinamis dari tabel 'categories', "Semua" ditambahkan di CatalogClient
  activeCategory: string;
  onCategoryChange: (cat: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalResults: number;
  categoryCounts: Record<string, number>;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SORT_LABELS: Record<SortOption, string> = {
  terbaru: 'Terbaru',
  'harga-rendah': 'Harga: Rendah ke Tinggi',
  'harga-tinggi': 'Harga: Tinggi ke Rendah',
  nama: 'Nama A-Z',
};

export default function FilterBar({
  categories,
  activeCategory,
  onCategoryChange,
  searchQuery,
  onSearchChange,
  totalResults,
  categoryCounts,
  sortOption,
  onSortChange,
}: FilterBarProps) {
  return (
    <div className="bg-card border-b border-border sticky top-[72px] sm:top-[80px] z-30 shadow-sm">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-row items-center gap-2 sm:gap-3 mb-3">
          {/* Sortir -- kiri, ukuran lebih kecil */}
          <div className="relative shrink-0 w-[7.5rem] sm:w-48">
            <ArrowUpDown
              size={13}
              className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <select
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="w-full pl-7 sm:pl-8 pr-1.5 sm:pr-3 py-2.5 text-xs sm:text-sm bg-input border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring appearance-none cursor-pointer"
            >
              {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>

          {/* Pencarian -- kanan, lebih dominan (flex-1) */}
          <div className="relative flex-1 min-w-0">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
            />
            <input
              type="text"
              placeholder="Cari nama usaha, pemilik, atau dusun..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 text-sm bg-input border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-150"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Hapus pencarian"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-hide">
          {['Semua', ...categories].map((cat) => {
            const isActive = activeCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={`cat-pill-${cat}`}
                onClick={() => onCategoryChange(cat)}
                className={`category-pill flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-all duration-150
                  ${
                    isActive
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-primary hover:bg-primary/5'
                  }`}
                aria-pressed={isActive}
              >
                {cat === 'Semua' && <LayoutGrid size={14} />}
                {cat}
                <span className={`text-xs rounded-full px-1.5 ${isActive ? 'bg-primary-foreground/20' : 'bg-muted'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between">
          <p className="text-muted-foreground text-xs sm:text-sm">
            Menampilkan <span className="font-semibold text-foreground font-tabular">{totalResults}</span> UMKM
            {activeCategory !== 'Semua' && (
              <span>
                {' '}
                dalam kategori <span className="font-semibold text-primary">{activeCategory}</span>
              </span>
            )}
            {searchQuery && (
              <span>
                {' '}
                untuk <span className="font-semibold text-primary">&quot;{searchQuery}&quot;</span>
              </span>
            )}
          </p>
          {(activeCategory !== 'Semua' || searchQuery) && (
            <button
              onClick={() => {
                onCategoryChange('Semua');
                onSearchChange('');
              }}
              className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
            >
              <X size={12} />
              Reset filter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
