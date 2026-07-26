'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, MessageCircle, Star, Phone } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import type { UMKM } from '@/data/umkm';
import { formatPrice, getPrimaryPhone, buildWhatsAppUrl, STATUS_NOTE_LABELS } from '@/data/umkm';

interface UMKMCardProps {
  umkm: UMKM;
}

export default function UMKMCard({ umkm }: UMKMCardProps) {
  const [imgError, setImgError] = useState(false);
  const cover = umkm.images?.[0];
  const phone = getPrimaryPhone(umkm);
  const statusInfo = umkm.statusNote ? STATUS_NOTE_LABELS[umkm.statusNote] : null;

  return (
    // Pakai <Link> (bukan router.push di onClick) supaya Next.js otomatis
    // PREFETCH halaman detail begitu kartu ini terlihat di layar -- saat
    // benar-benar diklik, halaman biasanya sudah siap di cache, jadi
    // terasa instan. Tombol WA sengaja BUKAN <a> supaya tidak jadi
    // tag <a> bersarang di dalam <Link> (tidak valid secara HTML).
    <Link
      href={`/umkm/${umkm.id}`}
      prefetch
      className="card-hover bg-card border border-border rounded-2xl overflow-hidden flex flex-col animate-slide-up"
    >
      <div className="relative w-full aspect-[4/3] bg-muted overflow-hidden">
        {cover && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.url}
            alt={cover.alt || umkm.businessName}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs px-3 text-center">
            Belum ada foto
          </div>
        )}
        {umkm.featured && (
          <span className="animate-pulse-ring absolute top-2.5 left-2.5 flex items-center gap-1 bg-accent text-accent-foreground text-xs font-semibold px-2 py-1 rounded-full shadow-sm">
            <Star size={11} className="fill-accent-foreground" />
            Unggulan
          </span>
        )}
        {statusInfo && (
          <span className={`absolute top-2.5 right-2.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${statusInfo.tint}`}>
            {statusInfo.label}
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="mb-2">
          <CategoryBadge category={umkm.category} />
        </div>

        <h3 className="font-semibold text-foreground text-base leading-snug mb-1 line-clamp-2">{umkm.businessName}</h3>

        <p className="text-muted-foreground text-sm mb-2">{umkm.ownerName}</p>

        <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-3">
          <MapPin size={12} className="shrink-0" />
          <span className="truncate">{umkm.hamlet ? `Dusun/Kp. ${umkm.hamlet}` : `Desa ${umkm.village}`}</span>
        </div>

        {umkm.shortDescription && (
          <p className="text-foreground/70 text-sm mb-3 line-clamp-2">{umkm.shortDescription}</p>
        )}

        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          {umkm.price ? (
            <span className="text-primary font-bold text-sm font-tabular">
              {formatPrice(umkm.price)}
              <span className="text-muted-foreground font-normal text-xs ml-1">{umkm.priceUnit}</span>
            </span>
          ) : (
            <span className="text-muted-foreground text-xs italic">Harga belum diisi</span>
          )}

          {phone ? (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                // Cegah klik tombol WA ikut memicu navigasi <Link> di sekitarnya
                e.preventDefault();
                e.stopPropagation();
                window.open(buildWhatsAppUrl(phone, umkm.businessName, umkm.ownerName), '_blank', 'noopener,noreferrer');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  e.stopPropagation();
                  window.open(buildWhatsAppUrl(phone, umkm.businessName, umkm.ownerName), '_blank', 'noopener,noreferrer');
                }
              }}
              className="flex items-center gap-1.5 text-white text-xs font-medium px-3 py-1.5 rounded-full whatsapp-btn shrink-0 cursor-pointer"
            >
              <MessageCircle size={13} />
              WA
            </span>
          ) : (
            <span className="flex items-center gap-1 text-muted-foreground text-xs">
              <Phone size={12} />
              Belum ada kontak
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
