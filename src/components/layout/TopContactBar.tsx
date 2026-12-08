"use client";

import React from "react";
import Link from "next/link";
import { CalendarCheck, Rocket, ShieldCheck } from "lucide-react";

/** Thin vertical divider used between top-bar items. */
export function TopBarDivider({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`w-px h-6 bg-white/20 flex-shrink-0 ${className}`} />;
}

const ITEM_CLS = "inline-flex items-center gap-2 whitespace-nowrap";
const LINK_CLS = `${ITEM_CLS} hover:text-[#F5B323] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded`;
const ICON_CLS = "w-[18px] h-[18px] flex-shrink-0 text-[#F5B323]";

interface TopContactBarProps {
  /** Observed by the Navbar to know when the bar has scrolled out of view. */
  barRef: React.Ref<HTMLDivElement>;
  /** Utility buttons (theme toggle + menu) pinned to the far right. */
  actions: React.ReactNode;
}

/**
 * Green announcement bar above the main navbar (tablet and desktop only).
 * Rendered by the Navbar so both share the drawer and scroll state.
 */
export function TopContactBar({ barRef, actions }: TopContactBarProps) {
  return (
    <div ref={barRef} className="relative hidden md:block w-full overflow-hidden bg-[#0B4A2B] text-white">
      {/* Decorative swoosh behind the right-hand icons */}
      <svg
        aria-hidden="true"
        viewBox="0 0 440 44"
        preserveAspectRatio="none"
        className="pointer-events-none absolute right-0 top-0 h-full w-[min(440px,40vw)] text-[#2FA35F]"
      >
        <path d="M70 48 C 150 18, 250 2, 380 -2" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" opacity="0.45" />
        <path d="M120 48 C 200 24, 290 10, 440 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.2" />
      </svg>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4 min-w-0">
        <div className="flex items-center gap-4 lg:gap-5 min-w-0 text-[13px] lg:text-[15px] font-semibold select-none">
          <span className={`${ITEM_CLS} min-w-0`}>
            <Rocket aria-hidden="true" className={ICON_CLS} />
            <span className="truncate">Pilot Launching in Swat</span>
          </span>

          <TopBarDivider />
          <Link href="/services" className={LINK_CLS}>
            <CalendarCheck aria-hidden="true" className={ICON_CLS} />
            Book Local Services
          </Link>

          <TopBarDivider />
          <Link href="/become-provider" className={LINK_CLS}>
            <ShieldCheck aria-hidden="true" className={ICON_CLS} />
            Become a Verified Provider
          </Link>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0 -mr-2">{actions}</div>
      </div>
    </div>
  );
}

export default TopContactBar;
