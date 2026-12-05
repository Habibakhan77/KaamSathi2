import { z } from "zod";
import { readBody, route } from "@/lib/api/route";
import { fileComplaint, requireUser } from "@/lib/supabase/queries";

const complaintSchema = z.object({
  bookingId: z.string().uuid(),
  subject: z.string().trim().min(3, "Add a short subject.").max(200),
  description: z.string().trim().min(10, "Please describe what happened.").max(4000),
});

/** Customer reports an issue on one of their bookings. */
export const POST = route(async ({ db, req }) => {
  const body = await readBody(req, complaintSchema);
  await requireUser(db, "customer");
  const id = await fileComplaint(db, body);
  return { id };
}, 201);
