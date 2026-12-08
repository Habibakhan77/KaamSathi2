"use client";

import React, { useEffect, useState } from "react";
import { Quote, Star } from "lucide-react";
import { apiGet } from "@/lib/api/client";
import { useCatalog } from "@/lib/api/hooks";
import type { ProviderProfile, Review } from "@/lib/types";
import { SectionHeading } from "./SectionHeading";
import { useFeaturedProviders } from "./useFeaturedProviders";

interface Testimonial {
  review: Review;
  provider: ProviderProfile;
}

/** Real customer reviews of the featured providers; the section is hidden when there are none. */
export function Testimonials() {
  const providers = useFeaturedProviders();
  const { catalog } = useCatalog();
  const [items, setItems] = useState<Testimonial[] | null>(null);

  useEffect(() => {
    if (!providers) return;
    let active = true;
    Promise.all(
      providers.map((provider) =>
        apiGet<Review[]>(`/api/reviews?providerId=${encodeURIComponent(provider.id)}`)
          .then((reviews) => reviews.map((review) => ({ review, provider })))
          .catch(() => [] as Testimonial[])
      )
    ).then((lists) => {
      if (!active) return;
      const best = lists
        .flat()
        .filter(({ review }) => review.rating >= 4 && review.comment.trim().length >= 12)
        .sort((a, b) => b.review.rating - a.review.rating || b.review.createdAt.localeCompare(a.review.createdAt))
        .slice(0, 3);
      setItems(best);
    });
    return () => {
      active = false;
    };
  }, [providers]);

  if (!items || items.length === 0) return null;

  const categoryName = (id: string) => catalog?.categories.find((c) => c.id === id)?.name ?? id;

  return (
    <section aria-labelledby="testimonials-title" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="testimonials-title" eyebrow="Testimonials" title="What customers in Swat say" subtitle="Reviews left by customers after a completed booking." />
        <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map(({ review, provider }) => (
            <li key={review.id}>
              <figure className="flex h-full flex-col rounded-3xl border border-ks-line bg-white p-7 shadow-tile dark:border-ks-nightLine dark:bg-ks-nightCard">
                <div className="flex items-center justify-between">
                  <span className="flex gap-0.5" role="img" aria-label={`Rated ${review.rating} out of 5`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        aria-hidden="true"
                        className={`h-4 w-4 ${i < review.rating ? "fill-ks-accent text-ks-accent" : "text-ks-line dark:text-ks-nightLine"}`}
                      />
                    ))}
                  </span>
                  <Quote aria-hidden="true" className="h-8 w-8 fill-ks-mint text-ks-mint dark:fill-white/5 dark:text-white/5" />
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ks-ink dark:text-ks-nightText">
                  “{review.comment}”
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-ks-line pt-5 dark:border-ks-nightLine">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-ks-primary font-heading text-sm font-bold text-white dark:bg-ks-secondary"
                  >
                    {review.customerName.trim().charAt(0).toUpperCase() || "C"}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ks-ink dark:text-ks-nightText">{review.customerName}</span>
                    <span className="block truncate text-xs text-ks-muted dark:text-ks-nightMuted">
                      Booked {provider.displayName} · {categoryName(provider.category)}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
