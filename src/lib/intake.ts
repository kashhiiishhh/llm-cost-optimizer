import { intakeSchema } from "./schema";
import { PRICES } from "./engine/prices";
import { modelKey } from "./engine/engine";
import type { WorkloadLine } from "./engine/types";

export type IntakeLine = WorkloadLine & { inferred: string[] };
export type ParseResult =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; reason: "not_json" | "schema" };

const KNOWN = new Set(PRICES.map(modelKey));
export const FALLBACK = { provider: "openai", model: "gpt-6.2-sol" };

export function parseIntake(raw: string): ParseResult {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  let json: unknown;
  try {
    json = JSON.parse(cleaned);
  } catch {
    return { ok: false, reason: "not_json" };
  }
  const parsed = intakeSchema.safeParse(json);
  if (!parsed.success) return { ok: false, reason: "schema" };

  const lines = parsed.data.lines.map((l) => {
    const known = KNOWN.has(`${l.provider}/${l.model}`);
    const inferred =
      known || l.inferred.includes("model") ? l.inferred : [...l.inferred, "model"];
    return {
      ...l,
      provider: known ? l.provider : FALLBACK.provider,
      model: known ? l.model : FALLBACK.model,
      inferred,
      id: crypto.randomUUID(),
    };
  });
  return { ok: true, lines };
}