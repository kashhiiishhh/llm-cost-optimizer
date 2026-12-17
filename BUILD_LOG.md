# Build Log

 Started on Dec 17 and submitting on Dec 21, so I have 5 working days instead of 6.

## Day 1 — 2026-12-17
**Hours worked:** 3
**Shipped today:** Scaffolded a Next.js + TypeScript + Tailwind app, pushed it to GitHub, added Vitest and Zod, wrote the workload and price types, a monthly cost function with 2 tests, and a CI workflow that runs lint, typecheck and tests (green).
**Learned:** npm rejects capitalised folder names with `create-next-app .`. Vitest needed a newer `@types/node`. CI failed because Next.js route types are generated locally, so I added `next typegen` before the typecheck.
**Stuck on:** Dependency conflicts during setup, and the first CI failure. Both fixed.
**Tomorrow:** Record real prices from official pages in PRICING_SOURCES.md, build the price table, and add the downgrade, caching and batch calculations with tests.