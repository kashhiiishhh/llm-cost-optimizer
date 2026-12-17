import { describe, it, expect } from "vitest";
import { monthlyCost } from "./cost";

describe("monthlyCost", () => {
  it("matches a hand-calculated value", () => {
    // 1M input tokens x $3 = $3; 0.5M output tokens x $15 = $7.50
    const cost = monthlyCost(
      { requestsPerMonth: 1000, inputTokens: 1000, outputTokens: 500 },
      { inputPer1M: 3, outputPer1M: 15 }
    );
    expect(cost).toBeCloseTo(10.5);
  });

  it("returns 0 when there are no requests", () => {
    const cost = monthlyCost(
      { requestsPerMonth: 0, inputTokens: 1000, outputTokens: 500 },
      { inputPer1M: 3, outputPer1M: 15 }
    );
    expect(cost).toBe(0);
  });
});