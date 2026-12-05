import { z } from "zod";
import { readBody, route } from "@/lib/api/route";
import {
  AppError,
  acceptQuote,
  getBooking,
  listMyBookings,
  requireUser,
  updateBookingStatus,
} from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/**
 * GET /api/bookings       the logged-in user's bookings (as customer or provider)
 * GET /api/bookings?id=…  one booking the caller is part of
 */
export const GET = route(async ({ db, params }) => {
  const me = await requireUser(db);

  const id = params.get("id");
  if (id) {
    if (!z.string().uuid().safeParse(id).success) throw new AppError("Booking not found.", 404);
    return getBooking(db, id);
  }

  return listMyBookings(db, me.user.id, me.user.role === "provider" ? "provider" : "customer");
});

const acceptSchema = z.object({
  action: z.literal("accept_quote"),
  quotationId: z.string().uuid(),
});

/** Customer accepts a quote, creating the booking. */
export const POST = route(async ({ db, req }) => {
  const body = await readBody(req, acceptSchema);
  await requireUser(db, "customer");
  const bookingId = await acceptQuote(db, body.quotationId);
  return getBooking(db, bookingId);
}, 201);

const statusSchema = z.object({
  bookingId: z.string().uuid(),
  status: z.enum(["on_the_way", "in_progress", "completed", "cancelled"]),
  note: z.string().trim().max(500).optional(),
});

/** Provider moves a job forward; customer may cancel before work starts. */
export const PATCH = route(async ({ db, req }) => {
  const body = await readBody(req, statusSchema);
  await requireUser(db);
  return updateBookingStatus(db, body.bookingId, body.status, body.note);
});
