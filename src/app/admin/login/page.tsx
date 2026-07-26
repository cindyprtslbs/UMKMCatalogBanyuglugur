'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@supabase/ssr';
import { Loader2 } from 'lucide-react';

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) {
      setError('Email atau password salah.');
      return;
    }
    router.replace('/admin');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-card border border-border rounded-2xl p-6 sm:p-8 w-full max-w-sm shadow-card"
      >
        <h1 className="text-xl font-bold text-foreground mb-1">Login Admin</h1>
        <p className="text-muted-foreground text-sm mb-6">Katalog UMKM Desa Banyuglugur</p>

        {error && (
          <div className="bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-lg px-3 py-2 mb-4">
            {error}
          </div>
        )}

        <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-border rounded-xl px-3 py-2 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        />

        <label className="block text-sm font-medium text-foreground mb-1.5">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-border rounded-xl px-3 py-2 mb-6 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary text-primary-foreground font-semibold rounded-xl py-2.5 text-sm disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 size={15} className="animate-spin" />}
          {loading ? 'Memproses...' : 'Masuk'}
        </button>

        <p className="text-muted-foreground text-xs mt-5 text-center">
          Akun admin dibuat manual lewat Supabase Dashboard, tidak ada pendaftaran mandiri.
        </p>
      </form>
    </div>
  );
}
