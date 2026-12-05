"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Catalog } from "@/lib/supabase/queries/catalog";
import type { ProviderStats } from "@/lib/supabase/queries/bookings";
import type { ProviderProfile, UserProfile, UserRole, VerificationRequest } from "@/lib/types";
import { ApiError, apiGet } from "./client";

// The catalog changes rarely; share one request across all components on a page.
let catalogPromise: Promise<Catalog> | null = null;

/** Categories (with live provider counts), areas and plans from the database. */
export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    catalogPromise ??= apiGet<Catalog>("/api/catalog").catch((e) => {
      catalogPromise = null;
      throw e;
    });
    catalogPromise
      .then((c) => active && setCatalog(c))
      .catch((e: Error) => active && setError(e.message));
    return () => {
      active = false;
    };
  }, []);

  return { catalog, error };
}

export interface Me {
  user: UserProfile | null;
  provider: ProviderProfile | null;
  stats?: ProviderStats;
  verification?: VerificationRequest | null;
}

/**
 * The logged-in user. When `require` is set, a logged-out visitor is sent to
 * /login and then back to this page.
 */
export function useMe(require?: { role?: UserRole }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const role = require?.role;
  const mustLogin = !!require;

  const reload = useCallback(async () => {
    try {
      const data = await apiGet<Me>("/api/me");
      if (mustLogin && !data.user) {
        const next = window.location.pathname + window.location.search;
        router.replace(`/login?next=${encodeURIComponent(next)}`);
        return;
      }
      if (role && data.user && data.user.role !== role && data.user.role !== "admin") {
        setError(`This page is for ${role} accounts. You are logged in as a ${data.user.role}.`);
      }
      setMe(data);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load your account.");
    }
  }, [mustLogin, role, router]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { me, error, reload };
}
