/* =========================================================
   ILMA Global Academy · privacy-friendly visitor analytics
   - one visitor = one IP address (stored only as a salted hash)
   - the admin sees a masked IP (e.g. 103.45.x.x), never the full one
   - country from the offline DB-IP database (server/geo.js)
   - time on page = seconds the tab was actually visible
   Data: DATA_DIR/visits.json, kept for KEEP_DAYS days.
   ========================================================= */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const geo = require("./geo");

const KEEP_DAYS = 180;
const MAX_ROWS = 300000;
const IST = 330 * 60e3; // reports use India time for "today" and daily totals
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|headless|lighthouse|pagespeed|curl|wget|python|axios|node-fetch|go-http|java\/|monitor|uptime/i;

let DB, rows = [], salt, dirty = false;

function init(dataDir) {
  DB = path.join(dataDir, "visits.json");
  try { rows = JSON.parse(fs.readFileSync(DB, "utf8")); } catch (e) { rows = []; }
  const sf = path.join(dataDir, "analytics-salt");
  try { salt = fs.readFileSync(sf, "utf8").trim(); } catch (e) { salt = ""; }
  if (!salt) { salt = crypto.randomBytes(24).toString("hex"); fs.writeFileSync(sf, salt, { mode: 0o600 }); }
  geo.watch(path.join(dataDir, "dbip-country-lite.csv.gz"));
  setInterval(save, 15e3).unref();
  setInterval(prune, 6 * 3600e3).unref();
  for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => { save(); process.exit(0); });
  prune();
}

function save() {
  if (!dirty) return;
  dirty = false;
  try { const tmp = DB + ".tmp"; fs.writeFileSync(tmp, JSON.stringify(rows)); fs.renameSync(tmp, DB); }
  catch (e) { console.error("[ilma] analytics save failed", e.message); dirty = true; }
}
function prune() {
  const cut = Date.now() - KEEP_DAYS * 864e5;
  const n = rows.length;
  rows = rows.filter((r) => r.t >= cut);
  if (rows.length > MAX_ROWS) rows = rows.slice(rows.length - MAX_ROWS);
  if (rows.length !== n) dirty = true;
}

