import React from 'react';
import CatalogHeader from '@/components/CatalogHeader';
import CatalogFooter from '@/components/CatalogFooter';
import HeroSection from './components/HeroSection';
import CatalogClient from './components/CatalogClient';
import { getUMKM, getCategories } from '@/data/umkm';

export const revalidate = 60;

export default async function CatalogPage() {
  let items: Awaited<ReturnType<typeof getUMKM>> = [];
  let categories: string[] = [];
  let hasError = false;

  try {
    [items, categories] = await Promise.all([getUMKM(), getCategories()]);
  } catch {
    hasError = true;
  }

  const totalUMKM = items.length;
  const totalOwners = new Set(items.map((p) => p.ownerName)).size;
  const totalCategories = new Set(items.map((p) => p.category)).size;
  const totalHamlets = new Set(items.map((p) => p.hamlet).filter(Boolean)).size;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CatalogHeader />
      <HeroSection totalUMKM={totalUMKM} totalOwners={totalOwners} totalCategories={totalCategories} />
      <div className="flex-1">
        {hasError && (
          <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 pt-6">
            <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-xl px-4 py-3">
              Gagal memuat data UMKM dari server. Coba muat ulang halaman, atau hubungi admin jika
              masalah berlanjut.
            </div>
          </div>
        )}
        <CatalogClient initialItems={items} categories={categories} />
      </div>
      <CatalogFooter
        totalUMKM={totalUMKM}
        totalOwners={totalOwners}
        totalCategories={totalCategories}
        totalHamlets={totalHamlets}
      />
    </div>
  );
}
