"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, GraduationCap, Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { SocialGlyph } from "@/components/brand/SocialIcons";
import { categoryHref } from "@/components/common/categoryIcons";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useCatalog } from "@/lib/api/hooks";
import { SOCIAL_LINKS, contactConfig, getWhatsAppUrl } from "@/config/contact";

const HEADING = "font-heading text-sm font-bold uppercase tracking-[0.08em] text-white dark:text-white";
/** 44px tap targets on phones, tighter rows from tablets up. */
const LINK =
  "inline-flex min-h-[44px] md:min-h-[32px] items-center rounded text-sm text-white/75 transition-colors hover:text-ks-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-accent";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "All Services" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-assistant", label: "AI Voice & Chat Assistant" },
  { href: "/docs", label: "Documentation" },
];

export function Footer() {
  const { t } = useLanguage();
  const { catalog } = useCatalog();
  const waUrl = getWhatsAppUrl();
  const popular = catalog?.categories.slice(0, 6);

  return (
    <footer className="mt-20 bg-ks-primary text-white dark:bg-[#07291B]">
      {/* University strip */}
      <div className="border-b border-white/10 bg-black/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 text-ks-accent">
              <GraduationCap aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="font-heading text-sm font-bold text-white">University of Swat — BS Software Engineering Project</p>
              <p className="text-xs text-white/70">Researchers: Habiba Khan &amp; Laiba Khaist | Supervised by Muhammad Hamza</p>
            </div>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white/85">
            <ShieldCheck aria-hidden="true" className="h-4 w-4 text-ks-accent" />
            Pilot Stage in Swat • Truthful Academic Implementation
          </p>
        </div>
      </div>

      {/* Phones: extra bottom space (incl. safe area) so the quick-help button never covers the last line */}
      <div className="mx-auto max-w-7xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-14 sm:px-6 md:pb-14 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-4">
            <Logo variant="dark" size="md" showTagline tagline="Your Local Service Partner" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/75">
              KaamSaathi connects households in Swat with CNIC-verified local professionals, with transparent quotes and
              help in English, Urdu and Pashto.
            </p>
            <p className="mt-3 text-sm font-semibold text-ks-accent">{t.brand.tagline}</p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="KaamSaathi on social media">
              {SOCIAL_LINKS.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.ariaLabel}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-ks-accent hover:text-ks-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-accent md:h-10 md:w-10"
                  >
                    <SocialGlyph platform={s.id} className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <nav aria-labelledby="footer-quick" className="lg:col-span-2">
            <h2 id="footer-quick" className={HEADING}>
              {t.footer.quickLinks}
            </h2>
            <ul className="mt-4 space-y-1">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={LINK}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Popular services (from the database) */}
          <nav aria-labelledby="footer-services" className="lg:col-span-2">
            <h2 id="footer-services" className={HEADING}>
              {t.footer.services}
            </h2>
            <ul className="mt-4 space-y-1">
              {popular
                ? popular.map((c) => (
                    <li key={c.id}>
                      <Link href={categoryHref(c.id)} className={LINK}>
                        {c.name}
                      </Link>
                    </li>
                  ))
                : Array.from({ length: 6 }, (_, i) => (
                    <li key={i} aria-hidden="true" className="flex min-h-[44px] items-center md:min-h-[32px]">
                      <span className="h-3 w-24 animate-pulse rounded bg-white/10" />
                    </li>
                  ))}
              <li>
                <Link href="/services" className={`${LINK} gap-1 font-semibold !text-ks-accent hover:underline`}>
                  View all
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 rtl:-scale-x-100" />
                </Link>
              </li>
            </ul>
          </nav>

          {/* Customer support */}
          <div className="lg:col-span-2">
            <h2 className={HEADING}>Customer Support</h2>
            <ul className="mt-4 space-y-1">
              <li>
                <Link href="/contact" className={LINK}>
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/#faq" className={LINK}>
                  FAQs
                </Link>
              </li>
              <li>
                <a href={waUrl} target="_blank" rel="noopener noreferrer" className={`${LINK} gap-2`}>
                  <MessageCircle aria-hidden="true" className="h-4 w-4 text-ks-accent" />
                  WhatsApp Helpline
                </a>
              </li>
              <li>
                <a href={`mailto:${contactConfig.email}`} className={`${LINK} gap-2 break-all`}>
                  <Mail aria-hidden="true" className="h-4 w-4 flex-shrink-0 text-ks-accent" />
                  {contactConfig.email}
                </a>
              </li>
              <li className="flex min-h-[32px] items-center gap-2 text-sm text-white/75">
                <Phone aria-hidden="true" className="h-4 w-4 text-ks-accent" />
                <span className="font-mono">{contactConfig.phoneDisplay}</span>
              </li>
              <li className="flex items-start gap-2 pt-1 text-sm text-white/75">
                <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-ks-accent" />
                Dept of CS &amp; SE, University of Swat, KP
              </li>
            </ul>
          </div>

          {/* Provider registration */}
          <div className="lg:col-span-2">
            <h2 className={HEADING}>For Providers</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/75">Skilled in a trade? Get job leads from customers across Swat.</p>
            <Link
              href="/become-provider"
              className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-xl bg-ks-accent px-4 text-sm font-extrabold text-ks-ink transition-colors hover:bg-ks-accentHover focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-accent focus-visible:ring-offset-2 focus-visible:ring-offset-ks-primary"
            >
              Register as a Provider
            </Link>
            <ul className="mt-3 space-y-1">
              <li>
                <Link href="/login" className={LINK}>
                  Provider login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 space-y-2 border-t border-white/10 pt-6 text-xs text-white/70">
          <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <p>
              &copy; {new Date().getFullYear()} KaamSaathi. {t.footer.rights}
            </p>
            <p className="font-medium text-white/80">University of Swat BS Software Engineering Project by Habiba Khan &amp; Laiba Khaist</p>
          </div>
          <p className="text-center italic sm:text-left">
            Notice: Hero images are AI-generated illustrations and do not show real KaamSaathi providers. Demo data preview for academic evaluation.
          </p>
        </div>
      </div>
    </footer>
  );
}
export default Footer;
