import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CalendarDays,
  HandCoins,
  Hammer,
  Handshake,
  Headphones,
  ShieldCheck,
  UserRoundCheck,
  Zap,
} from "lucide-react";

/** Hero photo. Swap for /images/hero/technician-swat.png once that file is added. */
const HERO_IMAGE = {
  src: "/hero/hero-electrician-solar.webp",
  alt: "Local electrician in a work shirt testing a home distribution board",
};

const TRUST_POINTS: { label: string; icon: LucideIcon }[] = [
  { label: "Verified Providers", icon: ShieldCheck },
  { label: "Quick Booking", icon: Zap },
  { label: "Fair Pricing", icon: HandCoins },
  { label: "Local Support", icon: Headphones },
];

interface FloatingBadgeProps {
  icon: LucideIcon;
  /** Two short lines, e.g. ["Easy", "Booking"]. */
  lines: [string, string];
  className: string;
  iconCls: string;
}

function FloatingBadge({ icon: Icon, lines, className, iconCls }: FloatingBadgeProps) {
  return (
    <div
      className={`absolute z-20 flex items-center gap-2 sm:gap-2.5 rounded-2xl bg-white/95 dark:bg-ks-nightCard/95 px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-badge ring-1 ring-black/[0.03] dark:ring-white/10 backdrop-blur-sm motion-reduce:animate-none ${className}`}
    >
      <span className={`flex h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-xl ${iconCls}`}>
        <Icon aria-hidden="true" className="h-[18px] w-[18px] sm:h-[22px] sm:w-[22px]" />
      </span>
      <span className="font-heading text-xs sm:text-sm font-bold leading-tight text-ks-ink dark:text-ks-nightText">
        {lines[0]}
        <br />
        {lines[1]}
      </span>
    </div>
  );
}

