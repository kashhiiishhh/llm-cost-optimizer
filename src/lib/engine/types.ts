export type TaskType =
  | "chat" | "extraction" | "summarisation" | "code" | "rag" | "agentic";
export type QualityNeed = "frontier" | "good_enough" | "cheapest";

export interface WorkloadLine {
  id: string;
  provider: string;
  model: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityNeed;
  cachedPrefixShare: number; // 0..1
  batchableShare: number; // 0..1
}

export interface ModelPrice {
  provider: string;
  model: string;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M?: number;
  cacheWritePer1M?: number;
  batchDiscount?: number; // fraction off, e.g. 0.5
  sourceUrl: string;
  checkedOn: string;
}