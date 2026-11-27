#!/usr/bin/env bash
set -euo pipefail

# Verifies that disabling the path-traversal guard in src/boundary.ts
# causes the test suite to fail (proving the test is load-bearing).

TARGET="src/boundary.ts"
BACKUP="$(mktemp)"
cp "$TARGET" "$BACKUP"

cleanup() {
  cp "$BACKUP" "$TARGET"
  rm -f "$BACKUP"
}
trap cleanup EXIT

# Baseline must pass first
npm test >/dev/null

# Inject a fail-open mutation (disable isWithinRoot check)
node -e '
  const fs = require("node:fs");
  let src = fs.readFileSync("src/boundary.ts", "utf8");
  src = src.replace("return rel === \x27\x27 || (!rel.startsWith(\x27..\x27) && !path.isAbsolute(rel));", "return true;");
  fs.writeFileSync("src/boundary.ts", src);
'

if npm test >/dev/null 2>&1; then
  echo "MUTATION CHECK FAILED: tests still passed with boundary guard disabled!"
  exit 1
fi

echo "MUTATION CHECK PASSED: disabling boundary guard caused tests to fail."
