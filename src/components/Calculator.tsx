"use client";
import ShareAndSave from "./ShareAndSave";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import LineEditor from "./LineEditor";
import Results from "./Results";
import { analyseWorkload } from "@/lib/engine/engine";
import { PRICES } from "@/lib/engine/prices";
import { MODEL_TIERS } from "@/lib/engine/tiers";
import { lineSchema, type IntakeResponse } from "@/lib/schema";
import type { WorkloadLine } from "@/lib/engine/types";

const LINES_KEY = "llm-cost-optimizer:lines:v1";
const TEXT_KEY = "llm-cost-optimizer:text:v1";
const MAX_CHARS = 1500;

function newLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    provider: "openai",
    model: "gpt-6.2-sol",
    requestsPerMonth: 10000,
    inputTokens: 1000,
    outputTokens: 300,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0,
    batchableShare: 0,
  };
}

function loadLines(): WorkloadLine[] {
  try {
    const raw = window.localStorage.getItem(LINES_KEY);
    if (raw) {
      const parsed = z.array(lineSchema).min(1).safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    }
  } catch {
    // ignore corrupt or unavailable storage
  }
  return [newLine()];
}

function loadText(): string {
  try {
    return window.localStorage.getItem(TEXT_KEY) ?? "";
  } catch {
    return "";
  }
}

export default function Calculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadLines);
  const [text, setText] = useState<string>(loadText);
  const [inferred, setInferred] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [calculated, setCalculated] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(LINES_KEY, JSON.stringify(lines));
      window.localStorage.setItem(TEXT_KEY, text);
    } catch {
      // storage unavailable, the form still works
    }
  }, [lines, text]);

  const analysis = useMemo(() => {
    if (!calculated) return null;
    try {
      return analyseWorkload(lines, PRICES, MODEL_TIERS);
    } catch {
      return null;
    }
  }, [calculated, lines]);

  async function extract() {
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await res.json()) as IntakeResponse;
      if (!data.ok) {
        setMessage(data.message);
        return;
      }
      setLines(
        data.lines.map((l) => ({
          id: l.id,
          provider: l.provider,
          model: l.model,
          requestsPerMonth: l.requestsPerMonth,
          inputTokens: l.inputTokens,
          outputTokens: l.outputTokens,
          task: l.task,
          quality: l.quality,
          cachedPrefixShare: l.cachedPrefixShare,
          batchableShare: l.batchableShare,
        }))
      );
      setInferred(Object.fromEntries(data.lines.map((l) => [l.id, l.inferred])));
      setCalculated(false);
      setMessage(
        "Check the values below. Highlighted fields were guessed. Edit anything, then press Calculate."
      );
    } catch {
      setMessage("Could not reach the AI helper. Please fill in the form below.");
    } finally {
      setBusy(false);
    }
  }

  const updateLine = (i: number, next: WorkloadLine) =>
    setLines((prev) => prev.map((l, idx) => (idx === i ? next : l)));

  return (
    <div className="mt-8 space-y-6">
      <div>
        <label htmlFor="describe" className="block font-medium text-gray-900">
          Describe your workload in your own words (optional)
        </label>
        <textarea
          id="describe"
          rows={4}
          maxLength={MAX_CHARS}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
          className="mt-1 w-full rounded border border-gray-400 bg-white p-2 text-sm text-gray-900"
        />
        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={extract}
            disabled={busy || text.trim() === ""}
            className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Reading…" : "Fill in the form for me"}
          </button>
          <span className="text-xs text-gray-700">{text.length}/{MAX_CHARS}</span>
        </div>
        <p role="status" className="mt-2 text-sm text-gray-800">{message}</p>
      </div>

      <div className="space-y-4">
        {lines.map((line, i) => (
          <LineEditor
            key={line.id}
            line={line}
            index={i}
            inferred={inferred[line.id] ?? []}
            onChange={(next) => updateLine(i, next)}
            onRemove={() => setLines((prev) => prev.filter((_, idx) => idx !== i))}
            canRemove={lines.length > 1}
          />
        ))}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setLines((prev) => (prev.length >= 6 ? prev : [...prev, newLine()]))}
            className="rounded border border-gray-500 bg-white px-4 py-2 text-sm text-gray-900"
          >
            Add another line
          </button>
          <button
            type="button"
            onClick={() => setCalculated(true)}
            className="rounded bg-emerald-700 px-5 py-2 text-sm font-semibold text-white"
          >
            Calculate savings
          </button>
        </div>
      </div>

      {calculated && !analysis && (
        <p role="alert" className="text-sm text-red-700">
          Something in the form could not be calculated. Check each line&apos;s provider and model.
        </p>
      )}
            {analysis && (
        <>
          <Results analysis={analysis} lines={lines} />
          <ShareAndSave
            lines={lines}
            monthlySavings={analysis.monthlySavings}
            annualSavings={analysis.annualSavings}
          />
        </>
      )}
    </div>
  );
}