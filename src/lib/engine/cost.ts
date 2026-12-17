import type { WorkloadLine, ModelPrice } from "./types";

export function monthlyCost(
  line: Pick<WorkloadLine, "requestsPerMonth" | "inputTokens" | "outputTokens">,
  price: Pick<ModelPrice, "inputPer1M" | "outputPer1M">
): number {
  const inputM = (line.requestsPerMonth * line.inputTokens) / 1_000_000;
  const outputM = (line.requestsPerMonth * line.outputTokens) / 1_000_000;
  return inputM * price.inputPer1M + outputM * price.outputPer1M;
}