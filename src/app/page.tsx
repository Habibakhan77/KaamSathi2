"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { ProviderProfile } from "@/lib/types";
import {
  ShieldCheck,
  Sparkles,
  MapPin,
  Star,
  CheckCircle2,
  ArrowRight,
  Zap,
  Hammer,
  Sun,
  BadgeCheck,
  ChevronDown,
  Building,
  GraduationCap,
  Users,
  Clock,
  ExternalLink,
  ShowerHead,
  AirVent,
  PaintRoller,
  SprayCan,
  WashingMachine,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { HeroAISearch } from "@/components/search/HeroAISearch";
import { HeroCarousel } from "@/components/hero/HeroCarousel";
import { HERO_SLIDES, HERO_TRUST_POINTS } from "@/config/heroSlides";

/** Discovery-section category cards. `id` matches the /services `?cat=` filter. */
const POPULAR_SERVICES: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "electrician", label: "Electrician", icon: Zap },
  { id: "plumber", label: "Plumbing", icon: ShowerHead },
  { id: "ac-technician", label: "AC Repair", icon: AirVent },
  { id: "carpenter", label: "Carpenter", icon: Hammer },
  { id: "painter", label: "Painting", icon: PaintRoller },
  { id: "cleaning", label: "Cleaning", icon: SprayCan },
  { id: "appliance", label: "Home Appliances", icon: WashingMachine },
  { id: "solar", label: "Solar & Inverter", icon: Sun },
];

