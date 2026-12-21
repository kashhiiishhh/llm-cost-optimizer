import { usd } from "@/lib/format";
import type { analyseWorkload } from "@/lib/engine/engine";
import type { WorkloadLine } from "@/lib/engine/types";
import { PRICES } from "@/lib/engine/prices";

type Analysis = ReturnType<typeof analyseWorkload>;
type LineResult = Analysis["results"][number];

const LEVERS = [
  { key: "downgrade", label: "Model downgrade" },
  { key: "routing", label: "Routing" },
  { key: "caching", label: "Prompt caching" },
  { key: "batch", label: "Batch pricing" },
  { key: "committed", label: "Committed capacity (flat 20% off list)" },
] as const;

const TIER_LABEL = ["Not suited", "Small", "Mid", "Frontier"];

function reason(r: LineResult, line: WorkloadLine): string {
  const switched =
    r.recommendedModel.model !== line.model || r.recommendedModel.provider !== line.provider;
  if (switched)
    return `${r.recommendedModel.model} meets your quality requirement for ${line.task} at a lower price.`;
  if (r.routedTo)
    return `Keep ${line.model} and route about ${Math.round(r.routingShare * 100)}% of easy requests to ${r.routedTo.model}.`;
  return `${line.model} is already the cheapest option that meets your requirement.`;
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-gray-300 bg-white p-4">
      <p className="text-sm text-gray-700">{label}</p>
      <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

const PRICES_CHECKED = PRICES.map((p) => p.checkedOn).sort().pop() ?? "unknown date";

export default function Results({ analysis, lines }: { analysis: Analysis; lines: WorkloadLine[] }) {
  const max = Math.max(...LEVERS.map((l) => analysis.leverTotals[l.key]), 0.01);
  const monthly = analysis.monthlySavings;

  return (
    <section aria-labelledby="results-heading" className="mt-10 space-y-8">
      <h2 id="results-heading" className="text-2xl font-bold">Your results</h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Current monthly spend" value={usd(analysis.baseline)} />
        <Stat label="Optimised monthly spend" value={usd(analysis.final)} />
        <Stat label="Potential annual savings" value={usd(analysis.annualSavings)} />
      </div>

      {monthly < 50 && (
        <p className="rounded border border-gray-300 bg-white p-4 text-gray-800">
          Your setup already looks efficient. We found about {usd(monthly)} a month in savings,
          so we won&apos;t invent more. Leave your email below and we&apos;ll tell you when
          prices drop for your stack.
        </p>
      )}
      {monthly >= 1000 && (
        <p className="rounded border border-emerald-300 bg-emerald-50 p-4 text-emerald-900">
          That is real money. Meterline&apos;s committed capacity and routing gateway can help
          you capture more of it. Tick the box below to book a call.
        </p>
      )}

      <div>
        <h3 className="text-lg font-semibold">Where the savings come from</h3>
        <ul className="mt-3 space-y-3">
          {LEVERS.map((l) => {
            const v = analysis.leverTotals[l.key];
            return (
              <li key={l.key}>
                <div className="flex justify-between text-sm text-gray-800">
                  <span>{l.label}</span>
                  <span>{usd(v)}/mo</span>
                </div>
                <div className="mt-1 h-3 rounded bg-gray-200" aria-hidden="true">
                  <div
                    className="h-3 rounded bg-emerald-600"
                    style={{ width: `${v > 0 ? Math.max(2, (v / max) * 100) : 0}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-xs text-gray-700">
          Levers are applied in order (downgrade, routing, caching, batch, committed discount),
          and each saving is measured on what the previous step left, so nothing is counted twice.
        </p>
        <p className="mt-1 text-xs text-gray-700">
          Routing assumes an easy-request share of 50% for chat, 80% for extraction, 60% for
          summarisation, 50% for RAG, 30% for code and 20% for agentic work. These are estimates
          based on how simple each task type usually is, so test on your own traffic.
        </p>
                 <p className="mt-1 text-xs text-gray-700">
          Prices come from each provider&apos;s official pricing page, last checked {PRICES_CHECKED}.
          Quality tiers include judgement calls, so test a cheaper model on your own prompts
          before switching.
        </p>
      </div>

      <div className="space-y-6">
        {analysis.results.map((r, i) => {
          const line = lines[i];
          const total = r.baseline - r.final;
          return (
            <article key={r.lineId} className="rounded-lg border border-gray-300 bg-white p-4">
              <h3 className="font-semibold text-gray-900">
                Line {i + 1}: {line.provider} / {line.model}
              </h3>
              <p className="mt-1 text-sm text-gray-800">
                {usd(r.baseline)}/mo now, {usd(r.final)}/mo optimised, saving {usd(total)}/mo.
              </p>
              <p className="mt-1 text-sm text-gray-800">{reason(r, line)}</p>
              <table className="mt-3 w-full text-left text-sm text-gray-900">
                <caption className="mb-1 text-left text-xs text-gray-700">
                  Top options that meet your quality requirement
                </caption>
                <thead>
                  <tr>
                    <th scope="col" className="py-1">Model</th>
                    <th scope="col">Tier</th>
                    <th scope="col">Monthly cost</th>
                  </tr>
                </thead>
                <tbody>
                  {r.options.slice(0, 3).map((o) => (
                    <tr key={`${o.price.provider}/${o.price.model}`}>
                      <td className="py-1">{o.price.provider} / {o.price.model}</td>
                      <td>{TIER_LABEL[o.tier]}</td>
                      <td>{usd(o.monthlyCost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </article>
          );
        })}
      </div>
    </section>
  );
}