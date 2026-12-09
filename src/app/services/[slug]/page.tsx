import { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BadgeCheck, CalendarCheck, ShieldCheck } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getServiceDetail, headlinePrice } from "@/lib/supabase/queries";
import { formatPkr } from "@/lib/format";
import type { ServiceDetail } from "@/lib/types";
import { serviceImage } from "@/config/serviceImages";
import { BookVisitLink } from "@/components/services/BookVisitLink";
import { ServiceProviders } from "@/components/services/ServiceProviders";

export const dynamic = "force-dynamic";

interface PageProps {
  params: { slug: string };
}

/** One database read per request, shared by generateMetadata and the page. */
const loadService = cache(
  async (slug: string): Promise<ServiceDetail | null> => getServiceDetail(createSupabaseServerClient(), slug)
);

/** Who comes to the house, for the page copy ("a CNIC-verified plumber visits…"). */
const PRO_NOUN: Record<string, [string, string]> = {
  electrician: ["electrician", "electricians"],
  plumber: ["plumber", "plumbers"],
  "ac-technician": ["AC technician", "AC technicians"],
  carpenter: ["carpenter", "carpenters"],
  solar: ["solar technician", "solar technicians"],
  painter: ["painter", "painters"],
  appliance: ["appliance technician", "appliance technicians"],
  nanny: ["caregiver", "caregivers"],
};
const proNoun = (id: string): [string, string] => PRO_NOUN[id] ?? ["professional", "professionals"];

const isCare = (id: string) => id === "nanny";