export default function HomePage() {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // `price` = category base price (matches `basePricePkr` in the categories table).
  // Photos live in /public/services/ (one unique photo per category).
  const categories = [
    {
      id: "electrician",
      name: "Electrician",
      price: "600",
      image: "/services/electrician.webp",
      alt: "Electrician in a hard hat testing a wall-mounted electrical meter",
    },
    {
      id: "plumber",
      name: "Plumbing & Sanitary",
      price: "500",
      image: "/services/plumber.webp",
      alt: "Plumber fixing pipe fittings under a sink",
    },
    {
      id: "ac-technician",
      name: "AC & Refrigeration",
      price: "1,000",
      image: "/services/ac-technician.webp",
      alt: "AC technician servicing an outdoor air-conditioning unit with a gas gauge",
    },
    {
      id: "carpenter",
      name: "Carpenter & Wood",
      price: "800",
      image: "/services/carpenter.webp",
      alt: "Carpenter sanding a wooden panel with an orbital sander",
    },
    {
      id: "solar",
      name: "Solar & Inverter",
      price: "1,200",
      image: "/services/solar.webp",
      alt: "Installer fitting a solar panel on a residential roof",
    },
    {
      id: "painter",
      name: "Painter & Finisher",
      price: "1,500",
      image: "/services/painter.webp",
      alt: "Painter rolling yellow paint onto an interior wall",
    },
    {
      id: "cleaning",
      name: "Deep Cleaning",
      price: "1,200",
      image: "/services/cleaning.webp",
      alt: "Cleaner mopping the floor of a bright living room",
    },
    {
      id: "appliance",
      name: "Appliance Repair",
      price: "700",
      image: "/services/appliance.webp",
      alt: "Technician with gloves working inside a washing machine drum",
    },
  ];

  // Real data from /api/providers (verified / approved providers only):
  // - ratings aggregated per category
  // - the top-rated provider per category, shown in the card's provider row
  const [categoryRatings, setCategoryRatings] = useState<Record<string, { rating: number; reviews: number }>>({});
  const [topProviders, setTopProviders] = useState<Record<string, ProviderProfile & { ownerFirstName?: string }>>({});
  const [providersLoaded, setProvidersLoaded] = useState(false);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});
  useEffect(() => {
    let cancelled = false;
    fetch("/api/providers")
      .then((res) => (res.ok ? res.json() : []))
      .then((providers: ProviderProfile[]) => {
        if (cancelled || !Array.isArray(providers)) return;
        const sums: Record<string, { weighted: number; reviews: number }> = {};
        const top: Record<string, ProviderProfile> = {};
        for (const p of providers) {
          if (p.verificationStatus !== "approved") continue;
          const best = top[p.category];
          if (!best || p.rating > best.rating || (p.rating === best.rating && p.reviewCount > best.reviewCount)) {
            top[p.category] = p;
          }
          if (!p.reviewCount) continue;
          const s = (sums[p.category] ??= { weighted: 0, reviews: 0 });
          s.weighted += p.rating * p.reviewCount;
          s.reviews += p.reviewCount;
        }
        const out: Record<string, { rating: number; reviews: number }> = {};
        for (const [cat, s] of Object.entries(sums)) {
          out[cat] = { rating: Math.round((s.weighted / s.reviews) * 10) / 10, reviews: s.reviews };
        }
        setCategoryRatings(out);
        setTopProviders(top);
      })
      .finally(() => {
        if (!cancelled) setProvidersLoaded(true);
      })
      .catch(() => {
        /* Ratings are optional; cards still render without them. */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredProviders = [
    {
      id: "prov-prof-01",
      name: "Rashid Khan",
      business: "Rashid Electric & Smart Inverter Services",
      category: "Electrician",
      area: "Saidu Sharif & Mingora",
      rating: 4.9,
      reviews: 42,
      exp: "9 years",
      hourly: 800,
      skills: ["House Wiring", "UPS Installation", "Circuit Breakers"],
      promoted: true,
      verified: true,
    },
    {
      id: "prov-prof-02",
      name: "Gulzar Ahmed",
      business: "Swat Chill AC & Heating Solutions",
      category: "AC Technician",
      area: "Mingora & Fizagat",
      rating: 4.8,
      reviews: 35,
      exp: "7 years",
      hourly: 1200,
      skills: ["Inverter Gas Refill", "Leakage Welding", "PCB Board Diagnostics"],
      promoted: true,
      verified: true,
    },
    {
      id: "prov-prof-03",
      name: "Shah Faisal",
      business: "Faisal Sanitary & Master Plumbing",
      category: "Plumber",
      area: "Kanju & Barikot",
      rating: 4.7,
      reviews: 29,
      exp: "12 years",
      hourly: 700,
      skills: ["PPRC Piping", "Water Tank Automation", "Geyser Descaling"],
      promoted: false,
      verified: true,
    },
  ];

  const faqs = [
    {
      q: "How does KaamSaathi verify local service providers in Swat?",
      a: "Every technician on KaamSaathi must submit their NADRA CNIC along with trade evidence (such as a vocational training diploma from VTI Swat or verifiable references from recognized hardware stores in Mingora). Our administrative team manually audits and verifies these documents before conferring the verified green badge.",
    },
    {
      q: "Can I describe my problem in Urdu or Pashto?",
      a: "Yes! KaamSaathi features a bilingual natural language parser specifically trained to recognize regional phrasing in English, Urdu, Pashto, and Roman Urdu (e.g. 'Mera AC theek se cool nahi kar raha' or 'Zma da kor bijli breaker trip kigi'). You can even use the microphone button to speak your problem.",
    },
    {
      q: "When and how do I pay the technician?",
      a: "In our current pilot launch, all payments are settled directly between you and the verified provider as Cash on Completion after you have inspected and confirmed satisfaction with the work. Online digital escrow payments via JazzCash, Easypaisa, and Raast are under active development as future enhancements.",
    },
    {
      q: "What if I have an emergency breakdown (e.g. burning odor or water pipe burst)?",
      a: "When our AI detects emergency indicators (such as 'smoke', 'aag', 'spark', or 'flooding'), it marks your request as high urgency, alerts all nearby on-duty verified providers in Mingora/Saidu Sharif, and provides pre-arrival safety advisories (such as isolating your main breaker).",
    },
    {
      q: "Is KaamSaathi a real company or an academic capstone project?",
      a: "KaamSaathi is a Final Year BS Software Engineering Capstone Project at the University of Swat, designed and authored by Habiba Khan and Laiba Khaist under the supervision of Muhammad Hamza. It is deployed as a real functional pilot for the Swat community.",
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section: banner carousel (content lives in src/config/heroSlides.ts) */}
      <section aria-label="Featured services" className="relative">
        <HeroCarousel slides={HERO_SLIDES} trustPoints={HERO_TRUST_POINTS} />
      </section>

      {/* Marketplace Discovery: separate full-width section directly below the hero */}
      <section
        aria-labelledby="home-discover-title"
        className="relative !mt-0 overflow-hidden bg-gradient-to-b from-[#F4F8F7] via-[#FBFAF4] to-[#F7FAF8] pb-6 pt-10 sm:pt-12 dark:from-[#0B1A16] dark:via-[#0D1A14] dark:to-[#0B1410]"
      >
        {/* Soft Swat-hill shapes on both edges */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -left-40 top-10 h-72 w-[30rem] rounded-[50%] bg-[#1FA971]/[0.08] blur-2xl dark:bg-[#1FA971]/[0.06]" />
          <div className="absolute -right-40 top-6 h-72 w-[30rem] rounded-[50%] bg-[#1FA971]/[0.08] blur-2xl dark:bg-[#1FA971]/[0.06]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Eyebrow */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#0F5C4D]/25 bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#0F5C4D] shadow-[0_1px_2px_rgba(15,92,77,0.06)] sm:text-xs dark:border-[#1FA971]/30 dark:bg-[#1FA971]/10 dark:text-[#7FE3B5]">
              <ShieldCheck className="h-4 w-4 fill-[#0F5C4D] text-white dark:fill-[#5FD9A3] dark:text-[#0B1A16]" aria-hidden="true" />
              {t.discover.eyebrow}
            </span>

            {/* Heading */}
            <h1
              id="home-discover-title"
              className="mx-auto mt-4 max-w-4xl font-heading text-[28px] font-extrabold leading-[1.15] tracking-tight text-[#151515] sm:text-4xl lg:text-[44px] dark:text-[#F2F7F4]"
            >
              {t.discover.title}{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span className="bg-[linear-gradient(to_top,rgba(245,165,36,0.55)_32%,transparent_32%)] px-0.5 text-[#0F5C4D] [box-decoration-break:clone] dark:text-[#5FD9A3]">
                  {t.discover.highlight}
                </span>
                {/* Yellow accent strokes */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 40 40"
                  className="absolute -end-7 -top-4 hidden h-8 w-8 text-[#F5A524] sm:block rtl:-scale-x-100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                >
                  <path d="M8 6 L11 16" />
                  <path d="M24 8 L18 18" />
                  <path d="M34 20 L22 24" />
                </svg>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-[#3E4F47] sm:text-[17px] dark:text-[#B8C9C0]">
              {t.discover.subtitle}
            </p>
          </div>

          {/* Smart AI search (location selector + voice search built in) */}
          <div className="relative mt-7 sm:mt-8">
            <HeroAISearch />
          </div>

          {/* Popular service categories */}
          <div className="mt-10">
            <h2 className="flex items-center gap-3 font-heading text-xl font-extrabold text-[#151515] sm:text-2xl dark:text-[#F2F7F4]">
              <span aria-hidden="true" className="h-6 w-1 rounded-full bg-[#F5A524]" />
              {t.discover.popularTitle}
            </h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-8">
              {POPULAR_SERVICES.map(({ id, label, icon: Icon }) => (
                <li key={id}>
                  <Link
                    href={`/services?cat=${id}`}
                    className="group flex h-full flex-col items-center justify-center gap-3 rounded-2xl border border-[#E2EBE6] bg-white px-2 py-5 text-center shadow-[0_8px_22px_-16px_rgba(15,92,77,0.45)] transition-all duration-200 hover:-translate-y-1 hover:border-[#1FA971]/60 hover:shadow-[0_16px_30px_-16px_rgba(15,92,77,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1FA971] dark:border-[#24382E] dark:bg-[#111F18]"
                  >
                    <Icon
                      className="h-9 w-9 text-[#0F5C4D] transition-transform duration-200 group-hover:scale-110 dark:text-[#5FD9A3]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-bold text-[#151515] transition-colors group-hover:text-[#0F5C4D] sm:text-[15px] dark:text-[#F2F7F4] dark:group-hover:text-[#5FD9A3]">
                      {label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Trust Badges Bar */}
      <section aria-label="Why choose KaamSaathi" className="mx-auto max-w-7xl px-4 !mt-12 sm:px-6 lg:px-8">
        <ul className="grid overflow-hidden rounded-[28px] border border-[#DCE7E2] bg-white shadow-[0_24px_60px_-34px_rgba(6,48,42,0.35)] sm:grid-cols-2 lg:grid-cols-4 dark:border-[#24382E] dark:bg-[#111F18]">
          {[
            {
              icon: ShieldCheck,
              title: t.trustBadges.verified,
              desc: t.trustBadges.verifiedDesc,
              tile: "bg-gradient-to-br from-[#0F5C4D] to-[#1A7F66] text-white shadow-[0_10px_22px_-10px_rgba(15,92,77,0.8)]",
              accent: "bg-[#0F5C4D] dark:bg-[#5FD9A3]",
              border: "",
            },
            {
              icon: Sparkles,
              title: t.trustBadges.aiMatch,
              desc: t.trustBadges.aiMatchDesc,
              tile: "bg-gradient-to-br from-[#1FA971] to-[#3CC48A] text-white shadow-[0_10px_22px_-10px_rgba(31,169,113,0.8)]",
              accent: "bg-[#1FA971]",
              border: "border-t sm:border-t-0 sm:border-s",
            },
            {
              icon: MapPin,
              title: t.trustBadges.local,
              desc: t.trustBadges.localDesc,
              tile: "bg-gradient-to-br from-[#F5A524] to-[#F7BC55] text-[#3A2600] shadow-[0_10px_22px_-10px_rgba(245,165,36,0.8)]",
              accent: "bg-[#F5A524]",
              border: "border-t lg:border-t-0 lg:border-s",
            },
            {
              icon: CheckCircle2,
              title: t.trustBadges.safe,
              desc: t.trustBadges.safeDesc,
              tile: "bg-gradient-to-br from-[#0B4A3E] to-[#1FA971] text-white shadow-[0_10px_22px_-10px_rgba(15,92,77,0.8)]",
              accent: "bg-gradient-to-r from-[#0F5C4D] to-[#1FA971]",
              border: "border-t sm:border-s lg:border-t-0",
            },
          ].map(({ icon: Icon, title, desc, tile, accent, border }) => (
            <li
              key={title}
              className={`relative border-[#E6EEEA] p-6 sm:p-7 dark:border-[#24382E] ${border}`}
            >
              <span aria-hidden="true" className={`absolute top-0 h-[3px] w-10 rounded-b-full start-6 sm:start-7 ${accent}`} />
              <div className="flex items-start gap-4 lg:flex-col lg:gap-0">
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tile}`}>
                  <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                </span>
                <div className="lg:mt-5">
                  <h3 className="font-heading text-base font-bold text-[#0B2E27] dark:text-[#F2F7F4]">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#4A625C] dark:text-[#B8C9C0]">{desc}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Category Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] uppercase tracking-wider">
              Local Expertise
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#151515] dark:text-[#F2F7F4]">
              {t.categories.title}
            </h2>
            <p className="text-sm text-[#3E4F47] dark:text-[#B8C9C0] mt-1">
              {t.categories.subtitle}
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] hover:underline"
          >
            <span>{t.categories.viewAll}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 min-[540px]:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {categories.map((cat) => {
            const stats = categoryRatings[cat.id];
            const provider = topProviders[cat.id];
            // Owner's first name from their user profile (added by /api/providers); business name only as a fallback.
            const firstName = provider ? provider.ownerFirstName || provider.businessName.split(/\s+/)[0] : "";
            const initials = firstName.charAt(0).toUpperCase();
            const showAvatar = !!provider?.avatar && !brokenAvatars[provider.id];
            return (
              <Link
                key={cat.id}
                href={`/services?cat=${cat.id}`}
                aria-label={`View ${cat.name} details`}
                className="group flex flex-col rounded-2xl border border-[#E5E7EB] bg-white p-3.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#D1D5DB] hover:shadow-[0_18px_36px_-20px_rgba(15,23,42,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A5C2E] focus-visible:ring-offset-2 dark:border-[#24382E] dark:bg-[#111F18] dark:hover:border-[#2F4A3D]"
              >
                {/* Photo (16:9) */}
                <div className="relative aspect-video overflow-hidden rounded-xl bg-[#EEF3F0] dark:bg-[#0B1410]">
                  <Image
                    src={cat.image}
                    alt={cat.alt}
                    fill
                    sizes="(min-width: 1024px) 384px, (min-width: 540px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
                  <h3 className="font-heading text-[17px] font-semibold text-[#151515] dark:text-[#F2F7F4]">
                    {cat.name}
                  </h3>

                  {/* Provider row: top-rated verified provider in this category (real data only) */}
                  <div className="mt-3 flex min-h-[44px] items-center gap-3 border-y border-[#F0F2F1] py-2.5 dark:border-[#1D3027]">
                    {provider ? (
                      <>
                        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E7F3EC] text-sm font-bold text-[#0A5C2E] ring-2 ring-white shadow-[0_2px_6px_rgba(15,23,42,0.12)] dark:bg-[#1FA971]/15 dark:text-[#5FD9A3] dark:ring-[#111F18]">
                          {showAvatar ? (
                            <Image
                              src={provider.avatar as string}
                              alt=""
                              fill
                              sizes="44px"
                              className="object-cover"
                              onError={() => setBrokenAvatars((b) => ({ ...b, [provider.id]: true }))}
                            />
                          ) : (
                            <span aria-hidden="true">{initials}</span>
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#151515] dark:text-[#F2F7F4]">
                            {firstName}
                          </p>
                          <p className="text-xs text-[#6B7280] dark:text-[#9DB3AB]">Verified Professional</p>
                        </div>
                        <BadgeCheck
                          className="h-5 w-5 shrink-0 fill-[#0A5C2E] text-white dark:fill-[#1EB55E] dark:text-[#111F18]"
                          aria-label="Verified"
                        />
                      </>
                    ) : providersLoaded ? (
                      <>
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-dashed border-[#D1D5DB] text-[#9CA3AF] dark:border-[#2F4A3D] dark:text-[#5B736C]">
                          <Users className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#3E4F47] dark:text-[#B8C9C0]">No verified provider yet</p>
                          <p className="text-xs text-[#6B7280] dark:text-[#9DB3AB]">Request quotes to get matched</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-[#EEF3F0] dark:bg-[#1A2C23]" />
                        <div className="flex-1 space-y-1.5">
                          <span className="block h-3 w-2/3 animate-pulse rounded bg-[#EEF3F0] dark:bg-[#1A2C23]" />
                          <span className="block h-2.5 w-1/3 animate-pulse rounded bg-[#EEF3F0] dark:bg-[#1A2C23]" />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Rating: only real, verified-provider data */}
                  <div className="mt-2.5 flex min-h-[20px] items-center gap-1.5 text-sm">
                    {stats ? (
                      <>
                        <Star className="h-4 w-4 fill-[#F5A524] text-[#F5A524]" aria-hidden="true" />
                        <span className="font-semibold text-[#151515] dark:text-[#F2F7F4]">{stats.rating.toFixed(1)}</span>
                        <span className="text-[#6B7280] dark:text-[#9DB3AB]">
                          ({stats.reviews} {stats.reviews === 1 ? "review" : "reviews"})
                        </span>
                      </>
                    ) : (
                      <span className="text-[#6B7280] dark:text-[#9DB3AB]">No reviews yet</span>
                    )}
                  </div>

                  <p className="mt-2.5 text-[15px] text-[#3E4F47] dark:text-[#B8C9C0]">
                    {t.categories.startsFrom}{" "}
                    <strong className="font-bold text-[#0A5C2E] dark:text-[#1EB55E]">PKR {cat.price}</strong>
                  </p>

                  <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#0A5C2E] px-4 py-2 text-sm font-semibold text-white transition-colors group-hover:bg-[#064A25]">
                    View Details
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5-Step How The AI Works Section */}
      <section className="bg-emerald-50/60 dark:bg-[#13281E]/60 py-16 border-y border-[#D8E4DC] dark:border-[#24382E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] uppercase tracking-wider">
              Transparency First
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#151515] dark:text-[#F2F7F4]">
              {t.howItWorks.title}
            </h2>
            <p className="text-sm text-[#3E4F47] dark:text-[#B8C9C0]">
              {t.howItWorks.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            {[
              {
                step: "01",
                title: t.howItWorks.step1Title,
                desc: t.howItWorks.step1Desc,
              },
              {
                step: "02",
                title: t.howItWorks.step2Title,
                desc: t.howItWorks.step2Desc,
              },
              {
                step: "03",
                title: t.howItWorks.step3Title,
                desc: t.howItWorks.step3Desc,
              },
              {
                step: "04",
                title: t.howItWorks.step4Title,
                desc: t.howItWorks.step4Desc,
              },
              {
                step: "05",
                title: t.howItWorks.step5Title,
                desc: t.howItWorks.step5Desc,
              },
            ].map((s, idx) => (
              <div
                key={idx}
                className="p-5 rounded-3xl bg-white dark:bg-[#111F18] border border-[#D8E4DC] dark:border-[#24382E] shadow-sm space-y-3 relative flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="font-heading font-black text-2xl text-[#0A5C2E] dark:text-[#1EB55E]">
                    {s.step}
                  </span>
                  <h3 className="font-heading font-bold text-sm text-[#151515] dark:text-[#F2F7F4]">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[#3E4F47] dark:text-[#B8C9C0] leading-relaxed">
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Verified Providers in Swat */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] uppercase tracking-wider">
              CNIC &amp; VTI Verified
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#151515] dark:text-[#F2F7F4]">
              Featured Local Professionals
            </h2>
            <p className="text-sm text-[#3E4F47] dark:text-[#B8C9C0] mt-1">
              Top rated artisans and technicians operating in Swat Valley (Demo Data Preview)
            </p>
          </div>

          <Link
            href="/services"
            className="text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] hover:underline"
          >
            View all 30+ verified ustads &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProviders.map((p) => (
            <div
              key={p.id}
              className="p-6 rounded-3xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] shadow-card hover:shadow-cardHover transition-all space-y-5 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-heading font-bold text-base text-[#151515] dark:text-[#F2F7F4]">
                        {p.name}
                      </h3>
                      {p.verified && (
                        <span title="NADRA CNIC & Trade Verified">
                          <BadgeCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#3E4F47] dark:text-[#B8C9C0] mt-0.5">
                      {p.business}
                    </p>
                  </div>

                  {p.promoted && (
                    <span className="px-2 py-0.5 rounded-full bg-[#F5A524] text-[#151515] text-[10px] font-black tracking-wider uppercase">
                      Promoted
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 font-extrabold text-amber-700 dark:text-amber-400">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    {p.rating}
                  </span>
                  <span className="text-[#3E4F47] dark:text-[#B8C9C0]">
                    ({p.reviews} verified reviews)
                  </span>
                  <span>•</span>
                  <span className="text-[#3E4F47] dark:text-[#B8C9C0]">{p.exp}</span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#3E4F47] dark:text-[#B8C9C0]">
                  <MapPin className="w-3.5 h-3.5 text-[#0A5C2E] dark:text-[#1EB55E]" />
                  <span>Serving: {p.area}</span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {p.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-semibold px-2.5 py-0.5 rounded-md bg-[#F7FAF8] dark:bg-[#0B1410] border border-[#D8E4DC] dark:border-[#24382E] text-[#3E4F47] dark:text-[#B8C9C0]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#D8E4DC] dark:border-[#24382E] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#3E4F47] dark:text-[#B8C9C0]">Rate: </span>
                  <strong className="text-sm font-extrabold text-[#151515] dark:text-[#F2F7F4]">
                    PKR {p.hourly}/hr
                  </strong>
                </div>

                <Link
                  href={`/providers/${p.id}`}
                  className="px-4 py-2 rounded-xl bg-[#0A5C2E] hover:bg-[#064A25] text-white text-xs font-bold transition-colors flex items-center gap-1"
                >
                  <span>View Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Provider Recruitment CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-r from-[#0A5C2E] to-[#064A25] text-white shadow-elevated flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <span className="px-3 py-1 rounded-full bg-emerald-800/80 text-emerald-200 text-xs font-bold">
              Join the Swat Verified Guild
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl leading-snug">
              {t.cta.providerTitle}
            </h2>
            <p className="text-sm text-emerald-100 leading-relaxed">
              {t.cta.providerSubtitle}
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              <span>{t.cta.guaranteeText}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Link
              href="/become-provider"
              className="px-6 py-3.5 rounded-2xl bg-[#F5A524] hover:bg-[#E0931B] text-[#151515] font-extrabold text-sm shadow-md transition-all text-center"
            >
              {t.cta.providerBtn}
            </Link>
            <Link
              href="/how-it-works"
              className="px-6 py-3.5 rounded-2xl border border-white/30 hover:bg-white/10 text-white font-bold text-sm transition-all text-center"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold text-[#0A5C2E] dark:text-[#1EB55E] uppercase tracking-wider">
            Clear Answers
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#151515] dark:text-[#F2F7F4]">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-[#3E4F47] dark:text-[#B8C9C0]">
            Everything you need to know about booking, AI diagnosis, and provider verification in Swat.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#D8E4DC] dark:border-[#24382E] bg-white dark:bg-[#111F18] overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full p-4 sm:p-5 text-left font-heading font-bold text-sm text-[#151515] dark:text-[#F2F7F4] flex items-center justify-between gap-4 focus:outline-none"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#3E4F47] dark:text-[#B8C9C0] transition-transform ${
                    openFaq === idx ? "rotate-180 text-emerald-600" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 text-xs text-[#3E4F47] dark:text-[#B8C9C0] leading-relaxed border-t border-[#D8E4DC]/60 dark:border-[#24382E]/60 pt-3">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
