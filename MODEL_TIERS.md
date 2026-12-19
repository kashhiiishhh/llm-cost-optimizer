# MODEL_TIERS.md

Tiers: 3 = frontier, 2 = strong mid-tier, 1 = small / cheapest.
"Good enough" needs tier 2 or higher, "must stay frontier" needs 3, "cheapest that works" accepts 1 or higher.
Placements live in `src/lib/engine/tiers.ts`. Checked: 2026-12-19.

## How I placed models
1. Base tier by class within each provider (flagship = 3, mid = 2, smallest = 1), using the provider's own model pages.
2. Per-task overrides where a source or clear reasoning supports a different tier.
3. Where I found no benchmark, I say "judgement" instead of inventing one.

## Chat
| Model | Tier | Source | Judgement? |
|---|---|---|---|
| anthropic/claude-opus-5-5 | 3 | [URL + date you looked] | |
| groq/gpt-oss-120b | 2 | [URL + date, or "none found"] | yes if no source |
| ... one row per model ... | | | |

## Classification / extraction
- claude-haiku-5-5 raised to tier 2. Source: Anthropic's pricing page describes Haiku 5.5 as built for classification, extraction and routing: https://platform.claude.com/docs/en/about-claude/pricing
- gpt-6-luna, mistral-5-nano, gemini-3.1-flash-lite, gpt-oss-20b raised to tier 2. Judgement: no benchmark found.

## Code
- gpt-oss-120b, mistral-large-4 lowered to tier 1. Judgement: cheaper models tend to fail more often on coding tasks.

## Agentic / multi-step
- gpt-oss-120b, mistral-large-4, deepseek-v4-pro lowered to tier 1. Judgement: multi-step tasks compound errors.

## Summarisation, RAG
(use the base tiers, add sources or "judgement")

## Where I used judgement
List every placement above that has no benchmark behind it.