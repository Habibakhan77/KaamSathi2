"use client";

import React from "react";
import Link from "next/link";
import {
  AirVent,
  Armchair,
  ChevronRight,
  CodeXml,
  Copyright,
  ExternalLink,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShowerHead,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SocialGlyph } from "@/components/brand/SocialIcons";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { SOCIAL_LINKS, contactConfig } from "@/config/contact";

/** Capstone credits (bottom bar) and the viva docs link show only in academic mode. */
const ACADEMIC_MODE = process.env.NEXT_PUBLIC_ACADEMIC_MODE === "true";

/** Link to a service category (real category ids from the database). */
const serviceLink = (categoryId: string) => `/services?cat=${encodeURIComponent(categoryId)}`;

/** Small solar-panel glyph (lucide 0.460 has none), drawn like the lucide icons. */
function SolarPanelIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 3h16l2 10H2L4 3z" />
      <path d="M3 8h18M9 3l-1 10M15 3l1 10" />
      <path d="M12 13v5M8 21h8" />
    </svg>
  );
}

interface FooterService {
  label: string;
  categoryId: string;
  icon: LucideIcon | typeof SolarPanelIcon;
}

const POPULAR_SERVICES: FooterService[] = [
  { label: "Electrician & Wiring", categoryId: "electrician", icon: Zap },
  { label: "Inverter AC Service & Gas", categoryId: "ac-technician", icon: AirVent },
  { label: "Plumbing & Sanitary", categoryId: "plumber", icon: ShowerHead },
  { label: "Woodcraft & Furniture", categoryId: "carpenter", icon: Armchair },
  { label: "Solar & Net Metering", categoryId: "solar", icon: SolarPanelIcon },
];

const QUICK_LINKS: { label: string; href: string; academicOnly?: boolean }[] = [
  { label: "All Swat Services", href: "/services" },
  { label: "How The AI Works", href: "/how-it-works" },
  { label: "AI Voice & Chat Assistant", href: "/ai-assistant" },
  { label: "Join as Verified User", href: "/register" },
  { label: "Viva Documentation & Architecture", href: "/docs", academicOnly: true },
];

// Shared styles
const LIGHT_GREEN = "text-[#9BE07A]";
const FOCUS =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9BE07A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B4A2B] rounded-md";
const HEADING = "flex items-center gap-3 font-heading text-xl font-bold text-white xl:whitespace-nowrap";
const COL_SIZE = "text-[15px] xl:text-base";
const COL_TEXT = `${COL_SIZE} text-white/85`;

/** Phone number for tel: links, e.g. +923441850034. */
const telHref = `tel:+92${contactConfig.phoneRaw.replace(/\D/g, "").replace(/^0/, "")}`;

/** Pine tree for the mountain decoration (x = centre, base at y, height h). */
function Pine({ x, y, h }: { x: number; y: number; h: number }) {
  const w = h * 0.42;
  return (
    <g>
      <path d={`M${x} ${y - h} L${x + w / 2} ${y - h * 0.45} L${x - w / 2} ${y - h * 0.45} Z`} />
      <path d={`M${x} ${y - h * 0.72} L${x + w * 0.62} ${y - h * 0.12} L${x - w * 0.62} ${y - h * 0.12} Z`} />
      <rect x={x - 1.2} y={y - h * 0.14} width={2.4} height={h * 0.14} />
    </g>
  );
}

const PINES: { x: number; y: number; h: number }[] = [
  { x: 120, y: 170, h: 46 },
  { x: 140, y: 172, h: 38 },
  { x: 160, y: 170, h: 52 },
  { x: 182, y: 173, h: 40 },
  { x: 390, y: 168, h: 70 },
  { x: 415, y: 170, h: 88 },
  { x: 442, y: 168, h: 64 },
  { x: 466, y: 170, h: 96 },
  { x: 492, y: 172, h: 74 },
];

