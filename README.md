# Ilma Global Academy: Website (Version 1)

Static website (HTML + CSS + JS). No build step, no database.
Colours: deep navy + royal gold. Default language: English (বাংলা toggle).

Live URL: **https://ilmah.in/ilmaglobalacademy/**

## Files

```
index.html          Full page (English + বাংলা toggle)
assets/config.js    ← ONLY file you edit day to day (taka raised, donors, bKash, bank, social links)
assets/styles.css   Design
assets/main.js      Counter, progress bars, donate section, language switch
assets/logo-full.png (real logo), assets/emblem.png (icon), assets/mascot.svg (character)     Placeholder logo: replace with the real logo (same name, or update paths)
```

## Daily update (after each video)

Edit `assets/config.js`:

```js
raised: 1250000,
donors: 84,
lastUpdated: "2027-01-05",
```

The "Day X / 365" counter updates itself from `challengeStart`.

## Deploy on the VPS (first time)

The site lives at `/home/said/ilmaglobalacademy/website` and is served at `ilmah.in/ilmaglobalacademy/`.

### 1. Get the code onto the server

```bash
ssh root@200.234.32.137
```

```bash
mkdir -p /home/said/ilmaglobalacademy
```

```bash
cd /home/said/ilmaglobalacademy && git clone https://github.com/ilmaglobalacademy-ai/ilmablobalacademy.git website
```

### 2. Add this block to the nginx server block for `ilmah.in`

Find the file with `grep -rl "ilmah.in" /etc/nginx/`, then inside its `server { ... }` (the one that listens on 443) add:

```nginx
location = /ilmaglobalacademy { return 301 /ilmaglobalacademy/; }

location /ilmaglobalacademy/ {
    alias /home/said/ilmaglobalacademy/website/;
    index index.html;
    try_files $uri $uri/ /ilmaglobalacademy/index.html;

    location ~* \.(css|js|svg|png|jpg|jpeg|webp|woff2)$ {
        expires 7d;
        add_header Cache-Control "public";
    }
    location ~ /\.git { deny all; }
}
```

### 3. Permissions + reload

```bash
chmod o+x /home/said /home/said/ilmaglobalacademy && chmod -R o+rX /home/said/ilmaglobalacademy/website
```

```bash
nginx -t && systemctl reload nginx
```

### Updating later

```bash
cd /home/said/ilmaglobalacademy/website && git pull
```

## Security notes

- Use SSH keys, not a root password, and disable password login.
- Never commit passwords or API keys to this repo.
