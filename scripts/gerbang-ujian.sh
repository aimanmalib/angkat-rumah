#!/usr/bin/env bash
# Local + Depot CI gate: lint, typecheck, unit tests (+ solver once levels exist), build, size, no external URLs, i18n parity.
# Usage: bash scripts/gerbang-ujian.sh   (from repo root; needs node 22 + pnpm install done)
set -euo pipefail
cd "$(dirname "$0")/.."

langkah() { printf '\n== %s\n' "$1"; }
gagal() { echo "GERBANG GAGAL: $*" >&2; exit 1; }

langkah lint
pnpm -s lint

langkah typecheck
pnpm -s typecheck

langkah "ujian unit"
pnpm -s test --reporter=dot

langkah "par level (pnpm levels:par)"
pnpm -s levels:semak >/dev/null || gagal "par lapuk atau level tidak boleh selesai: jalankan pnpm levels:par"

langkah build
pnpm -s build >/dev/null

langkah "saiz dist"
# Limit lives in public/config/game.json (had_dist_bait, PRD D19 = 1.5 MB).
had=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("public/config/game.json","utf8")).had_dist_bait)')
saiz=$(find dist -type f -printf '%s\n' | awk '{ s += $1 } END { print s + 0 }')
echo "dist = $saiz bait (had $had)"
[ "$saiz" -le "$had" ] || gagal "dist/ $saiz bait melebihi had $had"

langkah "tiada URL luar dalam dist (D18)"
# XML namespaces are identifiers, not network requests.
luar=$(grep -rEoh 'https?://[^"'"'"' )>]+' dist | grep -vE '^https?://www\.w3\.org/' | sort -u || true)
[ -z "$luar" ] || gagal "URL luar dalam dist: $luar"

langkah "pariti i18n"
node -e '
const fs = require("fs");
const en = Object.keys(JSON.parse(fs.readFileSync("src/i18n/en.json", "utf8"))).sort();
const ms = Object.keys(JSON.parse(fs.readFileSync("src/i18n/ms.json", "utf8"))).sort();
const kurang = (a, b) => a.filter((k) => !b.includes(k));
const x = kurang(en, ms), y = kurang(ms, en);
if (x.length || y.length) { console.error("tiada dalam ms:", x, "tiada dalam en:", y); process.exit(1); }
console.log(`${en.length} kunci, sama`);
'

echo
echo "GERBANG LULUS"
