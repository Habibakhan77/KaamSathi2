"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const PERKS = ["Job leads in your trade and your areas", "Send your own quotes, no middleman", "Build a verified profile with real reviews"];

export function ProviderBand() {
  const { t } = useLanguage();

  return (
    <section aria-labelledby="provider-band-title" className="px-4 py-4 sm:px-6 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-ks-primary px-6 py-12 sm:px-12 sm:py-14 lg:px-16 dark:bg-[#07291B]">
        {/* Decorative rings and a golden arc */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border-[40px] border-white/[0.04]" />
          <div className="absolute -bottom-32 right-1/3 h-72 w-72 rounded-full bg-ks-secondary/30 blur-3xl" />
          <svg viewBox="0 0 200 200" fill="none" className="absolute -left-10 bottom-0 w-48 text-ks-accent/80">
            <path d="M10 60 C 20 130, 70 180, 150 196" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          </svg>
        </div>

        <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] font-semibold text-ks-accent">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" />
              For skilled workers in Swat
            </p>
            <h2
              id="provider-band-title"
              className="mt-4 font-heading text-[1.75rem] font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-[2.3rem] dark:text-white"
            >
              {t.cta.providerTitle}
            </h2>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-white/80 sm:text-[17px]">{t.cta.providerSubtitle}</p>
            <ul className="mt-6 grid gap-2.5 text-[15px] text-white/90 sm:grid-cols-2">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-start gap-2">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 flex-shrink-0 text-ks-accent" />
                  {perk}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            <div className="flex flex-col gap-3 min-[460px]:flex-row lg:flex-col xl:flex-row">
              <Link
                href="/become-provider"
                className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-ks-accent px-8 text-base font-extrabold text-ks-ink shadow-[0_14px_30px_-14px_rgba(245,179,35,0.9)] transition-colors hover:bg-ks-accentHover focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ks-primary"
              >
                Join as a Provider
                <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:-scale-x-100" />
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex h-14 items-center justify-center rounded-2xl border border-white/30 px-8 text-base font-bold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-ks-primary"
              >
                Learn more
              </Link>
            </div>
            <p className="text-xs text-white/70 lg:max-w-xs lg:text-right">{t.cta.guaranteeText}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
