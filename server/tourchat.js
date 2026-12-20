/* =========================================================
   ILMA Global Academy · live chat inside the 3D tour
   Everyone who is in the tour can read and write. Messages are short, links and phone
   numbers are blocked, rude words are masked, and there is a rate limit. Visitors can report
   a message (3 reports hide it); the admin can delete messages and mute a sender for 24 h.
   Stored in data/tourchat.json (last 400 messages). The sender's IP is kept only as a short hash.
   ========================================================= */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const KEEP = 400, PAGE = 60, MAXLEN = 200;
let FILE = null, msgs = [], seq = 0, saveT = null;
const bans = new Map();          // hashed ip or sid -> until (ms)
const lastBy = new Map();        // sid -> { t, text }
const h = (s) => crypto.createHash("sha256").update("ilma-chat:" + s).digest("hex").slice(0, 12);

function init(dataDir) {
  FILE = path.join(dataDir, "tourchat.json");
  try {
    const j = JSON.parse(fs.readFileSync(FILE, "utf8"));
    msgs = Array.isArray(j.msgs) ? j.msgs.slice(-KEEP) : [];
    for (const [k, v] of Object.entries(j.bans || {})) if (v > Date.now()) bans.set(k, v);
  } catch (e) { msgs = []; }
  seq = msgs.reduce((m, x) => Math.max(m, x.id || 0), 0);
}
function save() {
  if (!FILE || saveT) return;
  saveT = setTimeout(() => {
    saveT = null;
    try {
      const tmp = FILE + ".tmp";
      fs.writeFileSync(tmp, JSON.stringify({ msgs, bans: Object.fromEntries(bans) }));
      fs.renameSync(tmp, FILE);
    } catch (e) { console.error("[ilma] chat save failed", e); }
  }, 1500);
}

// rude words (English, Hindi/Urdu and Bangla in Latin letters) are masked; the list is kept short and obvious
const BAD = ["fuck", "fuk", "shit", "bitch", "bastard", "asshole", "dick", "pussy", "slut", "whore", "porn", "sex",
  "madarchod", "madarc", "behenchod", "bhenchod", "bhosdi", "chutiya", "chutia", "gandu", "randi", "harami", "lund", "lauda", "loda",
  "khanki", "magi", "chodna", "choda", "chudi", "bokachoda", "baal", "shala", "suar", "kutta", "kutti", "haramzada", "haramjada"];
const BADRE = new RegExp("\\b(" + BAD.join("|") + ")\\w*", "gi");
const LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|in|net|org|xyz|io|me|ly|gg|link|info|site|app)\b|t\.me\/|wa\.me\/)/i;
const PHONE = /(\+?\d[\d\s-]{8,}\d)/;
const clean = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
const PLACES = new Set(["campus", "mosque", "lobby", "lobbyA", "classroom", "teachers", "owner", "library", "science", "computer", "dining"]);

const pub = (m, admin) => {
  const o = { id: m.id, t: m.t, name: m.name, text: m.text, cc: m.cc, place: m.place, team: !!m.team };
  if (admin) o.by = m.ip;
  return o;
};
function list(after, admin) {
  after = +after || 0;
  const vis = msgs.filter((m) => !m.hidden && m.id > after);
  return { msgs: vis.slice(-PAGE).map((m) => pub(m, admin)), last: seq, removed: removedSince(after) };
}
// ids removed recently, so open chats drop them too
let removed = [];
const removedSince = (after) => removed.filter((r) => Date.now() - r.t < 10 * 60e3).map((r) => r.id);

function post(b, ip, cc, isAdmin) {
  const sid = String(b.sid || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 24);
  if (sid.length < 8) return { code: 400, body: { error: "Please reload the tour." } };
  const ih = h(ip), now = Date.now();
  for (const k of [ih, "s:" + h(sid)]) { const u = bans.get(k); if (u && u > now) return { code: 403, body: { error: "You cannot send messages right now." } }; }
  let name = clean(b.name, 20).replace(BADRE, "").trim();
  if (isAdmin) name = "ILMA Team";
  else if (/ilma|admin|team|official|founder|moderator/i.test(name)) name = name.replace(/ilma|admin|team|official|founder|moderator/gi, "").trim();
  if (name.length < 2) return { code: 400, body: { error: clean(b.name, 20).length >= 2 ? "Please choose another name." : "Please enter your name (2 to 20 letters)." } };
  let text = clean(b.text, MAXLEN);
  if (!text) return { code: 400, body: { error: "Write a message first." } };
  if (!isAdmin && (LINK.test(text) || PHONE.test(text))) return { code: 400, body: { error: "Links and phone numbers are not allowed in the chat." } };
  const prev = lastBy.get(sid);
  if (!isAdmin && prev && now - prev.t < 2500) return { code: 429, body: { error: "Slow down a little 🙂" } };
  if (!isAdmin && prev && prev.text === text && now - prev.t < 60e3) return { code: 429, body: { error: "You already sent that." } };
  text = text.replace(BADRE, (w) => "*".repeat(Math.min(w.length, 6)));
  if (!isAdmin && /^(.)\1{9,}$/.test(text.replace(/\s/g, ""))) return { code: 400, body: { error: "Please write a real message." } };
  lastBy.set(sid, { t: now, text: clean(b.text, MAXLEN) });
  if (lastBy.size > 5000) for (const k of lastBy.keys()) { lastBy.delete(k); if (lastBy.size < 4000) break; }
  const m = { id: ++seq, t: now, name, text, cc: /^[A-Z]{2}$/.test(cc || "") ? cc : "", place: PLACES.has(b.place) ? b.place : "", ip: ih, sid: h(sid), team: !!isAdmin, reports: [] };
  msgs.push(m); if (msgs.length > KEEP) msgs = msgs.slice(-KEEP);
  save();
  return { code: 201, body: { ok: true, msg: pub(m) } };
}
function report(id, ip) {
  const m = msgs.find((x) => x.id === +id); if (!m || m.team) return { code: 404, body: { error: "Not found." } };
  const ih = h(ip); if (ih === m.ip) return { code: 200, body: { ok: true } };
  if (!m.reports.includes(ih)) m.reports.push(ih);
  if (m.reports.length >= 3 && !m.hidden) { m.hidden = true; removed.push({ id: m.id, t: Date.now() }); }
  save(); return { code: 200, body: { ok: true } };
}
function remove(id, ban) {
  const m = msgs.find((x) => x.id === +id); if (!m) return { code: 404, body: { error: "Not found." } };
  m.hidden = true; removed.push({ id: m.id, t: Date.now() }); removed = removed.filter((r) => Date.now() - r.t < 10 * 60e3);
  if (ban) { const u = Date.now() + 24 * 3600e3; bans.set(m.ip, u); bans.set("s:" + m.sid, u); for (const x of msgs) if (x.ip === m.ip && !x.team && !x.hidden) { x.hidden = true; removed.push({ id: x.id, t: Date.now() }); } }
  save(); return { code: 200, body: { ok: true } };
}
module.exports = { init, list, post, report, remove };
