# TokenTrim

A free web app that shows teams how much they overpay for LLM APIs. Describe your workload in plain English or fill in a form, and get a sourced cost breakdown with cheaper models, prompt caching, batch pricing and routing savings, plus a shareable report link. Built for engineers and founders whose API bill keeps growing, and as a lead-generation tool for Meterline (a fictional company).

**Live app:** https://llm-cost-optimizer-lemon.vercel.app/?utm_source=chatgpt.com
**Demo video:** https://drive.google.com/file/d/1FBgBcH6W591spDg3_T9EKtSBM8JmsgLQ/view?usp=sharing

## Screenshots
![Workload form](docs/screenshot-form.png)
![Results with savings by lever](docs/screenshot-results.png)
![AI intake with inferred fields](docs/screenshot-intake.png)

Lighthouse on the live URL (mobile): Performance 99, Accessibility 100, Best Practices 100, SEO 100.

## Quick start
```bash
git clone https://github.com/kashhiiishhh/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install
cp .env.example .env.local    # then fill in the values below
npm run dev                   # http://localhost:3000
npm test                      # 14 tests
```
Create a free Supabase project and run `supabase/schema.sql` in its SQL editor.

**Deploy:** push to GitHub, import the repo in Vercel, add the variables below, deploy, then set `SITE_URL` to the live address and redeploy.

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Free Groq key for the AI intake |
| `INTAKE_MODEL` | Optional. Defaults to `openai/gpt-oss-20b` |
| `SUPABASE_URL` | Project URL, e.g. `https://xxxx.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only secret key |
| `RESEND_API_KEY` | Transactional email |
| `EMAIL_FROM` | Sender, e.g. `Name <onboarding@resend.dev>` |
| `IP_SALT` | Random string used when hashing IPs |
| `DAILY_LLM_CAP` | Maximum AI calls per day (default 300) |
| `SITE_URL` | Public address, used in links and previews |

No secrets are committed, and none reach the browser bundle. Every key is read only on the server.

## Decisions
1. **A free Groq model for intake instead of a paid API.** I wanted the app to cost nothing to run. The trade-off is a smaller model and tighter limits, which I handle with schema validation, a fallback to the manual form, and a daily cap.
2. **Levers applied in a fixed order, each measured as cost before minus cost after.** Double-counting is impossible by construction. The trade-off is that the order matters, so the page states it.
3. **The server recomputes every shared report.** The browser never sends numbers I store, so a shared report can't be forged. The cost is running the engine twice, which is cheap.
4. **Rate limits and the daily AI cap live in Postgres and fail closed.** This is safe for spend. The trade-off is that a database outage turns off AI intake (the manual calculator keeps working).
5. **Conservative quality tiers for code and agentic work.** Cheaper models fail more often on multi-step tasks, so those need a stronger model unless the user picks "cheapest that works". The trade-off is smaller headline savings, which are easier to defend.

## Known limitations
- In my testing the confirmation email did not send. Resend without a verified domain only delivers to the account owner's address, which may be the cause. The report link is also shown on screen after saving.
- Some provider prices and quality-tier placements are marked unverified or judgement in `PRICING_SOURCES.md` and `MODEL_TIERS.md`.
- When someone gives only a dollar amount, the AI guesses request counts that may not reproduce that spend (see `RETRO.md`).

## What I would build next
- **Usage import:** upload a usage export from the OpenAI or Anthropic console so recommendations use real volumes and token sizes instead of estimates.
- **Dollar-spend intake:** turn a stated monthly spend into request counts in code instead of asking the AI to guess.
- **Prompt-optimisation tips** alongside model choice, caching and batch pricing.

## Documentation
[ARCHITECTURE](ARCHITECTURE.md) · [BUILD_LOG](BUILD_LOG.md) · [RETRO](RETRO.md) · [TESTS](TESTS.md) · [PRICING_SOURCES](PRICING_SOURCES.md) · [MODEL_TIERS](MODEL_TIERS.md) · [PROMPTS](PROMPTS.md) · [GTM](GTM.md) · [UNIT_ECONOMICS](UNIT_ECONOMICS.md) · [CUSTOMER_CONVERSATIONS](CUSTOMER_CONVERSATIONS.md) · [LANDING_COPY](LANDING_COPY.md) · [METRICS](METRICS.md)