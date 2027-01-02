#!/usr/bin/env node
/* =========================================================
   ILMA Global Academy · donations API
   Zero dependencies. Node 18+.
   Run:  node server/server.js      (reads server/.env)
   ========================================================= */
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const analytics = require("./analytics");
const geo = require("./geo");
const chat = require("./tourchat");
let regionNames = null; try { regionNames = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
const ccOf = (req, ip) => { const h = String(req.headers["cf-ipcountry"] || ""); return /^[A-Z]{2}$/.test(h) && h !== "XX" ? h : geo.country(ip); };
const ccName = (cc) => { try { return (cc && regionNames && regionNames.of(cc)) || ""; } catch (e) { return ""; } };

/* ---------- config ---------- */
const envFile = path.join(__dirname, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const PORT = +process.env.PORT || 3077;
const HOST = process.env.HOST || "127.0.0.1";
const DATA_DIR = path.resolve(__dirname, process.env.DATA_DIR || "../data");
const DB = path.join(DATA_DIR, "donations.json");
const ADMIN_USER = process.env.ADMIN_USER || "";
const ADMIN_PASS_HASH = process.env.ADMIN_PASS_HASH || "";
const BASE_RAISED = +process.env.BASE_RAISED || 0;   // e.g. founder's own contribution
const BASE_DONORS = +process.env.BASE_DONORS || 0;
const PLATFORMS = ["YouTube", "Instagram", "Facebook", "WhatsApp", "TikTok", "Other"];
const reelOf = (b) => {
  const platform = PLATFORMS.includes(b.platform) ? b.platform : "Other";
  const day = Math.round(Number(b.day));
  const video = clean(b.video, 300);
  return { platform, day: day >= 1 && day <= 3650 ? day : null, video: /^https:\/\/\S+$/i.test(video) ? video : "", handle: clean(b.handle, 40) };
};
// 3D tour places a gift can be made "for" (the tour's share-page keys: campus, mosque, library, classroom …)
const placeOf = (v) => { const k = String(v || ""); return /^[A-Za-z][A-Za-z0-9]{1,19}$/.test(k) ? k : ""; };
// an object inside a place (the bunk beds, the mihrab, the football ground …): a short key and its name
const itemOf = (b) => { const k = String(b.item || "").toLowerCase(); return /^[a-z0-9][a-z0-9-]{0,39}$/.test(k) ? { item: k, itemName: clean(b.itemName, 50).replace(/[^A-Za-z0-9 '&·–(),.-]/g, "") || k } : {}; };
const PURPOSES = ["General donation", "Sponsor a brick", "Sponsor a student", "Founding patron"];
if (!ADMIN_USER || !ADMIN_PASS_HASH) console.warn("[ilma] Admin login disabled: run `node server/setup-admin.js` first.");

/* ---------- storage ---------- */
fs.mkdirSync(DATA_DIR, { recursive: true });
analytics.init(DATA_DIR);
chat.init(DATA_DIR);
let rows = [];
try { rows = JSON.parse(fs.readFileSync(DB, "utf8")); } catch (e) { rows = []; }
let saving = Promise.resolve();
const persist = () => (saving = saving.then(() => {
  const tmp = DB + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 1));
  fs.renameSync(tmp, DB);
}).catch((e) => console.error("[ilma] save failed", e)));

/* ---------- helpers ---------- */
const send = (res, code, body, headers = {}) => {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers });
  res.end(body === undefined ? "" : JSON.stringify(body));
};
const readBody = (req) => new Promise((ok, bad) => {
  let size = 0, chunks = [];
  req.on("data", (c) => { size += c.length; if (size > 20000) { bad(new Error("too large")); req.destroy(); } else chunks.push(c); });
  req.on("end", () => { try { ok(chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {}); } catch (e) { bad(e); } });
  req.on("error", bad);
});
const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
const ipOf = (req) => (req.headers["x-real-ip"] || String(req.headers["x-forwarded-for"] || "").split(",")[0] || req.socket.remoteAddress || "").trim();
const cookies = (req) => Object.fromEntries(String(req.headers.cookie || "").split(";").map((c) => c.trim().split("=")).filter((p) => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join("="))]));

