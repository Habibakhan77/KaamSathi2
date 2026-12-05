import type { Booking, BookingStatus } from "../../types";
import { type DbClient, unwrap, unwrapOne } from "./core";
import { toBooking } from "./mappers";

async function withTimelines(
  db: DbClient,
  rows: Awaited<ReturnType<typeof fetchRows>>
): Promise<Booking[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((b) => b.id);
  const [events, reviews] = await Promise.all([
    db.from("booking_events").select("*").in("booking_id", ids),
    db.from("reviews").select("booking_id").in("booking_id", ids),
  ]);
  const reviewed = new Set(unwrap(reviews).map((r) => r.booking_id));
  const allEvents = unwrap(events);
  return rows.map((b) => toBooking(b, allEvents, reviewed.has(b.id)));
}

async function fetchRows(db: DbClient, column: "customer_id" | "provider_id", userId: string) {
  return unwrap(
    await db.from("bookings").select("*").eq(column, userId).order("created_at", { ascending: false })
  );
}

/** Bookings where the user is the customer (or the provider, for providers). */
export async function listMyBookings(
  db: DbClient,
  userId: string,
  as: "customer" | "provider"
): Promise<Booking[]> {
  const rows = await fetchRows(db, as === "provider" ? "provider_id" : "customer_id", userId);
  return withTimelines(db, rows);
}

export async function getBooking(db: DbClient, id: string): Promise<Booking> {
  const row = unwrapOne(await db.from("bookings").select("*").eq("id", id).maybeSingle(), "Booking");
  const [booking] = await withTimelines(db, [row]);
  return booking;
}

export async function updateBookingStatus(
  db: DbClient,
  bookingId: string,
  status: BookingStatus,
  note?: string
): Promise<Booking> {
  unwrap(
    await db.rpc("update_booking_status", {
      p_booking_id: bookingId,
      p_status: status,
      p_note: note ?? null,
    })
  );
  return getBooking(db, bookingId);
}

export async function submitReview(
  db: DbClient,
  input: { bookingId: string; rating: number; comment: string }
): Promise<string> {
  return unwrap(
    await db.rpc("submit_review", {
      p_booking_id: input.bookingId,
      p_rating: input.rating,
      p_comment: input.comment,
    })
  );
}

export async function fileComplaint(
  db: DbClient,
  input: { bookingId: string; subject: string; description: string }
): Promise<string> {
  return unwrap(
    await db.rpc("file_complaint", {
      p_booking_id: input.bookingId,
      p_subject: input.subject,
      p_description: input.description,
    })
  );
}

export interface ProviderStats {
  /** Sum of completed bookings this calendar month (PKR). */
  monthRevenue: number;
  /** Average minutes from a job being posted to this provider's quote, or null if none yet. */
  avgResponseMinutes: number | null;
}

/** Numbers for the provider dashboard, all computed from the database. */
export async function getProviderStats(db: DbClient, providerId: string): Promise<ProviderStats> {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [completed, quotes] = await Promise.all([
    db
      .from("bookings")
      .select("total_amount, updated_at")
      .eq("provider_id", providerId)
      .eq("status", "completed")
      .gte("updated_at", monthStart.toISOString()),
    db.from("quotes").select("created_at, jobs(created_at)").eq("provider_id", providerId).limit(200),
  ]);

  const monthRevenue = unwrap(completed).reduce((sum, b) => sum + b.total_amount, 0);

  const gaps = unwrap(quotes)
    .map((q) => {
      const posted = q.jobs?.created_at;
      return posted ? (Date.parse(q.created_at) - Date.parse(posted)) / 60000 : NaN;
    })
    .filter((m) => Number.isFinite(m) && m >= 0);
  const avgResponseMinutes = gaps.length
    ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length)
    : null;

  return { monthRevenue, avgResponseMinutes };
}
