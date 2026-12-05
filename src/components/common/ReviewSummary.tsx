import { Star, Sparkles } from "lucide-react";
import { pluralize } from "@/lib/format";

interface ReviewSummaryProps {
  rating: number;
  reviewCount: number;
  /** Singular noun for the count, e.g. "review", "verified review", "customer review". */
  label?: string;
  className?: string;
}

const cn = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(" ");

/**
 * "★ 4.8 (12 reviews)" — or a "New" badge when the provider has no reviews yet,
 * instead of the misleading "★ 0 (0 reviews)".
 */
export function ReviewSummary({ rating, reviewCount, label = "review", className }: ReviewSummaryProps) {
  if (reviewCount <= 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
          className
        )}
        title="Recently joined — no reviews yet"
      >
        <Sparkles className="h-3 w-3" aria-hidden="true" />
        New
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="flex items-center gap-1 font-extrabold text-amber-700 dark:text-amber-400">
        <Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden="true" />
        {Number(rating).toFixed(1)}
      </span>
      <span className="text-[#3E4F47] dark:text-[#B8C9C0]">({pluralize(reviewCount, label)})</span>
    </span>
  );
}
