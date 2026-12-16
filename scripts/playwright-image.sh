#!/usr/bin/env bash
# Prints the Playwright Docker image that matches the Playwright in bun.lock.
# CI's axe and e2e jobs run inside it (#264). Each Playwright release expects
# its own browser build, so the image follows the lockfile: a bump of
# @playwright/test, by hand or by `bun run deps:update`, moves both.
set -euo pipefail

cd "$(dirname "$0")/.."

# Lockfile entries look like:     "playwright-core": ["playwright-core@1.65.0", ...
versions=$(
  { grep -oE '\["(@playwright/test|playwright|playwright-core)@[^"]+"' bun.lock || true; } |
    sed -E 's/.*@//; s/"$//' |
    sort -u
)

if [ -z "$versions" ]; then
  echo "No @playwright/test, playwright or playwright-core in bun.lock." >&2
  exit 1
fi

if [ "$(wc -l <<<"$versions")" -ne 1 ]; then
  echo "bun.lock holds more than one Playwright version: $(paste -sd ' ' - <<<"$versions")." >&2
  echo "One image fits one version. See which package holds the other with: grep -n '\"playwright' bun.lock" >&2
  exit 1
fi

echo "mcr.microsoft.com/playwright:v${versions}-noble"
