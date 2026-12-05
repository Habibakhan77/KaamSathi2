import { route } from "@/lib/api/route";
import { getCurrentUser, getMyLatestVerification, getProviderStats } from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/** The logged-in user, their provider row, and provider-only extras. */
export const GET = route(async ({ db }) => {
  const me = await getCurrentUser(db);
  if (!me) return { user: null, provider: null };

  if (!me.provider) return { user: me.user, provider: null };

  const [stats, verification] = await Promise.all([
    getProviderStats(db, me.provider.id),
    getMyLatestVerification(db, me.provider.id, me.provider.displayName),
  ]);
  return { user: me.user, provider: me.provider, stats, verification };
});
