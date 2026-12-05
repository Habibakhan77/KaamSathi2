import { z } from "zod";
import { readBody, route } from "@/lib/api/route";
import { AppError, listProviderReviews, requireUser, submitReview } from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/** GET /api/reviews?providerId=… — public reviews for one provider. */
export const GET = route(async ({ db, params }) => {
  const providerId = params.get("providerId");
  if (!providerId || !z.string().uuid().safeParse(providerId).success) {
    throw new AppError("providerId is required.", 400);
  }
  return listProviderReviews(db, providerId);
});

const reviewSchema = z.object({
  bookingId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3, "Please write a few words about the work.").max(2000),
});

/** Customer reviews a completed booking. */
export const POST = route(async ({ db, req }) => {
  const body = await readBody(req, reviewSchema);
  await requireUser(db, "customer");
  const id = await submitReview(db, body);
  return { id };
}, 201);
