'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { LogOut, Plus, LayoutDashboard, ExternalLink } from 'lucide-react';

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AdminHeader() {
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <header className="bg-primary sticky top-0 z-40 shadow-md">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2 text-primary-foreground font-bold text-sm sm:text-base">
          <LayoutDashboard size={19} />
          <span>Admin Direktori UMKM</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            target="_blank"
            className="hidden sm:flex items-center gap-1.5 text-primary-foreground/80 hover:text-primary-foreground text-sm"
          >
            <ExternalLink size={14} />
            Lihat Direktori
          </Link>
          <Link
            href="/admin/products/new"
            className="flex items-center gap-1.5 bg-accent text-accent-foreground text-sm font-semibold px-3 py-1.5 rounded-lg"
          >
            <Plus size={15} />
            <span className="hidden xs:inline">Tambah UMKM</span>
          </Link>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-primary-foreground/80 hover:text-primary-foreground text-sm"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