const visitorKey = (ip) => crypto.createHmac("sha256", salt).update(ip).digest("hex").slice(0, 16);
const maskIp = (ip) => {
  ip = ip.replace(/^::ffff:/i, "");
  if (ip.includes(".")) { const p = ip.split("."); return p.length === 4 ? `${p[0]}.${p[1]}.x.x` : "x.x.x.x"; }
  if (ip.includes(":")) return ip.split(":").slice(0, 2).join(":") + ":…";
  return "unknown";
};
const device = (ua) => (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua) ? "Tablet" : /mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua) ? "Mobile" : "Desktop");
const browser = (ua) => (/edg\//i.test(ua) ? "Edge" : /opr\/|opera/i.test(ua) ? "Opera" : /samsungbrowser/i.test(ua) ? "Samsung" : /instagram/i.test(ua) ? "Instagram app" : /fban|fbav/i.test(ua) ? "Facebook app" : /chrome|crios/i.test(ua) ? "Chrome" : /firefox|fxios/i.test(ua) ? "Firefox" : /safari/i.test(ua) ? "Safari" : "Other");
const os = (ua) => (/android/i.test(ua) ? "Android" : /iphone|ipad|ipod/i.test(ua) ? "iOS" : /windows/i.test(ua) ? "Windows" : /mac os/i.test(ua) ? "macOS" : /linux/i.test(ua) ? "Linux" : "Other");
const cleanPath = (p) => {
  p = String(p || "/").split("?")[0].split("#")[0].slice(0, 120).replace(/[^\w\-./]/g, "");
  p = p.replace(/^.*\/(?=[^/]*$)/, "/").replace(/\.html$/, "");
  return p === "/" || p === "/index" || p === "" ? "/" : p;
};
const refHost = (r, host) => {
  try { const u = new URL(String(r)); const h = u.hostname.replace(/^www\.|^m\.|^l\./, ""); return h && h !== host ? h.slice(0, 60) : ""; } catch (e) { return ""; }
};

/** Handles POST /api/track. Returns the JSON answer. */
function track(req, b, ip) {
  const ua = String(req.headers["user-agent"] || "");
  if (!ip || BOT.test(ua) || !ua) return { ok: true };
  const v = visitorKey(ip), now = Date.now();
  if (b.e === "pv") {
    const host = String(req.headers.host || "").replace(/^www\./, "");
    const cc = /^[A-Z]{2}$/.test(req.headers["cf-ipcountry"] || "") ? req.headers["cf-ipcountry"] : geo.country(ip);
    const r = {
      id: crypto.randomBytes(8).toString("hex"), t: now, ls: now, v, ipm: maskIp(ip), cc: cc || "",
      p: cleanPath(b.p), r: refHost(b.r, host), src: String(b.s || "").replace(/[^\w\-.]/g, "").slice(0, 30),
      d: device(ua), b: browser(ua), o: os(ua), dur: 0
    };
    rows.push(r); dirty = true;
    return { ok: true, id: r.id };
  }
  if (b.e === "t" && /^[0-9a-f]{16}$/.test(String(b.id))) {
    // search from the end: the page view is almost always recent
    for (let i = rows.length - 1, stop = Math.max(0, rows.length - 5000); i >= stop; i--) {
      const r = rows[i];
      if (r.id === b.id) {
        if (r.v !== v) break; // only the same visitor can extend its own page view
        const d = Math.round(Number(b.d));
        if (d > r.dur) r.dur = Math.min(d, 4 * 3600, Math.round((now - r.t) / 1000) + 5);
        r.ls = now; dirty = true;
        break;
      }
    }
  }
  return { ok: true };
}

const istDay = (t) => new Date(t + IST).toISOString().slice(0, 10);

/** Admin report for the last `days` days (1 = today in India time). */
function report(days) {
  days = Math.min(Math.max(1, Math.round(days) || 7), KEEP_DAYS);
  const now = Date.now();
  const startOfToday = Date.parse(istDay(now) + "T00:00:00Z") - IST;
  const from = startOfToday - (days - 1) * 864e5;
  const list = rows.filter((r) => r.t >= from);

  const visitors = new Map(), pages = new Map(), countries = new Map(), refs = new Map(), devs = new Map(), brs = new Map(), daily = new Map();
  for (let d = 0; d < days; d++) daily.set(istDay(from + d * 864e5 + 3600e3), { views: 0, vis: new Set() });
  for (const r of list) {
    let vi = visitors.get(r.v);
    if (!vi) visitors.set(r.v, (vi = { ipm: r.ipm, cc: r.cc, first: r.t, last: r.ls || r.t, views: 0, time: 0, d: r.d, b: r.b, o: r.o, ref: "", src: "", paths: [] }));
    vi.views++; vi.time += r.dur; vi.last = Math.max(vi.last, r.ls || r.t); vi.first = Math.min(vi.first, r.t);
    if (r.r && !vi.ref) vi.ref = r.r; if (r.src && !vi.src) vi.src = r.src; if (r.cc) vi.cc = r.cc;
    vi.paths.push(r.p);

    let pg = pages.get(r.p);
    if (!pg) pages.set(r.p, (pg = { p: r.p, views: 0, vis: new Set(), time: 0, timed: 0 }));
    pg.views++; pg.vis.add(r.v); pg.time += r.dur; if (r.dur > 0) pg.timed++;

    const c = r.cc || "??";
    let co = countries.get(c);
    if (!co) countries.set(c, (co = { cc: c, views: 0, vis: new Set() }));
    co.views++; co.vis.add(r.v);

    if (r.r || r.src) { const k = r.src ? r.src + " (link)" : r.r; refs.set(k, (refs.get(k) || 0) + 1); }
    devs.set(r.d, (devs.get(r.d) || 0) + 1);
    brs.set(r.b, (brs.get(r.b) || 0) + 1);
    const dd = daily.get(istDay(r.t)); if (dd) { dd.views++; dd.vis.add(r.v); }
  }
  const totalTime = list.reduce((s, r) => s + r.dur, 0);
  const vArr = [...visitors.values()];
  const online = new Set(rows.filter((r) => now - (r.ls || r.t) < 5 * 60e3).map((r) => r.v)).size;
  const top = (m, n) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, c]) => ({ k, c }));
  return {
    days, from: new Date(from).toISOString(), geo: geo.ready(), online,
    totals: {
      visitors: visitors.size, views: list.length, time: totalTime,
      avgVisit: visitors.size ? Math.round(totalTime / visitors.size) : 0,
      avgView: list.length ? Math.round(totalTime / list.length) : 0,
      bounce: visitors.size ? Math.round(100 * vArr.filter((x) => x.views === 1).length / visitors.size) : 0,
      returning: vArr.filter((x) => istDay(x.first) !== istDay(x.last)).length
    },
    pages: [...pages.values()].map((x) => ({ p: x.p, views: x.views, visitors: x.vis.size, time: x.time, avg: x.timed ? Math.round(x.time / x.timed) : 0 }))
      .sort((a, b) => b.time - a.time || b.views - a.views),
    countries: [...countries.values()].map((x) => ({ cc: x.cc, views: x.views, visitors: x.vis.size })).sort((a, b) => b.visitors - a.visitors || b.views - a.views),
    referrers: top(refs, 12), devices: top(devs, 5), browsers: top(brs, 8),
    daily: [...daily.entries()].map(([day, x]) => ({ day, views: x.views, visitors: x.vis.size })),
    recent: vArr.sort((a, b) => b.last - a.last).slice(0, 100).map((x) => ({ ...x, paths: x.paths.slice(-8), first: new Date(x.first).toISOString(), last: new Date(x.last).toISOString() }))
  };
}

module.exports = { init, track, report };
