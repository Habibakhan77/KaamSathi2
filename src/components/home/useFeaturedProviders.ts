"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api/client";
import type { ProviderProfile } from "@/lib/types";

// The featured list and the testimonials both mount in the same render and
// share one request; it is dropped once settled, so a later visit refetches.
let featuredPromise: Promise<ProviderProfile[]> | null = null;

/** The featured verified providers from the database (`null` while loading). */
export function useFeaturedProviders(): ProviderProfile[] | null {
  const [providers, setProviders] = useState<ProviderProfile[] | null>(null);

  useEffect(() => {
    let active = true;
    featuredPromise ??= apiGet<ProviderProfile[]>("/api/providers?featured=3")
      .catch(() => [] as ProviderProfile[])
      .finally(() => {
        featuredPromise = null;
      });
    featuredPromise.then((p) => active && setProviders(p));
    return () => {
      active = false;
    };
  }, []);

  return providers;
}
