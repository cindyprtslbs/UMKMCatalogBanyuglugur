'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import UMKMCard from './UMKMCard';
import RevealOnScroll from './RevealOnScroll';
import type { UMKM } from '@/data/umkm';

interface FeaturedCarouselProps {
  items: UMKM[];
}

export default function FeaturedCarousel({ items }: FeaturedCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  function scrollBy(offset: number) {
    scrollRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  }

  return (
    <section className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Star size={18} className="text-accent fill-accent" />
          <h2 className="font-bold text-lg sm:text-xl text-foreground">UMKM Unggulan</h2>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={() => scrollBy(-320)}
            className="p-2 rounded-full border border-border hover:bg-muted text-muted-foreground transition-colors"
            aria-label="Geser ke kiri"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => scrollBy(320)}
            className="p-2 rounded-full border border-border hover:bg-muted text-muted-foreground transition-colors"
            aria-label="Geser ke kanan"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-3 scrollbar-hide snap-x snap-mandatory">
        {items.map((umkm, idx) => (
          <div key={umkm.id} className="w-64 sm:w-72 shrink-0 snap-start">
            <RevealOnScroll delayMs={idx * 80}>
              <UMKMCard umkm={umkm} />
            </RevealOnScroll>
          </div>
        ))}
      </div>
    </section>
  );
}
