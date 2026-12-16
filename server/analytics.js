/* =========================================================
   ILMA Global Academy · privacy-friendly visitor analytics
   - one visitor = one IP address (stored only as a salted hash)
   - the admin sees a masked IP (e.g. 103.45.x.x), never the full one
   - a session ends after 30 minutes without activity
   - time on page = seconds the tab was actually visible
   - country from the offline DB-IP database (server/geo.js)
   Data: DATA_DIR/visits.json and events.json, kept for KEEP_DAYS days.
   ========================================================= */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const geo = require("./geo");

const KEEP_DAYS = 180;
const MAX_ROWS = 300000, MAX_EVENTS = 200000;
const SESSION_GAP = 30 * 60e3;
const ONLINE_MS = 5 * 60e3;
const IST = 330 * 60e3; // reports use India time for days and hours
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|telegrambot|headless|lighthouse|pagespeed|curl|wget|python|axios|node-fetch|go-http|java\/|monitor|uptime|scrapy|phantom/i;
const SOCIAL = /(^|\.)(instagram|facebook|fb|youtube|youtu|t|twitter|x|whatsapp|wa|linkedin|lnkd|telegram|t\.me|threads|pinterest|reddit|snapchat|tiktok|quora)\.(com|me|be|co|net|in)$/;
const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|yandex|baidu|ecosia|brave|search\.brave|startpage)\./;

let DB, EVDB, rows = [], events = [], salt, dirty = false, evDirty = false;
const lastByV = new Map(); // visitor -> { s, ls } for sessions

function init(dataDir) {
  DB = path.join(dataDir, "visits.json");
  EVDB = path.join(dataDir, "events.json");
  try { rows = JSON.parse(fs.readFileSync(DB, "utf8")); } catch (e) { rows = []; }
  try { events = JSON.parse(fs.readFileSync(EVDB, "utf8")); } catch (e) { events = []; }
  const sf = path.join(dataDir, "analytics-salt");
  try { salt = fs.readFileSync(sf, "utf8").trim(); } catch (e) { salt = ""; }
  if (!salt) { salt = crypto.randomBytes(24).toString("hex"); fs.writeFileSync(sf, salt, { mode: 0o600 }); }
  // older rows (before sessions existed) get a session now
  rows.sort((a, b) => a.t - b.t);
  for (const r of rows) {
    const l = lastByV.get(r.v);
    if (!r.s) { r.s = l && r.t - l.ls < SESSION_GAP ? l.s : crypto.randomBytes(6).toString("hex"); dirty = true; }
    lastByV.set(r.v, { s: r.s, ls: Math.max(r.ls || r.t, l && l.s === r.s ? l.ls : 0) });
  }
  geo.watch(path.join(dataDir, "dbip-country-lite.csv.gz"));
  setInterval(save, 15e3).unref();
  setInterval(prune, 6 * 3600e3).unref();
  for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => { save(); process.exit(0); });
  prune();
}

function writeJson(file, data) { const tmp = file + ".tmp"; fs.writeFileSync(tmp, JSON.stringify(data)); fs.renameSync(tmp, file); }
function save() {
  if (dirty) { dirty = false; try { writeJson(DB, rows); } catch (e) { console.error("[ilma] analytics save failed", e.message); dirty = true; } }
  if (evDirty) { evDirty = false; try { writeJson(EVDB, events); } catch (e) { console.error("[ilma] events save failed", e.message); evDirty = true; } }
}
function prune() {
  const cut = Date.now() - KEEP_DAYS * 864e5;
  const n = rows.length, m = events.length;
  rows = rows.filter((r) => r.t >= cut); events = events.filter((e) => e.t >= cut);
  if (rows.length > MAX_ROWS) rows = rows.slice(rows.length - MAX_ROWS);
  if (events.length > MAX_EVENTS) events = events.slice(events.length - MAX_EVENTS);
  if (rows.length !== n) dirty = true;
  if (events.length !== m) evDirty = true;
  for (const [v, l] of lastByV) if (l.ls < cut) lastByV.delete(v);
}

