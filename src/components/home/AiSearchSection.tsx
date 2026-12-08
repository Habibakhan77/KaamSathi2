"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { HeroAISearch } from "@/components/search/HeroAISearch";

/** The existing AI problem search, directly under the hero. */
export function AiSearchSection() {
  const { t } = useLanguage();

  return (
    <section aria-labelledby="ai-search-title" className="relative overflow-hidden bg-white pb-6 pt-8 sm:pt-10 dark:bg-ks-nightCard">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-ks-mint px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-ks-primary dark:bg-white/[0.06] dark:text-ks-glow">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
            {t.hero.searchBtn}
          </p>
          <h2
            id="ai-search-title"
            className="mt-3 font-heading text-2xl font-extrabold tracking-[-0.02em] text-ks-ink sm:text-[1.9rem] dark:text-ks-nightText"
          >
            {t.discover.title} <span className="text-ks-primary dark:text-ks-glow">{t.discover.highlight}</span>
          </h2>
          <p className="mt-2 text-[15px] text-ks-muted sm:text-base dark:text-ks-nightMuted">{t.discover.subtitle}</p>
        </div>
        <div className="mt-7">
          <HeroAISearch />
        </div>
      </div>
    </section>
  );
}
