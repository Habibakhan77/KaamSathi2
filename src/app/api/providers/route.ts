import { z } from "zod";
import { readBody, route } from "@/lib/api/route";
import {
  AppError,
  getMyLatestVerification,
  getProvider,
  listApprovedProviders,
  listFeaturedProviders,
  requireUser,
  reviewVerification,
  submitVerification,
  unwrap,
} from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/**
 * GET /api/providers?id=…            one provider
 * GET /api/providers?featured=3      homepage featured providers
 * GET /api/providers?category=&area= approved providers (filters optional)
 */
export const GET = route(async ({ db, params }) => {
  const id = params.get("id");
  if (id) {
    if (!z.string().uuid().safeParse(id).success) throw new AppError("Provider not found.", 404);
    const provider = await getProvider(db, id);
    if (!provider) throw new AppError("Provider not found.", 404);
    return provider;
  }

  const featured = params.get("featured");
  if (featured) {
    const limit = Math.min(Math.max(Number(featured) || 3, 1), 12);
    return listFeaturedProviders(db, limit);
  }

  return listApprovedProviders(db, {
    category: params.get("category"),
    area: params.get("area"),
  });
});

const verificationSchema = z.object({
  action: z.literal("submit_verification"),
  cnicNumber: z
    .string()
    .trim()
    .regex(/^\d{5}-\d{7}-\d$/, "Enter the CNIC as 12345-1234567-1."),
  cnicFrontUrl: z.string().max(300).nullish(),
  cnicBackUrl: z.string().max(300).nullish(),
  skillProofUrl: z.string().max(300).nullish(),
});

/** Provider submits verification documents. */
export const POST = route(async ({ db, req }) => {
  const body = await readBody(req, verificationSchema);
  const me = await requireUser(db, "provider");
  if (!me.provider) throw new AppError("Only provider accounts can submit verification.", 403);

  await submitVerification(db, {
    cnicNumber: body.cnicNumber,
    cnicFrontPath: body.cnicFrontUrl,
    cnicBackPath: body.cnicBackUrl,
    skillProofPath: body.skillProofUrl,
  });
  return getMyLatestVerification(db, me.provider.id, me.provider.displayName);
}, 201);

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("review_verification"),
    requestId: z.string().uuid(),
    status: z.enum(["approved", "rejected"]),
    adminNotes: z.string().max(1000).optional(),
  }),
  z.object({
    action: z.literal("update_subscription"),
    subscriptionTier: z.enum(["basic", "pro", "elite"]),
  }),
]);

/** Admin reviews verification; provider changes subscription tier. */
export const PATCH = route(async ({ db, req }) => {
  const body = await readBody(req, patchSchema);

  if (body.action === "review_verification") {
    await requireUser(db, "admin");
    await reviewVerification(db, body.requestId, body.status, body.adminNotes);
    return { ok: true };
  }

  const me = await requireUser(db, "provider");
  unwrap(await db.rpc("set_subscription_tier", { p_tier: body.subscriptionTier }));
  return getProvider(db, me.user.id);
});
