"use client";

import React from "react";
import Link from "next/link";
import { Check, CircleHelp, Headphones, Rocket, ShieldCheck } from "lucide-react";

/** Thin vertical divider used between top-bar items. */
export function TopBarDivider({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`w-px h-4 bg-white/30 flex-shrink-0 ${className}`} />;
}

/** Small Pakistan flag (decorative). */
function PakistanFlag() {
  return (
    <svg aria-hidden="true" viewBox="0 0 30 20" className="h-3.5 w-[21px] flex-shrink-0 rounded-[2px] ring-1 ring-white/80">
      <rect width="30" height="20" fill="#FFFFFF" />
      <rect x="7.5" width="22.5" height="20" fill="#01411C" />
      <circle cx="19.5" cy="10" r="5.2" fill="#FFFFFF" />
      <circle cx="21" cy="8.9" r="4.6" fill="#01411C" />
      <path d="M22.6 6.2l.5 1.5h1.6l-1.3.9.5 1.5-1.3-.9-1.3.9.5-1.5-1.3-.9h1.6z" fill="#FFFFFF" />
    </svg>
  );
}

const ANNOUNCEMENTS: { label: string; icon: React.ReactNode; cls: string }[] = [
  {
    label: "Pilot Launching in Swat",
    icon: <Rocket aria-hidden="true" className="w-4 h-4 flex-shrink-0 text-ks-accent" />,
    cls: "inline-flex font-semibold",
  },
  {
    label: "Verified Providers",
    icon: <Check aria-hidden="true" strokeWidth={3} className="w-4 h-4 flex-shrink-0 text-[#7EE2AE]" />,
    cls: "inline-flex",
  },
  {
    label: "Safe & Reliable Services",
    icon: <ShieldCheck aria-hidden="true" className="w-4 h-4 flex-shrink-0 text-ks-accent" />,
    cls: "hidden lg:inline-flex",
  },
  {
    label: "Built for Pakistan",
    icon: <PakistanFlag />,
    cls: "hidden xl:inline-flex",
  },
];

const LINK_CLS =
  "inline-flex items-center gap-1.5 h-8 px-1.5 whitespace-nowrap rounded-md text-white/90 hover:text-ks-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white";

interface TopContactBarProps {
  /** Language menu and theme toggle, pinned to the far right. */
  actions: React.ReactNode;
}

/**
 * Slim dark-green announcement bar above the main navbar (tablet and desktop).
 * It scrolls away with the page while the white navbar stays sticky.
 */
export function TopContactBar({ actions }: TopContactBarProps) {
  return (
    <div className="hidden md:block w-full bg-ks-primary text-white dark:bg-[#07291B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-4 min-w-0">
        <ul className="flex items-center gap-3 xl:gap-4 min-w-0 text-[13px] tracking-[0.01em] select-none" aria-label="About KaamSaathi">
          {ANNOUNCEMENTS.map((a, i) => (
            <li key={a.label} className={`${a.cls} items-center gap-3 xl:gap-4 min-w-0`}>
              {i > 0 && <TopBarDivider />}
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                {a.icon}
                {a.label}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1 flex-shrink-0 text-[13px] -mr-1.5">
          <Link href="/contact" className={LINK_CLS}>
            <Headphones aria-hidden="true" className="w-4 h-4" />
            Need Help?
          </Link>
          <Link href="/#faq" className={LINK_CLS}>
            <CircleHelp aria-hidden="true" className="w-4 h-4" />
            FAQs
          </Link>
          <TopBarDivider className="mx-1.5" />
          {actions}
        </div>
      </div>
    </div>
  );
}

export default TopContactBar;
