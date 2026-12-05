import type { ProviderProfile, Review } from "../../types";
import { isSameArea, isWholeRegion } from "../../location/swat-areas";
import { type DbClient, unwrap, unwrapMaybe } from "./core";
import { PROVIDER_SELECT, type ProviderRow, toProviderProfile, toReview } from "./mappers";

/**
 * Approved providers, optionally filtered by category and area. RLS already
 * hides unapproved providers from everyone except themselves and admins; the
 * explicit filter keeps a logged-in provider's own pending row out of lists.
 */
export async function listApprovedProviders(
  db: DbClient,
  filter: { category?: string | null; area?: string | null } = {}
): Promise<ProviderProfile[]> {
  let query = db
    .from("providers")
    .select(PROVIDER_SELECT)
    .eq("verification_status", "approved")
    .order("is_promoted", { ascending: false })
    .order("rating", { ascending: false })
    .order("review_count", { ascending: false });
  if (filter.category) query = query.eq("category_id", filter.category.toLowerCase());

  const rows = unwrap(await query) as unknown as ProviderRow[];
  let providers = rows.map(toProviderProfile);

  const area = filter.area;
  if (area && !isWholeRegion(area)) {
    providers = providers.filter((p) => p.serviceAreas.some((a) => isSameArea(a, area)));
  }
  return providers;
}

/** Top approved providers for the homepage: promoted first, then by rating. */
export async function listFeaturedProviders(db: DbClient, limit = 3): Promise<ProviderProfile[]> {
  const rows = unwrap(
    await db
      .from("providers")
      .select(PROVIDER_SELECT)
      .eq("verification_status", "approved")
      .order("is_promoted", { ascending: false })
      .order("rating", { ascending: false })
      .order("review_count", { ascending: false })
      .limit(limit)
  ) as unknown as ProviderRow[];
  return rows.map(toProviderProfile);
}

/** One provider (approved, or the caller's own row, or any row for admins). */
export async function getProvider(db: DbClient, id: string): Promise<ProviderProfile | null> {
  const row = unwrapMaybe(
    await db.from("providers").select(PROVIDER_SELECT).eq("id", id).maybeSingle()
  ) as unknown as ProviderRow | null;
  return row ? toProviderProfile(row) : null;
}

export async function listProviderReviews(db: DbClient, providerId: string): Promise<Review[]> {
  const rows = unwrap(
    await db
      .from("reviews")
      .select("*")
      .eq("provider_id", providerId)
      .order("created_at", { ascending: false })
      .limit(50)
  );
  return rows.map(toReview);
}