/** Homepage hero: headline, two CTAs and trust points beside the framed technician photo. */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-ks-bg dark:bg-ks-night">
      {/* Soft background washes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-40 bottom-0 h-80 w-[34rem] rounded-full bg-[#DDEFE3] blur-3xl opacity-70 dark:bg-ks-secondary/10" />
        <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-white/80 to-transparent dark:from-white/[0.02]" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pb-16 pt-10 sm:px-6 sm:pt-12 md:pb-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8 lg:px-8 lg:pb-20 lg:pt-12 xl:gap-12">
        {/* ── Copy ─────────────────────────────────────────────────────────── */}
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-ks-mint px-3.5 py-1.5 text-[13px] font-semibold text-ks-primary ring-1 ring-ks-secondary/10 dark:bg-white/[0.06] dark:text-ks-glow dark:ring-white/10">
            <Hammer aria-hidden="true" className="h-4 w-4" />
            Local Services Marketplace
          </p>

          <h1
            id="hero-title"
            className="mt-5 font-heading text-[2.6rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-ks-ink min-[400px]:text-[2.9rem] sm:text-[3.5rem] lg:text-[3.6rem] xl:text-[4.1rem] dark:text-ks-nightText"
          >
            Find Trusted Local Service Providers{" "}
            <span className="whitespace-nowrap text-ks-primary dark:text-ks-glow">
              in{" "}
              <span className="relative inline-block">
                Swat
                {/* Golden brush stroke */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 24"
                  preserveAspectRatio="none"
                  className="absolute -bottom-[0.2em] left-0 h-[0.26em] w-full text-ks-accent"
                >
                  <path
                    d="M4 17 C 46 8, 104 5, 196 9 C 150 10, 88 13, 30 21"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ks-muted sm:text-lg dark:text-ks-nightMuted">
            Book reliable, verified and skilled professionals for your home, office and daily needs — all in one place.
          </p>

          <div className="mt-8 flex flex-col gap-3 min-[460px]:flex-row">
            <Link
              href="/customer/request"
              className="group inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-ks-primary px-7 text-base font-bold text-white shadow-[0_14px_30px_-14px_rgba(6,78,50,0.9)] transition-colors hover:bg-[#053D27] focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-ks-bg dark:bg-ks-secondary dark:hover:bg-[#0A8F51] dark:focus-visible:ring-offset-ks-night"
            >
              <CalendarCheck aria-hidden="true" className="h-5 w-5" />
              Book a Service
              <ArrowRight aria-hidden="true" className="h-5 w-5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100" />
            </Link>
            <Link
              href="/become-provider"
              className="inline-flex h-14 items-center justify-center gap-2.5 rounded-2xl border-[1.5px] border-ks-primary bg-white px-7 text-base font-bold text-ks-primary transition-colors hover:bg-ks-mint focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-ks-bg dark:border-ks-glow dark:bg-transparent dark:text-ks-glow dark:hover:bg-white/5 dark:focus-visible:ring-offset-ks-night"
            >
              <UserRoundCheck aria-hidden="true" className="h-5 w-5" />
              Become a Provider
            </Link>
          </div>

          <ul className="mt-9 grid grid-cols-2 gap-x-4 gap-y-3 text-sm font-medium text-ks-ink sm:flex sm:flex-wrap sm:items-center sm:gap-x-0 lg:grid lg:gap-x-6 xl:flex xl:gap-x-0 dark:text-ks-nightText">
            {TRUST_POINTS.map(({ label, icon: Icon }, i) => (
              <li key={label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="mx-1.5 hidden h-5 w-px bg-ks-line sm:block lg:hidden xl:mx-2 xl:block dark:bg-ks-nightLine" />}
                <Icon aria-hidden="true" className="h-5 w-5 flex-shrink-0 text-ks-secondary dark:text-ks-glow" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* ── Visual ───────────────────────────────────────────────────────── */}
        <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
          <div className="relative aspect-[1.08/1] w-full">
            {/* Soft green blob behind the frame */}
            <div
              aria-hidden="true"
              className="absolute -left-[2%] top-[3%] h-[72%] w-[60%] rounded-[60%_40%_48%_52%/52%_46%_54%_48%] bg-[#CFE8D7] dark:bg-ks-secondary/25"
            />
            {/* Organic photo frame */}
            <div className="absolute bottom-[4%] left-[9%] right-[1%] top-[5%] overflow-hidden rounded-[46%_16%_44%_40%/40%_14%_50%_44%] bg-ks-mint shadow-[0_40px_80px_-40px_rgba(6,40,26,0.55)] ring-[5px] ring-white dark:bg-ks-nightCard dark:ring-ks-nightCard">
              <Image
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                fill
                priority
                sizes="(min-width: 1280px) 600px, (min-width: 1024px) 48vw, (min-width: 640px) 34rem, 92vw"
                className="object-cover object-[80%_center]"
              />
            </div>
            {/* Golden curved accent */}
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              fill="none"
              className="absolute -right-[1%] bottom-[1%] z-10 w-[40%] text-ks-accent"
            >
              <path d="M188 40 C 196 118, 150 178, 54 192" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
            </svg>

            <FloatingBadge
              icon={BadgeCheck}
              lines={["Verified", "Professionals"]}
              iconCls="bg-ks-secondary text-white"
              className="left-0 top-[40%] animate-float"
            />
            <FloatingBadge
              icon={CalendarDays}
              lines={["Easy", "Booking"]}
              iconCls="bg-ks-mint text-ks-primary dark:bg-white/10 dark:text-ks-glow"
              className="right-0 top-[11%] animate-float-slow"
            />
            <FloatingBadge
              icon={Handshake}
              lines={["Trusted", "Local Services"]}
              iconCls="bg-ks-mint text-ks-primary dark:bg-white/10 dark:text-ks-glow"
              className="bottom-[20%] right-0 animate-float-late"
            />
          </div>
        </div>
      </div>

      {/* Gentle wave into the next section */}
      <svg aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-8 w-full text-white sm:h-12 dark:text-ks-nightCard">
        <path d="M0 60 L0 34 C 240 6, 520 0, 760 18 C 1000 36, 1240 40, 1440 16 L1440 60 Z" fill="currentColor" />
      </svg>
    </section>
  );
}
