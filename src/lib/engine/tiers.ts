import type { TaskType } from "./types";
import type { Tier, TierMap } from "./engine";

// Keys are "provider/model". 0 = not suitable, 1 = small, 2 = strong mid, 3 = frontier.
// Every placement needs a source in MODEL_TIERS.md.

// Base placement by model class (flagship = 3, mid = 2, smallest = 1).
const BASE: Record<string, Tier> = {
  "anthropic/claude-opus-5-5": 3,
  "anthropic/claude-sonnet-5-5": 2,
  "anthropic/claude-haiku-5-5": 1,
  "openai/gpt-6.3-astra": 3,
  "openai/gpt-6.2-sol": 2,
  "openai/gpt-6-luna": 1,
  "deepseek/deepseek-v4-pro": 2,
  "deepseek/deepseek-flash": 1,
  "mistral/mistral-large-4": 2,
  "mistral/mistral-5-flash": 1,
  "mistral/mistral-5-nano": 1,
  "google/gemini-3.1-pro-preview": 3,
  "google/gemini-3.5-flash": 2,
  "google/gemini-3.1-flash-lite": 1,
  "groq/gpt-oss-120b": 2,
  "groq/gpt-oss-20b": 1,
};

// Per-task overrides. Keep only the ones you can justify, and say "judgement" where there is no benchmark.
const OVERRIDES: Partial<Record<TaskType, Record<string, Tier>>> = {
  extraction: {
    "anthropic/claude-haiku-5-5": 2, // Anthropic positions Haiku 5.5 for classification and extraction
    "openai/gpt-6-luna": 2, // judgement
    "mistral/mistral-5-nano": 2, // judgement
    "google/gemini-3.1-flash-lite": 2, // judgement
    "groq/gpt-oss-20b": 2, // judgement
  },
  // Conservative: multi-step and coding work fails more often on cheaper models (judgement).
  code: {
    "groq/gpt-oss-120b": 1,
    "mistral/mistral-large-4": 1,
  },
  agentic: {
    "groq/gpt-oss-120b": 1,
    "mistral/mistral-large-4": 1,
    "deepseek/deepseek-v4-pro": 1,
  },
};

const TASKS: TaskType[] = ["chat", "extraction", "summarisation", "code", "rag", "agentic"];

export const MODEL_TIERS: TierMap = Object.fromEntries(
  TASKS.map((task) => [task, { ...BASE, ...OVERRIDES[task] }])
) as TierMap;