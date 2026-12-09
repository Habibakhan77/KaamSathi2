import { route } from "@/lib/api/route";
import { AppError, getServiceDetail, listMostBooked } from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/**
 * GET /api/services?most_booked=4   homepage "Most Booked Services" cards
 * GET /api/services?slug=plumber    one service: category + labour rates
 */
export const GET = route(async ({ db, params }) => {
  const slug = params.get("slug");
  if (slug) {
    const detail = await getServiceDetail(db, slug);
    if (!detail) throw new AppError("Service not found.", 404);
    return detail;
  }
  const limit = Math.min(Math.max(Number(params.get("most_booked")) || 4, 1), 8);
  return listMostBooked(db, limit);
});
