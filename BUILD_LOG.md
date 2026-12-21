# Build Log

 Started on Dec 17 and submitting on Dec 21, so I have 5 working days instead of 6.

## Day 1 — 2026-12-17
**Hours worked:** 3
**Shipped today:** Scaffolded a Next.js + TypeScript + Tailwind app, pushed it to GitHub, added Vitest and Zod, wrote the workload and price types, a monthly cost function with 2 tests, and a CI workflow that runs lint, typecheck and tests (green).
**Learned:** npm rejects capitalised folder names with `create-next-app .`. Vitest needed a newer `@types/node`. CI failed because Next.js route types are generated locally, so I added `next typegen` before the typecheck.
**Stuck on:** Dependency conflicts during setup, and the first CI failure. Both fixed.
**Tomorrow:** Record real prices from official pages in PRICING_SOURCES.md, build the price table, and add the downgrade, caching and batch calculations with tests.

## Day 2 — 2026-12-18
**Hours worked:** 2
**Shipped today:** Cost engine with ordered levers (downgrade, routing, caching, batch, committed discount), 8 new engine tests, price table, PRICING_SOURCES.md, MODEL_TIERS.md.
**Learned:** Computing each lever as "cost before minus cost after" in a fixed order makes double-counting impossible by construction.
**Stuck on:** Finding a sourced quality tier list. There is no single one, so I built tiers from each provider's own model lineup and my judgement, and marked every judgement call.
**Tomorrow:** Workload form with persisted state, results page, chart, intake API with Zod validation and fallback.

## Day 3 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Sourced price table for six providers, model tiers, workload form with localStorage persistence, AI intake endpoint with Zod validation and manual fallback, results page with per-line breakdown and lever chart, 4 intake validation tests.
**Learned:** Price pages disagree with each other: one provider's page copy was months old, another's official page had moved, so I marked unverified rows instead of guessing. Pasting over an existing file leaves old text behind, which broke the build once. Browser-only code like localStorage must stay out of server rendering.
**Stuck on:** Files created in the wrong folders (three helper files landed inside the engine folder), and a build error from leftover text in tiers.ts.
**Tomorrow:** Lead capture (Supabase + Resend), rate limiting and daily spend cap, shareable report URL with OG image, deploy to Vercel.

## Day 4 — 2026-12-20
**Hours worked:** 4
**Shipped today:** Supabase tables with row-level security (reports, leads, rate_limits, daily_usage); share links where the server recomputes the analysis instead of trusting the browser; public report page with a social preview image; lead capture with email through Resend; per-IP rate limiting and a daily AI call cap in Postgres; renamed my misnamed test file so all 14 tests actually run.
**Learned:** A limiter that fails closed also hides configuration errors. Adding one log line showed three separate causes in turn: an invalid Supabase URL, a URL with an extra path, and missing table grants for the server role.
**Stuck on:** A 429 error on the very first share-link click, and commands run in the wrong folder, which created a stray src folder one level up.
**Tomorrow:** Deploy to Vercel, test the live site, run Lighthouse and write the remaining docs.

## Day 5 — 2026-12-21
**Hours worked:** 4
**Shipped today:** Deployed to Vercel and tested the live site; Lighthouse mobile scores of 99 performance, 100 accessibility, 100 best practices, 100 SEO; moved AI intake from a paid model to Groq's free plan; wrote ARCHITECTURE, PROMPTS, GTM, UNIT_ECONOMICS, METRICS, LANDING_COPY, TESTS, MODEL_TIERS and RETRO; messaged contacts for customer chats and started one conversation over text.
**Learned:** The AI invented request volumes for a dollar-only sentence and the page showed $50 when I had typed "3K a month", so the review step before calculating is essential. My lead form saved the lead but the confirmation email failed in testing; I am still checking the cause.
**Stuck on:** Waiting for customer chat replies, and the confirmation email failing in testing.
**Tomorrow:** Next steps: compute request counts in code from a stated dollar spend, verify the remaining provider prices, and finish the customer conversations.