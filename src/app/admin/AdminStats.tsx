import { Package, Users, Tag, MapPinned, Star, EyeOff } from 'lucide-react';

interface AdminStatsProps {
  total: number;
  active: number;
  hidden: number;
  featured: number;
  totalCategories: number;
  totalHamlets: number;
}

export default function AdminStats({
  total,
  active,
  hidden,
  featured,
  totalCategories,
  totalHamlets,
}: AdminStatsProps) {
  const stats = [
    { label: 'Total UMKM', value: total, icon: Package, tint: 'bg-primary/10 text-primary' },
    { label: 'Aktif Tampil', value: active, icon: Users, tint: 'bg-secondary/15 text-secondary' },
    { label: 'Disembunyikan', value: hidden, icon: EyeOff, tint: 'bg-muted text-muted-foreground' },
    { label: 'Unggulan', value: featured, icon: Star, tint: 'bg-accent/15 text-accent' },
    { label: 'Kategori', value: totalCategories, icon: Tag, tint: 'bg-primary/10 text-primary' },
    { label: 'Dusun Terdata', value: totalHamlets, icon: MapPinned, tint: 'bg-secondary/15 text-secondary' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-card border border-border rounded-2xl p-4 card-hover"
        >
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${stat.tint}`}>
            <stat.icon size={17} />
          </div>
          <div className="font-bold text-2xl text-foreground font-tabular leading-none">
            {stat.value}
          </div>
          <div className="text-muted-foreground text-xs mt-1.5">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
