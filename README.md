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

## Deploy on the VPS (kept separate from other sites)

ilmah.in already runs another site, so ILMA is fully isolated from it:

- **Own folder** `/home/said/ilmaglobalacademy/` (code, donations data, Node.js). Nothing outside it is changed.
- **Own Node.js** (pinned, checksum-verified) in that folder. The server's own Node.js is never upgraded or replaced.
- **Own Linux user** `ilma` runs the API (not `www-data`), on `127.0.0.1` only. A free port is picked automatically (3077 or the next free one).
- **Limits**: the API can use at most 256 MB RAM and half a CPU, and can write only to its data folder.
- **nginx**: ILMA only answers for `/ilmaglobalacademy/...` and its rules use `^~`, so the other site's rules are never affected. The script always runs `nginx -t` first. If the test fails, ILMA's change is undone and nginx is not reloaded, so other sites keep running.

Log in as root, then:

```bash
git clone https://github.com/ilmaglobalacademy-ai/ilmablobalacademy.git /home/said/ilmaglobalacademy/website
```

```bash
bash /home/said/ilmaglobalacademy/website/deploy/install.sh
```

The first run asks for the admin username and password, then asks you to add this one line inside the ilmah.in `server { }` block (the `listen 443` block if you use SSL). Run the script again afterwards.

```nginx
include snippets/ilma.conf;
```

**Even more separate: own subdomain.** Add a DNS `A` record `academy` → `200.234.32.137`, then run the following. It creates its own nginx server block and does not touch the ilmah.in config at all. Then `certbot --nginx -d academy.ilmah.in` for https.

```bash
bash /home/said/ilmaglobalacademy/website/deploy/install.sh academy.ilmah.in
```

**Update later**: run the same install command again. It pulls the new code and restarts only `ilma-api`.

**Remove completely** (other sites are not affected):

```bash
systemctl disable --now ilma-api; rm -f /etc/systemd/system/ilma-api.service /etc/nginx/snippets/ilma.conf /etc/nginx/sites-enabled/ilma-academy.conf /etc/nginx/sites-available/ilma-academy.conf
```

(Remove the `include snippets/ilma.conf;` line first, then `nginx -t && systemctl reload nginx`.)

Backup donations: copy `/home/said/ilmaglobalacademy/data/donations.json` (or use **Export CSV** in the admin panel).

## Security

- Use SSH keys for the server, not a root password.
- Never commit passwords or API keys.
- The admin password is stored only as a scrypt hash in `server/.env` (git-ignored). To change it, run `node server/setup-admin.js` again and `systemctl restart ilma-api`.
- Login is rate-limited (6 tries / 15 min) and the session cookie is HttpOnly + SameSite=Strict.
- Always serve the site over HTTPS (e.g. `certbot --nginx -d ilmah.in`).