/* ---------- helpers ---------- */
const visitorKey = (ip) => crypto.createHmac("sha256", salt).update(ip).digest("hex").slice(0, 16);
const maskIp = (ip) => {
  ip = ip.replace(/^::ffff:/i, "");
  if (ip.includes(".")) { const p = ip.split("."); return p.length === 4 ? `${p[0]}.${p[1]}.x.x` : "x.x.x.x"; }
  if (ip.includes(":")) return ip.split(":").slice(0, 2).join(":") + ":…";
  return "unknown";
};
const device = (ua) => (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua) ? "Tablet" : /mobi|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua) ? "Mobile" : "Desktop");
const browser = (ua) => (/edg\//i.test(ua) ? "Edge" : /opr\/|opera/i.test(ua) ? "Opera" : /samsungbrowser/i.test(ua) ? "Samsung Internet" : /instagram/i.test(ua) ? "Instagram app" : /fban|fbav|fb_iab/i.test(ua) ? "Facebook app" : /whatsapp/i.test(ua) ? "WhatsApp" : /ucbrowser/i.test(ua) ? "UC Browser" : /chrome|crios/i.test(ua) ? "Chrome" : /firefox|fxios/i.test(ua) ? "Firefox" : /safari/i.test(ua) ? "Safari" : "Other");
const os = (ua) => (/android/i.test(ua) ? "Android" : /iphone|ipad|ipod/i.test(ua) ? "iOS" : /windows/i.test(ua) ? "Windows" : /mac os/i.test(ua) ? "macOS" : /cros/i.test(ua) ? "ChromeOS" : /linux/i.test(ua) ? "Linux" : "Other");
const cleanPath = (p) => {
  p = String(p || "/").split("?")[0].split("#")[0].slice(0, 120).replace(/[^\w\-./]/g, "");
  p = p.replace(/^.*\/(?=[^/]*$)/, "/").replace(/\.html$/, "");
  return p === "/" || p === "/index" || p === "" ? "/" : p;
};
const refHost = (r, host) => {
  try { const u = new URL(String(r)); const h = u.hostname.replace(/^(www|m|l|lm|mobile)\./, ""); return h && h !== host ? h.slice(0, 60) : ""; } catch (e) { return ""; }
};
const word = (v, n) => String(v || "").replace(/[^\w\-. ]/g, "").trim().slice(0, n);
const screenClass = (w) => (!w ? "" : w < 480 ? "Phone (<480px)" : w < 768 ? "Large phone" : w < 1024 ? "Tablet" : w < 1440 ? "Laptop" : "Large screen");
function channelOf(r) {
  const s = (r.src || "").toLowerCase(), m = (r.med || "").toLowerCase();
  if (/cpc|paid|ads?$/.test(m)) return "Paid";
  if (s) return /insta|facebook|fb|youtube|yt|whatsapp|wa|twitter|x|telegram|linkedin|threads|tiktok/.test(s) ? "Social" : /mail|newsletter/.test(s + m) ? "Email" : "Campaign";
  if (!r.r) return "Direct";
  if (SEARCH.test(r.r)) return "Search";
  if (SOCIAL.test(r.r) || /instagram|facebook|youtube|whatsapp|t\.co$|telegram|linkedin|threads/.test(r.r)) return "Social";
  return "Referral";
}
const istDay = (t) => new Date(t + IST).toISOString().slice(0, 10);
const istHour = (t) => new Date(t + IST).getUTCHours();
const istDow = (t) => (new Date(t + IST).getUTCDay() + 6) % 7; // Monday = 0
const startOfIstDay = (t) => Date.parse(istDay(t) + "T00:00:00Z") - IST;

/* ---------- collection ---------- */
function track(req, b, ip) {
  const ua = String(req.headers["user-agent"] || "");
  if (!ip || !ua || BOT.test(ua)) return { ok: true };
  const v = visitorKey(ip), now = Date.now();
  if (b.e === "pv") {
    const host = String(req.headers.host || "").replace(/^www\./, "");
    const cc = /^[A-Z]{2}$/.test(req.headers["cf-ipcountry"] || "") ? req.headers["cf-ipcountry"] : geo.country(ip);
    const l = lastByV.get(v);
    const s = l && now - l.ls < SESSION_GAP ? l.s : crypto.randomBytes(6).toString("hex");
    const r = {
      id: crypto.randomBytes(8).toString("hex"), t: now, ls: now, v, s, ipm: maskIp(ip), cc: cc || "",
      p: cleanPath(b.p), r: refHost(b.r, host), src: word(b.s, 30), med: word(b.m, 30), cmp: word(b.c, 40),
      d: device(ua), b: browser(ua), o: os(ua), w: Math.max(0, Math.min(9999, Math.round(+b.w) || 0)),
      lang: word(b.l, 12).split("-")[0].toLowerCase(), dur: 0, sc: 0
    };
    rows.push(r); dirty = true; lastByV.set(v, { s, ls: now });
    return { ok: true, id: r.id };
  }
  if ((b.e === "t" || b.e === "ev") && /^[0-9a-f]{16}$/.test(String(b.id))) {
    let r = null;
    for (let i = rows.length - 1, stop = Math.max(0, rows.length - 8000); i >= stop; i--) if (rows[i].id === b.id) { r = rows[i]; break; }
    if (!r || r.v !== v) return { ok: true }; // only the same visitor can update its own page view
    if (b.e === "t") {
      const d = Math.round(Number(b.d));
      if (d > r.dur) r.dur = Math.min(d, 4 * 3600, Math.round((now - r.t) / 1000) + 5);
      const sc = Math.round(Number(b.sc));
      if (sc > (r.sc || 0)) r.sc = Math.min(100, sc);
    } else {
      const n = word(b.n, 40);
      if (n) { events.push({ t: now, v, s: r.s, p: r.p, cc: r.cc, n, lb: word(b.lb, 60) }); evDirty = true; }
    }
    r.ls = now; dirty = true;
    const l = lastByV.get(v); if (l && l.s === r.s) l.ls = now;
  }
  return { ok: true };
}

/* ---------- reporting ---------- */
function rangeOf(q) {
  const now = Date.now(), today = startOfIstDay(now);
  const r = String(q.range || "7d");
  if (r === "today") return { from: today, to: now, label: "Today", hourly: true };
  if (r === "yesterday") return { from: today - 864e5, to: today, label: "Yesterday", hourly: true };
  if (r === "custom") {
    const ok = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));
    let f = ok(q.from) ? Date.parse(q.from + "T00:00:00+05:30") : NaN, t = ok(q.to) ? Date.parse(q.to + "T00:00:00+05:30") : NaN;
    if (Number.isFinite(f) && Number.isFinite(t)) {
      if (f > t) [f, t] = [t, f];
      f = Math.max(f, today - (KEEP_DAYS - 1) * 864e5); t = Math.min(t, today);
      if (f <= t) {
        const n = Math.round((t - f) / 864e5) + 1, fmt = (ms) => new Date(ms + 6 * 3600e3).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
        return { from: f, to: Math.min(t + 864e5, now), label: n === 1 ? fmt(f) : `${fmt(f)} – ${fmt(t)}`, hourly: n === 1, days: n };
      }
    }
  }
  const n = Math.min(Math.max(1, parseInt(r, 10) || 7), KEEP_DAYS);
  return { from: today - (n - 1) * 864e5, to: now, label: `Last ${n} days`, hourly: false, days: n };
}
function filterRows(list, q) {
  return list.filter((r) => (!q.cc || r.cc === q.cc) && (!q.p || r.p === q.p) && (!q.d || r.d === q.d) && (!q.ch || channelOf(r) === q.ch) && (!q.src || (r.src || r.r || "") === q.src));
}
function summarize(list) {
  const vis = new Set(), sess = new Map();
  let time = 0;
  for (const r of list) {
    vis.add(r.v); time += r.dur;
    const s = sess.get(r.s) || { n: 0, t0: r.t, t1: r.ls || r.t, time: 0 };
    s.n++; s.t0 = Math.min(s.t0, r.t); s.t1 = Math.max(s.t1, r.ls || r.t); s.time += r.dur;
    sess.set(r.s, s);
  }
  const ss = [...sess.values()];
  return {
    visitors: vis.size, views: list.length, sessions: ss.length, time,
    avgVisit: vis.size ? Math.round(time / vis.size) : 0,
    avgSession: ss.length ? Math.round(ss.reduce((a, s) => a + s.time, 0) / ss.length) : 0,
    avgView: list.length ? Math.round(time / list.length) : 0,
    pagesPerSession: ss.length ? +(list.length / ss.length).toFixed(2) : 0,
    bounce: ss.length ? Math.round(100 * ss.filter((s) => s.n === 1).length / ss.length) : 0
  };
}
const topMap = (m, n = 20) => [...m.entries()].sort((a, b) => b[1].vis.size - a[1].vis.size || b[1].views - a[1].views).slice(0, n)
  .map(([k, x]) => ({ k, visitors: x.vis.size, views: x.views, time: x.time || 0 }));
