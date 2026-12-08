"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BriefcaseBusiness, MapPin } from "lucide-react";
import { useCatalog } from "@/lib/api/hooks";
import { pluralize } from "@/lib/format";
import type { ProviderProfile } from "@/lib/types";
import { ReviewSummary } from "@/components/common/ReviewSummary";
import { SectionHeading } from "./SectionHeading";
import { useFeaturedProviders } from "./useFeaturedProviders";

const CARD =
  "flex h-full flex-col rounded-3xl border border-ks-line bg-white p-6 shadow-tile dark:border-ks-nightLine dark:bg-ks-nightCard";

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "KS";
}

interface ProviderCardProps {
  provider: ProviderProfile;
  categoryName: string;
}

function ProviderCard({ provider: p, categoryName }: ProviderCardProps) {
  const [avatarBroken, setAvatarBroken] = useState(false);
  const verified = p.verificationStatus === "approved";
  const area = p.serviceAreas.slice(0, 2).join(" & ") || "Swat";

  return (
    <article className={`${CARD} group transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-tileHover motion-reduce:transition-none motion-reduce:hover:translate-y-0`}>
      <div className="flex items-start gap-4">
        <span className="relative flex h-14 w-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-ks-mint font-heading text-lg font-bold text-ks-primary dark:bg-white/[0.06] dark:text-ks-glow">
          {p.avatar && !avatarBroken ? (
            <Image src={p.avatar} alt="" fill sizes="56px" unoptimized className="object-cover" onError={() => setAvatarBroken(true)} />
          ) : (
            <span aria-hidden="true">{initialsOf(p.displayName)}</span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-heading text-[17px] font-bold text-ks-ink dark:text-ks-nightText">{p.displayName}</h3>
            {verified && (
              <BadgeCheck
                className="h-5 w-5 flex-shrink-0 fill-ks-secondary text-white dark:fill-ks-glow dark:text-ks-nightCard"
                aria-label="CNIC and trade verified"
              />
            )}
          </div>
          <p className="mt-0.5 truncate text-sm text-ks-muted dark:text-ks-nightMuted">{p.businessName}</p>
          <span className="mt-2 inline-flex rounded-full bg-ks-mint px-2.5 py-0.5 text-xs font-semibold text-ks-primary dark:bg-white/[0.06] dark:text-ks-glow">
            {categoryName}
          </span>
        </div>
        {p.isPromoted && (
          <span className="rounded-full bg-ks-accent px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-ks-ink">Featured</span>
        )}
      </div>

      <div className="mt-5 text-sm">
        <ReviewSummary rating={p.rating} reviewCount={p.reviewCount} label="verified review" />
      </div>

      <ul className="mt-3 space-y-1.5 text-sm text-ks-muted dark:text-ks-nightMuted">
        <li className="flex items-center gap-2">
          <MapPin aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-ks-secondary dark:text-ks-glow" />
          Serves {area}
        </li>
        <li className="flex items-center gap-2">
          <BriefcaseBusiness aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-ks-secondary dark:text-ks-glow" />
          {pluralize(p.experienceYears, "year")} experience
        </li>
      </ul>

      {p.skills.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
          {p.skills.slice(0, 3).map((skill) => (
            <li
              key={skill}
              className="rounded-lg border border-ks-line bg-ks-bg px-2.5 py-1 text-xs font-medium text-ks-ink/80 dark:border-ks-nightLine dark:bg-ks-night dark:text-ks-nightMuted"
            >
              {skill}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-6">
      <div className="flex items-center justify-between gap-3 border-t border-ks-line pt-5 dark:border-ks-nightLine">
        <p className="text-sm text-ks-muted dark:text-ks-nightMuted">
          From <strong className="font-heading text-base font-extrabold text-ks-ink dark:text-ks-nightText">PKR {p.hourlyRate.toLocaleString("en-PK")}</strong>/hr
        </p>
        <Link
          href={`/providers/${p.id}`}
          aria-label={`View profile of ${p.displayName}`}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-ks-primary px-4 text-sm font-bold text-white transition-colors hover:bg-[#053D27] focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 dark:bg-ks-secondary dark:hover:bg-[#0A8F51] dark:focus-visible:ring-offset-ks-nightCard"
        >
          View Profile
          <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
        </Link>
      </div>
      </div>
    </article>
  );
}

function ProviderCardSkeleton() {
  return (
    <div aria-hidden="true" className={CARD}>
      <div className="flex items-start gap-4">
        <span className="h-14 w-14 animate-pulse rounded-2xl bg-ks-mint dark:bg-white/5" />
        <div className="flex-1 space-y-2 pt-1">
          <span className="block h-4 w-2/3 animate-pulse rounded bg-ks-mint dark:bg-white/5" />
          <span className="block h-3 w-1/2 animate-pulse rounded bg-ks-mint dark:bg-white/5" />
          <span className="block h-5 w-20 animate-pulse rounded-full bg-ks-mint dark:bg-white/5" />
        </div>
      </div>
      <span className="mt-6 block h-3 w-1/3 animate-pulse rounded bg-ks-mint dark:bg-white/5" />
      <span className="mt-4 block h-3 w-1/2 animate-pulse rounded bg-ks-mint dark:bg-white/5" />
      <span className="mt-2 block h-3 w-2/5 animate-pulse rounded bg-ks-mint dark:bg-white/5" />
      <div className="mt-auto flex justify-between border-t border-ks-line pt-5 dark:border-ks-nightLine">
        <span className="h-5 w-24 animate-pulse rounded bg-ks-mint dark:bg-white/5" />
        <span className="h-10 w-28 animate-pulse rounded-xl bg-ks-mint dark:bg-white/5" />
      </div>
    </div>
  );
}

export function FeaturedProviders() {
  const providers = useFeaturedProviders();
  const { catalog } = useCatalog();
  const categoryName = (id: string) => catalog?.categories.find((c) => c.id === id)?.name ?? id;
  const total = catalog?.verifiedProviderTotal;

  return (
    <section aria-labelledby="featured-title" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="featured-title"
            align="start"
            eyebrow="Verified Professionals"
            title="Featured Professionals in Swat"
            subtitle="CNIC-checked ustads, ranked by verified ratings and completed jobs."
          />
          <Link
            href="/services"
            className="inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-lg text-sm font-bold text-ks-secondary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary md:self-auto dark:text-ks-glow"
          >
            {total === undefined ? "View all verified ustads" : `View all ${pluralize(total, "verified ustad")}`}
            <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>

        <div aria-busy={providers === null} className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {providers === null
            ? Array.from({ length: 3 }, (_, i) => <ProviderCardSkeleton key={i} />)
            : providers.map((p) => <ProviderCard key={p.id} provider={p} categoryName={categoryName(p.category)} />)}
        </div>

        {providers !== null && providers.length === 0 && (
          <p className="mt-2 rounded-2xl border border-dashed border-ks-line p-8 text-center text-sm text-ks-muted dark:border-ks-nightLine dark:text-ks-nightMuted">
            No featured providers yet. Browse every verified ustad on the services page.
          </p>
        )}
      </div>
    </section>
  );
}