/* ---------- rate limits ---------- */
const hits = new Map();
const limited = (key, max, windowMs) => {
  const now = Date.now(), h = (hits.get(key) || []).filter((t) => now - t < windowMs);
  h.push(now); hits.set(key, h);
  return h.length > max;
};
setInterval(() => { const now = Date.now(); for (const [k, h] of hits) if (!h.some((t) => now - t < 3600e3)) hits.delete(k); }, 600e3).unref();

/* ---------- auth ---------- */
const sessions = new Map(); // token -> expiry
const SESSION_MS = 12 * 3600e3;
const checkPassword = (pw) => {
  const [algo, salt, hash] = ADMIN_PASS_HASH.split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const got = crypto.scryptSync(String(pw), Buffer.from(salt, "hex"), 64);
  const want = Buffer.from(hash, "hex");
  return want.length === got.length && crypto.timingSafeEqual(got, want);
};
const authed = (req) => {
  const t = cookies(req).ilma_admin, exp = t && sessions.get(t);
  if (!exp || exp < Date.now()) { if (t) sessions.delete(t); return false; }
  return true;
};
const cookieFlags = (req) => "HttpOnly; SameSite=Strict; Path=/" + ((req.headers["x-forwarded-proto"] === "https" || process.env.SECURE_COOKIE === "1") ? "; Secure" : "");

/* ---------- public views ---------- */
const verified = () => rows.filter((r) => r.status === "verified");
const publicName = (r) => (r.public ? r.name : "Anonymous supporter");
const publicView = (all) => {
  const v = verified();
  const raised = v.reduce((s, r) => s + r.amount, 0);
  const groups = new Map();
  for (const r of v) {
    const key = r.public ? r.name.toLowerCase() + "|" + r.country.toLowerCase() : "anon|" + r.id;
    const g = groups.get(key) || { name: publicName(r), country: r.country, total: 0, gifts: 0, last: r.createdAt, photo: "", by: {}, via: "" };
    if (r.reel) g.via = r.reel.platform + (r.reel.day ? " · Day " + r.reel.day : "");
    g.total += r.amount; g.gifts += 1; if (r.createdAt >= g.last) { g.last = r.createdAt; if (r.public && r.photo) g.photo = r.photo; }
    if (r.public && r.photo && !g.photo) g.photo = r.photo;
    g.by[r.purpose] = (g.by[r.purpose] || 0) + r.amount;
    groups.set(key, g);
  }
  const leaderboard = [...groups.values()].sort((a, b) => b.total - a.total || a.last.localeCompare(b.last)).slice(0, all ? 5000 : 100)
    .map((g) => ({ ...g, purpose: Object.entries(g.by).sort((a, b) => b[1] - a[1])[0][0] }));
  const recent = [...v].sort((a, b) => (b.verifiedAt || b.createdAt).localeCompare(a.verifiedAt || a.createdAt)).slice(0, 30)
    .map((r) => ({ name: publicName(r), country: r.country, city: r.public ? r.city : "", amount: r.amount, purpose: r.purpose, date: r.createdAt, via: r.reel ? r.reel.platform + (r.reel.day ? " · Day " + r.reel.day : "") : "" }));
  const byCountry = {};
  for (const r of v) byCountry[r.country] = (byCountry[r.country] || 0) + r.amount;
  // gifts grouped by the India-time date they were made, for the journey calendar
  const days = {};
  for (const r of [...v].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    const k = new Date(Date.parse(r.createdAt) + 330 * 60000).toISOString().slice(0, 10);
    const d = days[k] || (days[k] = { total: 0, gifts: 0, list: [] });
    d.total += r.amount; d.gifts += 1;
    if (d.list.length < 60) d.list.push({ name: publicName(r), country: r.country, amount: r.amount, purpose: r.purpose, time: r.createdAt, via: r.reel ? r.reel.platform + (r.reel.day ? " · Day " + r.reel.day : "") : "" });
  }
  return {
    raised: BASE_RAISED + raised, donors: BASE_DONORS + groups.size, gifts: v.length,
    countries: Object.entries(byCountry).sort((a, b) => b[1] - a[1]).map(([country, total]) => ({ country, total })),
    leaderboard, recent, days, rooms: roomsView().rooms, updatedAt: new Date().toISOString()
  };
};

