import React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, BadgeCheck, CalendarCheck, HandCoins, Headphones } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const REASONS: { title: string; desc: string; icon: LucideIcon }[] = [
  {
    title: "Verified professionals",
    desc: "Our team checks every provider's CNIC and trade evidence before they get the green verified badge.",
    icon: BadgeCheck,
  },
  {
    title: "Easy booking",
    desc: "Describe the job in English, Urdu, Pashto or Roman Urdu, compare quotes and book in a few taps.",
    icon: CalendarCheck,
  },
  {
    title: "Transparent pricing",
    desc: "See every quote side by side, agree the price before work starts and pay once the job is done.",
    icon: HandCoins,
  },
  {
    title: "Local customer support",
    desc: "A team in Swat that answers on WhatsApp and phone, in the language you are comfortable with.",
    icon: Headphones,
  },
];

export function WhyChoose() {
  return (
    <section aria-labelledby="why-title" className="bg-white py-16 sm:py-20 dark:bg-ks-nightCard">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:px-8">
        <div>
          <SectionHeading
            id="why-title"
            align="start"
            eyebrow="Why KaamSaathi"
            title={
              <>
                Why Choose <span className="text-ks-primary dark:text-ks-glow">KaamSaathi</span>
              </>
            }
            subtitle="Built in Swat for Swat: trusted local ustads, fair prices and real people to help when you need them."
          />
          <Link
            href="/about"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-2xl border-[1.5px] border-ks-primary px-6 text-sm font-bold text-ks-primary transition-colors hover:bg-ks-mint focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 dark:border-ks-glow dark:text-ks-glow dark:hover:bg-white/5 dark:focus-visible:ring-offset-ks-nightCard"
          >
            More about KaamSaathi
            <ArrowRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
          {REASONS.map(({ title, desc, icon: Icon }, i) => (
            <li
              key={title}
              className={`rounded-3xl border p-6 transition-shadow duration-200 hover:shadow-tileHover ${
                i === 0
                  ? "border-transparent bg-ks-primary text-white shadow-tileHover dark:bg-ks-secondary/30"
                  : "border-ks-line bg-ks-bg shadow-tile dark:border-ks-nightLine dark:bg-ks-night"
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                  i === 0 ? "bg-white/15 text-ks-accent" : "bg-white text-ks-primary shadow-tile dark:bg-white/[0.06] dark:text-ks-glow"
                }`}
              >
                <Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <h3 className={`mt-5 font-heading text-lg font-bold ${i === 0 ? "text-white dark:text-white" : "text-ks-ink dark:text-ks-nightText"}`}>
                {title}
              </h3>
              <p className={`mt-2 text-[15px] leading-relaxed ${i === 0 ? "text-white/85" : "text-ks-muted dark:text-ks-nightMuted"}`}>{desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
