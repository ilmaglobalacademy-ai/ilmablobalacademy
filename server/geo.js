/* =========================================================
   ILMA Global Academy · offline IP -> country lookup
   Reads the free DB-IP "IP to Country Lite" file
   (data/dbip-country-lite.csv.gz, CC BY 4.0, https://db-ip.com).
   No visitor IP is ever sent to another service.
   ========================================================= */
"use strict";
const fs = require("fs");
const zlib = require("zlib");
const readline = require("readline");

let v4s = new Uint32Array(0), v4e = new Uint32Array(0), v4c = new Uint16Array(0);
let v6s = new BigUint64Array(0), v6e = new BigUint64Array(0), v6c = new Uint16Array(0);
let codes = [];
let loadedMtime = 0, loading = false;

const v4num = (ip) => {
  const p = ip.split(".");
  if (p.length !== 4) return -1;
  let n = 0;
  for (const x of p) { const v = +x; if (!(v >= 0 && v <= 255) || x === "") return -1; n = n * 256 + v; }
  return n;
};
// first 64 bits of an IPv6 address (country ranges are never narrower than /64 in practice)
const v6hi = (ip) => {
  let [head, tail] = ip.split("::");
  const h = head ? head.split(":") : [];
  const t = tail !== undefined ? (tail ? tail.split(":") : []) : null;
  let groups;
  if (t === null) groups = h;
  else groups = [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t];
  if (groups.length < 4) return -1n;
  let n = 0n;
  for (let i = 0; i < 4; i++) {
    const g = groups[i];
    if (!/^[0-9a-f]{1,4}$/i.test(g)) return -1n;
    n = (n << 16n) | BigInt(parseInt(g, 16));
  }
  return n;
};

function search(starts, ends, cc, x) {
  let lo = 0, hi = starts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (starts[mid] <= x) lo = mid + 1; else hi = mid - 1;
  }
  return hi >= 0 && x <= ends[hi] ? codes[cc[hi]] : "";
}

function isPrivate4(n) {
  return n < 0 || (n >>> 24) === 10 || (n >>> 24) === 127 || (n >>> 16) === 0xc0a8 || (n >>> 20) === 0xac1 || (n >>> 16) === 0xa9fe || (n >>> 22) === 0x191;
}

/** Two-letter country code for an IP address, or "" when unknown. */
function country(ip) {
  ip = String(ip || "").trim().replace(/^::ffff:/i, "");
  if (!ip) return "";
  if (ip.includes(".")) {
    const n = v4num(ip);
    if (isPrivate4(n)) return "";
    return search(v4s, v4e, v4c, n);
  }
  if (ip.includes(":")) {
    const n = v6hi(ip.toLowerCase());
    if (n < 0n) return "";
    return search(v6s, v6e, v6c, n);
  }
  return "";
}

async function load(file) {
  if (loading) return;
  let st;
  try { st = fs.statSync(file); } catch (e) { return; }
  if (st.mtimeMs === loadedMtime) return;
  loading = true;
  try {
    const a4s = [], a4e = [], a4c = [], a6s = [], a6e = [], a6c = [], idx = new Map(), cl = [];
    const code = (c) => { if (!idx.has(c)) { idx.set(c, cl.length); cl.push(c); } return idx.get(c); };
    let input = fs.createReadStream(file);
    if (file.endsWith(".gz")) input = input.pipe(zlib.createGunzip());
    const rl = readline.createInterface({ input, crlfDelay: Infinity });
    for await (const line of rl) {
      const [s, e, c] = line.replace(/"/g, "").split(",");
      if (!s || !e || !/^[A-Z]{2}$/.test(c || "")) continue;
      if (s.includes(":")) {
        const a = v6hi(s.toLowerCase()), b = v6hi(e.toLowerCase());
        if (a >= 0n && b >= 0n) { a6s.push(a); a6e.push(b); a6c.push(code(c)); }
      } else {
        const a = v4num(s), b = v4num(e);
        if (a >= 0 && b >= 0) { a4s.push(a); a4e.push(b); a4c.push(code(c)); }
      }
    }
    // the file is sorted, but sort anyway so a hand-made file still works
    const o4 = a4s.map((_, i) => i).sort((i, j) => a4s[i] - a4s[j]);
    const o6 = a6s.map((_, i) => i).sort((i, j) => (a6s[i] < a6s[j] ? -1 : a6s[i] > a6s[j] ? 1 : 0));
    v4s = Uint32Array.from(o4, (i) => a4s[i]); v4e = Uint32Array.from(o4, (i) => a4e[i]); v4c = Uint16Array.from(o4, (i) => a4c[i]);
    v6s = BigUint64Array.from(o6, (i) => a6s[i]); v6e = BigUint64Array.from(o6, (i) => a6e[i]); v6c = Uint16Array.from(o6, (i) => a6c[i]);
    codes = cl; loadedMtime = st.mtimeMs;
    console.log(`[ilma] country database loaded: ${v4s.length} IPv4 and ${v6s.length} IPv6 ranges`);
  } catch (e) {
    console.error("[ilma] country database could not be read", e.message);
  } finally { loading = false; }
}

/** Loads the file now and again whenever it is replaced (checked hourly). */
function watch(file) {
  load(file);
  setInterval(() => load(file), 3600e3).unref();
}

module.exports = { country, watch, load, ready: () => v4s.length > 0 };