/* ---------- 3D tour room walls: verified gifts made for each place, visible to everyone ---------- */
const roomsView = () => {
  const rooms = {};
  for (const r of [...verified()].sort((a, b) => b.amount - a.amount || a.createdAt.localeCompare(b.createdAt))) {
    if (!r.place) continue;
    const g = rooms[r.place] || (rooms[r.place] = { total: 0, gifts: 0, donors: [], items: {} });
    const d = { name: publicName(r), country: r.public && r.country !== "Not shared" ? r.country : "", amount: r.amount, date: r.verifiedAt || r.createdAt, item: r.itemName || "" };
    g.total += r.amount; g.gifts += 1;
    if (g.donors.length < 60) g.donors.push(d);
    if (r.item) {
      const it = g.items[r.item] || (g.items[r.item] = { name: r.itemName || r.item, total: 0, gifts: 0, donors: [] });
      it.total += r.amount; it.gifts += 1; if (it.donors.length < 40) it.donors.push(d);
    }
  }
  return { rooms, updatedAt: new Date().toISOString() };
};
/* ---------- live 3D tour viewers: anonymous random tab ids only (no IP, nothing stored on disk) ---------- */
const TOUR_TTL = 50e3, tourLive = new Map();
const tourCount = () => { const now = Date.now(); for (const [k, t] of tourLive) if (now - t > TOUR_TTL) tourLive.delete(k); return tourLive.size; };

