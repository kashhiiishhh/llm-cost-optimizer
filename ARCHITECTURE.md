# ARCHITECTURE.md

## System diagram
```mermaid
flowchart TD
  V["Visitor"] --> UI["Next.js calculator (client-side, form saved in localStorage)"]
  UI -->|"plain-English text"| IN["POST /api/intake"]
  IN --> G[("Postgres: rate_limits, daily_usage")]
  IN --> LLM["Groq LLM (gpt-oss-20b, JSON mode)"]
  LLM --> VAL["parseIntake: Zod schema + model whitelist"]
  VAL -->|"fields marked inferred"| UI
  UI --> ENG["Cost engine (deterministic TypeScript)"]
  ENG --> RES["Results page"]
  RES -->|"Create share link"| RP["POST /api/reports"]
  RP --> ENG2["Server recomputes everything"]
  ENG2 --> DB[("Postgres: reports")]
  DB --> PUB["Public /r/id page + dynamic OG image"]
  RES -->|"Save report"| LD["POST /api/leads"]
  LD --> LDB[("Postgres: leads")]
  LD --> EM["Resend email with report link"]
```

## Data flow: plain English to final report
1. The visitor types a description (max 1,500 characters) or fills the form by hand.
2. `/api/intake` checks the length, a per-IP limit (10 per hour) and a daily call cap, then asks the LLM for JSON.
3. `parseIntake` strips code fences, parses JSON, validates it with Zod (ranges and enums) and replaces any model outside the price table, marking it "inferred".
4. The user reviews and edits every field. Nothing is calculated until they press Calculate.
5. The deterministic engine applies levers in a fixed order: downgrade, routing, caching, batch, committed 20% discount. Each saving is "cost before minus cost after", so the total always adds up and nothing is double-counted.
6. "Create share link" posts only the input lines. The server recomputes the analysis itself and stores it. It never trusts numbers from the browser.
7. The public page renders the stored snapshot. Email and company live in a separate `leads` table and are never shown.

## Why this stack
- **Next.js + TypeScript + Tailwind:** one repo for UI, API routes and server-rendered share pages with social preview tags. Types catch engine mistakes early.
- **Supabase Postgres:** a real backend on a free plan. Row-level security is on and only the server key can read or write, so the browser has no database access. It also hosts the rate limiter and the daily cap.
- **Vercel:** zero-config deploys for Next.js. All keys are server-side environment variables.
- **Resend:** simple transactional email over HTTP. Free plan limitation: without a verified domain it only delivers to the account owner's address.
- **Groq (free plan):** I could not pay for an LLM API, and the task is small structured extraction. A free open-weight model is enough because everything it returns is validated.

## How LLM cost and latency stay bounded
- The LLM is used only for intake. All money math is deterministic code.
- Input is capped at 1,500 characters and output at 2,500 tokens, with a 25-second timeout.
- 10 intake calls per hour per IP (hashed with a salt), plus a global daily cap (`DAILY_LLM_CAP`, 300 by default) enforced atomically in Postgres.
- Both limits **fail closed**: if the database is unreachable, AI intake is refused and the manual form still works.
- On the free plan the dollar cost is $0. If I moved to a paid model, the daily cap must satisfy cap ≤ $5 ÷ worst-case cost per call.
- When any limit trips, the user sees a clear message and the manual form.

## What I would change for 10,000 reports a day
- Move rate limiting to Redis. A Postgres call on every request adds latency and load.
- Queue emails in a background job and verify a sending domain.
- Cache OG images at the CDN and serve public report pages with long cache headers (snapshots never change).
- Add bot protection such as a CAPTCHA on the lead form.
- Delete old `rate_limits` rows on a schedule, index `reports.created_at`, and archive old reports.
- Use a paid LLM tier with a second provider as fallback, and add monitoring and alerts on error rate and cap usage.
- Version the price table so old reports stay reproducible when prices change.