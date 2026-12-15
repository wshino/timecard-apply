#!/usr/bin/env python3
"""Prove wshino/timecard-apply builds, its vitest suite passes without test/e2e,
and its config/CLI surface still reads env vars and flags."""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
PROBE = ROOT / ".verify-probe.ts"


def run(args, env=None):
    return subprocess.run(
        args,
        cwd=ROOT,
        capture_output=True,
        text=True,
        env={**os.environ, **(env or {})},
    )


def last_json_line(text):
    for line in reversed(text.strip().splitlines()):
        line = line.strip()
        if line.startswith("{"):
            return json.loads(line)
    return None


def main():
    results = []

    def check(name, ok, detail=""):
        print(f"{'PASS' if ok else 'FAIL'} {name}")
        if not ok and detail:
            print(detail.rstrip()[-3000:])
        results.append(ok)

    r = run(["npx", "tsc", "--noEmit"])
    check("tsc --noEmit", r.returncode == 0, r.stdout + r.stderr)

    r = run(["npx", "vitest", "run"])
    out = r.stdout + r.stderr
    check("vitest run exits 0", r.returncode == 0, out)
    check("vitest run collects no test/e2e spec", "test/e2e" not in out, out)

    try:
        PROBE.write_text(
            "import { loadConfig } from './src/config';\n"
            "console.log(JSON.stringify(loadConfig()));\n"
        )
        r = run(["npx", "ts-node", PROBE.name], env={"CLOCK_IN_TIME": "0930"})
        cfg = last_json_line(r.stdout) or {}
        check(
            "loadConfig reads CLOCK_IN_TIME from env",
            r.returncode == 0 and cfg.get("clockInTime") == "0930",
            r.stdout + r.stderr,
        )

        PROBE.write_text(
            "process.argv = ['node', 'timecard-apply', '--clock-in', '0915', '--dry-run'];\n"
            "import { parseCliArguments, mergeConfigWithCliOptions } from './src/cli';\n"
            "import { defaultConfig } from './src/config';\n"
            "const c = mergeConfigWithCliOptions(defaultConfig, parseCliArguments());\n"
            "console.log(JSON.stringify({ clockInTime: c.clockInTime, dryRun: c.dryRun }));\n"
        )
        r = run(["npx", "ts-node", PROBE.name])
        merged = last_json_line(r.stdout) or {}
        check(
            "CLI flags override config (--clock-in 0915 --dry-run)",
            r.returncode == 0
            and merged.get("clockInTime") == "0915"
            and merged.get("dryRun") is True,
            r.stdout + r.stderr,
        )
    finally:
        PROBE.unlink(missing_ok=True)

    failed = results.count(False)
    print(f"verify-timecard-apply: {failed} check(s) failed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
