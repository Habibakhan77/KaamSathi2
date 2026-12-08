import type { LucideIcon } from "lucide-react";
import { Baby, Droplets, Hammer, Paintbrush, Sparkles, Sun, Tv, Wind, Wrench, Zap } from "lucide-react";

/** Lucide icon for each `categories.icon` value stored in the database. */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Zap,
  Wrench,
  Wind,
  Hammer,
  Sun,
  Paintbrush,
  Sparkles,
  Tv,
  Baby,
  Droplets,
};

/** Icon for a category's `icon` name, with a wrench as the fallback. */
export function categoryIcon(name: string | undefined): LucideIcon {
  return (name && CATEGORY_ICONS[name]) || Wrench;
}

/** Link to a category on the services page (the page that lists its providers). */
export function categoryHref(id: string): string {
  return `/services?cat=${encodeURIComponent(id)}`;
}
