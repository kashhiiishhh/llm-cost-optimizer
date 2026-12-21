"use client";

import { useState, type FormEvent } from "react";
import { usd } from "@/lib/format";
import type { WorkloadLine } from "@/lib/engine/types";

interface Props {
  lines: WorkloadLine[];
  monthlySavings: number;
  annualSavings: number;
}
type Saved = { key: string; id: string; url: string };

const BANDS = [
  { value: "under_1k", label: "Under $1k" },
  { value: "1k_10k", label: "$1k to $10k" },
  { value: "10k_50k", label: "$10k to $50k" },
  { value: "over_50k", label: "Over $50k" },
];
const box = "mt-1 w-full rounded border border-gray-400 bg-white px-2 py-1.5 text-sm text-gray-900";
const lab = "text-sm font-medium text-gray-800";

export default function ShareAndSave({ lines, monthlySavings, annualSavings }: Props) {
  const key = JSON.stringify(lines);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [band, setBand] = useState("");
  const [wantsCall, setWantsCall] = useState(false);
  const [website, setWebsite] = useState("");

  const current = saved && saved.key === key ? saved : null;
  const highValue = monthlySavings >= 1000;
  const lowValue = monthlySavings < 50;
  const interest = highValue && wantsCall ? "call" : lowValue ? "alerts" : "report";

  async function ensureReport(): Promise<Saved | null> {
    if (current) return current;
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ lines }),
    });
    const data = (await res.json()) as { ok: boolean; message?: string; id?: string; url?: string };
    if (!data.ok || !data.id || !data.url) {
      setNote(data.message ?? "Could not create the link.");
      return null;
    }
    const next = { key, id: data.id, url: data.url };
    setSaved(next);
    return next;
  }

  async function createLink() {
    setBusy(true);
    setNote(null);
    try {
      await ensureReport();
    } catch {
      setNote("Could not create the link. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current.url);
      setCopied(true);
    } catch {
      setNote("Copy failed. Select the link and copy it manually.");
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const report = await ensureReport();
      if (!report) return;
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reportId: report.id,
          email,
          company,
          role,
          spendBand: band || undefined,
          interest,
          website,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      setNote(data.message);
      if (data.ok) setDone(true);
    } catch {
      setNote("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const tweet = current
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        `I could save ${usd(annualSavings)}/year on LLM API costs`
      )}&url=${encodeURIComponent(current.url)}`
    : "#";

  return (
    <section aria-labelledby="share-heading" className="mt-10 space-y-6">
      <div className="rounded-lg border border-gray-300 bg-white p-5">
        <h2 id="share-heading" className="text-lg font-semibold text-gray-900">
          Share this result
        </h2>
        <p className="mt-1 text-sm text-gray-800">
          The link shows models, volumes and savings. It never includes your email or company.
        </p>
        {!current ? (
          <button
            type="button"
            onClick={createLink}
            disabled={busy}
            className="mt-3 rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? "Creating…" : "Create share link"}
          </button>
        ) : (
          <div className="mt-3 space-y-2">
            <input readOnly aria-label="Share link" value={current.url} className={box} />
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={copyLink}
                className="rounded bg-gray-900 px-4 py-2 text-sm font-medium text-white"
              >
                {copied ? "Copied" : "Copy link"}
              </button>
              <a
                href={tweet}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-gray-500 bg-white px-4 py-2 text-sm text-gray-900"
              >
                Share on X
              </a>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={submit} className="relative rounded-lg border border-gray-300 bg-white p-5">
        <h2 className="text-lg font-semibold text-gray-900">
          {lowValue ? "Tell me when prices drop for my stack" : "Save this report"}
        </h2>
        <p className="mt-1 text-sm text-gray-800">
          {lowValue
            ? "Your setup is already efficient. Leave your email and we'll tell you when prices change in your favour."
            : "We'll email you the link. Company, role and spend are optional."}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="lead-email" className={lab}>Email</label>
            <input
              id="lead-email"
              type="email"
              required
              autoComplete="email"
              maxLength={200}
              className={box}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="lead-company" className={lab}>Company (optional)</label>
            <input
              id="lead-company"
              type="text"
              maxLength={120}
              autoComplete="organization"
              className={box}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="lead-role" className={lab}>Role (optional)</label>
            <input
              id="lead-role"
              type="text"
              maxLength={120}
              autoComplete="organization-title"
              className={box}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="lead-band" className={lab}>Monthly LLM spend (optional)</label>
            <select
              id="lead-band"
              className={box}
              value={band}
              onChange={(e) => setBand(e.target.value)}
            >
              <option value="">Prefer not to say</option>
              {BANDS.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </div>
        </div>

        {highValue && (
          <div className="mt-3 rounded border border-emerald-300 bg-emerald-50 p-3">
            <label className="flex items-start gap-2 text-sm text-emerald-900">
              <input
                type="checkbox"
                className="mt-1"
                checked={wantsCall}
                onChange={(e) => setWantsCall(e.target.checked)}
              />
              <span>
                I&apos;d like a call with Meterline. They sell committed capacity at a flat 20%
                discount and route each request to the cheapest model that can handle it.
              </span>
            </label>
          </div>
        )}

        <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-label="Leave this field empty"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <button
          type="submit"
          disabled={busy || done}
          className="mt-4 rounded bg-emerald-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          {busy ? "Saving…" : done ? "Saved" : lowValue ? "Notify me" : "Email me the report"}
        </button>
        <p role="status" className="mt-2 text-sm text-gray-800">{note}</p>
      </form>
    </section>
  );
}