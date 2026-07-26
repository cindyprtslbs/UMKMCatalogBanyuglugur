import React from 'react';

interface CategoryBadgeProps {
  category: string;
  size?: 'sm' | 'md';
}

const TINT_MAP: Record<string, string> = {
  Kuliner: 'bg-orange-50 text-orange-700 border-orange-200',
  Perdagangan: 'bg-blue-50 text-blue-700 border-blue-200',
  Jasa: 'bg-purple-50 text-purple-700 border-purple-200',
  'Kerajinan & Industri Pengolahan': 'bg-pink-50 text-pink-700 border-pink-200',
  'Pertanian & Perkebunan': 'bg-green-50 text-green-700 border-green-200',
  Peternakan: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  Lainnya: 'bg-muted text-muted-foreground border-border',
};

const DEFAULT_TINT = 'bg-muted text-muted-foreground border-border';

export default function CategoryBadge({ category, size = 'sm' }: CategoryBadgeProps) {
  const tint = TINT_MAP[category] ?? DEFAULT_TINT;
  return (
    <span
      className={`inline-block font-medium rounded-full border ${tint} ${
        size === 'sm' ? 'text-xs px-2.5 py-0.5' : 'text-sm px-3 py-1'
      }`}
    >
      {category}
    </span>
  );
}
