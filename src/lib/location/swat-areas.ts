// Shared Swat District location data (safe to import on both client and server).

/** The overall default region. Not one of the local areas. */
export const DEFAULT_REGION = "Swat";

/**
 * The 13 local areas within Swat District, in display order.
 * Must match the `areas` rows seeded in
 * supabase/migrations/20261129000004_seed_reference.sql — forms and filters
 * load areas from the database; this list only backs the navbar location
 * picker, which needs them synchronously.
 */
export const SWAT_AREAS = [
  "Mingora",
  "Saidu Sharif",
  "Kanju",
  "Fizagat",
  "Barikot",
  "Kabal",
  "Matta",
  "Khwazakhela",
  "Charbagh",
  "Madyan",
  "Bahrain",
  "Kalam",
  "Malam Jabba",
] as const;

export type SwatArea = (typeof SWAT_AREAS)[number];
export type SelectedLocation = SwatArea | typeof DEFAULT_REGION;

/**
 * Legacy / alternate spellings used in existing provider data and the NLP parser.
 * Keys and values are lower-case.
 */
const AREA_ALIASES: Record<string, string> = {
  "kanju township": "kanju",
  "fiza gat": "fizagat",
  behrain: "bahrain",
};

export function normalizeArea(area: string): string {
  const key = area.trim().toLowerCase();
  return AREA_ALIASES[key] ?? key;
}

/** True when a provider service area and a selected location refer to the same place. */
export function isSameArea(a: string, b: string): boolean {
  return normalizeArea(a) === normalizeArea(b);
}

export function isSwatArea(value: unknown): value is SwatArea {
  return typeof value === "string" && (SWAT_AREAS as readonly string[]).includes(value);
}

/** True when the selection means "the whole district" (no area filter). */
export function isWholeRegion(location: string): boolean {
  const l = location.trim().toLowerCase();
  return l === "swat" || l === "swat general" || l === "all swat" || l === "all";
}