const bump = (m, k, r) => { if (!k) return; let x = m.get(k); if (!x) m.set(k, (x = { vis: new Set(), views: 0, time: 0 })); x.vis.add(r.v); x.views++; x.time += r.dur; };

function report(q) {
  const R = rangeOf(q);
  const span = R.to - R.from;
  const all = rows.filter((r) => r.t >= R.from && r.t < R.to);
  const list = filterRows(all, q);
  const prev = filterRows(rows.filter((r) => r.t >= R.from - Math.max(span, 864e5) && r.t < R.from), q);
  const cur = summarize(list), before = summarize(prev);

  // time series
  const series = [];
  if (R.hourly) {
    for (let h = 0; h < 24; h++) series.push({ key: String(h).padStart(2, "0") + ":00", visitors: new Set(), views: 0, sessions: new Set(), time: 0 });
    for (const r of list) { const x = series[istHour(r.t)]; x.visitors.add(r.v); x.views++; x.sessions.add(r.s); x.time += r.dur; }
  } else {
    const idx = new Map();
    for (let d = 0; d < R.days; d++) { const key = istDay(R.from + d * 864e5 + 3600e3); idx.set(key, series.length); series.push({ key, visitors: new Set(), views: 0, sessions: new Set(), time: 0 }); }
    for (const r of list) { const i = idx.get(istDay(r.t)); if (i !== undefined) { const x = series[i]; x.visitors.add(r.v); x.views++; x.sessions.add(r.s); x.time += r.dur; } }
  }

  // pages, entry and exit pages
  const pages = new Map(), bySess = new Map();
  for (const r of list) {
    let pg = pages.get(r.p);
    if (!pg) pages.set(r.p, (pg = { p: r.p, views: 0, vis: new Set(), time: 0, timed: 0, sc: 0, scN: 0, entries: 0, exits: 0, bounces: 0 }));
    pg.views++; pg.vis.add(r.v); pg.time += r.dur; if (r.dur > 0) pg.timed++; if (r.sc > 0) { pg.sc += r.sc; pg.scN++; }
    (bySess.get(r.s) || bySess.set(r.s, []).get(r.s)).push(r);
  }
  for (const s of bySess.values()) {
    s.sort((a, b) => a.t - b.t);
    pages.get(s[0].p).entries++; pages.get(s[s.length - 1].p).exits++;
    if (s.length === 1) pages.get(s[0].p).bounces++;
  }

  // dimensions
  const countries = new Map(), channels = new Map(), refs = new Map(), camps = new Map(), devs = new Map(), oss = new Map(), brs = new Map(), scr = new Map(), langs = new Map();
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const r of list) {
    bump(countries, r.cc || "??", r); bump(channels, channelOf(r), r);
    bump(refs, r.src ? r.src + " (link)" : r.r, r); if (r.cmp) bump(camps, r.cmp, r);
    bump(devs, r.d, r); bump(oss, r.o, r); bump(brs, r.b, r); bump(scr, screenClass(r.w), r); bump(langs, r.lang, r);
    heat[istDow(r.t)][istHour(r.t)]++;
  }

  // visitors
  const visitors = new Map();
  for (const r of list) {
    let x = visitors.get(r.v);
    if (!x) visitors.set(r.v, (x = { v: r.v, ipm: r.ipm, cc: r.cc, first: r.t, last: r.ls || r.t, views: 0, time: 0, sess: new Set(), d: r.d, b: r.b, o: r.o, ch: channelOf(r), ref: r.src || r.r || "", paths: [] }));
    x.views++; x.time += r.dur; x.sess.add(r.s); x.last = Math.max(x.last, r.ls || r.t); x.first = Math.min(x.first, r.t); x.paths.push(r.p); if (r.cc) x.cc = r.cc;
  }
  const everFirst = new Map();
  for (const r of rows) if (!everFirst.has(r.v) || r.t < everFirst.get(r.v)) everFirst.set(r.v, r.t);
  const vArr = [...visitors.values()];
  const newV = vArr.filter((x) => everFirst.get(x.v) >= R.from).length;

  // events
  const evList = events.filter((e) => e.t >= R.from && e.t < R.to && (!q.cc || e.cc === q.cc) && (!q.p || e.p === q.p));
  const evMap = new Map();
  for (const e of evList) { const k = e.n + (e.lb ? " · " + e.lb : ""); let x = evMap.get(k); if (!x) evMap.set(k, (x = { n: e.n, lb: e.lb, count: 0, vis: new Set() })); x.count++; x.vis.add(e.v); }

  const pct = (a, b) => (b && b >= 3 ? Math.round(((a - b) / b) * 1000) / 10 : null);
  return {
    range: { label: R.label, from: new Date(R.from).toISOString(), to: new Date(R.to).toISOString(), hourly: R.hourly },
    filters: { cc: q.cc || "", p: q.p || "", d: q.d || "", ch: q.ch || "", src: q.src || "" },
    geo: geo.ready(), online: online().count,
    totals: { ...cur, newVisitors: newV, returning: cur.visitors - newV, events: evList.length },
    change: Object.fromEntries(["visitors", "views", "sessions", "avgVisit", "avgSession", "bounce", "pagesPerSession"].map((k) => [k, pct(cur[k], before[k])])),
    series: series.map((x) => ({ key: x.key, visitors: x.visitors.size, views: x.views, sessions: x.sessions.size, time: x.time })),
    pages: [...pages.values()].map((x) => ({ p: x.p, views: x.views, visitors: x.vis.size, time: x.time, avg: x.timed ? Math.round(x.time / x.timed) : 0, scroll: x.scN ? Math.round(x.sc / x.scN) : 0, entries: x.entries, exits: x.exits, bounce: x.entries ? Math.round(100 * x.bounces / x.entries) : 0 }))
      .sort((a, b) => b.time - a.time || b.views - a.views),
    countries: topMap(countries, 250), channels: topMap(channels), referrers: topMap(refs, 30), campaigns: topMap(camps),
    devices: topMap(devs), os: topMap(oss), browsers: topMap(brs), screens: topMap(scr), languages: topMap(langs),
    heatmap: heat,
    events: [...evMap.values()].map((x) => ({ n: x.n, lb: x.lb, count: x.count, visitors: x.vis.size })).sort((a, b) => b.count - a.count).slice(0, 40),
    visitors: vArr.sort((a, b) => b.last - a.last).slice(0, 500).map((x) => ({ ...x, sess: x.sess.size, paths: x.paths.slice(-10), first: new Date(x.first).toISOString(), last: new Date(x.last).toISOString(), isNew: everFirst.get(x.v) >= R.from }))
  };
}

