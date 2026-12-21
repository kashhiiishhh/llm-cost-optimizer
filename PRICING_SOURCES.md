# PRICING_SOURCES.md

Pricing checked: 2026-12-19
Currency: USD
Unit: Price per 1 million tokens (MTok), standard (non-priority) processing

## OpenAI
- gpt-6.3-astra (flagship): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- gpt-6.2-sol (mid-tier): input $2 / output $10 per 1M tokens — same source — checked 2026-12-19
- gpt-6-luna (smallest): input $0.10 / output $0.50 per 1M tokens — same source — checked 2026-12-19
- Prompt caching (30-minute write): astra write $10 / read $0.40; sol write $2.50 / read $0.10; luna write $0.125 / read $0.01 per 1M tokens — same source — checked 2026-12-19
- Batch: 50% off — same source — checked 2026-12-19
- Note: short-context rates (up to 272K input tokens); long context costs more.

## Anthropic
- claude-opus-5-5 (flagship): input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- claude-sonnet-5-5 (mid-tier): input $2 / output $10 per 1M tokens — same source — checked 2026-12-19
- claude-haiku-5-5 (smallest): input $0.10 / output $0.50 per 1M tokens for prompts up to 100K tokens ($0.50 / $2.50 above that) — same source — checked 2026-12-19
- Prompt caching (5-minute write): Opus write $5 / read $0.20; Sonnet write $2.50 / read $0.10; Haiku write $0.125 / read $0.01 per 1M tokens — same source — checked 2026-12-19
- Batch: 50% off input and output — same source — checked 2026-12-19

## Google Gemini (VERIFY: re-read the page and replace with the 3 current models)
- gemini-3.1-pro-preview (flagship): input $2 / output $12 per 1M tokens (prompts up to 200K) — https://ai.google.dev/gemini-api/docs/pricing — checked [date you verify]
- gemini-3.5-flash (mid-tier): input $1.50 / output $9 per 1M tokens — same source — checked [date]
- gemini-3.1-flash-lite (smallest): input $0.25 / output $1.50 per 1M tokens — same source — checked [date]
- Prompt caching: read $0.20 / $0.15 / $0.025 respectively; no per-token write fee, storage is billed per hour instead (ignored in the engine) — same source — checked [date]
- Batch: 50% off — same source — checked [date]

## Mistral
- mistral-large-4 (flagship): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- mistral-5-flash (mid-tier): input $0.21 / output $0.60 per 1M tokens — same source — checked 2026-12-19
- mistral-5-nano (smallest): input $0.105 / output $0.30 per 1M tokens — same source — checked 2026-12-19
- Prompt caching: cached input read $0.07 / $0.025 / $0.0125 respectively; no separate write price listed — same source — checked 2026-12-19
- Batch: VERIFY (the page has a Batch price toggle; I assumed 50% off)

## DeepSeek
- deepseek-v4-pro (flagship): input (cache miss) $1.32 / output $3.96 per 1M tokens at peak hours; half price off-peak — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
- Mid-tier: not listed (only two current text models)
- deepseek-flash (smallest): input $0.30 / output $1.20 per 1M tokens at peak hours; half price off-peak — same source — checked 2026-12-19
- Prompt caching: cache hit read $0.044 (pro) / $0.006 (flash) at peak; no separate write price — same source — checked 2026-12-19
- Batch: not offered (none listed on the page)
- Note: the engine uses peak rates as the conservative list price.

## Groq (open-weight GPT-OSS)

- gpt-oss-120b (flagship): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-21
- Mid-tier: not listed
- gpt-oss-20b (smallest): input $0.17 / output $0.36 per 1M tokens — same source — checked 2026-12-21
- Prompt caching: automatic 50% discount on cached input (120B: $0.17 / 20B: $0.09 per 1M tokens); no write fee — https://console.groq.com/docs/prompt-caching — checked 2026-12-21
- Batch: 50% off — https://console.groq.com/docs/batch — checked 2026-12-21
- Note: Batch and prompt-caching discounts do not stack. Batch requests receive the 50% batch discount regardless of cache status.