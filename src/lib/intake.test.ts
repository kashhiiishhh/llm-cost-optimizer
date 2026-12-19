import { describe, it, expect } from "vitest";
import { parseIntake } from "./intake";

const line = {
  provider: "anthropic",
  model: "claude-haiku-5-5",
  requestsPerMonth: 200000,
  inputTokens: 400,
  outputTokens: 20,
  task: "extraction",
  quality: "cheapest",
  cachedPrefixShare: 0.5,
  batchableShare: 1,
  inferred: ["inputTokens", "outputTokens"],
};

describe("parseIntake", () => {
  it("accepts valid JSON, even wrapped in code fences", () => {
    const r = parseIntake("```json\n" + JSON.stringify({ lines: [line] }) + "\n```");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.lines[0].model).toBe("claude-haiku-5-5");
  });

  it("rejects text that is not JSON", () => {
    const r = parseIntake("Sure! Here is your workload: 40k chats a month.");
    expect(r).toEqual({ ok: false, reason: "not_json" });
  });

  it("rejects values outside the allowed range", () => {
    const r = parseIntake(JSON.stringify({ lines: [{ ...line, cachedPrefixShare: 1.5 }] }));
    expect(r).toEqual({ ok: false, reason: "schema" });
  });

  it("replaces an unknown model and marks it as inferred", () => {
    const r = parseIntake(JSON.stringify({ lines: [{ ...line, model: "gpt-4-turbo" }] }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0].model).not.toBe("gpt-4-turbo");
      expect(r.lines[0].inferred).toContain("model");
    }
  });
});