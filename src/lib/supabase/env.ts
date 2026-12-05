/**
 * Public Supabase settings. Both values are safe to ship to the browser:
 * the URL is public and the publishable/anon key only grants what RLS allows.
 *
 * The secret (service role) key is deliberately NOT read anywhere in `src/`.
 * ESLint enforces this (see .eslintrc.json); only supabase/seed/demo.ts uses it.
 */
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local."
    );
  }
  return { url, anonKey };
}
