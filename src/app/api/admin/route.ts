import { z } from "zod";
import { readBody, route } from "@/lib/api/route";
import {
  getAdminOverview,
  requireUser,
  resolveComplaint,
  setFraudFlagStatus,
} from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/** Admin dashboard data: counts, verification queue, fraud flags, complaints. */
export const GET = route(async ({ db }) => {
  await requireUser(db, "admin");
  return getAdminOverview(db);
});

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("fraud_status"),
    flagId: z.string().uuid(),
    status: z.enum(["investigating", "reviewed", "blocked"]),
  }),
  z.object({
    action: z.literal("resolve_complaint"),
    complaintId: z.string().uuid(),
    notes: z.string().trim().min(3).max(2000),
  }),
]);

export const PATCH = route(async ({ db, req }) => {
  const body = await readBody(req, patchSchema);
  await requireUser(db, "admin");
  if (body.action === "fraud_status") {
    await setFraudFlagStatus(db, body.flagId, body.status);
  } else {
    await resolveComplaint(db, body.complaintId, body.notes);
  }
  return getAdminOverview(db);
});
