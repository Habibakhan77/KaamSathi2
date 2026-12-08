import React from "react";
import Link from "next/link";
import { ArrowRight, ClipboardList } from "lucide-react";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="px-4 pb-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-ks-secondary/15 bg-ks-mint px-6 py-12 text-center sm:px-12 sm:py-16 dark:border-ks-nightLine dark:bg-ks-nightCard">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/60 dark:bg-white/[0.03]" />
          <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-[#CFE8D7] dark:bg-ks-secondary/15" />
          <svg viewBox="0 0 200 40" className="absolute bottom-8 right-[12%] hidden w-40 text-ks-accent sm:block" fill="none">
            <path d="M4 30 C 60 6, 130 4, 196 18" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
          </svg>
        </div>

        <div className="relative mx-auto max-w-2xl">
          <h2
            id="final-cta-title"
            className="font-heading text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-ks-ink sm:text-[2.6rem] dark:text-ks-nightText"
          >
            Your Home Deserves the <span className="text-ks-primary dark:text-ks-glow">Best Professionals.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-ks-muted sm:text-lg dark:text-ks-nightMuted">
            Verified electricians, plumbers, AC technicians and more, ready across Swat.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 min-[460px]:flex-row">
            <Link
              href="/services"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-ks-primary px-8 text-base font-bold text-white shadow-[0_14px_30px_-14px_rgba(6,78,50,0.9)] transition-colors hover:bg-[#053D27] focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-ks-mint dark:bg-ks-secondary dark:hover:bg-[#0A8F51] dark:focus-visible:ring-offset-ks-nightCard"
            >
              Find a Service
              <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:-scale-x-100" />
            </Link>
            <Link
              href="/customer/request"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl border-[1.5px] border-ks-primary bg-white px-8 text-base font-bold text-ks-primary transition-colors hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-ks-mint dark:border-ks-glow dark:bg-transparent dark:text-ks-glow dark:hover:bg-white/5 dark:focus-visible:ring-offset-ks-nightCard"
            >
              <ClipboardList aria-hidden="true" className="h-5 w-5" />
              Post a Job
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