const siteUrl = () => (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

/** "per point" -> "point"; empty stays empty. */
const unitSuffix = (unit: string) => unit.replace(/^per\s+/i, "").trim();

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const detail = await loadService(params.slug);
  if (!detail) {
    return { title: "Service not found | KaamSaathi", description: "This service is not available on KaamSaathi." };
  }
  const { category, rates } = detail;
  const { pricePkr, label } = headlinePrice(category, rates);
  const [noun] = proNoun(category.id);
  const title = `${category.name} in Swat: Rates from ${formatPkr(pricePkr)} | KaamSaathi`;
  const description = isCare(category.id)
    ? `Book a verified female caregiver in Swat by the hour, day or month. Rates from ${formatPkr(pricePkr)} / ${label}, references checked, pay after the booking.`
    : `Book a CNIC-verified ${noun} in Swat. Fixed labour rates from ${formatPkr(pricePkr)} (${label}), parts at market price, you approve every estimate, 30-day warranty.`;
  const img = serviceImage(category.id);
  return {
    title,
    description,
    alternates: { canonical: `/services/${category.slug}` },
    openGraph: { title, description, url: `/services/${category.slug}`, images: [{ url: img.src, alt: img.alt }] },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const detail = await loadService(params.slug);
  if (!detail) notFound();

  const { category, rates } = detail;
  const care = isCare(category.id);
  const [noun, nounPlural] = proNoun(category.id);
  const img = serviceImage(category.id);
  const visit = category.visitChargePkr;
  const headline = headlinePrice(category, rates);
  const base = siteUrl();
  const pageUrl = `${base}/services/${category.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: category.name,
      serviceType: category.name,
      description: category.description,
      url: pageUrl,
      image: `${base}${img.src}`,
      areaServed: { "@type": "AdministrativeArea", name: "Swat, Khyber Pakhtunkhwa, Pakistan" },
      provider: { "@type": "Organization", name: "KaamSaathi", url: base },
      offers: rates.map((r) => ({
        "@type": "Offer",
        name: r.name,
        price: r.pricePkr,
        priceCurrency: "PKR",
        ...(r.unit ? { description: r.unit } : {}),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
        { "@type": "ListItem", position: 2, name: "Services", item: `${base}/services` },
        { "@type": "ListItem", position: 3, name: category.name, item: pageUrl },
      ],
    },
  ];

  const bookCls =
    "flex items-center justify-center gap-2 rounded-2xl bg-[#0B4A2B] px-5 text-base font-bold text-white shadow-[0_10px_24px_-12px_rgba(11,74,43,0.7)] transition-colors hover:bg-[#0F6B34] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B34] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111F18]";
  const assurance = care ? "Pay after the booking • References checked" : "Pay after the job • 30-day warranty";

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pb-20">
      <script
        type="application/ld+json"
        // JSON-LD must be raw JSON; "<" is escaped so the data can never close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <Link
        href="/services"
        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md text-sm font-semibold text-[#3E4F47] transition-colors hover:text-[#0B4A2B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F6B34] dark:text-[#B8C9C0] dark:hover:text-[#5FD9A3]"
      >
        <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
        All services
      </Link>

      <div className="mt-3 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-10 xl:gap-14">
        {/* ── Intro: photo, title, how it works ── */}
        <div className="lg:col-start-1">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[28px] bg-[#EEF3F0] shadow-[0_24px_48px_-30px_rgba(11,74,43,0.55)] sm:aspect-[16/9] dark:bg-[#0B1410]">
            <Image src={img.src} alt={img.alt} fill priority sizes="(min-width: 1024px) 760px, 100vw" className="object-cover" />
            <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#0B4A2B] shadow-sm dark:bg-[#0B1410]/90 dark:text-[#5FD9A3]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {care ? "Verified female caregivers" : "CNIC-verified professionals"}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-[#151515] sm:text-4xl dark:text-[#F2F7F4]">
              {category.name}
            </h1>
            {category.nameUrdu && (
              <p lang="ur" dir="rtl" className="font-urdu text-lg leading-loose text-[#0B4A2B] sm:text-xl dark:text-[#5FD9A3]">
                {category.nameUrdu}
              </p>
            )}
          </div>

          <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#3E4F47] sm:text-base dark:text-[#B8C9C0]">
            {care ? (
              <>
                Every caregiver on KaamSaathi is a CNIC-verified woman whose references we have checked before she
                joins. Book her by the hour for an evening out, for a half or full day, or on a monthly plan for
                full-time help at home. Share your children&apos;s ages and routine when you book, confirm the hours and
                the rate, and pay only after each booking.
              </>
            ) : (
              <>
                A CNIC-verified {noun} visits your home, checks the problem and sends the estimate to your phone. Labour
                is charged at the fixed rates shown here and parts at market price. Nothing starts until you approve it,
                and if you say no you pay only the {visit > 0 ? `${formatPkr(visit)} visit charge` : "visit charge"}. You pay
                after the job, and the work carries a 30-day warranty.
              </>
            )}
          </p>

          <ul className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
            {(care
              ? ["Verified female caregivers", "References checked", "Hourly or monthly"]
              : ["Fixed labour rates", "You approve first", "30-day warranty"]
            ).map((point) => (
              <li
                key={point}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D8E4DC] bg-white px-3 py-1.5 text-[#0B4A2B] dark:border-[#24382E] dark:bg-[#111F18] dark:text-[#5FD9A3]"
              >
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        {/* ── Pricing (right column on desktop, after the intro on phones) ── */}
        <aside
          aria-labelledby="pricing-title"
          className="self-start rounded-3xl border border-[#E3EBE6] bg-white p-6 shadow-[0_24px_50px_-30px_rgba(11,74,43,0.45)] sm:p-7 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 dark:border-[#24382E] dark:bg-[#111F18]"
        >
          <h2 id="pricing-title" className="font-heading text-xl font-extrabold text-[#151515] dark:text-[#F2F7F4]">
            How it&apos;s priced
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-[#3E4F47] dark:text-[#B8C9C0]">
            {visit > 0 ? (
              <>
                Visit charge <strong className="font-extrabold text-[#151515] dark:text-[#F2F7F4]">{formatPkr(visit)}</strong>
                <span className="text-[#6B7A72] dark:text-[#9DB3AB]">, waived if you go ahead with the work</span>
              </>
            ) : (
              <>
                <strong className="font-extrabold text-[#151515] dark:text-[#F2F7F4]">No visit charge</strong>
                <span className="text-[#6B7A72] dark:text-[#9DB3AB]">, you pay only for the time you book</span>
              </>
            )}
          </p>

          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6B7A72] dark:text-[#9DB3AB]">
            {care ? "Care rates" : "Labour rates"}
          </p>
          {rates.length > 0 ? (
            <ul className="mt-2 divide-y divide-[#E8EEEA] dark:divide-[#24382E]">
              {rates.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium text-[#151515] dark:text-[#F2F7F4]">{r.name}</span>
                    {r.nameUrdu && (
                      <span lang="ur" dir="rtl" className="mt-0.5 block font-urdu text-xs leading-loose text-[#6B7A72] dark:text-[#9DB3AB]">
                        {r.nameUrdu}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block text-[15px] font-extrabold text-[#0B4A2B] dark:text-[#5FD9A3]">{formatPkr(r.pricePkr)}</span>
                    {r.unit && <span className="block text-xs text-[#6B7A72] dark:text-[#9DB3AB]">/ {unitSuffix(r.unit)}</span>}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 rounded-2xl bg-[#F4F8F6] px-4 py-3 text-sm text-[#4B5D54] dark:bg-[#0B1410] dark:text-[#B8C9C0]">
              Rates for this service are being added. Request a visit and the {noun} will quote you first.
            </p>
          )}

          <p className="mt-3 text-xs leading-relaxed text-[#6B7A72] dark:text-[#9DB3AB]">
            {care
              ? "You confirm the hours and the rate before the caregiver starts. Monthly plans are agreed in writing."
              : "Parts extra at no more than market price. You approve the full estimate before any work starts."}
          </p>

          <BookVisitLink categoryId={category.id} className={`${bookCls} mt-5 h-[52px] w-full`}>
            <CalendarCheck className="h-5 w-5" aria-hidden="true" />
            Book a Visit
          </BookVisitLink>
          <p className="mt-3 text-center text-xs font-medium text-[#4B5D54] dark:text-[#B8C9C0]">{assurance}</p>
        </aside>

        {/* ── Providers in the selected location ── */}
        <div className="lg:col-start-1">
          <ServiceProviders categoryId={category.id} noun={nounPlural} />
        </div>
      </div>

      {/* Phones: sticky "Book a Visit" bar */}
      <div className="ks-bottom-bar fixed inset-x-0 bottom-0 z-30 border-t border-[#E3EBE6] bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden dark:border-[#24382E] dark:bg-[#111F18]/95">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-[#6B7A72] dark:text-[#9DB3AB]">{category.name}</p>
            <p className="truncate text-sm font-extrabold text-[#151515] dark:text-[#F2F7F4]">
              from {formatPkr(headline.pricePkr)} / {headline.label}
            </p>
          </div>
          <BookVisitLink categoryId={category.id} className={`${bookCls} h-12 shrink-0`}>
            Book a Visit
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </BookVisitLink>
        </div>
      </div>
    </div>
  );
}
