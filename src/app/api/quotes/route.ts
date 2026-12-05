import { z } from "zod";
import { readBody, route } from "@/lib/api/route";
import { listQuotesAwaitingDecision, requireUser, submitQuote } from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/** Pending quotes on the logged-in customer's open jobs. */
export const GET = route(async ({ db }) => {
  const me = await requireUser(db, "customer");
  return listQuotesAwaitingDecision(db, me.user.id);
});

const quoteSchema = z.object({
  jobId: z.string().uuid("This job link is invalid."),
  duration: z.string().trim().min(1, "Enter the estimated duration.").max(60),
  breakdown: z
    .array(
      z.object({
        item: z.string().trim().min(1, "Every cost line needs a description.").max(200),
        cost: z.coerce.number().min(0, "Costs cannot be negative.").max(10_000_000),
      })
    )
    .min(1, "Add at least one cost line.")
    .max(20),
  note: z.string().trim().max(1000).default(""),
});

/** Provider sends (or revises) a quote. */
export const POST = route(async ({ db, req }) => {
  const body = await readBody(req, quoteSchema);
  await requireUser(db, "provider");
  const id = await submitQuote(db, body);
  return { id };
}, 201);
