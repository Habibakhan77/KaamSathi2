"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { ChevronDown, MessageCircleQuestion } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

export interface FaqItem {
  q: string;
  a: string;
}

/** Accordion FAQ. The section carries id="faq" so "FAQs" links can scroll to it. */
export function FaqSection({ faqs }: { faqs: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 bg-white py-16 sm:py-20 dark:bg-ks-nightCard">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:px-8">
        <div>
          <SectionHeading
            id="faq-title"
            align="start"
            eyebrow="FAQs"
            title="Frequently Asked Questions"
            subtitle="Everything you need to know about booking, AI diagnosis and provider verification in Swat."
          />
          <div className="mt-8 rounded-3xl border border-ks-line bg-ks-bg p-6 dark:border-ks-nightLine dark:bg-ks-night">
            <MessageCircleQuestion aria-hidden="true" className="h-7 w-7 text-ks-secondary dark:text-ks-glow" />
            <p className="mt-3 font-heading text-lg font-bold text-ks-ink dark:text-ks-nightText">Still have a question?</p>
            <p className="mt-1 text-sm text-ks-muted dark:text-ks-nightMuted">Our team in Swat is happy to help.</p>
            <Link
              href="/contact"
              className="mt-4 inline-flex h-11 items-center rounded-xl bg-ks-primary px-5 text-sm font-bold text-white transition-colors hover:bg-[#053D27] focus:outline-none focus-visible:ring-2 focus-visible:ring-ks-secondary focus-visible:ring-offset-2 dark:bg-ks-secondary dark:hover:bg-[#0A8F51] dark:focus-visible:ring-offset-ks-night"
            >
              Contact us
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = open === idx;
            const btnId = `${baseId}-q${idx}`;
            const panelId = `${baseId}-a${idx}`;
            return (
              <div
                key={faq.q}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? "border-ks-secondary/30 bg-ks-bg dark:border-ks-glow/30 dark:bg-ks-night"
                    : "border-ks-line bg-white dark:border-ks-nightLine dark:bg-ks-nightCard"
                }`}
              >
                <h3>
                  <button
                    id={btnId}
                    type="button"
                    onClick={() => setOpen(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl p-5 text-left font-heading text-[15px] font-bold text-ks-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ks-secondary sm:text-base dark:text-ks-nightText"
                  >
                    <span>{faq.q}</span>
                    <span
                      className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full transition-colors ${
                        isOpen ? "bg-ks-primary text-white dark:bg-ks-secondary" : "bg-ks-mint text-ks-primary dark:bg-white/5 dark:text-ks-glow"
                      }`}
                    >
                      <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  hidden={!isOpen}
                  className="px-5 pb-5 text-[15px] leading-relaxed text-ks-muted dark:text-ks-nightMuted"
                >
                  {faq.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
