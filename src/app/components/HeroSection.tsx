import React from 'react';
import { Store, Users, Tag, MapPin } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';

interface HeroSectionProps {
  totalUMKM: number;
  totalOwners: number;
  totalCategories: number;
}

export default function HeroSection({ totalUMKM, totalOwners, totalCategories }: HeroSectionProps) {
  return (
    <section className="hero-gradient leaf-pattern relative overflow-hidden">
      <div
        className="animate-float-blob-1 absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #52b788, transparent 70%)' }}
      />
      <div
        className="animate-float-blob-2 absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #f4a261, transparent 70%)' }}
      />
      <div className="relative max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="max-w-2xl">
          <a
            href="https://maps.app.goo.gl/cwSRydTwqjA7GZBt9"
            target="_blank"
            rel="noopener noreferrer"
            className="fade-in-up inline-flex items-center gap-2 bg-primary-foreground/15 border border-primary-foreground/20 rounded-full px-3 py-1.5 mb-5 hover:bg-primary-foreground/25 hover:border-primary-foreground/40 transition-colors cursor-pointer"
          >
            <MapPin size={14} className="text-secondary" />
            <span className="text-primary-foreground/90 text-xs font-medium tracking-wide uppercase">
              Kecamatan Banyuglugur, Situbondo
            </span>
          </a>

          <h1 className="fade-in-up fade-in-up-d1 text-3xl sm:text-4xl lg:text-5xl font-extrabold text-primary leading-tight mb-4">
            Direktori UMKM
            <br />
            <span className="text-accent">Desa Banyuglugur</span>
          </h1>

          <p className="fade-in-up fade-in-up-d2 text-primary-foreground/80 text-base sm:text-lg leading-relaxed mb-8 max-w-xl">
            Temukan dan hubungi langsung pelaku UMKM asli warga Desa Banyuglugur dari kuliner, Perdagangan,
            jasa, hingga hasil Perikanannya.
          </p>

          <div className="fade-in-up fade-in-up-d3 flex flex-wrap gap-4 sm:gap-6">
            {[
              { icon: Store, value: totalUMKM, label: 'UMKM Terdata' },
              { icon: Users, value: totalOwners, label: 'Pelaku Usaha' },
              { icon: Tag, value: totalCategories, label: 'Sektor Usaha' },
            ].map((stat) => (
              <div
                key={`hero-stat-${stat.label}`}
                className="flex items-center gap-2 bg-primary-foreground/10 rounded-xl px-4 py-2.5 transition-transform duration-200 hover:scale-105 hover:bg-primary-foreground/15"
              >
                <stat.icon size={18} className="text-accent" />
                <div>
                  <AnimatedCounter
                    value={stat.value}
                    className="font-bold text-primary text-lg font-tabular"
                  />
                  <span className="text-primary-foreground/70 text-xs ml-1.5">{stat.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}