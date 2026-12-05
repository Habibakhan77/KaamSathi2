import { z } from "zod";
import { readBody, route } from "@/lib/api/route";
import { AppError, getCurrentUser } from "@/lib/supabase/queries";

const loginSchema = z.object({
  action: z.literal("login"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const registerSchema = z.object({
  action: z.literal("register"),
  role: z.enum(["customer", "provider"]).default("customer"),
  fullName: z.string().trim().min(2, "Enter your full name.").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  phone: z.string().trim().min(7, "Enter your mobile number.").max(20),
  city: z.string().trim().max(60).default(""),
  password: z.string().min(6, "Password must be at least 6 characters.").max(72),
});

const logoutSchema = z.object({ action: z.literal("logout") });

const bodySchema = z.discriminatedUnion("action", [loginSchema, registerSchema, logoutSchema]);

export const POST = route(async ({ db, req }) => {
  const body = await readBody(req, bodySchema);

  if (body.action === "logout") {
    await db.auth.signOut();
    return { ok: true };
  }

  if (body.action === "login") {
    const { error } = await db.auth.signInWithPassword({ email: body.email, password: body.password });
    if (error) {
      const unconfirmed = /confirm/i.test(error.message);
      throw new AppError(
        unconfirmed
          ? "Please confirm your email address first (check your inbox)."
          : "Incorrect email or password.",
        401
      );
    }
    const me = await getCurrentUser(db);
    if (!me) throw new AppError("Your account profile could not be loaded.", 500);
    if (!me.user.isActive) {
      await db.auth.signOut();
      throw new AppError("This account has been suspended. Please contact support.", 403);
    }
    return { success: true, user: me.user, providerProfile: me.provider };
  }

  // register
  const { data, error } = await db.auth.signUp({
    email: body.email,
    password: body.password,
    options: {
      data: { role: body.role, full_name: body.fullName, phone: body.phone, city: body.city },
      emailRedirectTo: process.env.NEXT_PUBLIC_APP_URL
        ? `${process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/login`
        : undefined,
    },
  });
  if (error) {
    const exists = /already|registered|exists/i.test(error.message);
    throw new AppError(
      exists ? "An account with this email already exists." : error.message,
      exists ? 409 : 400
    );
  }

  // When "Confirm email" is on in Supabase Auth, there is no session yet.
  if (!data.session) {
    return { success: true, needsConfirmation: true };
  }

  const me = await getCurrentUser(db);
  return { success: true, user: me?.user ?? null, providerProfile: me?.provider ?? null };
});
