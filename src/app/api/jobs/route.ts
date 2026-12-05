import { z } from "zod";
import { readBody, route } from "@/lib/api/route";
import {
  AppError,
  createJob,
  getJob,
  listLeads,
  listMyJobs,
  requireUser,
  resolveAreaId,
} from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/**
 * GET /api/jobs?view=mine   the customer's posted jobs
 * GET /api/jobs?view=leads  open leads for the logged-in provider
 * GET /api/jobs?id=…        one job the caller may see
 */
export const GET = route(async ({ db, params }) => {
  const id = params.get("id");
  if (id) {
    if (!z.string().uuid().safeParse(id).success) throw new AppError("Job not found.", 404);
    await requireUser(db);
    return getJob(db, id);
  }

  const view = params.get("view");
  if (view === "leads") {
    const me = await requireUser(db, "provider");
    return listLeads(db, me.user.id);
  }

  const me = await requireUser(db, "customer");
  return listMyJobs(db, me.user.id);
});

const createSchema = z.object({
  category: z.string().trim().min(1, "Choose a service category."),
  /** Area id or display name, e.g. "saidu-sharif" or "Saidu Sharif". */
  area: z.string().trim().min(1, "Choose your area."),
  title: z.string().trim().min(3, "Add a short problem summary.").max(140),
  description: z.string().trim().min(1, "Describe the problem.").max(4000),
  urgency: z.enum(["low", "medium", "high", "emergency"]).default("medium"),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullish(),
  preferredTimeSlot: z.string().max(60).nullish(),
  address: z.string().trim().min(3, "Enter your address.").max(300),
  phone: z.string().trim().min(7, "Enter a contact phone number.").max(20),
  requestedProviderId: z.string().uuid().nullish(),
});

/** Customer posts a job (optionally addressed to one provider). */
export const POST = route(async ({ db, req }) => {
  const body = await readBody(req, createSchema);
  await requireUser(db, "customer");

  const areaId = await resolveAreaId(db, body.area);
  if (!areaId) throw new AppError("Please choose an area in Swat.", 400);

  const id = await createJob(db, {
    categoryId: body.category,
    areaId,
    title: body.title,
    description: body.description,
    urgency: body.urgency,
    preferredDate: body.preferredDate ?? null,
    preferredTimeSlot: body.preferredTimeSlot ?? null,
    address: body.address,
    contactPhone: body.phone,
    requestedProviderId: body.requestedProviderId ?? null,
  });
  return getJob(db, id);
}, 201);
