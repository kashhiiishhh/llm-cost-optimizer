"use client";

import { PRICES } from "@/lib/engine/prices";
import { QUALITY, TASKS } from "@/lib/schema";
import type { WorkloadLine } from "@/lib/engine/types";

const PROVIDERS = Array.from(new Set(PRICES.map((p) => p.provider)));
const TASK_LABEL: Record<string, string> = {
  chat: "Chat",
  extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};
const QUALITY_LABEL: Record<string, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};
const box =
  "mt-1 w-full rounded border border-gray-400 bg-white px-2 py-1.5 text-sm text-gray-900";
const lab = "text-sm font-medium text-gray-800";

interface Props {
  line: WorkloadLine;
  index: number;
  inferred: string[];
  onChange: (line: WorkloadLine) => void;
  onRemove: () => void;
  canRemove: boolean;
}

export default function LineEditor({ line, index, inferred, onChange, onRemove, canRemove }: Props) {
  const models = PRICES.filter((p) => p.provider === line.provider);
  const update = (patch: Partial<WorkloadLine>) => onChange({ ...line, ...patch });
  const num = (v: string) => (v === "" ? 0 : Math.max(0, Number(v)));
  const frac = (v: string) => Math.min(100, num(v)) / 100;
  const id = (name: string) => `${line.id}-${name}`;
  const badge = (name: string) =>
    inferred.includes(name) ? (
      <span className="ml-1 rounded bg-amber-100 px-1 text-xs text-amber-900">inferred</span>
    ) : null;

  return (
    <fieldset className="rounded-lg border border-gray-300 bg-white p-4">
      <legend className="px-2 text-sm font-semibold text-gray-900">
        Workload line {index + 1}
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={id("provider")} className={lab}>Provider{badge("provider")}</label>
          <select
            id={id("provider")}
            className={box}
            value={line.provider}
            onChange={(e) => {
              const first = PRICES.find((p) => p.provider === e.target.value);
              update({ provider: e.target.value, model: first?.model ?? line.model });
            }}
          >
            {PROVIDERS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("model")} className={lab}>Model{badge("model")}</label>
          <select
            id={id("model")}
            className={box}
            value={line.model}
            onChange={(e) => update({ model: e.target.value })}
          >
            {models.map((m) => (
              <option key={m.model} value={m.model}>{m.model}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("req")} className={lab}>Requests per month{badge("requestsPerMonth")}</label>
          <input id={id("req")} type="number" min={0} className={box}
            value={line.requestsPerMonth}
            onChange={(e) => update({ requestsPerMonth: num(e.target.value) })} />
        </div>
        <div>
          <label htmlFor={id("task")} className={lab}>Task type{badge("task")}</label>
          <select id={id("task")} className={box} value={line.task}
            onChange={(e) => update({ task: e.target.value as WorkloadLine["task"] })}>
            {TASKS.map((t) => (
              <option key={t} value={t}>{TASK_LABEL[t]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={id("in")} className={lab}>Avg input tokens per request{badge("inputTokens")}</label>
          <input id={id("in")} type="number" min={0} className={box}
            value={line.inputTokens}
            onChange={(e) => update({ inputTokens: num(e.target.value) })} />
        </div>
        <div>
          <label htmlFor={id("out")} className={lab}>Avg output tokens per request{badge("outputTokens")}</label>
          <input id={id("out")} type="number" min={0} className={box}
            value={line.outputTokens}
            onChange={(e) => update({ outputTokens: num(e.target.value) })} />
        </div>
        <div>
          <label htmlFor={id("quality")} className={lab}>Quality requirement{badge("quality")}</label>
          <select id={id("quality")} className={box} value={line.quality}
            onChange={(e) => update({ quality: e.target.value as WorkloadLine["quality"] })}>
            {QUALITY.map((q) => (
              <option key={q} value={q}>{QUALITY_LABEL[q]}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={id("cache")} className={lab}>Repeated prefix %{badge("cachedPrefixShare")}</label>
            <input id={id("cache")} type="number" min={0} max={100} className={box}
              value={Math.round(line.cachedPrefixShare * 100)}
              onChange={(e) => update({ cachedPrefixShare: frac(e.target.value) })} />
          </div>
          <div>
            <label htmlFor={id("batch")} className={lab}>Can wait 24h %{badge("batchableShare")}</label>
            <input id={id("batch")} type="number" min={0} max={100} className={box}
              value={Math.round(line.batchableShare * 100)}
              onChange={(e) => update({ batchableShare: frac(e.target.value) })} />
          </div>
        </div>
      </div>
      {canRemove && (
        <button type="button" onClick={onRemove}
          className="mt-3 text-sm text-red-700 underline">
          Remove this line
        </button>
      )}
    </fieldset>
  );
}