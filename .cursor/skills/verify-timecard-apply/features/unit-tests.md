## Sub-features

- `npx vitest run test/unit` runs `test/unit/**` and must exit 0.
- `pnpm test:e2e` runs `test/e2e/timecard-apply.spec.ts` under Playwright.
- `npx tsc --noEmit` type-checks `src/`.

## How to get to it (user POV)

`pnpm test` / `pnpm build` per `README.md` and `package.json`.

## Driving it with verify.py

Checks 1 and 2 of `python3 .cursor/skills/verify-timecard-apply/scripts/verify.py` run `npx tsc --noEmit` and `npx vitest run test/unit` and require exit 0.

## Gotchas

The Playwright spec under `test/e2e/` fails if vitest collects it (`Playwright Test did not expect test.beforeEach() to be called here`). `vitest.config.ts` excludes `test/e2e/**`; keep that exclusion when changing the config.
