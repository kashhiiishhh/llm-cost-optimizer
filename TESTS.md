# TESTS.md

14 automated tests, run with Vitest.

**Run all of them:** `npm install` then `npm test`
**CI:** `.github/workflows/ci.yml` runs lint, type-check and tests on every push to `main`.

## src/lib/engine/cost.test.ts (2 tests)
Base monthly cost calculation.
- matches a hand-calculated value
- returns 0 when there are no requests

## src/lib/engine/engine.test.ts (8 tests)
The cost engine. These use made-up fixture prices (not real provider prices) so each expected value can be checked by hand.
- downgrades to the cheapest model that meets the quality tier
- never downgrades below frontier when quality is frontier
- calculates caching savings by hand on the current model
- does not count caching savings on a model we replaced
- applies batch savings only to the batchable share
- routes the assumed share of easy chat requests to the small model
- applies the 20% committed discount only to what is left
- lever savings add up exactly to total savings (proves levers are not double-counted)

## src/lib/intake.test.ts (4 tests)
Validation of the LLM's output before anything is calculated.
- accepts valid JSON, even wrapped in code fences
- rejects text that is not JSON
- rejects values outside the allowed range (a share above 1)
- replaces an unknown model and marks it as inferred