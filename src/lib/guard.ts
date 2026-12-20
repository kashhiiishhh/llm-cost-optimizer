import { createHash } from "node:crypto";
import { db } from "./supabase";

function clientKey(req: Request): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return createHash("sha256")
    .update(ip + (process.env.IP_SALT ?? ""))
    .digest("hex")
    .slice(0, 32);
}

/** True if this IP is still under `max` hits in the window. Denies on any error. */
export async function allow(
  req: Request,
  bucket: string,
  max: number,
  windowSeconds: number
): Promise<boolean> {
  try {
    const { data, error } = await db().rpc("hit_rate_limit", {
      p_key: `${bucket}:${clientKey(req)}`,
      p_max: max,
      p_window_seconds: windowSeconds,
    });
    if (error) console.error("[guard] rate limit rpc failed:", error.message);
    return !error && data === true;
  } catch (e) {
    console.error("[guard] rate limit threw:", e instanceof Error ? e.message : e);
    return false;
  }
}

/** True if today's total LLM calls are still under the cap. Denies on any error. */
export async function withinDailyCap(max: number): Promise<boolean> {
  try {
    const { data, error } = await db().rpc("bump_llm_calls", { p_max: max });
    if (error) console.error("[guard] daily cap rpc failed:", error.message);
    return !error && data === true;
  } catch (e) {
    console.error("[guard] daily cap threw:", e instanceof Error ? e.message : e);
    return false;
  }
}