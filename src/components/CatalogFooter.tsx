import React from 'react';
import AppLogo from '@/components/ui/AppLogo';
import { MapPin, Phone, Mail, Heart } from 'lucide-react';
import AnimatedCounter from '@/app/components/AnimatedCounter';

interface CatalogFooterProps {
  totalUMKM: number;
  totalOwners: number;
  totalCategories: number;
  totalHamlets: number;
}

export default function CatalogFooter({ totalUMKM, totalOwners, totalCategories, totalHamlets }: CatalogFooterProps) {
  return (
    <footer className="bg-foreground text-primary-foreground mt-16">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <AppLogo size={58} />
              <div>
                <span className="font-bold text-lg block">Direktori UMKM</span>
                <span className="text-primary-foreground/60 text-sm">Desa Banyuglugur</span>
              </div>
            </div>
            <p className="text-primary-foreground/70 text-sm leading-relaxed">
              Platform digital pendataan dan promosi UMKM Desa Banyuglugur untuk memudahkan warga
              dan pengunjung menemukan serta menghubungi pelaku usaha lokal.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-base mb-4">Kontak Desa</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-primary-foreground/70 text-sm">
                <MapPin size={16} className="mt-0.5 shrink-0 text-accent" />
                <span>Jalan Raya Banyuglugur RT 02 RW 04, Kecamatan Banyuglugur, Kabupaten Situbondo, Jawa Timur</span>
              </li>
              <li className="flex items-center gap-2.5 text-primary-foreground/70 text-sm">
                <Phone size={16} className="shrink-0 text-accent" />
                <span>082333084445</span>
              </li>
              <li className="flex items-center gap-2.5 text-primary-foreground/70 text-sm">
                <Mail size={16} className="shrink-0 text-accent" />
                <span>desabanyuglugur@gmail.com</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-base mb-4">Statistik UMKM</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'UMKM Terdata', value: totalUMKM },
                { label: 'Pelaku Usaha', value: totalOwners },
                { label: 'Sektor Usaha', value: totalCategories },
                { label: 'Dusun Terdata', value: totalHamlets },
              ].map((stat) => (
                <div
                  key={`footer-stat-${stat.label}`}
                  className="bg-primary-foreground/5 rounded-lg p-3 transition-transform duration-200 hover:scale-105 hover:bg-primary-foreground/10"
                >
                  <AnimatedCounter value={stat.value} className="font-bold text-xl text-accent font-tabular" />
                  <div className="text-primary-foreground/60 text-xs mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-primary-foreground/50 text-sm text-center sm:text-left">
            © {new Date().getFullYear()} Desa Banyuglugur. Hak Cipta dilindungi Undang-undang.
          </p>
          <p className="text-primary-foreground/50 text-sm flex items-center gap-1.5">
            Dibuat dengan <Heart size={13} className="text-accent fill-accent" /> oleh
            <img
              src="/assets/images/image.png"
              alt="Logo BBK 8 Universitas Airlangga"
              className="h-5 w-5 object-contain inline-block mx-1"
            />
            BBK 8 Universitas Airlangga untuk UMKM lokal Desa Banyuglugur
          </p>
        </div>
      </div>
    </footer>
  );
}