import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * Client Supabase khusus untuk Server Component / Server Action yang
 * perlu tahu SESI LOGIN admin (lewat cookie). Beda dengan
 * src/lib/supabase/client.ts yang dipakai untuk baca data publik.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Boleh diabaikan kalau dipanggil dari Server Component murni
            // (bukan Server Action) -- middleware yang akan refresh cookie-nya.
          }
        },
      },
    }
  );
}
