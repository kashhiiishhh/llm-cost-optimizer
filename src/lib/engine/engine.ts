import { monthlyCost } from "./cost";
import type { ModelPrice, QualityNeed, TaskType, WorkloadLine } from "./types";

// 0 = not suitable for this task, 1 = small/cheap, 2 = strong mid-tier, 3 = frontier
export type Tier = 0 | 1 | 2 | 3;
export type TierMap = Record<TaskType, Record<string, Tier>>;

export const COMMITTED_DISCOUNT = 0.2; // Meterline's flat 20% off list price
export const CACHE_WRITE_FRACTION = 0.05; // assumed share of cached tokens that are cache writes

// Share of requests assumed "easy" enough to send to the small model.
// Document your reasoning for each number in README Decisions or MODEL_TIERS.md.
export const ROUTING_SHARE: Record<TaskType, number> = {
  chat: 0.5,
  extraction: 0.8,
  summarisation: 0.6,
  code: 0.3,
  rag: 0.5,
  agentic: 0.2,
};

const MIN_TIER: Record<QualityNeed, Tier> = {
  frontier: 3,
  good_enough: 2,
  cheapest: 1,
};

interface Part {
  price: ModelPrice;
  share: number;
}
interface Levers {
  cache?: boolean;
  batch?: boolean;
}

export const modelKey = (p: Pick<ModelPrice, "provider" | "model">) =>
  `${p.provider}/${p.model}`;

function partCost(line: WorkloadLine, part: Part, levers: Levers): number {
  const { price, share } = part;
  const requests = line.requestsPerMonth * share;
  let inputPerReq = (line.inputTokens * price.inputPer1M) / 1e6;

  if (levers.cache && price.cacheReadPer1M !== undefined) {
    const cached = line.inputTokens * line.cachedPrefixShare;
    const rest = line.inputTokens - cached;
    const write = price.cacheWritePer1M ?? price.inputPer1M;
    inputPerReq =
      (rest * price.inputPer1M +
        cached * (1 - CACHE_WRITE_FRACTION) * price.cacheReadPer1M +
        cached * CACHE_WRITE_FRACTION * write) /
      1e6;
  }

  const outputPerReq = (line.outputTokens * price.outputPer1M) / 1e6;
  let cost = requests * (inputPerReq + outputPerReq);

  if (levers.batch && price.batchDiscount) {
    const b = line.batchableShare;
    cost = cost * (1 - b) + cost * b * (1 - price.batchDiscount);
  }
  return cost;
}

const sumParts = (line: WorkloadLine, parts: Part[], levers: Levers) =>
  parts.reduce((total, p) => total + partCost(line, p, levers), 0);

export interface ModelOption {
  price: ModelPrice;
  monthlyCost: number;
  tier: Tier;
}

export interface LineResult {
  lineId: string;
  baseline: number;
  final: number;
  savings: {
    downgrade: number;
    routing: number;
    caching: number;
    batch: number;
    committed: number;
  };
  recommendedModel: ModelPrice;
  routedTo?: ModelPrice;
  routingShare: number;
  options: ModelOption[]; // eligible models, cheapest first
}

export function analyseLine(
  line: WorkloadLine,
  prices: ModelPrice[],
  tiers: TierMap
): LineResult {
  const current = prices.find(
    (p) => p.provider === line.provider && p.model === line.model
  );
  if (!current) throw new Error(`Unknown model: ${line.provider}/${line.model}`);

  const tierOf = (p: ModelPrice): Tier => tiers[line.task][modelKey(p)] ?? 0;
  const baseline = monthlyCost(line, current);

  // Step 1: downgrade to the cheapest model that meets the quality need
  const options: ModelOption[] = prices
    .filter((p) => tierOf(p) >= MIN_TIER[line.quality])
    .map((p) => ({ price: p, monthlyCost: monthlyCost(line, p), tier: tierOf(p) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const best = options[0];
  const main = best && best.monthlyCost < baseline ? best.price : current;

  // Step 2: route an assumed share of easy requests to the cheapest usable model
  const small = prices
    .filter((p) => tierOf(p) >= 1)
    .sort((a, b) => monthlyCost(line, a) - monthlyCost(line, b))[0];
  const share = ROUTING_SHARE[line.task];
  const canRoute =
    small !== undefined &&
    modelKey(small) !== modelKey(main) &&
    monthlyCost(line, small) < monthlyCost(line, main);

  const parts: Part[] = canRoute
    ? [
        { price: main, share: 1 - share },
        { price: small, share },
      ]
    : [{ price: main, share: 1 }];

  // Steps 3 to 5 run on the recommended models only
  const c1 = partCost(line, { price: main, share: 1 }, {});
  const c2 = sumParts(line, parts, {});
  const c3 = sumParts(line, parts, { cache: true });
  const c4 = sumParts(line, parts, { cache: true, batch: true });
  const c5 = c4 * (1 - COMMITTED_DISCOUNT);

  return {
    lineId: line.id,
    baseline,
    final: c5,
    savings: {
      downgrade: baseline - c1,
      routing: c1 - c2,
      caching: c2 - c3,
      batch: c3 - c4,
      committed: c4 - c5,
    },
    recommendedModel: main,
    routedTo: canRoute ? small : undefined,
    routingShare: canRoute ? share : 0,
    options,
  };
}

export function analyseWorkload(
  lines: WorkloadLine[],
  prices: ModelPrice[],
  tiers: TierMap
) {
  const results = lines.map((l) => analyseLine(l, prices, tiers));
  const baseline = results.reduce((s, r) => s + r.baseline, 0);
  const final = results.reduce((s, r) => s + r.final, 0);
  const leverTotals = {
    downgrade: results.reduce((s, r) => s + r.savings.downgrade, 0),
    routing: results.reduce((s, r) => s + r.savings.routing, 0),
    caching: results.reduce((s, r) => s + r.savings.caching, 0),
    batch: results.reduce((s, r) => s + r.savings.batch, 0),
    committed: results.reduce((s, r) => s + r.savings.committed, 0),
  };
  return {
    results,
    baseline,
    final,
    monthlySavings: baseline - final,
    annualSavings: (baseline - final) * 12,
    leverTotals,
  };
}