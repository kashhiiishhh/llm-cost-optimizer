import { createClient } from "@supabase/supabase-js";

export function db() {
  const raw = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!raw || !key) throw new Error("Supabase is not configured");
  const url = new URL(raw.trim()).origin; // drops any path such as /rest/v1/
  return createClient(url, key.trim(), { auth: { persistSession: false } });
}