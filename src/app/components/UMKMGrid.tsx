import React from 'react';
import { SearchX } from 'lucide-react';
import UMKMCard from './UMKMCard';
import RevealOnScroll from './RevealOnScroll';
import type { UMKM, Category } from '@/data/umkm';

interface UMKMGridProps {
  items: UMKM[];
  activeCategory: Category;
  searchQuery: string;
}

export default function UMKMGrid({ items, activeCategory, searchQuery }: UMKMGridProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <SearchX size={28} className="text-muted-foreground" />
        </div>
        <h3 className="font-semibold text-foreground text-lg mb-1">Tidak ada UMKM ditemukan</h3>
        <p className="text-muted-foreground text-sm max-w-sm">
          {searchQuery
            ? `Tidak ada hasil untuk "${searchQuery}"${
                activeCategory !== 'Semua' ? ` di kategori ${activeCategory}` : ''
              }. Coba kata kunci lain.`
            : `Belum ada UMKM terdaftar di kategori ${activeCategory}.`}
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
      {items.map((umkm, idx) => (
        // Delay dibatasi maksimal ~360ms & diulang tiap baris (modulo 8) supaya
        // kartu ke-90 tidak menunggu lama sebelum animasinya jalan.
        <RevealOnScroll key={umkm.id} delayMs={(idx % 8) * 60}>
          <UMKMCard umkm={umkm} />
        </RevealOnScroll>
      ))}
    </div>
  );
}
