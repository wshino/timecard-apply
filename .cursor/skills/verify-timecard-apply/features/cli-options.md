## Sub-features

- `parseCliArguments()` parses `-c/--config`, `-d/--dry-run`, `--headless`, `--debug`, `--clock-in`, `--clock-out`, `--reason`, `--max-rows`, `--date-from`, `--date-to`.
- `mergeConfigWithCliOptions(baseConfig, cliOptions)` overrides config values with parsed flags.

## How to get to it (user POV)

`pnpm timecard-apply --clock-in 0930 --clock-out 1830 --dry-run` (documented in `README.md`).

## Driving it with verify.py

Check 4 of `python3 .cursor/skills/verify-timecard-apply/scripts/verify.py` sets `process.argv` to `['node', 'timecard-apply', '--clock-in', '0915', '--dry-run']`, runs `parseCliArguments()` then `mergeConfigWithCliOptions(defaultConfig, ...)`, and requires `clockInTime: "0915"` and `dryRun: true`.

## Gotchas

`--clock-in` and `--clock-out` have commander defaults (`1000` / `1900`), so they always override `config.json` and environment variables. `--date-from`, `--date-to`, and `--max-rows` are parsed but not applied by the entry point.
