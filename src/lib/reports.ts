import { cache } from "react";
import { randomBytes } from "node:crypto";
import { db } from "./supabase";
import { analyseWorkload } from "./engine/engine";
import { PRICES } from "./engine/prices";
import { MODEL_TIERS } from "./engine/tiers";
import type { WorkloadLine } from "./engine/types";

export type WorkloadAnalysis = ReturnType<typeof analyseWorkload>;

export interface StoredReport {
  id: string;
  lines: WorkloadLine[];
  analysis: WorkloadAnalysis;
  baseline: number;
  final: number;
  annual_savings: number;
}

const ID_PATTERN = /^[A-Za-z0-9_-]{6,24}$/;

// The server recomputes everything. It never trusts numbers sent by the browser.
export async function createReport(lines: WorkloadLine[]): Promise<string> {
  const analysis = analyseWorkload(lines, PRICES, MODEL_TIERS);
  const id = randomBytes(8).toString("base64url");
  const { error } = await db().from("reports").insert({
    id,
    lines,
    analysis,
    baseline: analysis.baseline,
    final: analysis.final,
    annual_savings: analysis.annualSavings,
  });
  if (error) throw new Error(error.message);
  return id;
}

export const getReport = cache(async (id: string): Promise<StoredReport | null> => {
  if (!ID_PATTERN.test(id)) return null;
  const { data, error } = await db()
    .from("reports")
    .select("id, lines, analysis, baseline, final, annual_savings")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return data as StoredReport;
});

export async function reportExists(id: string): Promise<boolean> {
  if (!ID_PATTERN.test(id)) return false;
  const { data } = await db().from("reports").select("id").eq("id", id).maybeSingle();
  return Boolean(data);
}