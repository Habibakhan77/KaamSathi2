import type { PostgrestError, SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../database.types";

export type DbClient = SupabaseClient<Database>;

/** An error whose message is safe to show to the user, with an HTTP status. */
export class AppError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
    this.name = "AppError";
  }
}

// Postgres error codes raised by the RPCs in supabase/migrations/…_functions.sql
const STATUS_BY_CODE: Record<string, number> = {
  "28000": 401, // not logged in
  "42501": 403, // not allowed
  P0002: 404, // not found
  "22023": 400, // invalid input
  "23505": 409, // duplicate
  "23514": 400, // check constraint
  "22P02": 400, // malformed uuid etc.
};

/** Turns a PostgREST error into an AppError the API can return. */
export function toAppError(error: PostgrestError): AppError {
  const status = STATUS_BY_CODE[error.code] ?? 500;
  // RPC exceptions carry a user-facing message; anything else is internal.
  const message = status === 500 ? "Something went wrong. Please try again." : error.message;
  if (status === 500) console.error("Supabase error:", error);
  return new AppError(message, status);
}

type Result<T> = { data: T | null; error: PostgrestError | null };

/**
 * Unwraps `{ data, error }` for list reads and RPCs, throwing an AppError on
 * failure. On success PostgREST always returns data for these calls.
 */
export function unwrap<T>(result: Result<T>): T {
  if (result.error) throw toAppError(result.error);
  return result.data as T;
}

/** For `.maybeSingle()` reads: the row, or null when there is none. */
export function unwrapMaybe<T>(result: Result<T>): NonNullable<T> | null {
  if (result.error) throw toAppError(result.error);
  return (result.data ?? null) as NonNullable<T> | null;
}

/** For single-row reads where "no row" is a 404. */
export function unwrapOne<T>(result: Result<T>, what: string): NonNullable<T> {
  const data = unwrapMaybe(result);
  if (data === null) throw new AppError(`${what} not found.`, 404);
  return data;
}
