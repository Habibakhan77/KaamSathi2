import type { Quotation, QuoteBreakdownItem } from "../../types";
import { type DbClient, unwrap } from "./core";
import { areaNames } from "./catalog";
import { PROVIDER_SELECT, type ProviderRow, toProviderProfile, toQuotation } from "./mappers";

/** Sends (or revises) the logged-in provider's quote. The total is computed in the database. */
export async function submitQuote(
  db: DbClient,
  input: { jobId: string; duration: string; breakdown: QuoteBreakdownItem[]; note: string }
): Promise<string> {
  return unwrap(
    await db.rpc("submit_quote", {
      p_job_id: input.jobId,
      p_duration: input.duration,
      p_breakdown: input.breakdown.map((l) => ({ item: l.item, cost: l.cost })),
      p_note: input.note,
    })
  );
}

/** Pending quotes on the customer's open jobs, cheapest first within each job. */
export async function listQuotesAwaitingDecision(
  db: DbClient,
  customerId: string
): Promise<Quotation[]> {
  const jobs = unwrap(
    await db
      .from("jobs")
      .select("id, title, area_id")
      .eq("customer_id", customerId)
      .in("status", ["requested", "quoted"])
  );
  if (jobs.length === 0) return [];

  const quotes = unwrap(
    await db
      .from("quotes")
      .select("*")
      .in(
        "job_id",
        jobs.map((j) => j.id)
      )
      .eq("status", "pending")
      .order("estimated_cost", { ascending: true })
  );
  if (quotes.length === 0) return [];

  const [providerRows, names] = await Promise.all([
    db
      .from("providers")
      .select(PROVIDER_SELECT)
      .in("id", Array.from(new Set(quotes.map((q) => q.provider_id)))),
    areaNames(db),
  ]);
  const providers = new Map(
    (unwrap(providerRows) as unknown as ProviderRow[]).map((r) => [r.id, toProviderProfile(r)])
  );
  const jobById = new Map(jobs.map((j) => [j.id, j]));

  return quotes.map((q) => {
    const job = jobById.get(q.job_id);
    return toQuotation(
      q,
      { title: job?.title ?? "", area: job ? names.get(job.area_id) ?? job.area_id : "" },
      providers.get(q.provider_id) ?? null
    );
  });
}

/** Accepts a quote as the logged-in customer. Returns the new booking id. */
export async function acceptQuote(db: DbClient, quoteId: string): Promise<string> {
  return unwrap(await db.rpc("accept_quote", { p_quote_id: quoteId }));
}
