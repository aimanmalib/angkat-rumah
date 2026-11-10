#!/bin/bash
# Deploy the angkat-rumah STAGING copy (PRD D12) to https://angkatrumah.cdcd.my/<token>/. Host only; no other deploy target.
#   deploy/deploy.sh             build dist/ from a CLEAN tree (git archive HEAD), publish it as a new release, switch to it
#   deploy/deploy.sh --rollback  switch back to the previous release (folder kept on the host)
#   deploy/deploy.sh --status    container, current/previous release, public status codes (URL is not printed)
# Host state lives in ~/ops/angkat-rumah/ (PEMENTASAN_DIR), never in the repo (the repo goes public on 28 Nov):
#   pementasan.env  0600, PEMENTASAN_URL=https://angkatrumah.cdcd.my/<24-char token>/ (created on first deploy)
#   nginx/          generated default.conf (token inside) + kepala.inc, mounted as a FOLDER
#   keluaran/<tag>/ one folder per release; `semasa` and `sebelum` are relative symlinks inside it
set -eu
cd "$(dirname "$0")"
DIR="${PEMENTASAN_DIR:-$HOME/ops/angkat-rumah}"
export PEMENTASAN_DIR="$DIR"
DC="docker compose -p angkat-rumah -f compose.yaml"
HOS=angkatrumah.cdcd.my
SIMPAN=3  # releases kept on disk (current + previous + one more)
# Node 22 from nvm first: cron and plain shells may find /usr/bin/node v18 (~/CLAUDE.md).
n22=$(ls -d "$HOME"/.nvm/versions/node/v22*/bin 2>/dev/null | tail -1 || true)
[ -n "$n22" ] && export PATH="$n22:$PATH"

umask 077
mkdir -p "$DIR/nginx" "$DIR/keluaran"
chmod 700 "$DIR"; chmod 755 "$DIR/nginx" "$DIR/keluaran"  # the container's nginx workers read these
ENV="$DIR/pementasan.env"
if [ ! -s "$ENV" ]; then
  token=$(LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c 24 || true)
  printf 'PEMENTASAN_URL=https://%s/%s/\n' "$HOS" "$token" >"$ENV"
  chmod 600 "$ENV"
fi
URL=$(sed -n 's/^PEMENTASAN_URL=//p' "$ENV")
TOKEN=$(printf '%s' "$URL" | sed -n "s#^https://$HOS/\([A-Za-z0-9]\{24\}\)/\$#\1#p")
[ -n "$TOKEN" ] || { echo "PEMENTASAN_URL dalam $ENV tidak sah (https://$HOS/<24 aksara>/)"; exit 1; }
K="$DIR/keluaran"

kod() { curl -s -m 20 -o /dev/null -w '%{http_code}' "$1" || true; }

tukar() {  # tukar <link> <target>: atomic symlink switch (relative, so it also resolves inside the container)
  ln -sfn "$2" "$K/.$1.baru" && mv -T "$K/.$1.baru" "$K/$1"
}

case "${1:-}" in
  --status)
    $DC ps --format '{{.Name}} {{.Status}}'
    echo "semasa $(readlink "$K/semasa" 2>/dev/null) · sebelum $(readlink "$K/sebelum" 2>/dev/null)"
    echo "permainan $(kod "$URL") · akar $(kod "https://$HOS/")"; exit 0 ;;
  --rollback)
    prev=$(readlink "$K/sebelum" 2>/dev/null) && [ -d "$K/$prev" ] || { echo "tiada keluaran sebelum"; exit 1; }
    cur=$(readlink "$K/semasa")
    tukar semasa "$prev"; tukar sebelum "$cur"
    echo "undur: semasa $prev (sebelum $cur)" ;;
  "")
    [ -z "$(git -C .. status --porcelain)" ] || { echo "tree kotor: komit dahulu (keluaran dibina dari HEAD)"; exit 1; }
    df -h / | awk 'NR==2 && $4+0 < 8 {print "cakera < 8G kosong, berhenti"; f=1} END {exit f}'
    TAG=$(git -C .. rev-parse --short HEAD)-$(date +%Y%m%d%H%M)
    ctx=$(mktemp -d); trap 'rm -rf "$ctx"' EXIT
    git -C .. archive HEAD | tar -x -C "$ctx"   # clean clone: ignored/untracked files never reach the release
    (cd "$ctx" && CI=1 pnpm install --frozen-lockfile --silent && pnpm -s build >/dev/null)
    umask 022
    cp -r "$ctx/dist" "$K/$TAG" && chmod -R a+rX "$K/$TAG"   # built under umask 077; nginx workers must read it
    cur=$(readlink "$K/semasa" 2>/dev/null || true)
    tukar semasa "$TAG"
    [ -n "$cur" ] && tukar sebelum "$cur"
    # Keep the newest $SIMPAN release folders, plus whatever the links point at.
    ls -1t "$K" | grep -vxF -e semasa -e sebelum | tail -n +$((SIMPAN + 1)) \
      | grep -vxF -e "$TAG" -e "${cur:-/}" | sed "s#^#$K/#" | xargs -r rm -rf
    echo "keluaran $TAG" ;;
  *) echo "guna: deploy.sh [--status|--rollback]"; exit 2 ;;
esac

# Config: regenerated each run; the folder mount + force-recreate means the container never reads a stale inode.
umask 022
sed "s#@TOKEN@#$TOKEN#g" nginx.conf.template >"$DIR/nginx/default.conf.baru"
cp kepala.inc "$DIR/nginx/kepala.inc"
if ! cmp -s "$DIR/nginx/default.conf.baru" "$DIR/nginx/default.conf" || [ -z "$($DC ps -q web)" ]; then
  mv "$DIR/nginx/default.conf.baru" "$DIR/nginx/default.conf"
  $DC up -d --force-recreate web
else
  rm -f "$DIR/nginx/default.conf.baru"
  lama=$($DC ps -q web)
  $DC up -d web  # image/spec changed in compose.yaml → recreated (fresh nginx, no reload needed); no-op when identical (D-42)
  [ "$($DC ps -q web)" != "$lama" ] || docker exec angkat-rumah nginx -s reload >/dev/null
fi
docker cp angkatrumah.traefik.yaml coolify-proxy:/traefik/dynamic/angkatrumah.yaml >/dev/null
for _ in $(seq 20); do [ "$(docker inspect -f '{{.State.Health.Status}}' angkat-rumah)" = healthy ] && break; sleep 3; done

# A fresh route/cert can take a while: wait and retry before declaring failure (house rule, 25 Oct 2026).
k=000; a=000; robot=
for _ in $(seq 6); do
  k=$(kod "$URL"); a=$(kod "https://$HOS/")
  robot=$(curl -s -m 20 -o /dev/null -D - "$URL" | tr -d '\r' | grep -i '^x-robots-tag: noindex' || true)
  [ "$k" = 200 ] && [ "$a" = 404 ] && [ -n "$robot" ] && break; sleep 10
done
echo "permainan $k · akar $a · noindex ${robot:+ya}"
[ "$k" = 200 ] && [ "$a" = 404 ] && [ -n "$robot" ] || { echo "AMARAN: pementasan belum sihat; undur: deploy/deploy.sh --rollback"; exit 1; }
