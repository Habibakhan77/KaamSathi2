import type { VerificationRequest, VerificationStatus } from "../../types";
import { type DbClient, unwrap, unwrapMaybe } from "./core";
import { toVerificationRequest } from "./mappers";

/** The provider's most recent verification request, if any. */
export async function getMyLatestVerification(
  db: DbClient,
  providerId: string,
  providerName: string
): Promise<VerificationRequest | null> {
  const row = unwrapMaybe(
    await db
      .from("verification_requests")
      .select("*")
      .eq("provider_id", providerId)
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle()
  );
  return row ? toVerificationRequest(row, providerName) : null;
}

export async function submitVerification(
  db: DbClient,
  input: {
    cnicNumber: string;
    cnicFrontPath?: string | null;
    cnicBackPath?: string | null;
    skillProofPath?: string | null;
  }
): Promise<string> {
  return unwrap(
    await db.rpc("submit_verification", {
      p_cnic_number: input.cnicNumber,
      p_cnic_front_path: input.cnicFrontPath ?? null,
      p_cnic_back_path: input.cnicBackPath ?? null,
      p_skill_proof_path: input.skillProofPath ?? null,
    })
  );
}

export async function reviewVerification(
  db: DbClient,
  requestId: string,
  status: Exclude<VerificationStatus, "pending">,
  adminNotes?: string
): Promise<void> {
  unwrap(
    await db.rpc("review_verification", {
      p_request_id: requestId,
      p_status: status,
      p_admin_notes: adminNotes ?? null,
    })
  );
}
