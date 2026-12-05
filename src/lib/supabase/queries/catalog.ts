import type { Area, Category, SubscriptionPlan } from "../../types";
import { type DbClient, unwrap } from "./core";
import { toCategory, toPlan } from "./mappers";

export async function listAreas(db: DbClient): Promise<Area[]> {
  const rows = unwrap(
    await db.from("areas").select("id, name").eq("is_active", true).order("sort_order")
  );
  return rows.map((r) => ({ id: r.id, name: r.name }));
}

/** Maps area id -> display name. */
export async function areaNames(db: DbClient): Promise<Map<string, string>> {
  const areas = await listAreas(db);
  return new Map(areas.map((a) => [a.id, a.name]));
}

/** Resolves an area id or display name (any case) to its id, or null. */
export async function resolveAreaId(db: DbClient, areaOrName: string): Promise<string | null> {
  const key = areaOrName.trim().toLowerCase();
  if (!key) return null;
  const areas = await listAreas(db);
  const match = areas.find((a) => a.id === key || a.name.toLowerCase() === key);
  return match?.id ?? null;
}

/** Active categories with their approved-provider counts. */
export async function listCategories(db: DbClient): Promise<Category[]> {
  const [cats, counts] = await Promise.all([
    db.from("categories").select("*").eq("is_active", true).order("sort_order"),
    db.from("category_provider_counts").select("category_id, verified_count"),
  ]);
  const countBy = new Map(
    unwrap(counts).map((c) => [c.category_id ?? "", c.verified_count ?? 0] as const)
  );
  return unwrap(cats).map((row) => toCategory(row, countBy.get(row.id) ?? 0));
}

export async function listPlans(db: DbClient): Promise<SubscriptionPlan[]> {
  const rows = unwrap(await db.from("subscription_plans").select("*").order("sort_order"));
  return rows.map(toPlan);
}

/** Everything the public pages need for lists, filters and counts, in one call. */
export async function getCatalog(db: DbClient) {
  const [categories, areas, plans] = await Promise.all([
    listCategories(db),
    listAreas(db),
    listPlans(db),
  ]);
  const verifiedProviderTotal = categories.reduce((sum, c) => sum + c.providerCount, 0);
  return { categories, areas, plans, verifiedProviderTotal };
}

export type Catalog = Awaited<ReturnType<typeof getCatalog>>;
