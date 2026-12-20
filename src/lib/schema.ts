import { z } from "zod";
import type { WorkloadLine } from "./engine/types";

export const TASKS = ["chat", "extraction", "summarisation", "code", "rag", "agentic"] as const;
export const QUALITY = ["frontier", "good_enough", "cheapest"] as const;

export const lineSchema = z.object({
  id: z.string().max(64),
  provider: z.string().min(1).max(100),
  model: z.string().min(1).max(100),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  inputTokens: z.number().min(0).max(2_000_000),
  outputTokens: z.number().min(0).max(2_000_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const intakeLineSchema = lineSchema
  .omit({ id: true })
  .extend({ inferred: z.array(z.string()).default([]) });

export const intakeSchema = z.object({
  lines: z.array(intakeLineSchema).min(1).max(6),
});

export type IntakeResponse =
  | { ok: true; lines: (WorkloadLine & { inferred: string[] })[] }
  | { ok: false; message: string };