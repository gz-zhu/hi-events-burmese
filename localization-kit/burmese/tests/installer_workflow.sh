#!/usr/bin/env bash
set -euo pipefail
target=$1
installed=$2
next=$3
"$installed/scripts/verify-burmese.sh" --target "$target"
base=$(git -C "$target" rev-parse HEAD)
"$next/scripts/update-burmese.sh" --target "$target" --dry-run
test "$base" = "$(git -C "$target" rev-parse HEAD)"
"$next/scripts/update-burmese.sh" --target "$target"
"$next/scripts/verify-burmese.sh" --target "$target"
"$next/scripts/rollback-burmese.sh" --target "$target"
"$installed/scripts/verify-burmese.sh" --target "$target"
"$next/scripts/update-burmese.sh" --target "$target"
"$next/scripts/verify-burmese.sh" --target "$target"
test -z "$(git -C "$target" status --porcelain)"
