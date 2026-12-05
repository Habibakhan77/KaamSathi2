"use client";

import React from "react";
import Link from "next/link";

/** Thin vertical divider used between top-bar items. */
function Divider({ className = "" }: { className?: string }) {
  return <span aria-hidden="true" className={`w-px h-4 bg-white/35 flex-shrink-0 ${className}`} />;
}

export function TopContactBar() {
  return (
    // Hidden on phones (<768px) so the first screen goes to the hero.
    <div className="hidden w-full bg-[#0B4A28] text-white select-none md:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 sm:h-11 flex items-center justify-between gap-3 min-w-0">
        {/* Announcements (social links live in the footer) */}
        <div className="flex items-center gap-3 lg:gap-5 min-w-0 text-[12px] sm:text-[13px] lg:text-sm font-semibold tracking-wide">
          <span className="truncate">Pilot Launching in Swat</span>

          <Divider className="hidden md:block" />
          <Link
            href="/services"
            className="hidden md:inline whitespace-nowrap hover:text-amber-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
          >
            Book Local Services
          </Link>

          <Divider className="hidden lg:block" />
          <Link
            href="/become-provider"
            className="hidden lg:inline whitespace-nowrap hover:text-amber-300 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
          >
            Be a Verified Provider
          </Link>
        </div>
      </div>
    </div>
  );
}

export default TopContactBar;
