#!/usr/bin/env bash
# ILMA Global Academy · install or update on the VPS, kept separate from every
# other site on the server. Run as root:
#
#   bash /home/said/ilmaglobalacademy/website/deploy/install.sh
#       -> https://ilmah.in/ilmaglobalacademy/   (needs one include line, see below)
#
#   bash /home/said/ilmaglobalacademy/website/deploy/install.sh academy.ilmah.in
#       -> https://academy.ilmah.in/             (own server block, ilmah.in config untouched)
#
# What it touches, and nothing else:
#   /home/said/ilmaglobalacademy/            code, private Node.js, donations data
#   user "ilma"                              runs the API (not www-data)
#   /etc/systemd/system/ilma-api.service     the API, 127.0.0.1 only, memory/CPU capped
#   /etc/nginx/snippets/ilma.conf            path mode
#   /etc/nginx/sites-available/ilma-academy.conf (+ link)  subdomain mode
# It never upgrades the system's Node.js, never edits another site's config, and
# only reloads nginx after "nginx -t" passes (a reload keeps running sites up).
set -euo pipefail

DOMAIN="${1:-}"
BASE=/home/said/ilmaglobalacademy
SITE=$BASE/website
DATA=$BASE/data
NODEDIR=$BASE/node
REPO=https://github.com/ilmaglobalacademy-ai/ilmablobalacademy.git
NODE_VER=v22.24.0

[ "$(id -u)" = 0 ] || { echo "Please run as root."; exit 1; }
if [ -n "$DOMAIN" ] && ! [[ "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]]; then echo "Not a valid domain: $DOMAIN"; exit 1; fi

echo "==> 1/6 Code in $SITE"
mkdir -p "$BASE"
if [ -d "$SITE/.git" ]; then git -C "$SITE" pull -q --ff-only; else git clone -q "$REPO" "$SITE"; fi
# continue with the freshly downloaded copy of this script
if [ -z "${ILMA_FRESH:-}" ]; then ILMA_FRESH=1 exec bash "$SITE/deploy/install.sh" "$@"; fi

echo "==> 2/6 Private Node.js $NODE_VER in $NODEDIR (system Node.js is not touched)"
case "$(uname -m)" in
  x86_64) ARCH=x64; SUM=041b90ba23e6cdf953295aa9eb437e4eba1e161eb492d52b63c1860ae428a463 ;;
  aarch64|arm64) ARCH=arm64; SUM=c43161714546e5d65752727747aa2cec49248b03429bc26d406a8c1b097cee85 ;;
  *) echo "Unsupported CPU: $(uname -m)"; exit 1 ;;
esac
if [ "$("$NODEDIR/bin/node" -v 2>/dev/null || true)" != "$NODE_VER" ]; then
  TMP=$(mktemp -d); F=node-$NODE_VER-linux-$ARCH.tar.gz
  curl -fsSL -o "$TMP/$F" "https://nodejs.org/dist/$NODE_VER/$F"
  echo "$SUM  $TMP/$F" | sha256sum -c --quiet
  rm -rf "$NODEDIR"; mkdir -p "$NODEDIR"
  tar -xzf "$TMP/$F" -C "$NODEDIR" --strip-components=1
  rm -rf "$TMP"
fi
NODE=$NODEDIR/bin/node

echo "==> 3/6 Own user 'ilma' and data folder"
id -u ilma >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin ilma
mkdir -p "$DATA"
# visitor countries: free DB-IP "IP to Country Lite" file (CC BY 4.0), refreshed when older than 25 days
GEO=$DATA/dbip-country-lite.csv.gz
if [ ! -s "$GEO" ] || [ -n "$(find "$GEO" -mtime +25 2>/dev/null)" ]; then
  for M in "$(date +%Y-%m)" "$(date -d '-1 month' +%Y-%m 2>/dev/null || true)"; do
    [ -n "$M" ] || continue
    if curl -fsSL --max-time 180 -o "$GEO.tmp" "https://download.db-ip.com/free/dbip-country-lite-$M.csv.gz" && gzip -t "$GEO.tmp" 2>/dev/null; then
      mv "$GEO.tmp" "$GEO"; echo "    Country database $M downloaded"; break
    fi
  done
  rm -f "$GEO.tmp"
  [ -s "$GEO" ] || echo "    Country database could not be downloaded now; visitors will show as Unknown country until the next run."
fi
chown -R ilma:ilma "$DATA"; chmod 700 "$DATA"

echo "==> 4/6 Admin login and port"
ENV=$SITE/server/.env
if ! grep -qs '^ADMIN_PASS_HASH=' "$ENV"; then (cd "$SITE" && "$NODE" server/setup-admin.js); fi
grep -qs '^ADMIN_PASS_HASH=' "$ENV" || { echo "Admin login was not saved. Run this script again."; exit 1; }
in_use() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
is_ilma() { curl -fsS --max-time 3 "http://127.0.0.1:$1/api/health" 2>/dev/null | grep -q '"service":"ilma"'; }
PORT=$(sed -n 's/^PORT=//p' "$ENV" | tail -1)
if [ -z "$PORT" ] || { in_use "$PORT" && ! is_ilma "$PORT"; }; then
  PORT=3077; while in_use "$PORT"; do PORT=$((PORT + 1)); done
