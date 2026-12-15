---
name: verify-timecard-apply
description: Prove wshino/timecard-apply still builds, runs its vitest unit suite without collecting the Playwright spec, and still reads config from environment variables and CLI flags. Use after editing src/, test/, vitest.config.ts, package.json, or .env.example.
---

# Verify timecard-apply

The surface is the CLI `pnpm timecard-apply`, which logs into King of Time in a browser. A live login is out of reach here (no credentials, external site), so this skill drives the local surfaces the CLI is built from: the TypeScript build, the vitest unit suite, `loadConfig()` from `src/config.ts`, and `parseCliArguments()` / `mergeConfigWithCliOptions()` from `src/cli.ts`.

## Launch

```
pnpm install --frozen-lockfile
```

No server to keep alive. `pnpm timecard-apply` itself launches Chromium and needs `KINGOFTIME_ID` / `KINGOFTIME_PASSWORD` in `.env`; do not open `.env` or run it during verification.

## Doctor

```
node -v && npx tsc --noEmit
```

## Drive

From the repo root:

```
python3 .cursor/skills/verify-timecard-apply/scripts/verify.py
```

It prints PASS or FAIL per check and exits 1 on any failure:

1. `npx tsc --noEmit` exits 0;
2. `npx vitest run` exits 0 and collects no `test/e2e` spec;
3. `loadConfig()` with `CLOCK_IN_TIME=0930` returns `clockInTime: "0930"`;
4. `parseCliArguments()` + `mergeConfigWithCliOptions()` with `--clock-in 0915 --dry-run` returns `clockInTime: "0915"` and `dryRun: true`.

## Evidence

Paste the whole script output, ending in `verify-timecard-apply: N check(s) failed`. The exit status is the verdict: PASS only when it is 0.

## Cleanup

`verify.py` deletes its temporary probe file `.verify-probe.ts` in a `finally` block. Importing the logger module creates `logs/` (gitignored); nothing else is written.

## Limits

Login, browser driving, and submitting a real timecard application are not covered: they need credentials and a live King of Time session. Changes to the browser flow in `src/timecard-apply.ts` are proven only by `npx tsc --noEmit` and, when present, the static wiring test `test/unit/entry-wiring.test.ts`.

See `features/README.md` for the feature map.
