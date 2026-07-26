'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import FilterBar, { type SortOption } from './FilterBar';
import UMKMGrid from './UMKMGrid';
import FeaturedCarousel from './FeaturedCarousel';
import ScrollToTopButton from './ScrollToTopButton';
import Pagination from './Pagination';
import type { UMKM } from '@/data/umkm';
import { Toaster } from 'sonner';

const ITEMS_PER_PAGE = 5;

interface CatalogClientProps {
  initialItems: UMKM[];
  categories: string[];
}

export default function CatalogClient({ initialItems, categories }: CatalogClientProps) {
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('terbaru');
  const [currentPage, setCurrentPage] = useState(1);
  const gridTopRef = useRef<HTMLDivElement>(null);

  const featuredItems = useMemo(() => initialItems.filter((p) => p.featured), [initialItems]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: initialItems.length };
    for (const p of initialItems) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [initialItems]);

  const filteredItems = useMemo(() => {
    let results = initialItems;

    if (activeCategory !== 'Semua') {
      results = results.filter((p) => p.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      results = results.filter(
        (p) =>
          p.businessName.toLowerCase().includes(q) ||
          p.ownerName.toLowerCase().includes(q) ||
          (p.hamlet ?? '').toLowerCase().includes(q) ||
          (p.shortDescription ?? '').toLowerCase().includes(q) ||
          (p.fullDescription ?? '').toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    const sorted = [...results];
    switch (sortOption) {
      case 'harga-rendah':
        sorted.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
        break;
      case 'harga-tinggi':
        sorted.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
        break;
      case 'nama':
        sorted.sort((a, b) => a.businessName.localeCompare(b.businessName, 'id'));
        break;
      case 'terbaru':
      default:
        break;
    }

    return sorted;
  }, [initialItems, activeCategory, searchQuery, sortOption]);

  // Setiap kali kategori/pencarian/sortir berubah, kembali ke halaman 1 --
  // supaya tidak "nyangkut" di halaman 7 dari hasil filter baru yang cuma
  // punya 2 halaman.
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery, sortOption]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE));
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, currentPage]);

  function handlePageChange(page: number) {
    setCurrentPage(page);
    // Scroll balik ke atas grid supaya pengguna langsung lihat hasil halaman baru,
    // bukan tetap di posisi scroll bawah yang sudah tidak relevan.
    gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <>
      <Toaster position="bottom-right" richColors />

      {featuredItems.length > 0 && activeCategory === 'Semua' && !searchQuery.trim() && (
        <FeaturedCarousel items={featuredItems} />
      )}

      <div ref={gridTopRef} />
      <FilterBar
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        totalResults={filteredItems.length}
        categoryCounts={categoryCounts}
        sortOption={sortOption}
        onSortChange={setSortOption}
      />

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-8 sm:py-10">
        {/* Panel terpisah dengan scroll sendiri -- supaya daftar UMKM yang
            banyak (mis. 100+) tetap nyaman dilihat tanpa membuat seluruh
            halaman jadi sangat panjang. Kontrol lain (pencarian, filter,
            paginasi) sengaja diletakkan DI LUAR panel ini supaya selalu
            terlihat tanpa perlu scroll di dalam kotak kecil. */}
        <div className="umkm-scroll-panel bg-card border border-border rounded-2xl shadow-card p-3 sm:p-4 max-h-[70vh] overflow-y-auto">
          <UMKMGrid items={paginatedItems} activeCategory={activeCategory} searchQuery={searchQuery} />
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
        {filteredItems.length > 0 && (
          <p className="text-center text-muted-foreground text-xs mt-4">
            Menampilkan {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(currentPage * ITEMS_PER_PAGE, filteredItems.length)} dari {filteredItems.length} UMKM
          </p>
        )}
      </main>

      <ScrollToTopButton />
    </>
  );
}