fi
sed -i -e '/^PORT=/d' -e '/^HOST=/d' "$ENV"; printf 'PORT=%s\nHOST=127.0.0.1\n' "$PORT" >> "$ENV"
chmod o+x /home/said "$BASE"
chmod -R o+rX "$SITE" "$NODEDIR"
chown ilma:ilma "$ENV"; chmod 600 "$ENV"
echo "    API port: 127.0.0.1:$PORT (not reachable from the internet)"

echo "==> 5/6 API service 'ilma-api'"
sed "s#__NODE__#$NODE#" "$SITE/deploy/ilma-api.service" > /etc/systemd/system/ilma-api.service
systemctl daemon-reload
systemctl enable -q ilma-api
systemctl restart ilma-api
ok=""; for _ in 1 2 3 4 5 6 7 8 9 10; do is_ilma "$PORT" && { ok=1; break; }; sleep 1; done
[ -n "$ok" ] || { echo "The API did not start. Last log lines:"; journalctl -u ilma-api -n 20 --no-pager; exit 1; }
echo "    API is running"

echo "==> 6/6 nginx"
if ! command -v nginx >/dev/null 2>&1 || [ ! -d /etc/nginx ]; then
  echo "nginx is not installed here, so the web server was NOT changed."
  echo "The ILMA API is running (127.0.0.1:$PORT). Your web server must forward to it."
  echo "Programs serving the website ports 80/443:"
  ss -ltnp 2>/dev/null | grep -E ':(80|443) ' || echo "  (none found)"
  command -v docker >/dev/null 2>&1 && { echo "Docker containers:"; docker ps --format '  {{.Names}}  {{.Image}}  {{.Ports}}' 2>/dev/null || true; }
  echo "Send this output to get the matching setup steps."
  exit 0
fi
if [ -n "$DOMAIN" ]; then
  if [ -d /etc/nginx/sites-available ]; then CONF=/etc/nginx/sites-available/ilma-academy.conf; LINK=/etc/nginx/sites-enabled/ilma-academy.conf
  else CONF=/etc/nginx/conf.d/ilma-academy.conf; LINK=""; fi
  NEW=$(sed -e "s#__DOMAIN__#$DOMAIN#" -e "s#__PORT__#$PORT#" "$SITE/deploy/nginx-ilma-subdomain.conf")
else
  mkdir -p /etc/nginx/snippets; CONF=/etc/nginx/snippets/ilma.conf; LINK=""
  NEW=$(sed "s#__PORT__#$PORT#" "$SITE/deploy/nginx-ilma.conf")
fi
OLD=""; [ -f "$CONF" ] && OLD=$(cat "$CONF")
if printf '%s' "$OLD" | grep -q "managed by Certbot"; then
  # keep certbot's https settings: only update the API port
  NEW=$(printf '%s\n' "$OLD" | sed -E "s#proxy_pass http://127\.0\.0\.1:[0-9]+;#proxy_pass http://127.0.0.1:$PORT;#")  # and bring the static-files line (cache + gzip for models, scripts, textures) up to date
  if [ -n "$DOMAIN" ]; then
    STATIC=$(grep -F 'location ~* \.(css|js' "$SITE/deploy/nginx-ilma-subdomain.conf" | head -n1)
    [ -n "$STATIC" ] && NEW=$(printf '%s\n' "$NEW" | L="$STATIC" awk 'BEGIN { L = ENVIRON["L"] } index($0, "location ~* \\.(css|js") { print L; next } { print }')
  fi
fi
printf '%s\n' "$NEW" > "$CONF"
[ -n "$LINK" ] && ln -sf "$CONF" "$LINK"
if ! nginx -t >/tmp/ilma-nginx-test.log 2>&1; then
  if [ -n "$OLD" ]; then printf '%s\n' "$OLD" > "$CONF"
  elif [ -n "$LINK" ]; then rm -f "$LINK" "$CONF"
  elif ! grep -Rqs "include snippets/ilma.conf" /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ /etc/nginx/nginx.conf; then rm -f "$CONF"
  else printf '# ILMA: disabled after a failed test\n' > "$CONF"; fi
  echo "nginx test failed, so ILMA's nginx change was undone and nginx was NOT reloaded."
  echo "Your other sites keep running as before. Details:"; cat /tmp/ilma-nginx-test.log
  exit 1
fi

if [ -z "$DOMAIN" ] && ! grep -Rqs "include snippets/ilma.conf" /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ /etc/nginx/nginx.conf; then
  echo
  echo "One step left. Add this line inside the server { } block for ilmah.in"
  echo "(the block with 'listen 443' if you use SSL), then run this script again:"
  echo
  echo "    include snippets/ilma.conf;"
  echo
  echo "Files that mention ilmah.in:"; grep -rl "ilmah.in" /etc/nginx/ 2>/dev/null || true
  exit 0
fi
systemctl reload nginx
echo
if [ -n "$DOMAIN" ]; then
  if grep -qs "managed by Certbot" "$CONF"; then echo "LIVE: https://$DOMAIN/   Admin: https://$DOMAIN/admin"
  else echo "LIVE: http://$DOMAIN/   Admin: http://$DOMAIN/admin"; echo "For https run:  certbot --nginx -d $DOMAIN"; fi
else
  echo "LIVE: https://ilmah.in/ilmaglobalacademy/   Admin: https://ilmah.in/ilmaglobalacademy/admin"
fi
