import type { PostgrestError } from "@supabase/supabase-js";
import type { Complaint, FraudFlag, VerificationRequest } from "../../types";
import type { Enums } from "../database.types";
import { type DbClient, unwrap } from "./core";
import { toComplaint, toFraudFlag, toVerificationRequest } from "./mappers";

export interface AdminOverview {
  registeredUsers: number;
  verifiedProviders: number;
  pendingVerifications: number;
  openFraudFlags: number;
  verifications: VerificationRequest[];
  fraudFlags: FraudFlag[];
  complaints: Complaint[];
}

function count(result: { count: number | null; error: PostgrestError | null }) {
  unwrap({ data: null, error: result.error });
  return result.count ?? 0;
}

/** Everything on the admin dashboard. RLS returns data only to admins. */
export async function getAdminOverview(db: DbClient): Promise<AdminOverview> {
  const [users, verified, pending, openFlags, requests, flags, complaints] = await Promise.all([
    db.from("profiles").select("id", { count: "exact", head: true }),
    db.from("providers").select("id", { count: "exact", head: true }).eq("verification_status", "approved"),
    db.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("fraud_flags").select("id", { count: "exact", head: true }).eq("status", "investigating"),
    db.from("verification_requests").select("*").order("submitted_at", { ascending: false }).limit(100),
    db.from("fraud_flags").select("*").order("flagged_at", { ascending: false }).limit(100),
    db.from("complaints").select("*").order("created_at", { ascending: false }).limit(100),
  ]);

  const requestRows = unwrap(requests);
  const providerIds = Array.from(new Set(requestRows.map((r) => r.provider_id)));
  const names = new Map<string, string>();
  if (providerIds.length) {
    const rows = unwrap(await db.from("providers").select("id, display_name").in("id", providerIds));
    rows.forEach((r) => names.set(r.id, r.display_name));
  }

  return {
    registeredUsers: count(users),
    verifiedProviders: count(verified),
    pendingVerifications: count(pending),
    openFraudFlags: count(openFlags),
    // Pending requests first, then the most recent decisions.
    verifications: requestRows
      .map((r) => toVerificationRequest(r, names.get(r.provider_id) ?? "Provider"))
      .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending")),
    fraudFlags: unwrap(flags).map(toFraudFlag),
    complaints: unwrap(complaints).map(toComplaint),
  };
}

export async function setFraudFlagStatus(
  db: DbClient,
  flagId: string,
  status: Enums<"fraud_status">
): Promise<void> {
  unwrap(await db.rpc("set_fraud_flag_status", { p_flag_id: flagId, p_status: status }));
}

export async function resolveComplaint(db: DbClient, complaintId: string, notes: string): Promise<void> {
  unwrap(await db.rpc("resolve_complaint", { p_complaint_id: complaintId, p_admin_notes: notes }));
}