/* ---------- routes ---------- */
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x");
    const p = url.pathname.replace(/^.*?\/api\//, "/api/").replace(/\/+$/, "");
    const ip = ipOf(req);

    if (req.method === "GET" && p === "/api/health") return send(res, 200, { ok: true, service: "ilma" });
    if (req.method === "GET" && p === "/api/public") return send(res, 200, publicView(url.searchParams.get("all") === "1")); // ?all=1: every supporter, for the leaderboard page
    if (req.method === "GET" && p === "/api/rooms") return send(res, 200, roomsView());
    // country of the visitor, from the offline IP database, so the donate form does not have to ask
    if (req.method === "GET" && p === "/api/geo") { const cc = ccOf(req, ip); return send(res, 200, { cc, country: ccName(cc) }); }

    // page views and time on page (sent by assets/track.js); the admin's own visits are not counted
    if (req.method === "POST" && p === "/api/track") {
      if (limited("trk:" + ip, 900, 3600e3)) return send(res, 204);
      const b = await readBody(req);
      if (authed(req)) return send(res, 200, { ok: true, admin: true });
      return send(res, 200, analytics.track(req, b, ip));
    }

    // 3D tour heartbeat: every open tour tab pings about every 20 s; the answer is how many are watching right now
    if (req.method === "GET" && p === "/api/tour/live") return send(res, 200, { watching: tourCount() });
    if (req.method === "POST" && p === "/api/tour/ping") {
      if (limited("tour:" + ip, 600, 3600e3)) return send(res, 429, { watching: tourCount() });
      const b = await readBody(req);
      const sid = String(b.sid || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 24);
      if (sid.length >= 8) { if (b.bye) tourLive.delete(sid); else if (tourLive.has(sid) || tourLive.size < 20000) tourLive.set(sid, Date.now()); }
      return send(res, 200, { watching: tourCount() });
    }

    // live chat inside the 3D tour (polling: the open chat asks for new messages every few seconds)
    if (req.method === "GET" && p === "/api/tour/chat") {
      if (limited("chatr:" + ip, 2400, 3600e3)) return send(res, 429, { error: "Too many requests." });
      return send(res, 200, { ...chat.list(url.searchParams.get("after"), authed(req)), watching: tourCount(), admin: authed(req) });
    }
    if (req.method === "POST" && p === "/api/tour/chat") {
      if (limited("chatw:" + ip, 40, 10 * 60e3)) return send(res, 429, { error: "Too many messages. Please wait a few minutes." });
      const b = await readBody(req);
      const r = chat.post(b, ip, ccOf(req, ip), authed(req));
      return send(res, r.code, r.body);
    }
    if (req.method === "POST" && p === "/api/tour/chat/report") {
      if (limited("chatrep:" + ip, 30, 3600e3)) return send(res, 429, { error: "Too many reports." });
      const b = await readBody(req); const r = chat.report(b.id, ip); return send(res, r.code, r.body);
    }

    // donor submits a gift after paying by UPI
    if (req.method === "POST" && p === "/api/donations") {
      if (limited("don:" + ip, 8, 3600e3)) return send(res, 429, { error: "Too many submissions. Please try again later." });
      const b = await readBody(req);
      const amount = Math.round(Number(b.amount));
      const r = {
        id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "pending",
        name: clean(b.name, 60), country: clean(b.country, 40), city: clean(b.city, 40), contact: clean(b.contact, 60),
        purpose: PURPOSES.includes(b.purpose) ? b.purpose : "General donation", amount,
        room: clean(b.room, 50).replace(/[^A-Za-z0-9 '&·–-]/g, ""), place: placeOf(b.place), ...itemOf(b),
        utr: clean(b.utr, 22).replace(/[^A-Za-z0-9]/g, ""), public: b.public !== false, source: "website", ip: crypto.createHash("sha256").update(ip).digest("hex").slice(0, 12)
      };
      if (!r.country) r.country = ccName(ccOf(req, ip)) || "Not shared";
      r.countryAuto = !clean(b.country, 40);
      if (!r.name || !(amount >= 1 && amount <= 1e8)) return send(res, 400, { error: "Your name and a valid amount are required." });
      rows.push(r); persist();
      return send(res, 201, { ok: true, id: r.id });
    }

    // ---------- admin ----------
    if (req.method === "POST" && p === "/api/admin/login") {
      if (limited("login:" + ip, 6, 15 * 60e3)) return send(res, 429, { error: "Too many attempts. Wait 15 minutes." });
      const b = await readBody(req);
      const okUser = ADMIN_USER && crypto.timingSafeEqual(crypto.createHash("sha256").update(String(b.username || "")).digest(), crypto.createHash("sha256").update(ADMIN_USER).digest());
      const okPass = ADMIN_PASS_HASH && checkPassword(b.password || "");
      if (!okUser || !okPass) return send(res, 401, { error: "Wrong username or password." });
      const token = crypto.randomBytes(32).toString("hex");
      sessions.set(token, Date.now() + SESSION_MS);
      return send(res, 200, { ok: true }, { "Set-Cookie": `ilma_admin=${token}; Max-Age=${SESSION_MS / 1000}; ${cookieFlags(req)}` });
    }
    if (req.method === "GET" && p === "/api/session") return send(res, 200, { loggedIn: authed(req) });
    if (p.startsWith("/api/admin/")) {
      if (!authed(req)) return send(res, 401, { error: "Please log in." });
      if (req.method !== "GET" && !/application\/json/.test(req.headers["content-type"] || "")) return send(res, 415, { error: "JSON only." });
      if (req.method === "POST" && p === "/api/admin/logout") {
        sessions.delete(cookies(req).ilma_admin);
        return send(res, 200, { ok: true }, { "Set-Cookie": `ilma_admin=; Max-Age=0; ${cookieFlags(req)}` });
      }
      if (req.method === "GET" && p === "/api/admin/me") return send(res, 200, { user: ADMIN_USER });
      if (req.method === "POST" && p === "/api/admin/tourchat/remove") { const b = await readBody(req); const r = chat.remove(b.id, !!b.ban); return send(res, r.code, r.body); }
      if (req.method === "GET" && p.startsWith("/api/admin/analytics")) {
        const q = Object.fromEntries(url.searchParams);
        if (p === "/api/admin/analytics") return send(res, 200, analytics.report(q));
        if (p === "/api/admin/analytics/live") return send(res, 200, { ...analytics.live(), tour: tourCount() });
        if (p === "/api/admin/analytics/visitor") { const v = analytics.visitor(String(q.v || "")); return v ? send(res, 200, v) : send(res, 404, { error: "Visitor not found." }); }
        if (p === "/api/admin/analytics/export") {
          res.writeHead(200, { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="ilma-visits-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
          return res.end(analytics.csv(q));
        }
      }
      if (req.method === "GET" && p === "/api/admin/donations") return send(res, 200, { rows, public: publicView(), base: { raised: BASE_RAISED, donors: BASE_DONORS } });
      if (req.method === "POST" && p === "/api/admin/donations") {
        const b = await readBody(req);
        const amount = Math.round(Number(b.amount));
        const r = {
          id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "verified", verifiedAt: new Date().toISOString(),
          name: clean(b.name, 60), country: clean(b.country, 40) || "India", city: clean(b.city, 40), contact: clean(b.contact, 60),
          purpose: PURPOSES.includes(b.purpose) ? b.purpose : "General donation", amount, utr: clean(b.utr, 22), public: b.public !== false, source: b.channel === "reel" ? "reel" : "admin", note: clean(b.note, 200),
          room: clean(b.room, 50).replace(/[^A-Za-z0-9 '&·–-]/g, ""), place: placeOf(b.place), ...itemOf(b)
        };
        if (r.source === "reel") r.reel = reelOf(b);
        if (!r.name || !(amount >= 1)) return send(res, 400, { error: "Name and amount are required." });
        rows.push(r); persist();
        return send(res, 201, { ok: true, row: r });
      }
      const m = p.match(/^\/api\/admin\/donations\/([0-9a-f-]{36})$/);
      if (m) {
        const r = rows.find((x) => x.id === m[1]);
        if (!r) return send(res, 404, { error: "Not found." });
        if (req.method === "DELETE") { rows = rows.filter((x) => x !== r); persist(); return send(res, 200, { ok: true }); }
        if (req.method === "PATCH") {
          const b = await readBody(req);
          if (["pending", "verified", "rejected"].includes(b.status)) { r.status = b.status; r.verifiedAt = b.status === "verified" ? new Date().toISOString() : undefined; }
          if ("public" in b) r.public = !!b.public;
          if ("name" in b) r.name = clean(b.name, 60) || r.name;
          if ("amount" in b && Number(b.amount) >= 1) r.amount = Math.round(Number(b.amount));
          if ("note" in b) r.note = clean(b.note, 200);
          if ("place" in b) { r.place = placeOf(b.place); if ("room" in b) r.room = clean(b.room, 50).replace(/[^A-Za-z0-9 '&·–-]/g, ""); }
          if ("photo" in b) { const u = clean(b.photo, 300); if (u && !/^(https:\/\/[^\s"'()]+|assets\/[\w./-]+)$/i.test(u)) return send(res, 400, { error: "Photo must be an https:// image link." }); r.photo = u; }
          persist();
          return send(res, 200, { ok: true, row: r });
        }
      }
    }
    send(res, 404, { error: "Not found." });
  } catch (e) {
    send(res, 400, { error: "Bad request." });
  }
});
server.listen(PORT, HOST, () => console.log(`[ilma] API on http://${HOST}:${PORT} · data ${DB}`));
