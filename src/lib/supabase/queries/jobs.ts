import type { ServiceRequest, Urgency } from "../../types";
import type { Json } from "../database.types";
import { type DbClient, unwrap, unwrapOne } from "./core";
import { areaNames } from "./catalog";
import { toServiceRequest } from "./mappers";

export interface CreateJobInput {
  categoryId: string;
  areaId: string;
  title: string;
  description: string;
  urgency: Urgency;
  preferredDate: string | null;
  preferredTimeSlot: string | null;
  address: string;
  contactPhone: string;
  requestedProviderId?: string | null;
  aiParsed?: Json | null;
}

/** Posts a job as the logged-in customer. Returns the new job id. */
export async function createJob(db: DbClient, input: CreateJobInput): Promise<string> {
  return unwrap(
    await db.rpc("create_job", {
      p_category_id: input.categoryId,
      p_area_id: input.areaId,
      p_title: input.title,
      p_description: input.description,
      p_urgency: input.urgency,
      p_preferred_date: input.preferredDate,
      p_preferred_time_slot: input.preferredTimeSlot,
      p_address: input.address,
      p_contact_phone: input.contactPhone,
      p_requested_provider_id: input.requestedProviderId ?? null,
      p_ai_parsed: input.aiParsed ?? null,
    })
  );
}

/** Jobs the customer has posted, newest first. */
export async function listMyJobs(db: DbClient, customerId: string): Promise<ServiceRequest[]> {
  const [rows, names] = await Promise.all([
    db.from("jobs").select("*").eq("customer_id", customerId).order("created_at", { ascending: false }),
    areaNames(db),
  ]);
  return unwrap(rows).map((r) => toServiceRequest(r, names.get(r.area_id) ?? r.area_id));
}

/**
 * Open leads for the logged-in provider: RLS returns only jobs in their trade
 * and areas (or booked with them directly). Jobs they already quoted on are
 * left out of the lead list.
 */
export async function listLeads(db: DbClient, providerId: string): Promise<ServiceRequest[]> {
  const [rows, myQuotes, names] = await Promise.all([
    db
      .from("jobs")
      .select("*")
      .in("status", ["requested", "quoted"])
      .neq("customer_id", providerId)
      .order("created_at", { ascending: false })
      .limit(50),
    db.from("quotes").select("job_id").eq("provider_id", providerId),
    areaNames(db),
  ]);
  const quoted = new Set(unwrap(myQuotes).map((q) => q.job_id));
  return unwrap(rows)
    .filter((r) => !quoted.has(r.id))
    .map((r) => toServiceRequest(r, names.get(r.area_id) ?? r.area_id));
}

/** A single job the caller may see (owner, matching provider, quoter, admin). */
export async function getJob(db: DbClient, id: string): Promise<ServiceRequest> {
  const [row, names] = await Promise.all([
    db.from("jobs").select("*").eq("id", id).maybeSingle(),
    areaNames(db),
  ]);
  const job = unwrapOne(row, "Job");
  return toServiceRequest(job, names.get(job.area_id) ?? job.area_id);
}
