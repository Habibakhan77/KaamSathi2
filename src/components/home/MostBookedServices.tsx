"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { apiGet } from "@/lib/api/client";
import { formatPkr } from "@/lib/format";
import type { MostBookedService } from "@/lib/types";
import { serviceHref, serviceImage } from "@/config/serviceImages";

/**
 * Homepage row: the four most-booked services (from the database), each
 * linking to its /services/[slug] page. Hidden if the data cannot be loaded.
 */
export function MostBookedServices() {
  const [items, setItems] = useState<MostBookedService[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    apiGet<MostBookedService[]>("/api/services?most_booked=4")
      .then((data) => active && setItems(data))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  if (failed || (items && items.length === 0)) return null;

  return (
    <section aria-labelledby="most-booked-title" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] uppercase tracking-wider">
            Popular in Swat
          </span>
          <h2 id="most-booked-title" className="text-2xl sm:text-3xl font-extrabold text-[#151515] dark:text-[#F2F7F4]">
            Most Booked Services
          </h2>
          <p className="text-sm text-[#3E4F47] dark:text-[#B8C9C0] mt-1">
            Clear starting prices in PKR. See every labour rate before you book.
          </p>
        </div>
        <Link
          href="/services"
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] hover:underline md:min-h-0"
        >
          <span>All services</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Phones: swipe sideways. Tablet: 2 per row. Desktop: 4 in a row. */}
      <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
        {items === null
          ? Array.from({ length: 4 }, (_, i) => (
              <li key={i} aria-hidden="true" className="w-[78%] shrink-0 snap-start sm:w-auto">
                <div className="aspect-[4/3] animate-pulse rounded-[22px] bg-[#EEF3F0] dark:bg-[#1A2C23]" />
                <div className="mt-3.5 h-4 w-2/3 animate-pulse rounded bg-[#EEF3F0] dark:bg-[#1A2C23]" />
                <div className="mt-2 h-3.5 w-1/2 animate-pulse rounded bg-[#EEF3F0] dark:bg-[#1A2C23]" />
              </li>
            ))
          : items.map((item) => {
              const img = serviceImage(item.category.id);
              return (
                <li key={item.category.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
                  <Link
                    href={serviceHref(item.category.slug)}
                    className="group block rounded-[22px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E] focus-visible:ring-offset-4 dark:focus-visible:ring-offset-[#0B1410]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-[#EEF3F0] shadow-[0_18px_36px_-24px_rgba(11,74,43,0.55)] dark:bg-[#0B1410]">
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 78vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    </div>
                    <h3 className="mt-3.5 font-heading text-[17px] font-bold text-[#151515] transition-colors group-hover:text-[#0B4A2B] dark:text-[#F2F7F4] dark:group-hover:text-[#5FD9A3]">
                      {item.category.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#4B5D54] dark:text-[#B8C9C0]">
                      from{" "}
                      <strong className="font-extrabold text-[#0B4A2B] dark:text-[#5FD9A3]">{formatPkr(item.fromPricePkr)}</strong>
                      <span className="text-[#6B7A72] dark:text-[#9DB3AB]"> / {item.priceLabel}</span>
                    </p>
                    {item.badge && (
                      <span className="mt-2 inline-flex rounded-full bg-[#FFF4D6] px-2.5 py-1 text-[11px] font-bold text-[#7A4F00] dark:bg-[#F5B323]/15 dark:text-[#F5B323]">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
      </ul>
    </section>
  );
}

export default MostBookedServices;
