import type { ModelPrice } from "./types";

// Every row must match PRICING_SOURCES.md. Copy values from the official page.
const A = "https://platform.claude.com/docs/en/about-claude/pricing";
const O = "https://developers.openai.com/api/docs/pricing";
const D = "https://api-docs.deepseek.com/quick_start/pricing";
const M = "https://docs.mistral.ai/inference/pricing";
const G = "https://ai.google.dev/gemini-api/docs/pricing";
const Q = "https://console.groq.com/docs/models";
const DATE = "2026-12-21";

export const PRICES: ModelPrice[] = [
  // Anthropic: cache write = 5-minute cache. Haiku 5.5 uses the <=100K-token prompt rate.
  { provider: "anthropic", model: "claude-opus-5-5", inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.2, cacheWritePer1M: 5, batchDiscount: 0.5, sourceUrl: A, checkedOn: DATE },
  { provider: "anthropic", model: "claude-sonnet-5-5", inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.1, cacheWritePer1M: 2.5, batchDiscount: 0.5, sourceUrl: A, checkedOn: DATE },
  { provider: "anthropic", model: "claude-haiku-5-5", inputPer1M: 0.1, outputPer1M: 0.5, cacheReadPer1M: 0.01, cacheWritePer1M: 0.125, batchDiscount: 0.5, sourceUrl: A, checkedOn: DATE },

  // OpenAI: standard, short context (<=272K tokens), 30-minute cache write
  { provider: "openai", model: "gpt-6.3-astra", inputPer1M: 8, outputPer1M: 40, cacheReadPer1M: 0.4, cacheWritePer1M: 10, batchDiscount: 0.5, sourceUrl: O, checkedOn: DATE },
  { provider: "openai", model: "gpt-6.2-sol", inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.1, cacheWritePer1M: 2.5, batchDiscount: 0.5, sourceUrl: O, checkedOn: DATE },
  { provider: "openai", model: "gpt-6-luna", inputPer1M: 0.1, outputPer1M: 0.5, cacheReadPer1M: 0.01, cacheWritePer1M: 0.125, batchDiscount: 0.5, sourceUrl: O, checkedOn: DATE },

  // DeepSeek: PEAK rates (off-peak is half). No batch discount listed. Only two current text models.
  { provider: "deepseek", model: "deepseek-v4-pro", inputPer1M: 1.32, outputPer1M: 3.96, cacheReadPer1M: 0.044, sourceUrl: D, checkedOn: DATE },
  { provider: "deepseek", model: "deepseek-flash", inputPer1M: 0.3, outputPer1M: 1.2, cacheReadPer1M: 0.006, sourceUrl: D, checkedOn: DATE },

  // Mistral: VERIFY the batch discount using the Batch toggle on the page
  { provider: "mistral", model: "mistral-large-4", inputPer1M: 0.7, outputPer1M: 2.1, cacheReadPer1M: 0.07, batchDiscount: 0.5, sourceUrl: M, checkedOn: DATE },
  { provider: "mistral", model: "mistral-5-flash", inputPer1M: 0.21, outputPer1M: 0.6, cacheReadPer1M: 0.025, batchDiscount: 0.5, sourceUrl: M, checkedOn: DATE },
  { provider: "mistral", model: "mistral-5-nano", inputPer1M: 0.105, outputPer1M: 0.3, cacheReadPer1M: 0.0125, batchDiscount: 0.5, sourceUrl: M, checkedOn: DATE },

  // GOOGLE: VERIFY. Values come from a June 2026 copy of the page. Replace with the 3 models listed today.
  { provider: "google", model: "gemini-3.1-pro-preview", inputPer1M: 2, outputPer1M: 12, cacheReadPer1M: 0.2, batchDiscount: 0.5, sourceUrl: G, checkedOn: DATE },
  { provider: "google", model: "gemini-3.5-flash", inputPer1M: 1.5, outputPer1M: 9, cacheReadPer1M: 0.15, batchDiscount: 0.5, sourceUrl: G, checkedOn: DATE },
  { provider: "google", model: "gemini-3.1-flash-lite", inputPer1M: 0.25, outputPer1M: 1.5, cacheReadPer1M: 0.025, batchDiscount: 0.5, sourceUrl: G, checkedOn: DATE },

  // Groq, checked 2026-12-21
  {
    provider: "groq",
    model: "gpt-oss-120b",
    inputPer1M: 0.33,
    outputPer1M: 0.71,
    cacheReadPer1M: 0.17,
    batchDiscount: 0.5,
    sourceUrl: Q,
    checkedOn: "2026-12-21"
  },
  {
    provider: "groq",
    model: "gpt-oss-20b",
    inputPer1M: 0.17,
    outputPer1M: 0.36,
    cacheReadPer1M: 0.09,
    batchDiscount: 0.5,
    sourceUrl: Q,
    checkedOn: "2026-12-21"
  },
]; 