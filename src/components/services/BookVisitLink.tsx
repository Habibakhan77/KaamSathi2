"use client";

import React from "react";
import Link from "next/link";
import { useLocation } from "@/lib/location/LocationContext";
import { isWholeRegion } from "@/lib/location/swat-areas";

interface BookVisitLinkProps {
  categoryId: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Opens the existing job-post flow (/customer/request) with this category
 * pre-selected, and the navbar location when one area is chosen.
 */
export function BookVisitLink({ categoryId, className = "", children }: BookVisitLinkProps) {
  const { location } = useLocation();
  const params = new URLSearchParams({ category: categoryId });
  if (!isWholeRegion(location)) params.set("location", location);
  return (
    <Link href={`/customer/request?${params.toString()}`} className={className}>
      {children}
    </Link>
  );
}

export default BookVisitLink;
