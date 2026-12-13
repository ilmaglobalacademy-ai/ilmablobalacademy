# ILMA Global Academy · Website

Multi-page website (HTML + CSS + JS) plus a tiny zero-dependency Node.js API for donations and the admin panel.
Design: royal navy + gold, English only, prices in ₹.
Live URL: **https://ilmah.in/ilmaglobalacademy/**

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `about.html` | Our Vision (story, mission, values, roadmap, campus) |
| `academics.html` | Six pillars, school structure, a day at ILMA |
| `journey.html` | 365-day calendar, episodes, milestones |
| `donate.html` | 3-step donation: amount → name & country → UPI QR → "I've paid" |
| `donors.html` | Public Donor Wall: top supporters podium, leaderboard, latest gifts, by country |
| `admin.html` | Locked admin panel (not indexed): verify each gift with Yes / No |

## Daily update (after each video): edit `assets/config.js` only

```js
raised: 1250000,        // ₹ raised so far
donors: 84,
lastUpdated: "2027-01-05",
journey: [
  { day: 1, title: "Why I am building this school", url: "https://youtube.com/..." },
  { day: 2, title: "Looking for our first classroom", url: "https://instagram.com/..." },
]
```

The Day counter, progress bars, 365 calendar and episode list all update from this file.
UPI ID and payee name are also set there (`upiId`, `payeeName`).

## Changing page text

Page content lives in `src/pages/*.html`; the shared header and footer in `src/partials/`.
After editing them, rebuild the pages:

```bash
python3 build.py
```

## Donations and admin

1. A donor pays by UPI QR and presses **"I've paid"**. The gift is saved as **Pending** (name, country, amount, UPI ref).
2. Open **https://ilmah.in/ilmaglobalacademy/admin** and log in.
3. Check your UPI app for the amount/UPI ref, then press **✓ Yes** (verified) or **✕ No** (rejected).
4. Verified gifts appear on the Donor Wall and the home-page leaderboard, and the total raised updates automatically.

The admin panel also has: add an offline/cash gift, hide a donor's name (anonymous), undo, delete, CSV export.
Total raised = `BASE_RAISED` (your own ₹10 lakh) + all verified gifts.

## Deploy on the VPS

```bash
ssh root@200.234.32.137
```

Install Node.js 18+ if `node -v` shows nothing or an older version:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt-get install -y nodejs
```

```bash
mkdir -p /home/said/ilmaglobalacademy/data && cd /home/said/ilmaglobalacademy && git clone https://github.com/ilmaglobalacademy-ai/ilmablobalacademy.git website
```

Create the admin login (asks for username and password; only a scrypt hash is stored, in `server/.env`, which is never committed):

```bash
cd /home/said/ilmaglobalacademy/website && node server/setup-admin.js
```

```bash
chown www-data /home/said/ilmaglobalacademy/website/server/.env && chown -R www-data /home/said/ilmaglobalacademy/data
```

Start the API as a service:

```bash
cp /home/said/ilmaglobalacademy/website/deploy/ilma-api.service /etc/systemd/system/ && systemctl daemon-reload && systemctl enable --now ilma-api
```

```bash
curl -s http://127.0.0.1:3077/api/health
```

Add inside the `server { ... }` block for `ilmah.in` (find it with `grep -rl "ilmah.in" /etc/nginx/`):

```nginx
location = /ilmaglobalacademy { return 301 /ilmaglobalacademy/; }

location /ilmaglobalacademy/api/ {
    proxy_pass http://127.0.0.1:3077;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    client_max_body_size 16k;
}

location /ilmaglobalacademy/ {
    alias /home/said/ilmaglobalacademy/website/;
    index index.html;
    try_files $uri $uri.html $uri/ =404;

    location ~ /(\.git|\.env|src/|server/|deploy/|data/|build\.py|README\.md) { deny all; }
    location ~* \.(css|js|svg|png|jpg|webp)$ { expires 7d; add_header Cache-Control "public"; }
}
```

```bash
chmod o+x /home/said /home/said/ilmaglobalacademy && chmod -R o+rX /home/said/ilmaglobalacademy/website && chmod 600 /home/said/ilmaglobalacademy/website/server/.env
```

```bash
nginx -t && systemctl reload nginx
```

Update later with:

```bash
cd /home/said/ilmaglobalacademy/website && git pull && systemctl restart ilma-api
```

Backup donations: copy `/home/said/ilmaglobalacademy/data/donations.json` (or use **Export CSV** in the admin panel).

## Security

- Use SSH keys for the server, not a root password.
- Never commit passwords or API keys.
- The admin password is stored only as a scrypt hash in `server/.env` (git-ignored). To change it, run `node server/setup-admin.js` again and `systemctl restart ilma-api`.
- Login is rate-limited (6 tries / 15 min) and the session cookie is HttpOnly + SameSite=Strict.
- Always serve the site over HTTPS (e.g. `certbot --nginx -d ilmah.in`).
