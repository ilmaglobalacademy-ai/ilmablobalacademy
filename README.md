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

## Deploy on the VPS (one script)

Log in to the VPS as root, then run these two commands. The script clones or updates the code, installs Node.js if needed, asks you once for the admin username and password, starts the `ilma-api` service and installs the nginx config.

```bash
git clone https://github.com/ilmaglobalacademy-ai/ilmablobalacademy.git /home/said/ilmaglobalacademy/website
```

```bash
bash /home/said/ilmaglobalacademy/website/deploy/install.sh
```

The first time, it asks you to add one line inside the `server { }` block for `ilmah.in` (the one with `listen 443` if you have SSL). Then run the script again:

```nginx
include snippets/ilma.conf;
```

**Update later** (after every push): run the same script again. It pulls the new code and restarts the API.

```bash
bash /home/said/ilmaglobalacademy/website/deploy/install.sh
```

The nginx config is in `deploy/nginx-ilma.conf` and the service in `deploy/ilma-api.service`. Donations are stored in `/home/said/ilmaglobalacademy/data/`, outside the website folder.

Backup donations: copy `/home/said/ilmaglobalacademy/data/donations.json` (or use **Export CSV** in the admin panel).

## Security

- Use SSH keys for the server, not a root password.
- Never commit passwords or API keys.
- The admin password is stored only as a scrypt hash in `server/.env` (git-ignored). To change it, run `node server/setup-admin.js` again and `systemctl restart ilma-api`.
- Login is rate-limited (6 tries / 15 min) and the session cookie is HttpOnly + SameSite=Strict.
- Always serve the site over HTTPS (e.g. `certbot --nginx -d ilmah.in`).
