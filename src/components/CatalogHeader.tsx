import React from 'react';
import AppLogo from '@/components/ui/AppLogo';
import { MapPin } from 'lucide-react';

// Catatan: ikon/tombol login admin SENGAJA tidak ditampilkan di sini
// (atas masukan supaya panel admin tidak mudah ditemukan pengunjung
// biasa). Rute /admin/login tetap berfungsi normal -- cukup bagikan
// URL-nya langsung ke admin yang berwenang, mis:
//   https://domain-kamu.com/admin/login
// Middleware (middleware.ts) tetap mewajibkan login untuk semua
// halaman di bawah /admin, jadi tetap aman meski linknya tidak
// tampak di halaman publik.
export default function CatalogHeader() {
  return (
    <header className="bg-primary sticky top-0 z-40 shadow-md">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AppLogo size={70} />
          <div>
            <span className="font-bold text-primary-foreground text-base sm:text-lg leading-tight block">
              UMKMCatalog
            </span>
            <span className="text-primary-foreground/70 text-xs hidden sm:block">Desa Banyuglugur</span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-primary-foreground/70 text-sm">
            <MapPin size={14} />
            <span>Kab. Situbondo, Jawa Timur</span>
          </div>
        </div>
        
      </div>
    </header>
  );
}
