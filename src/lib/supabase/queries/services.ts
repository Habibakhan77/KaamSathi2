import type { Category, MostBookedService, ServiceDetail, ServiceRate } from "../../types";
import { type DbClient, unwrap } from "./core";
import { listCategories } from "./catalog";
import { toServiceRate } from "./mappers";

/** Shown when there are fewer than four categories with bookings. */
export const MOST_BOOKED_FALLBACK = ["electrician", "plumber", "ac-technician", "nanny"] as const;

/** Active labour rates, optionally for one category, in display order. */
export async function listServiceRates(db: DbClient, categoryId?: string): Promise<ServiceRate[]> {
  let query = db
    .from("service_rates")
    .select("*")
    .eq("is_active", true)
    .order("category_id")
    .order("sort_order");
  if (categoryId) query = query.eq("category_id", categoryId);
  return unwrap(await query).map(toServiceRate);
}

/** A service page: the category (by slug) and its rates, or null if there is no such service. */
export async function getServiceDetail(db: DbClient, slug: string): Promise<ServiceDetail | null> {
  const key = slug.trim().toLowerCase();
  if (!/^[a-z0-9-]{1,40}$/.test(key)) return null;
  const [categories, rates] = await Promise.all([listCategories(db), listServiceRates(db, key)]);
  const category = categories.find((c) => c.slug === key);
  return category ? { category, rates } : null;
}

/** "per hour" -> "hour"; "visit charge" stays as it is. */
function unitLabel(unit: string): string {
  return unit.replace(/^per\s+/i, "").trim();
}

/** Headline price for a card: the visit charge, or the lowest rate when there is none. */
export function headlinePrice(category: Category, rates: ServiceRate[]): { pricePkr: number; label: string } {
  if (category.visitChargePkr > 0) return { pricePkr: category.visitChargePkr, label: "visit charge" };
  const preferred = rates.filter((r) => r.unit === category.pricingUnit);
  const pool = preferred.length ? preferred : rates;
  const cheapest = pool.reduce<ServiceRate | null>((min, r) => (!min || r.pricePkr < min.pricePkr ? r : min), null);
  if (cheapest) return { pricePkr: cheapest.pricePkr, label: unitLabel(cheapest.unit || category.pricingUnit) };
  return { pricePkr: category.basePricePkr, label: unitLabel(category.pricingUnit) };
}

/**
 * The four most-booked categories (bookings come from an aggregate-only RPC),
 * topped up from MOST_BOOKED_FALLBACK when fewer have bookings.
 */
export async function listMostBooked(db: DbClient, limit = 4): Promise<MostBookedService[]> {
  const [categories, rates, counts] = await Promise.all([
    listCategories(db),
    listServiceRates(db),
    db.rpc("category_booking_counts"),
  ]);
  const bookingsBy = new Map(unwrap(counts).map((r) => [r.category_id, Number(r.bookings) || 0] as const));
  const byId = new Map(categories.map((c) => [c.id, c]));

  const ranked = categories
    .filter((c) => (bookingsBy.get(c.id) ?? 0) > 0)
    .sort((a, b) => (bookingsBy.get(b.id) ?? 0) - (bookingsBy.get(a.id) ?? 0) || a.id.localeCompare(b.id))
    .map((c) => c.id);
  const ids = [...ranked, ...MOST_BOOKED_FALLBACK, ...categories.map((c) => c.id)].filter(
    (id, i, all) => byId.has(id) && all.indexOf(id) === i
  );

  return ids.slice(0, limit).map((id) => {
    const category = byId.get(id)!;
    const own = rates.filter((r) => r.categoryId === id);
    const { pricePkr, label } = headlinePrice(category, own);
    return {
      category,
      fromPricePkr: pricePkr,
      priceLabel: label,
      badge: own.some((r) => r.unit === "per month") ? "Monthly plan" : null,
      bookings: bookingsBy.get(id) ?? 0,
    };
  });
}
