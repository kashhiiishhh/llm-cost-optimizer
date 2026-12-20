import { describe, it, expect } from "vitest";
import { analyseLine, type TierMap } from "./engine";
import type { ModelPrice, WorkloadLine } from "./types";

const mk = (
  model: string,
  inputPer1M: number,
  outputPer1M: number,
  extra: Partial<ModelPrice> = {}
): ModelPrice => ({
  provider: "test",
  model,
  inputPer1M,
  outputPer1M,
  sourceUrl: "https://example.com",
  checkedOn: "2026-12-18",
  ...extra,
});

const big = mk("big", 10, 30, { cacheReadPer1M: 1, batchDiscount: 0.5 });
const mid = mk("mid", 3, 15, { cacheReadPer1M: 0.3, batchDiscount: 0.5 });
const small = mk("small", 0.2, 0.8);
const prices = [big, mid, small];

const tiers: TierMap = {
  chat: { "test/big": 3, "test/mid": 2, "test/small": 1 },
  extraction: { "test/big": 3, "test/mid": 2, "test/small": 0 },
  summarisation: {},
  code: {},
  rag: {},
  agentic: {},
};

const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "l1",
  provider: "test",
  model: "mid",
  requestsPerMonth: 1000,
  inputTokens: 1000,
  outputTokens: 500,
  task: "extraction",
  quality: "good_enough",
  cachedPrefixShare: 0,
  batchableShare: 0,
  ...o,
});

describe("analyseLine", () => {
  it("downgrades to the cheapest model that meets the quality tier", () => {
    const r = analyseLine(
      line({ model: "big", task: "chat", quality: "good_enough" }),
      prices,
      tiers
    );
    expect(r.recommendedModel.model).toBe("mid");
  });

  it("never downgrades below frontier when quality is frontier", () => {
    const r = analyseLine(
      line({ model: "big", task: "chat", quality: "frontier" }),
      prices,
      tiers
    );
    expect(r.recommendedModel.model).toBe("big");
    expect(r.savings.downgrade).toBeCloseTo(0);
  });

  it("calculates caching savings by hand on the current model", () => {
    // per request: (200*3 + 800*0.95*0.3 + 800*0.05*3) / 1e6 = 0.000948
    // saving per request = 0.003 - 0.000948; x 1000 requests = 2.052
    const r = analyseLine(line({ cachedPrefixShare: 0.8 }), prices, tiers);
    expect(r.savings.caching).toBeCloseTo(2.052, 3);
  });

  it("does not count caching savings on a model we replaced", () => {
    // big has cache pricing, but we recommend small, which has none
    const r = analyseLine(
      line({
        model: "big",
        task: "chat",
        quality: "cheapest",
        cachedPrefixShare: 0.8,
      }),
      prices,
      tiers
    );
    expect(r.recommendedModel.model).toBe("small");
    expect(r.savings.caching).toBe(0);
    expect(r.savings.downgrade).toBeCloseTo(24.4, 3);
  });

  it("applies batch savings only to the batchable share", () => {
    // cost 10.5; half batchable at 50% off => 10.5 * 0.5 * 0.5 = 2.625
    const r = analyseLine(line({ batchableShare: 0.5 }), prices, tiers);
    expect(r.savings.batch).toBeCloseTo(2.625, 3);
  });

  it("routes the assumed share of easy chat requests to the small model", () => {
    // mid: 10.5, small: 0.6; 50% split => 5.25 + 0.3 = 5.55; saving 4.95
    const r = analyseLine(line({ task: "chat" }), prices, tiers);
    expect(r.routedTo?.model).toBe("small");
    expect(r.savings.routing).toBeCloseTo(4.95, 3);
  });

  it("applies the 20% committed discount only to what is left", () => {
    const r = analyseLine(line({ batchableShare: 0.5 }), prices, tiers);
    const s = r.savings;
    const before = r.baseline - (s.downgrade + s.routing + s.caching + s.batch);
    expect(s.committed).toBeCloseTo(before * 0.2, 6);
  });

  it("lever savings add up exactly to total savings (no double counting)", () => {
    const r = analyseLine(
      line({
        model: "big",
        task: "chat",
        quality: "good_enough",
        cachedPrefixShare: 0.8,
        batchableShare: 0.5,
      }),
      prices,
      tiers
    );
    const total = Object.values(r.savings).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(r.baseline - r.final, 6);
    Object.values(r.savings).forEach((v) => expect(v).toBeGreaterThanOrEqual(0));
  });
});