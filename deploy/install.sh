#!/usr/bin/env bash
# One-step install / update for the VPS. Run as root:
#   bash /home/said/ilmaglobalacademy/website/deploy/install.sh
set -euo pipefail
BASE=/home/said/ilmaglobalacademy
SITE=$BASE/website
REPO=https://github.com/ilmaglobalacademy-ai/ilmablobalacademy.git

echo "==> Code"
mkdir -p "$BASE/data"
if [ -d "$SITE/.git" ]; then git -C "$SITE" pull --ff-only; else git clone "$REPO" "$SITE"; fi

echo "==> Node.js"
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs
fi
NODE=$(command -v node)
RUNAS=www-data; id -u www-data >/dev/null 2>&1 || RUNAS=nginx

echo "==> Admin login"
if ! grep -qs '^ADMIN_PASS_HASH=' "$SITE/server/.env"; then (cd "$SITE" && "$NODE" server/setup-admin.js); fi
grep -qs '^ADMIN_PASS_HASH=' "$SITE/server/.env" || { echo "Admin login was not saved. Run this script again."; exit 1; }

echo "==> Permissions"
chmod o+x /home/said "$BASE"
chmod -R o+rX "$SITE"
chown "$RUNAS" "$SITE/server/.env"; chmod 600 "$SITE/server/.env"
chown -R "$RUNAS" "$BASE/data"; chmod 700 "$BASE/data"

echo "==> API service"
sed -e "s#/usr/bin/node#$NODE#" -e "s#^User=.*#User=$RUNAS#" "$SITE/deploy/ilma-api.service" > /etc/systemd/system/ilma-api.service
systemctl daemon-reload
systemctl enable ilma-api >/dev/null
systemctl restart ilma-api
sleep 1
curl -fsS http://127.0.0.1:3077/api/health && echo

echo "==> nginx"
mkdir -p /etc/nginx/snippets
cp "$SITE/deploy/nginx-ilma.conf" /etc/nginx/snippets/ilma.conf
if grep -rqs "snippets/ilma.conf" /etc/nginx/sites-enabled/ /etc/nginx/conf.d/ /etc/nginx/nginx.conf; then
  nginx -t && systemctl reload nginx
  echo "LIVE: https://ilmah.in/ilmaglobalacademy/   Admin: https://ilmah.in/ilmaglobalacademy/admin"
else
  echo
  echo "One manual step left: add this line inside the server { } block for ilmah.in"
  echo "(the one with 'listen 443' if you have SSL), then run this script again:"
  echo
  echo "    include snippets/ilma.conf;"
  echo
  echo "Files that mention ilmah.in:"; grep -rl "ilmah.in" /etc/nginx/ 2>/dev/null || true
fi
