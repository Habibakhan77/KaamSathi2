import type { ProviderProfile, UserProfile, UserRole } from "../../types";
import { AppError, type DbClient, unwrapMaybe } from "./core";
import { areaNames } from "./catalog";
import { toUserProfile } from "./mappers";
import { getProvider } from "./providers";

export interface CurrentUser {
  user: UserProfile;
  provider: ProviderProfile | null;
}

/** The logged-in user's profile (and provider row), or null when logged out. */
export async function getCurrentUser(db: DbClient): Promise<CurrentUser | null> {
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) return null;

  const [profileResult, names] = await Promise.all([
    db.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    areaNames(db),
  ]);
  const row = unwrapMaybe(profileResult);
  if (!row) return null;

  const provider = row.role === "provider" ? await getProvider(db, row.id) : null;
  const areaName = row.area_id ? names.get(row.area_id) ?? null : null;
  return { user: toUserProfile(row, areaName), provider };
}

/** Like getCurrentUser, but throws 401/403 when logged out or the wrong role. */
export async function requireUser(db: DbClient, role?: UserRole): Promise<CurrentUser> {
  const me = await getCurrentUser(db);
  if (!me) throw new AppError("Please log in to continue.", 401);
  if (!me.user.isActive) throw new AppError("This account has been suspended.", 403);
  if (role && me.user.role !== role && me.user.role !== "admin") {
    throw new AppError(`This page is for ${role} accounts.`, 403);
  }
  return me;
}
