import type { TierMap } from "./engine";

// Keys are "provider/model". 0 = not suitable, 1 = small, 2 = strong mid, 3 = frontier.
// Every placement needs a source in MODEL_TIERS.md.
export const MODEL_TIERS: TierMap = {
  chat: {},
  extraction: {},
  summarisation: {},
  code: {},
  rag: {},
  agentic: {},
};