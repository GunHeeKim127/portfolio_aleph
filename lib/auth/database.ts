import "server-only";
import { createClient } from "@supabase/supabase-js";

export function authDB() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase server environment is missing");
  if (key.startsWith("sb_publishable_")) {
    throw new Error("SUPABASE_SECRET_KEY must be a server-only secret key");
  }
  if (new URL(url).protocol !== "https:") throw new Error("Supabase requires HTTPS");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

export function databaseError(error: unknown) {
  if (error) throw new Error("Authentication database operation failed");
}