export function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 text-white">
      {/* ── Main footer ── */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#0B4A2B] to-[#08391F] dark:from-[#0A3C24] dark:to-[#062815]">
        {/* Decoration: light-green wave, bottom left */}
        <svg
          aria-hidden="true"
          viewBox="0 0 640 170"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 h-[110px] w-[70%] sm:h-[130px] sm:w-[52%] lg:w-[40%]"
        >
          <defs>
            <linearGradient id="ksFooterWave" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8BD35F" />
              <stop offset="100%" stopColor="#4FAE4A" />
            </linearGradient>
          </defs>
          <path d="M0 22 C 120 30, 250 92, 420 170 L 0 170 Z" fill="url(#ksFooterWave)" opacity="0.95" />
          <path d="M0 86 C 160 96, 330 150, 640 170 L 0 170 Z" fill="#0D5532" />
          <path d="M0 128 C 220 128, 420 150, 640 170 L 0 170 Z" fill="#0A4428" opacity="0.8" />
        </svg>

        {/* Decoration: Swat mountains and pines, bottom right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 520 175"
          preserveAspectRatio="xMaxYMax meet"
          className="pointer-events-none absolute bottom-0 right-0 h-[120px] w-[min(520px,80%)] opacity-40 sm:h-[150px]"
        >
          <path d="M150 175 L268 50 L300 82 L330 60 L430 175 Z" fill="#6FBF83" opacity="0.55" />
          <path d="M268 50 L286 70 L276 68 L268 78 L258 66 L250 70 Z" fill="#E8F5EC" />
          <path d="M330 60 L344 76 L334 74 L326 82 L320 72 Z" fill="#E8F5EC" opacity="0.8" />
          <path d="M0 175 C 120 150, 260 150, 520 160 L 520 175 Z" fill="#2F8A50" opacity="0.6" />
          <g fill="#2E7D4A">
            {PINES.map((p) => (
              <Pine key={`${p.x}-${p.h}`} {...p} />
            ))}
          </g>
        </svg>

        <div className="relative mx-auto max-w-[1360px] px-4 pb-32 pt-14 sm:px-6 sm:pb-40 lg:px-8 lg:pt-16">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1.25fr_1fr_1.1fr_1.1fr]">
            {/* 1. Brand */}
            <div className="flex flex-col items-center pb-10 text-center md:items-start md:pr-10 md:text-left xl:pb-0 xl:pr-8">
              <Logo size="xl" variant="dark" swoosh saathiClassName={LIGHT_GREEN} />
              <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-white/85 md:border-l-[3px] md:border-[#9BE07A]/70 md:pl-5 xl:text-base">
                Pakistan&apos;s AI-assisted verified local services platform, connecting households in Swat with trusted,
                skilled professionals for reliable and transparent service booking.
              </p>
              <ul className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start" aria-label="KaamSaathi social media">
                {SOCIAL_LINKS.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.ariaLabel}
                      title={s.label}
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.09] text-white shadow-[0_6px_14px_-8px_rgba(0,0,0,0.5)] ring-1 ring-white/[0.06] transition-all duration-200 hover:-translate-y-1 hover:bg-white/[0.16] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${FOCUS}`}
                    >
                      <SocialGlyph platform={s.id} className="h-[22px] w-[22px]" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2. Quick Navigation */}
            <nav
              aria-labelledby="footer-quick-nav"
              className="border-t border-white/10 py-10 md:border-l md:border-t-0 md:pl-10 md:pt-0 xl:pb-0 xl:pl-8 xl:pr-4"
            >
              <h2 id="footer-quick-nav" className={HEADING}>
                <Layers className={`h-6 w-6 shrink-0 ${LIGHT_GREEN}`} aria-hidden="true" />
                {t.footer.quickLinks}
              </h2>
              <ul className="mt-5 space-y-1">
                {QUICK_LINKS.filter((l) => !l.academicOnly || ACADEMIC_MODE).map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className={`group inline-block py-2 leading-snug ${COL_SIZE} ${
                        l.academicOnly ? `font-bold ${LIGHT_GREEN} hover:text-[#B8EE9C]` : "text-white/85 hover:text-white"
                      } transition-colors ${FOCUS}`}
                    >
                      {l.label}
                      <ChevronRight
                        className="ms-2 inline-block h-4 w-4 align-[-2px] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none rtl:-scale-x-100"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* 3. Popular Services */}
            <nav
              aria-labelledby="footer-services"
              className="border-t border-white/10 py-10 md:pr-10 xl:border-l xl:border-t-0 xl:py-0 xl:pl-8 xl:pr-4"
            >
              <h2 id="footer-services" className={HEADING}>
                <Wrench className={`h-6 w-6 shrink-0 ${LIGHT_GREEN}`} aria-hidden="true" />
                {t.footer.services}
              </h2>
              <ul className="mt-5 space-y-2.5">
                {POPULAR_SERVICES.map(({ label, categoryId, icon: Icon }) => (
                  <li key={categoryId}>
                    <Link
                      href={serviceLink(categoryId)}
                      className={`group flex items-center gap-3.5 ${COL_TEXT} transition-colors hover:text-white ${FOCUS}`}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.08] ring-1 ring-white/[0.06] transition-colors group-hover:bg-white/[0.15]">
                        <Icon className={`h-5 w-5 ${LIGHT_GREEN}`} aria-hidden="true" />
                      </span>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* 4. Swat Pilot Office */}
            <section
              aria-labelledby="footer-office"
              className="border-t border-white/10 pt-10 md:border-l md:pl-10 xl:border-t-0 xl:pl-8 xl:pt-0"
            >
              <h2 id="footer-office" className={HEADING}>
                <MapPin className={`h-6 w-6 shrink-0 ${LIGHT_GREEN}`} aria-hidden="true" />
                {t.footer.contact}
              </h2>
              <address className={`mt-5 space-y-3.5 not-italic ${COL_TEXT}`}>
                <p className="flex items-start gap-3.5">
                  <MapPin className={`mt-0.5 h-5 w-5 shrink-0 ${LIGHT_GREEN}`} aria-hidden="true" />
                  <span>Dept of CS &amp; SE, University of Swat, KP, Pakistan</span>
                </p>
                <p className="flex items-center gap-3.5">
                  <Mail className={`h-5 w-5 shrink-0 ${LIGHT_GREEN}`} aria-hidden="true" />
                  <a href={`mailto:${contactConfig.email}`} className={`break-all transition-colors hover:text-white hover:underline ${FOCUS}`}>
                    {contactConfig.email}
                  </a>
                </p>
                <p className="flex items-center gap-3.5">
                  <Phone className={`h-5 w-5 shrink-0 ${LIGHT_GREEN}`} aria-hidden="true" />
                  <a href={telHref} className={`transition-colors hover:text-white hover:underline ${FOCUS}`}>
                    {contactConfig.phoneDisplay}
                  </a>
                </p>
              </address>
              <a
                href={contactConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Helpline (opens in a new tab)"
                className="mt-6 inline-flex h-12 items-center gap-2.5 rounded-full bg-[#16A34A] px-6 text-[15px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(22,163,74,0.9)] transition-colors hover:bg-[#15803D] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B4A2B]"
              >
                <SocialGlyph platform="whatsapp" className="h-5 w-5" />
                WhatsApp Helpline
                <ExternalLink className="h-4 w-4 opacity-90" aria-hidden="true" />
              </a>
            </section>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      {/* Phones: extra bottom space (incl. safe area) so the quick-help button never covers the last line */}
      <div className="bg-[#F7F7F2] text-[#1F2D25] dark:bg-[#0E1A14] dark:text-[#D7E3DC]">
        <div className="mx-auto max-w-7xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6 sm:px-6 md:pb-6 lg:px-8">
          <div className="flex flex-col items-center gap-4 text-center text-sm xl:flex-row xl:justify-between xl:text-left">
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
              <p className="inline-flex items-center gap-2">
                <Copyright className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {year} KaamSaathi. All rights reserved.
                </span>
              </p>
              {ACADEMIC_MODE && (
                <>
                  <span aria-hidden="true" className="hidden h-5 w-px bg-[#1F2D25]/20 sm:block dark:bg-white/20" />
                  <p className="inline-flex items-center gap-2">
                    <GraduationCap className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    University of Swat Capstone Project
                  </p>
                </>
              )}
            </div>
            {ACADEMIC_MODE && (
              <p className="inline-flex items-center gap-2.5 rounded-full bg-[#E2F2DA] px-5 py-2.5 text-[13px] font-medium text-[#0B6B34] sm:text-sm dark:bg-[#5FD9A3]/10 dark:text-[#9BE07A]">
                <CodeXml className="h-5 w-5 shrink-0" aria-hidden="true" />
                University of Swat BS Software Engineering Project by Habiba Khan &amp; Laiba Khaist
              </p>
            )}
          </div>
          <p className="mt-4 text-center text-[11px] text-[#4D6257] xl:text-left dark:text-[#93A89D]">
            Hero images are AI-generated illustrations and do not show real KaamSaathi providers.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
