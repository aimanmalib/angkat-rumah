#!/usr/bin/env bash
# bash tools/zip/semak.sh [zip] — checks the itch zip (PRD H9): it opens, index.html is at the root, the font licence
# travels with the font (D-20), no external URL outside that licence (D18), then serves the unpacked files from a nested
# subfolder (as itch does) and runs the smoke, level and H4 e2e against it in WebKit iPhone 13 + Chromium; any request
# answered >= 400 fails. Two workers, a 90 s test timeout and two retries: this checks packaging, not speed, on a shared
# host whose load swings 7 to 30 (D-45). On the host run it through ~/ops/autopilot/bin/ujian-pelayar.sh.
set -euo pipefail
akar=$(cd "$(dirname "$0")/../.." && pwd)
zipf=$(realpath "${1:-$akar/dist/angkat-rumah-web.zip}")
gagal() { echo "ZIP GAGAL: $*" >&2; exit 1; }

unzip -tq "$zipf" >/dev/null || gagal "unzip -t"
senarai=$(unzip -Z1 "$zipf")
grep -qx 'index.html' <<<"$senarai" || gagal "index.html is not at the zip root"
grep -qE '^assets/young-serif-[^/]+\.woff2$' <<<"$senarai" || gagal "font missing"
grep -qx 'assets/OFL-YoungSerif.txt' <<<"$senarai" || gagal "OFL licence missing next to the font (D-20)"

kerja=$(mktemp -d)
pid=''
trap '[ -n "$pid" ] && kill "$pid" 2>/dev/null; rm -rf "$kerja"' EXIT
sub="$kerja/www/html/build-7/angkat-rumah"
mkdir -p "$sub"
unzip -q "$zipf" -d "$sub"

dibenarkan=$(node -e '
const c = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"));
const t = c.tradisi;
const laman = c.laman ? [c.laman.url, c.laman.imej_sosial.url] : []; // v1.3.6 (D-63); older zips have no laman block
console.log([t.repo, ...t.sumber.map((s) => s.url), ...laman].join("\n"));
' "$sub/config/game.json")
luar=$(grep -rEoh --exclude=OFL-YoungSerif.txt 'https?://[^"'"'"' )>]+' "$sub" | grep -vE '^https?://www\.w3\.org/' | sort -u \
  | grep -vxF -f <(printf '%s\n' "$dibenarkan") || true)
[ -z "$luar" ] || gagal "external URL in zip: $luar"

port=${ZIP_PORT:-4393}
: >"$kerja/404.log"
node "$akar/tools/zip/layan.mjs" "$kerja/www" "$port" "$kerja/404.log" &
pid=$!
for _ in $(seq 50); do curl -fsS -o /dev/null "http://127.0.0.1:$port/html/build-7/angkat-rumah/" && break; sleep 0.2; done

cd "$akar"
rc=0
E2E_URL="http://127.0.0.1:$port/html/build-7/angkat-rumah/" pnpm -s exec playwright test ${ZIP_SPEC:-asap level h4} \
  --project webkit-iphone13 --project chromium-desktop --reporter=dot --workers=2 \
  --timeout="${ZIP_TIMEOUT_MS:-90000}" --retries=2 || rc=$?
[ ! -s "$kerja/404.log" ] || gagal "missing files requested: $(sort -u "$kerja/404.log" | tr '\n' ' ')"
[ "$rc" -eq 0 ] || gagal "e2e against the unpacked zip (exit $rc)"
echo "ZIP LULUS: $(basename "$zipf") $(stat -c %s "$zipf") bytes, $(wc -l <<<"$senarai") files, sha256 $(sha256sum "$zipf" | cut -d' ' -f1)"
