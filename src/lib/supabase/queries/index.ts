/**
 * Typed queries over Supabase. Every function takes a client, so the same code
 * runs with the server client (Route Handlers) or the browser client.
 * Access control is enforced by RLS and the RPCs in supabase/migrations.
 */
export * from "./core";
export * from "./catalog";
export * from "./providers";
export * from "./services";
export * from "./me";
export * from "./jobs";
export * from "./quotes";
export * from "./bookings";
export * from "./verification";
export * from "./admin";
