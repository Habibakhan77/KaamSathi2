import { route } from "@/lib/api/route";
import { getCatalog } from "@/lib/supabase/queries";

export const dynamic = "force-dynamic";

/** Categories (with verified-provider counts), areas and subscription plans. */
export const GET = route(async ({ db }) => getCatalog(db));
