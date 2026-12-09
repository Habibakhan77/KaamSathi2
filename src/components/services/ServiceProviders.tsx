"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Star, Users } from "lucide-react";
import { apiGet } from "@/lib/api/client";
import { useLocation } from "@/lib/location/LocationContext";
import { DEFAULT_REGION, isWholeRegion } from "@/lib/location/swat-areas";
import { pluralize } from "@/lib/format";
import type { ProviderProfile } from "@/lib/types";
import { BookVisitLink } from "./BookVisitLink";

interface ServiceProvidersProps {
  categoryId: string;
  /** Plural noun for the empty state, e.g. "electricians" or "caregivers". */
  noun: string;
}

/** Approved providers for one service, filtered by the navbar location ("Swat" = all areas). */
export function ServiceProviders({ categoryId, noun }: ServiceProvidersProps) {
  const { location, setLocation } = useLocation();
  const [providers, setProviders] = useState<ProviderProfile[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});
  const wholeSwat = isWholeRegion(location);

  useEffect(() => {
    let active = true;
    setProviders(null);
    setFailed(false);
    const params = new URLSearchParams({ category: categoryId });
    if (!wholeSwat) params.set("area", location);
    apiGet<ProviderProfile[]>(`/api/providers?${params.toString()}`)
      .then((data) => active && setProviders(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [categoryId, location, wholeSwat]);

  return (
    <section aria-labelledby="service-providers-title" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="service-providers-title" className="font-heading text-xl sm:text-2xl font-extrabold text-[#151515] dark:text-[#F2F7F4]">
          Verified professionals for this service
        </h2>
        <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3E4F47] dark:text-[#B8C9C0]">
          <MapPin className="h-4 w-4 text-[#0B4A2B] dark:text-[#5FD9A3]" aria-hidden="true" />
          {wholeSwat ? "All of Swat" : location}
          {providers && <span className="font-normal text-[#6B7A72] dark:text-[#9DB3AB]">· {pluralize(providers.length, "verified pro")}</span>}
        </p>
      </div>

      {providers === null && !failed ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-hidden="true">
          {[0, 1].map((i) => (
            <li key={i} className="h-[148px] animate-pulse rounded-3xl border border-[#E3EBE6] bg-white dark:border-[#24382E] dark:bg-[#111F18]" />
          ))}
        </ul>
      ) : failed || !providers || providers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#CFDDD5] bg-white p-6 text-center sm:p-8 dark:border-[#2F4A3D] dark:bg-[#111F18]">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E6F2EA] text-[#0B4A2B] dark:bg-[#5FD9A3]/15 dark:text-[#5FD9A3]">
            <Users className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-4 font-heading text-base font-bold text-[#151515] dark:text-[#F2F7F4]">
            {failed ? "We couldn't load professionals right now" : `No verified ${noun} listed ${wholeSwat ? "in Swat" : `in ${location}`} yet`}
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#4B5D54] dark:text-[#B8C9C0]">
            Post your request and we will match you with a verified professional as soon as one is available near you.
          </p>
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <BookVisitLink
              categoryId={categoryId}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#0B4A2B] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0F6B34] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B34] focus-visible:ring-offset-2"
            >
              Request a quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </BookVisitLink>
            {!wholeSwat && !failed && (
              <button
                type="button"
                onClick={() => setLocation(DEFAULT_REGION)}
                className="inline-flex h-11 items-center rounded-full border-[1.5px] border-[#0B4A2B] px-5 text-sm font-bold text-[#0B4A2B] transition-colors hover:bg-[#F1F8F3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B34] dark:border-[#5FD9A3]/70 dark:text-[#5FD9A3] dark:hover:bg-white/5"
              >
                Show all of Swat
              </button>
            )}
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {providers.map((p) => {
            const initials = p.displayName.trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("");
            const showAvatar = !!p.avatar && !brokenAvatars[p.id];
            return (
              <li
                key={p.id}
                className="flex flex-col gap-4 rounded-3xl border border-[#E3EBE6] bg-white p-5 shadow-card transition-shadow hover:shadow-cardHover dark:border-[#24382E] dark:bg-[#111F18]"
              >
                <div className="flex items-start gap-3.5">
                  <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#E6F2EA] font-heading text-lg font-extrabold text-[#0B4A2B] dark:bg-[#5FD9A3]/15 dark:text-[#5FD9A3]">
                    {showAvatar ? (
                      <Image
                        src={p.avatar as string}
                        alt=""
                        fill
                        sizes="56px"
                        unoptimized
                        className="object-cover"
                        onError={() => setBrokenAvatars((b) => ({ ...b, [p.id]: true }))}
                      />
                    ) : (
                      <span aria-hidden="true">{initials}</span>
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate font-heading text-base font-bold text-[#151515] dark:text-[#F2F7F4]">{p.displayName}</h3>
                      <BadgeCheck className="h-5 w-5 shrink-0 fill-[#0B4A2B] text-white dark:fill-[#5FD9A3] dark:text-[#111F18]" aria-label="CNIC verified" />
                    </div>
                    <p className="truncate text-xs text-[#4B5D54] dark:text-[#B8C9C0]">{p.businessName}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                      <span className="inline-flex items-center gap-1 text-[#4B5D54] dark:text-[#B8C9C0]">
                        <MapPin className="h-3.5 w-3.5 text-[#0B4A2B] dark:text-[#5FD9A3]" aria-hidden="true" />
                        {p.serviceAreas.slice(0, 2).join(", ") || "Swat"}
                      </span>
                      {p.reviewCount > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#151515] dark:text-[#F2F7F4]">
                          <Star className="h-3.5 w-3.5 fill-[#F5B323] text-[#F5B323]" aria-hidden="true" />
                          {p.rating.toFixed(1)}
                          <span className="font-normal text-[#6B7A72] dark:text-[#9DB3AB]">({pluralize(p.reviewCount, "review")})</span>
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#FFF4D6] px-2 py-0.5 font-bold text-[#7A4F00] dark:bg-[#F5B323]/15 dark:text-[#F5B323]">New</span>
                      )}
                    </div>
                  </div>
                </div>
                <Link
                  href={`/providers/${p.id}`}
                  className="mt-auto inline-flex h-10 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#0B4A2B] text-sm font-bold text-[#0B4A2B] transition-colors hover:bg-[#0B4A2B] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B34] focus-visible:ring-offset-2 dark:border-[#5FD9A3]/70 dark:text-[#5FD9A3] dark:hover:bg-[#5FD9A3] dark:hover:text-[#111F18] dark:focus-visible:ring-offset-[#111F18]"
                >
                  View Profile
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ServiceProviders;
