#!/usr/bin/env bash
# pnpm zip [ref] — the itch.io upload zip (PRD H9, D15), built from a git ref (default HEAD) in a clean export of that
# ref, never from the working folder, so the zip is exactly what the tag holds (D-45). Output: dist/angkat-rumah-web.zip
# with index.html at the zip root (itch serves the zip's top level) and the OFL licence next to the bundled font (D-20).
# File times are pinned to the commit time and names sorted, so the same ref gives the same sha256.
set -euo pipefail
akar=$(cd "$(dirname "$0")/../.." && pwd)
ref=${1:-HEAD}
sha=$(git -C "$akar" rev-parse --verify "$ref^{commit}")
masa=$(git -C "$akar" show -s --format=%ct "$sha")
kerja=$(mktemp -d)
trap 'rm -rf "$kerja"' EXIT

git -C "$akar" archive "$sha" | tar -x -C "$kerja"
(cd "$kerja" && CI=1 pnpm install --frozen-lockfile --prefer-offline >/dev/null && pnpm -s build >/dev/null)

fon=$(find "$kerja/dist/assets" -name 'young-serif-*.woff2' | head -n 1)
[ -n "$fon" ] || { echo "zip: bundled font not found in dist/assets" >&2; exit 1; }
cp "$kerja/node_modules/@fontsource/young-serif/LICENSE" "$(dirname "$fon")/OFL-YoungSerif.txt"

find "$kerja/dist" -exec touch -h -d "@$masa" {} +
mkdir -p "$akar/dist"
keluar="$akar/dist/angkat-rumah-web.zip"
rm -f "$keluar"
(cd "$kerja/dist" && find . -type f -printf '%P\n' | LC_ALL=C sort | TZ=UTC zip -X -D -q -9 "$keluar" -@)

echo "ref $ref = $sha"
echo "$keluar $(stat -c %s "$keluar") bytes"
sha256sum "$keluar" | cut -d' ' -f1
