# ILMA Global Academy · Website

Static multi-page website (HTML + CSS + JS). No database, no server code.
Design: royal navy + gold, English only, prices in ₹.
Live URL: **https://ilmah.in/ilmaglobalacademy/**

## Pages

| File | Page |
|---|---|
| `index.html` | Home |
| `about.html` | Our Vision (story, mission, values, roadmap, campus) |
| `academics.html` | Six pillars, school structure, a day at ILMA |
| `journey.html` | 365-day calendar, episodes, milestones |
| `donate.html` | 3-step donation: amount → name & country → UPI QR |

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

## Donations

- The donate page generates a UPI QR for the exact amount, with the donor's name and country in the payment note (visible in your UPI app's transaction history).
- Country is detected from the visitor's time zone/language; they can change it or type it manually.
- The site has no backend, so donor details are not stored on the server. To build a live donor wall later, add a small API on the VPS.

## Deploy on the VPS

```bash
ssh root@200.234.32.137
```

```bash
mkdir -p /home/said/ilmaglobalacademy && cd /home/said/ilmaglobalacademy && git clone https://github.com/ilmaglobalacademy-ai/ilmablobalacademy.git website
```

Add inside the `server { ... }` block for `ilmah.in` (find it with `grep -rl "ilmah.in" /etc/nginx/`):

```nginx
location = /ilmaglobalacademy { return 301 /ilmaglobalacademy/; }

location /ilmaglobalacademy/ {
    alias /home/said/ilmaglobalacademy/website/;
    index index.html;
    try_files $uri $uri.html $uri/ =404;

    location ~ /(\.git|src/|build\.py|README\.md) { deny all; }
    location ~* \.(css|js|svg|png|jpg|webp)$ { expires 7d; add_header Cache-Control "public"; }
}
```

```bash
chmod o+x /home/said /home/said/ilmaglobalacademy && chmod -R o+rX /home/said/ilmaglobalacademy/website
```

```bash
nginx -t && systemctl reload nginx
```

Update later with:

```bash
cd /home/said/ilmaglobalacademy/website && git pull
```

## Security

- Use SSH keys for the server, not a root password.
- Never commit passwords or API keys.
