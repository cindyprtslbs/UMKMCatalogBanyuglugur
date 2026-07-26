import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import CatalogHeader from '@/components/CatalogHeader';
import CatalogFooter from '@/components/CatalogFooter';
import CategoryBadge from '@/app/components/CategoryBadge';
import {
  getUMKMById,
  getDirectoryStats,
  formatPrice,
  getPrimaryPhone,
  buildWhatsAppUrl,
  formatFullAddress,
  STATUS_NOTE_LABELS,
} from '@/data/umkm';
import { ArrowLeft, MapPin, User, MessageCircle, Phone, Star, Tag, Home } from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const umkm = await getUMKMById(id);
  if (!umkm) return { title: 'UMKM Tidak Ditemukan — Direktori UMKM Banyuglugur' };
  return {
    title: `${umkm.businessName} — Direktori UMKM Banyuglugur`,
    description: umkm.shortDescription ?? `Detail UMKM ${umkm.businessName} milik ${umkm.ownerName} di Desa Banyuglugur.`,
  };
}

export const revalidate = 60;

export default async function UMKMDetailPage({ params }: PageProps) {
  const { id } = await params;

  // Dulu: ambil detail UMKM dulu, BARU setelah itu ambil seluruh 85 data
  // UMKM (+foto) hanya untuk hitung statistik footer -- dua round-trip
  // berurutan, salah satunya berat. Sekarang: jalan BERSAMAAN (paralel),
  // dan statistik pakai query ringan yang tidak ikut menarik foto.
  const [umkm, footerStats] = await Promise.all([getUMKMById(id), getDirectoryStats()]);

  if (!umkm) notFound();

  const phone = getPrimaryPhone(umkm);
  const whatsappUrl = phone ? buildWhatsAppUrl(phone, umkm.businessName, umkm.ownerName) : null;
  const gallery = umkm.images ?? [];
  const statusInfo = umkm.statusNote ? STATUS_NOTE_LABELS[umkm.statusNote] : null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CatalogHeader />

      <main className="flex-1 max-w-screen-md mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary text-sm mb-5 transition-colors"
        >
          <ArrowLeft size={15} />
          Kembali ke Direktori
        </Link>

        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {/* Galeri foto (kalau ada) */}
          {gallery.length > 0 ? (
            <div className="w-full aspect-video sm:aspect-[16/7] bg-muted overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={gallery[0].url} alt={gallery[0].alt || umkm.businessName} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className="w-full aspect-[21/9] bg-muted flex items-center justify-center text-muted-foreground text-sm">
              Belum ada foto
            </div>
          )}

          {gallery.length > 1 && (
            <div className="flex gap-2 px-5 sm:px-6 py-3 overflow-x-auto border-b border-border">
              {gallery.slice(1).map((img, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${img.url}-${idx}`}
                  src={img.url}
                  alt={img.alt || ''}
                  className="w-16 h-16 rounded-lg object-cover border border-border shrink-0"
                />
              ))}
            </div>
          )}

          <div className="px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <CategoryBadge category={umkm.category} size="md" />
              {umkm.featured && (
                <span className="flex items-center gap-1 text-accent text-xs font-semibold">
                  <Star size={12} className="fill-accent" />
                  Unggulan
                </span>
              )}
              {statusInfo && (
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${statusInfo.tint}`}>
                  {statusInfo.label}
                </span>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
              <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-snug">{umkm.businessName}</h1>
              {umkm.price && (
                <div className="shrink-0 text-right">
                  <div className="text-primary font-bold text-2xl font-tabular">{formatPrice(umkm.price)}</div>
                  <div className="text-muted-foreground text-xs">{umkm.priceUnit}</div>
                </div>
              )}
            </div>

            <div className="bg-muted/60 rounded-xl p-4 mb-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                  <User size={18} className="text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground text-sm truncate">{umkm.ownerName}</p>
                  <div className="flex items-center gap-1 text-muted-foreground text-xs mt-0.5">
                    <MapPin size={11} className="shrink-0" />
                    <span className="truncate">
                      {umkm.hamlet ? `Dusun/Kp. ${umkm.hamlet}` : `Desa ${umkm.village}`}
                    </span>
                  </div>
                </div>
              </div>
              {phone && (
                <a
                  href={`tel:+${phone}`}
                  className="flex items-center gap-2 text-primary text-sm font-medium hover:text-primary/80 transition-colors shrink-0"
                >
                  <Phone size={14} />
                  Telepon
                </a>
              )}
            </div>

            <div className="mb-5">
              <h2 className="font-semibold text-foreground text-sm uppercase tracking-wide mb-2 text-muted-foreground flex items-center gap-1.5">
                <Home size={13} />
                Alamat Usaha
              </h2>
              <p className="text-foreground/80 text-sm leading-relaxed">
                {formatFullAddress(umkm) || 'Alamat belum dilengkapi'}
              </p>
            </div>

            {umkm.fullDescription && (
              <div className="mb-5">
                <h2 className="font-semibold text-foreground text-sm uppercase tracking-wide mb-2 text-muted-foreground">
                  Deskripsi
                </h2>
                <p className="text-foreground/80 text-sm leading-relaxed">{umkm.fullDescription}</p>
              </div>
            )}

            {umkm.tags.length > 0 && (
              <div className="mb-2">
                <div className="flex items-center gap-1.5 mb-2">
                  <Tag size={13} className="text-muted-foreground" />
                  <h2 className="font-semibold text-muted-foreground text-sm uppercase tracking-wide">Tag</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {umkm.tags.map((tag) => (
                    <span
                      key={`detail-tag-${umkm.id}-${tag}`}
                      className="bg-muted text-muted-foreground text-sm px-3 py-1 rounded-full border border-border"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="px-5 py-4 sm:px-6 border-t border-border bg-card">
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="whatsapp-btn flex items-center justify-center gap-2.5 w-full py-3.5 rounded-xl text-white font-bold text-base"
              >
                <MessageCircle size={20} />
                Hubungi {umkm.ownerName.split(' ')[0]} via WhatsApp
              </a>
            ) : (
              <div className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-muted text-muted-foreground text-sm">
                <Phone size={16} />
                Nomor kontak belum tersedia untuk UMKM ini
              </div>
            )}
          </div>
        </div>
      </main>

      <CatalogFooter
        totalUMKM={footerStats.totalUMKM}
        totalOwners={footerStats.totalOwners}
        totalCategories={footerStats.totalCategories}
        totalHamlets={footerStats.totalHamlets}
      />
    </div>
  );
}
