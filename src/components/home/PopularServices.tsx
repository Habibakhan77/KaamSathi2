"use client";

import React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { useCatalog } from "@/lib/api/hooks";
import { pluralize } from "@/lib/format";
import { categoryHref, categoryIcon } from "@/components/common/categoryIcons";
import { SectionHeading } from "./SectionHeading";

/** List item sizing: a share of the single desktop row, never narrower than 5.75rem. */
const ITEM = "lg:min-w-[5.75rem] lg:flex-1 lg:snap-start";

/** Fixed tile height so loading skeletons and real tiles take the same space. */
const TILE =
  "group flex h-[8.25rem] w-full flex-col items-center justify-center gap-3 rounded-2xl border px-2 text-center transition-[transform,box-shadow,border-color,background-color] duration-200 motion-reduce:transition-none";

const TILE_LINK = `${TILE} hover:-translate-y-1 hover:shadow-tileHover focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 dark:focus-visible:ring-ks-glow dark:focus-visible:ring-offset-ks-nightCard motion-reduce:hover:translate-y-0`;

interface ServiceTileProps {
  href: string;
  name: string;
  icon: LucideIcon;
  /** Light-green highlight (first card). */
  featured?: boolean;
  /** Accessible description, e.g. "3 verified ustads". */
  description?: string;
  children?: React.ReactNode;
}

/** Compact service card: icon over the service name. */
export function ServiceTile({ href, name, icon: Icon, featured = false, description, children }: ServiceTileProps) {
  return (
    <li className={ITEM}>
      <Link
        href={href}
        aria-label={description ? `${name}, ${description}` : undefined}
        className={`${TILE_LINK} ${
          featured
            ? "border-ks-secondary/25 bg-ks-mint shadow-tile dark:border-ks-glow/30 dark:bg-ks-secondary/15"
            : "border-ks-line bg-white shadow-tile hover:border-ks-secondary/30 dark:border-ks-nightLine dark:bg-ks-night dark:hover:border-ks-glow/40"
        }`}
      >
        <Icon
          aria-hidden="true"
          strokeWidth={1.9}
          className="h-8 w-8 text-ks-primary transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none dark:text-ks-glow"
        />
        <span className="line-clamp-2 font-heading text-[13.5px] font-bold leading-snug text-ks-ink sm:text-sm dark:text-ks-nightText">
          {name}
          {children}
        </span>
      </Link>
    </li>
  );
}

export function PopularServices() {
  const { catalog, error } = useCatalog();
  const categories = catalog?.categories;

  return (
    <section aria-labelledby="popular-services-title" className="bg-white py-14 sm:py-16 dark:bg-ks-nightCard">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="popular-services-title" eyebrow="Our Services" title="Popular Services in Swat" />

        {/* Phones: 3 columns. Tablets: 4. Desktop: one row that scrolls sideways if it runs out of room. */}
        <ul
          aria-busy={!categories && !error}
          className="mt-9 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 lg:-mx-2 lg:flex lg:snap-x lg:gap-3 lg:overflow-x-auto lg:px-2 lg:pb-3 lg:pt-2 xl:gap-4"
        >
          {categories
            ? categories.map((c, i) => (
                <ServiceTile
                  key={c.id}
                  href={categoryHref(c.id)}
                  name={c.name}
                  icon={categoryIcon(c.icon)}
                  featured={i === 0}
                  description={pluralize(c.providerCount, "verified ustad")}
                />
              ))
            : !error &&
              Array.from({ length: 8 }, (_, i) => (
                <li key={i} aria-hidden="true" className={`${ITEM} ${TILE} border-ks-line bg-white dark:border-ks-nightLine dark:bg-ks-night`}>
                  <span className="h-8 w-8 animate-pulse rounded-lg bg-ks-mint dark:bg-white/5" />
                  <span className="h-3 w-16 animate-pulse rounded bg-ks-mint dark:bg-white/5" />
                </li>
              ))}

          <ServiceTile href="/services" name="View All Services" icon={LayoutGrid}>
            <ArrowRight aria-hidden="true" className="ms-1 inline h-3.5 w-3.5 align-[-2px] text-ks-secondary rtl:-scale-x-100 dark:text-ks-glow" />
          </ServiceTile>
        </ul>

        {error && (
          <p role="status" className="mt-4 text-center text-sm text-ks-muted dark:text-ks-nightMuted">
            Services could not be loaded right now. Open the full list instead.
          </p>
        )}
      </div>
    </section>
  );
}
