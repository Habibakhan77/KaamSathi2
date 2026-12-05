import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodTypeAny, type z } from "zod";
import { createSupabaseServerClient, type SupabaseServerClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/supabase/queries";

interface Context {
  db: SupabaseServerClient;
  req: NextRequest;
  params: URLSearchParams;
}

/**
 * Wraps a Route Handler: creates a per-request Supabase client acting as the
 * logged-in user, and turns thrown errors into JSON `{ error }` responses.
 */
export function route(handler: (ctx: Context) => Promise<unknown>, successStatus = 200) {
  return async (req: NextRequest) => {
    try {
      const db = createSupabaseServerClient();
      const data = await handler({ db, req, params: new URL(req.url).searchParams });
      return NextResponse.json(data ?? { ok: true }, { status: successStatus });
    } catch (error) {
      if (error instanceof AppError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      if (error instanceof ZodError) {
        const first = error.issues[0];
        return NextResponse.json(
          { error: first ? `${first.path.join(".") || "input"}: ${first.message}` : "Invalid input." },
          { status: 400 }
        );
      }
      console.error("API error:", error);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

/** Parses and validates a JSON body. */
export async function readBody<S extends ZodTypeAny>(req: NextRequest, schema: S): Promise<z.infer<S>> {
  const json = await req.json().catch(() => {
    throw new AppError("Request body must be JSON.", 400);
  });
  return schema.parse(json);
}
