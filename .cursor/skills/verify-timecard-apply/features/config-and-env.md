## Sub-features

- `loadConfig(customConfig?)` merges `defaultConfig`, environment variables (`CLOCK_IN_TIME`, `CLOCK_OUT_TIME`, `APPLICATION_REASON`, `HEADLESS`, `DEBUG`, `DRY_RUN`), then `customConfig`.
- `loadConfigFromFile(path)` reads a JSON config file, returning `null` when missing or unreadable.
- Every `process.env.X` read under `src/` is documented in `.env.example` (checked by `test/unit/env-docs.test.ts` when present).

## How to get to it (user POV)

Set variables in `.env` or the shell and run `pnpm timecard-apply`; `config.json` is the default `-c` path.

## Driving it with verify.py

Check 3 of `python3 .cursor/skills/verify-timecard-apply/scripts/verify.py` runs `loadConfig()` with `CLOCK_IN_TIME=0930` and requires `clockInTime: "0930"`.

## Gotchas

`.env` is gitignored and must never be opened by an agent; pass variables in the process environment instead. `HEADLESS`, `DEBUG`, and `DRY_RUN` only turn on when the value is the exact string `true`.
