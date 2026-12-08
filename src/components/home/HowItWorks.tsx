import React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, CalendarCheck, Search, UserRoundCheck } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const STEPS: { title: string; desc: string; icon: LucideIcon }[] = [
  {
    title: "Find a Service",
    desc: "Pick a category, or describe the problem in your own words and our AI works out the trade and your area.",
    icon: Search,
  },
  {
    title: "Choose a Verified Provider",
    desc: "Verified ustads near you send quotes. Compare price, rating and experience side by side.",
    icon: UserRoundCheck,
  },
  {
    title: "Book Your Service",
    desc: "Accept the quote you like, follow the job as it happens, then pay and leave a review.",
    icon: CalendarCheck,
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="how-title"
          eyebrow="How It Works"
          title="Get the job done in three steps"
          subtitle="From your first message to a finished job, everything stays in one place."
        />

        <ol className="relative mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
          {/* Dashed connector between the step numbers (desktop) */}
          <span
            aria-hidden="true"
            className="absolute left-[16.6%] right-[16.6%] top-8 hidden border-t-2 border-dashed border-ks-secondary/30 md:block dark:border-ks-glow/25"
          />
          {STEPS.map(({ title, desc, icon: Icon }, i) => (
            <li key={title} className="relative flex flex-col items-center text-center">
              <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-ks-primary text-white shadow-[0_14px_28px_-14px_rgba(6,78,50,0.9)] ring-8 ring-ks-bg dark:bg-ks-secondary dark:ring-ks-night">
                <Icon aria-hidden="true" className="h-7 w-7" />
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ks-accent font-heading text-sm font-extrabold text-ks-ink">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-6 font-heading text-xl font-bold text-ks-ink dark:text-ks-nightText">{title}</h3>
              <p className="mt-2 max-w-xs text-[15px] leading-relaxed text-ks-muted dark:text-ks-nightMuted">{desc}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 text-center">
          <Link
            href="/how-it-works"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-sm font-bold text-ks-secondary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary dark:text-ks-glow"
          >
            See the full process
            <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </section>
  );
}
