# ILMA Global Academy — notes for Claude

ILMA Global Academy is a planned Islamic English-medium school (Play / Class I–XII). The website runs a
365-day fundraising challenge to build it. Live site: https://academy.ilmah.in

## Talking with the owner
- Reply in Banglish (Bengali written in Latin letters). Never call yourself "আমি".
- The owner cannot read Devanagari. Hindi goes in Roman letters; Devanagari only as TTS input, in a separate copy box.

## Layout of this repo
- `src/pages/*.html` + `src/partials/` → built into `./*.html` by `python3 build.py`. Edit the sources, then rebuild.
- Site script `assets/site.js`, styles `assets/styles.css`. After changing either, bump its `?v=` in
  `src/partials/footer.html` / `src/partials/head.html` and rebuild.
- 3D virtual tour: `tour.html` + `assets/tour/tour.js` (three.js r170) + room models `assets/tour/*.glb`.
  Bump `tour.js?v=` in `tour.html` and the model's `?v=` in `PLACES` when they change. `sw.js` caches versioned files.
- Server (donations, admin, analytics, tour chat): `server/`. Deploy script: `deploy/install.sh`.
- Blender build scripts and `.blend` files live only on the `blender-model` branch, never on `main`.
- `docs/` is intentionally not committed.

## Checking work
- Serve locally: `python3 -m http.server 8771` from the repo root; stop it afterwards.
- Tour deep link: `tour.html?place=<place>&at=x,y,yawDeg` (`?q=low|medium|high|ultra`, `?fps`, `?vlow`, `?debug`).
- Check pages and the tour with Playwright on desktop and on a phone in landscape; report page errors.
- Syntax-check tour.js: copy it to a `.mjs` file and run `node --check` on it.
- `api/public` (leaderboard data) only exists on the live server: mock it with `page.route` in tests.
- Keep phones in mind: low-end devices use the lite tier. Keep room models around 100k triangles.

## After pushing website changes
Remind the owner to deploy on the VPS:
`bash /home/said/ilmaglobalacademy/website/deploy/install.sh academy.ilmah.in`

## Rules that must not be broken
- Never commit `server/.env` or any secret. The admin password is stored only as a scrypt hash.
- Visitor IPs are stored only hashed or masked.
- Concept and AI images are never presented as the real school: keep the "Concept visual" /
  "3D CONCEPT · PLANNED CAMPUS" / "DRONE VIEW · 3D CONCEPT" labels.
- Do not claim 80G, FCRA or any tax exemption.
- No invented donor names or amounts. Use gender-neutral "ji" for donors.
- The target is "10 crore in 365 din". Do not mention a ₹10 lakh target.
- Quran and hadith text must be authentic, with its source.
- 3D assets: Poly Haven CC0 only.
- The tour has no people and no player character. Wing B = boys, Wing A = girls.
- Social media (Windsor.ai, vidIQ): drafts are fine, but every post, reply, upload or delete needs the
  owner's yes first. Paid generations (vidIQ, ElevenLabs) need approval of the cost; never repeat a
  generation call to retry.
- Do not change the owner's social network configuration on the VPS.
