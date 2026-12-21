# MODEL_TIERS.md

Tiers: 3 = frontier, 2 = strong mid-tier, 1 = small / cheapest.
"Good enough" needs tier 2 or higher, "must stay frontier" needs 3, "cheapest that works" accepts 1 or higher.
Placements live in `src/lib/engine/tiers.ts`. Last reviewed: 2026-12-21.

## How I placed models
1. **Base tier by class within each provider.** Flagship = 3, mid = 2, smallest = 1, using the provider's own model lineup and price positioning on its pricing page.
2. **Per-task overrides** where a source or clear reasoning supports a different tier.
3. **I did not verify benchmark rankings.** I did not find a leaderboard I could cite for every model and task, so the base tiers rest on each provider's own positioning plus my judgement. Every judgement call is marked below. This is the biggest limit of the recommendations, which is why the results page tells users to test a cheaper model on their own prompts before switching.

## Base tiers (apply to every task type unless overridden)
| Model | Tier | Basis | Judgement? |
|---|---|---|---|
| anthropic/claude-opus-5-5 | 3 | Anthropic's highest general model class and price in its lineup (https://platform.claude.com/docs/en/about-claude/pricing) | Class from provider, tier number is mine |
| anthropic/claude-sonnet-5-5 | 2 | Anthropic's mid class (same page) | Same |
| anthropic/claude-haiku-5-5 | 1 | Anthropic's smallest class (same page) | Same |
| openai/gpt-6.3-astra | 3 | Top-priced model in OpenAI's lineup (https://developers.openai.com/api/docs/pricing) | Class from provider, tier number is mine |
| openai/gpt-6.2-sol | 2 | OpenAI's mid-priced tier (same page) | Same |
| openai/gpt-6-luna | 1 | OpenAI's smallest model (same page) | Same |
| google/gemini-3.1-pro-preview | 3 | Google's pro class (https://ai.google.dev/gemini-api/docs/pricing) | Yes: names on that page change often and I could not confirm the current lineup |
| google/gemini-3.5-flash | 2 | Google's flash class (same page) | Yes, same reason |
| google/gemini-3.1-flash-lite | 1 | Google's lite class (same page) | Yes, same reason |
| mistral/mistral-large-4 | 2 | Mistral's largest listed model, priced like a mid-tier model (https://docs.mistral.ai/inference/pricing) | Yes: I rated it mid because of its price class, with no benchmark |
| mistral/mistral-5-flash | 1 | Mistral's small model (same page) | Yes |
| mistral/mistral-5-nano | 1 | Mistral's smallest model (same page) | Yes |
| deepseek/deepseek-v4-pro | 2 | DeepSeek's larger model (https://api-docs.deepseek.com/quick_start/pricing) | Yes: no benchmark, and DeepSeek lists only two current models |
| deepseek/deepseek-flash | 1 | DeepSeek's smaller model (same page) | Yes |
| groq/gpt-oss-120b | 2 | Largest open-weight model served on Groq (https://console.groq.com/docs/models) | Yes: no benchmark checked, so this is the placement most worth double-checking |
| groq/gpt-oss-20b | 1 | Smaller open-weight model on Groq (same page) | Yes |

## Per-task overrides
| Task | Change | Basis | Judgement? |
|---|---|---|---|
| Classification / extraction | claude-haiku-5-5 raised to 2 | Anthropic positions Haiku 5.5 for classification, extraction and routing (pricing page above) | Source for the positioning, judgement for the tier |
| Classification / extraction | gpt-6-luna, mistral-5-nano, gemini-3.1-flash-lite, gpt-oss-20b raised to 2 | Extraction and tagging are narrow tasks that small models usually handle | Yes, no benchmark found |
| Code | gpt-oss-120b, mistral-large-4 lowered to 1 | Cheaper models tend to fail more often on coding tasks | Yes |
| Agentic / multi-step | gpt-oss-120b, mistral-large-4, deepseek-v4-pro lowered to 1 | Errors compound across steps, so I require stronger models | Yes |
| Chat, summarisation, RAG | None (base tiers) | | Yes |

## Where I used judgement
Everything marked "Yes" above. In particular, the claim that gpt-oss-120b is "good enough" for chat has no benchmark behind it, and it drives the biggest savings figures the tool shows.

## What I would do with more time
Cite specific leaderboard pages (a general model comparison site, a chat arena, a coding benchmark and a tool-use benchmark), record each model's position with the date I looked, and run a small evaluation on sample prompts per task type.