function online() {
  const now = Date.now(), act = new Map();
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (now - r.t > 6 * 3600e3) break;
    if (now - (r.ls || r.t) > ONLINE_MS) continue;
    const a = act.get(r.v);
    if (!a || r.t > a.t) act.set(r.v, r);
  }
  return { count: act.size, list: [...act.values()] };
}

function live() {
  const now = Date.now(), o = online();
  const perMin = Array(30).fill(0);
  for (let i = rows.length - 1; i >= 0; i--) { const age = now - rows[i].t; if (age > 30 * 60e3) break; perMin[Math.max(0, Math.min(29, 29 - Math.floor(age / 60e3)))]++; }
  const evMin = events.filter((e) => now - e.t < 30 * 60e3).slice(-20).reverse().map((e) => ({ t: new Date(e.t).toISOString(), n: e.n, lb: e.lb, p: e.p, cc: e.cc }));
  const sessionViews = new Map();
  for (const r of rows) if (now - r.t < SESSION_GAP + ONLINE_MS) sessionViews.set(r.s, (sessionViews.get(r.s) || 0) + 1);
  return {
    online: o.count, perMin, events: evMin,
    visitors: o.list.sort((a, b) => (b.ls || b.t) - (a.ls || a.t)).map((r) => ({ v: r.v, ipm: r.ipm, cc: r.cc, p: r.p, d: r.d, b: r.b, ch: channelOf(r), ref: r.src || r.r || "", onPage: Math.max(r.dur, Math.round(((r.ls || r.t) - r.t) / 1000)), pages: sessionViews.get(r.s) || 1, last: new Date(r.ls || r.t).toISOString() }))
  };
}

