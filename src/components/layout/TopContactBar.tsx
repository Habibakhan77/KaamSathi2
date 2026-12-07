"use client";

import React from "react";
import Link from "next/link";
import { BadgeCheck, CalendarCheck, Rocket } from "lucide-react";

/** Thin vertical divider used between top-bar items. */
export function TopBarDivider({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`w-px h-5 bg-white/35 flex-shrink-0 ${className}`} />;
}

const LINK_CLS =
  "inline-flex items-center gap-1.5 whitespace-nowrap hover:text-amber-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded";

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
    <div ref={barRef} className="hidden md:block w-full bg-[#0B4A28] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4 min-w-0">
        <div className="flex items-center gap-3 lg:gap-5 min-w-0 text-[13px] lg:text-sm font-semibold tracking-wide select-none">
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <Rocket aria-hidden="true" className="w-4 h-4 flex-shrink-0 text-amber-300" />
            <span className="truncate">Pilot Launching in Swat</span>
          </span>

          <TopBarDivider />
          <Link href="/services" className={LINK_CLS}>
            <CalendarCheck aria-hidden="true" className="w-4 h-4 flex-shrink-0 text-amber-300" />
            Book Local Services
          </Link>

          <TopBarDivider />
          <Link href="/become-provider" className={LINK_CLS}>
            <BadgeCheck aria-hidden="true" className="w-4 h-4 flex-shrink-0 text-amber-300" />
            Become a Verified Provider
          </Link>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0 -mr-2">{actions}</div>
      </div>
    </div>
  );
}

export default TopContactBar;