function visitor(v) {
  const list = rows.filter((r) => r.v === v).sort((a, b) => a.t - b.t);
  if (!list.length) return null;
  const sess = new Map();
  for (const r of list) (sess.get(r.s) || sess.set(r.s, []).get(r.s)).push(r);
  const ev = events.filter((e) => e.v === v);
  const last = list[list.length - 1];
  return {
    v, ipm: last.ipm, cc: last.cc, d: last.d, b: last.b, o: last.o, lang: last.lang, w: last.w,
    first: new Date(list[0].t).toISOString(), last: new Date(last.ls || last.t).toISOString(),
    views: list.length, time: list.reduce((a, r) => a + r.dur, 0), events: ev.length,
    sessions: [...sess.entries()].reverse().map(([s, rs]) => ({
      s, start: new Date(rs[0].t).toISOString(), ch: channelOf(rs[0]), ref: rs[0].src || rs[0].r || "", cmp: rs[0].cmp || "",
      time: rs.reduce((a, r) => a + r.dur, 0),
      steps: rs.map((r) => ({ t: new Date(r.t).toISOString(), p: r.p, dur: r.dur, sc: r.sc || 0, ev: ev.filter((e) => e.s === s && e.p === r.p && e.t >= r.t && e.t <= (r.ls || r.t) + 1000).map((e) => e.n + (e.lb ? " · " + e.lb : "")) }))
    }))
  };
}

function csv(q) {
  const R = rangeOf(q);
  const list = filterRows(rows.filter((r) => r.t >= R.from && r.t < R.to), q);
  const cols = ["time_ist", "visitor", "session", "masked_ip", "country", "page", "seconds", "scroll_pct", "channel", "referrer", "utm_source", "utm_campaign", "device", "os", "browser", "language"];
  const esc = (x) => `"${String(x ?? "").replace(/"/g, '""')}"`;
  return [cols.join(",")].concat(list.map((r) => [new Date(r.t + IST).toISOString().replace("T", " ").slice(0, 19), r.v, r.s, r.ipm, r.cc, r.p, r.dur, r.sc || 0, channelOf(r), r.r, r.src, r.cmp, r.d, r.o, r.b, r.lang].map(esc).join(","))).join("\n");
}

module.exports = { init, track, report, live, visitor, csv };
