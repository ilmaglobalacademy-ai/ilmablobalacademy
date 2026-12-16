/* ILMA Global Academy · analytics dashboard */
{
  const $ = (s) => document.querySelector(s);
  const API = "api/";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const call = async (path) => {
    const r = await fetch(API + path, { credentials: "same-origin" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || "Request failed"), { status: r.status });
    return j;
  };
  const N = (n) => Number(n || 0).toLocaleString("en-IN");
  const dur = (s) => { s = Math.round(s || 0); if (s < 60) return s + "s"; const m = Math.floor(s / 60); if (m < 60) return m + "m " + String(s % 60).padStart(2, "0") + "s"; return Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m"; };
  const ago = (iso) => { const s = (Date.now() - new Date(iso)) / 1000; if (s < 45) return "just now"; if (s < 3600) return Math.round(s / 60) + " min ago"; if (s < 86400) return Math.round(s / 3600) + " h ago"; return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ", " + new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }); };
  const clock = (iso) => new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const PAGE_NAMES = { "/": "Home", "/about": "About", "/academics": "Academics", "/journey": "365-Day Journey", "/donors": "Donor Wall", "/donate": "Donate", "/tour": "3D Campus Tour" };
  const pageName = (p) => PAGE_NAMES[p] || p;
  let regionNames = null; try { regionNames = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
  let langNames = null; try { langNames = new Intl.DisplayNames(["en"], { type: "language" }); } catch (e) {}
  const flag = (cc) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0))) : "🌐");
  const cname = (cc) => (/^[A-Z]{2}$/.test(cc) ? (regionNames ? regionNames.of(cc) : cc) : "Unknown");
  const devIcon = (d) => (d === "Mobile" ? "📱" : d === "Tablet" ? "📲" : "💻");

  const state = { from: "", to: "", range: "7d", filters: {}, metric: "visitors", pageTab: "all", srcTab: "channels", techTab: "devices", q: "", shown: 50, auto: true, data: null, live: null };

  /* ---------- access ---------- */
  call("session").then((j) => {
    if (!j.loggedIn) { $("#anLocked").hidden = false; return; }
    $("#anApp").hidden = false; load(); loadLive();
    setInterval(() => { if (state.auto && !document.hidden) loadLive(); }, 10000);
    setInterval(() => { if (state.auto && !document.hidden) load(true); }, 60000);
  }).catch(() => { $("#anLocked").hidden = false; });

  const qs = () => { const p = new URLSearchParams({ range: state.range }); if (state.range === "custom") { p.set("from", state.from); p.set("to", state.to); } for (const [k, v] of Object.entries(state.filters)) if (v) p.set(k, v); return p.toString(); };
  async function load(quiet) {
    try { state.data = await call("admin/analytics?" + qs()); render(); }
    catch (e) { if (e.status === 401) { $("#anApp").hidden = true; $("#anLocked").hidden = false; } else if (!quiet) $("#anUpdated").textContent = "could not load: " + e.message; }
  }
  async function loadLive() { try { state.live = await call("admin/analytics/live"); renderLive(); } catch (e) {} }

  /* ---------- controls ---------- */
  const segClick = (sel, fn) => $(sel).addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || !$(sel).contains(b)) return; $(sel).querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); fn(b); });
  segClick("#anRange", (b) => { state.range = b.dataset.r; state.shown = 50; $("#azCustBtn").classList.remove("on"); $("#azCustLbl").textContent = "Custom"; $("#azCustom").hidden = true; $("#azCustBtn").setAttribute("aria-expanded", "false"); load(); });
  {
    const ymd = (d) => new Date(d.getTime() + 330 * 60e3).toISOString().slice(0, 10);
    const today = ymd(new Date()), min = ymd(new Date(Date.now() - 179 * 864e5));
    const f = $("#azFrom"), t = $("#azTo");
    for (const el of [f, t]) { el.max = today; el.min = min; }
    f.value = ymd(new Date(Date.now() - 6 * 864e5)); t.value = today;
    $("#azCustBtn").addEventListener("click", (e) => { const form = $("#azCustom"); form.hidden = !form.hidden; e.currentTarget.setAttribute("aria-expanded", String(!form.hidden)); if (!form.hidden) f.focus(); });
    $("#azCustom").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!f.value || !t.value) return;
      let a = f.value, b = t.value; if (a > b) [a, b] = [b, a];
      state.range = "custom"; state.from = a; state.to = b; state.shown = 50;
      $("#anRange").querySelectorAll("button").forEach((x) => x.classList.remove("on"));
      const fm = (v) => new Date(v + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
      $("#azCustBtn").classList.add("on"); $("#azCustLbl").textContent = a === b ? fm(a) : fm(a) + " – " + fm(b);
      $("#azCustom").hidden = true; $("#azCustBtn").setAttribute("aria-expanded", "false");
      load();
    });
  }
  segClick("#anMetric", (b) => { state.metric = b.dataset.m; renderChart(); });
  segClick("#anPageTab", (b) => { state.pageTab = b.dataset.t; renderPages(); });
  segClick("#anSrcTab", (b) => { state.srcTab = b.dataset.t; renderSources(); });
  segClick("#anTechTab", (b) => { state.techTab = b.dataset.t; renderTech(); });
  $("#anAuto").addEventListener("click", (e) => { state.auto = !state.auto; e.currentTarget.setAttribute("aria-pressed", String(state.auto)); e.currentTarget.classList.toggle("off", !state.auto); if (state.auto) { load(true); loadLive(); } });
  $("#anExport").addEventListener("click", () => { location.href = API + "admin/analytics/export?" + qs(); });
  $("#anQ").addEventListener("input", (e) => { state.q = e.target.value.trim().toLowerCase(); state.shown = 50; renderVisitors(); });
  $("#anMore").addEventListener("click", () => { state.shown += 50; renderVisitors(); });
  const setFilter = (k, v) => { state.filters[k] = state.filters[k] === v ? "" : v; state.shown = 50; load(); };
  const FLABEL = { cc: (v) => flag(v) + " " + cname(v), p: (v) => "Page: " + pageName(v), d: (v) => "Device: " + v, ch: (v) => "Channel: " + v, src: (v) => "Source: " + v };
  $("#anFilters").addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) setFilter(b.dataset.k, state.filters[b.dataset.k]); });

  /* ---------- render ---------- */
  function render() {
    const a = state.data;
    $("#anRangeLbl").textContent = a.range.label;
    $("#anUpdated").textContent = "updated " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    $("#anOnlineTop").textContent = a.online;
    const fs = Object.entries(a.filters).filter(([, v]) => v);
    $("#anFilters").hidden = !fs.length;
    $("#anFilters").innerHTML = fs.length ? '<small style="color:var(--dim);font-size:.78rem">Filtered by</small>' + fs.map(([k, v]) => `<span class="an-chip">${esc(FLABEL[k](v))}<button type="button" data-k="${k}" aria-label="Remove filter">✕</button></span>`).join("") : "";
    renderKpis(); renderChart(); renderAz(); renderPages(); renderCountries(); renderSources(); renderTech(); renderHeat(); renderFunnel(); renderEvents(); renderVisitors();
    $("#anNote").innerHTML = (a.geo ? "" : "<b>Country database not installed yet</b>, so countries show as Unknown. Run the install script on the server to download it.<br>")
      + "One visitor = one IP address. Full IP addresses are never stored; you see a masked form. A visit (session) ends after 30 minutes without activity. Time counts only while the page is open on screen. Bots, browsers with Do-Not-Track, and you while logged in are not counted. "
      + 'IP to country data: <a href="https://db-ip.com" target="_blank" rel="noopener">IP Geolocation by DB-IP</a>.';
  }

  const KI = {
    vis: '<path d="M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 19v-1.5a3.5 3.5 0 0 0-2.6-3.4M15.5 4.2a3.5 3.5 0 0 1 0 6.6"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    ses: '<rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M8 21h8M12 17v4M7 12l3-3 2.5 2.5L17 7"/>',
    clk: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    pg: '<path d="M7 3h7l4 4v11H7z"/><path d="M14 3v4h4M4 7v14h11"/>',
    bnc: '<path d="M14 4h6v6M20 4l-8.5 8.5M10 20H4v-6M4 20l5-5"/>'
  };
  function spark(vals, id) {
    if (vals.length < 2) vals = [vals[0] || 0, vals[0] || 0];
    const max = Math.max(1, ...vals), w = 100, h = 30;
    const pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - (v / max) * (h - 4) - 2]);
    const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    return `<svg class="az-sp" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5b65a" stop-opacity=".4"/><stop offset="1" stop-color="#e5b65a" stop-opacity="0"/></linearGradient></defs><path d="${d} L100 30 L0 30Z" fill="url(#sg${id})"/><path d="${d}" fill="none" stroke="#f0c873" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
  }
  function renderKpis() {
    const a = state.data, t = a.totals, c = a.change, s = a.series;
    const chg = (k, inverse) => {
      const v = c[k];
      if (v === null || v === undefined) return '<span class="az-chg new">New</span>';
      const good = inverse ? v < 0 : v > 0;
      return `<span class="az-chg ${v === 0 ? "" : good ? "up" : "down"}" title="vs the previous period">${v > 0 ? "↑" : v < 0 ? "↓" : "•"} ${Math.abs(v)}%</span>`;
    };
    const ppv = (x) => (x.sessions ? x.views / x.sessions : 0);
    const cards = [
      ["vis", "Visitors", N(t.visitors), chg("visitors"), s.map((x) => x.visitors)],
      ["eye", "Page Views", N(t.views), chg("views"), s.map((x) => x.views)],
      ["ses", "Sessions", N(t.sessions), chg("sessions"), s.map((x) => x.sessions)],
      ["clk", "Avg. Time", dur(t.avgVisit), chg("avgVisit"), s.map((x) => (x.visitors ? x.time / x.visitors : 0))],
      ["pg", "Pages / Visit", t.pagesPerSession, chg("pagesPerSession"), s.map(ppv)],
      ["bnc", "Bounce Rate", t.bounce + "%", chg("bounce", true), s.map(ppv).map((v) => (v ? 1 / v : 0))]
    ];
    $("#anKpis").innerHTML = cards.map(([ic, l, v, ch, sp], i) => `<div class="az-kpi"><span class="az-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${KI[ic]}</svg></span><div class="az-kt"><span>${l}</span><b>${v}</b></div>${ch}${spark(sp, i)}</div>`).join("");
  }

  /* ---------- mockup cards ---------- */
  const SCOL = ["#e5b65a", "#2fbf71", "#4fb3c9", "#8696a7"];
  const SICO = { Direct: "↗", Social: "💬", Search: "🔍", Referral: "🔗", Campaign: "📣", Email: "✉", Paid: "💳" };
  const PG_I = {
    "/": '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    "/donate": '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10C19.5 15.4 12 20 12 20z"/>',
    "/about": '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    "/academics": '<path d="M3 9l9-4.5L21 9l-9 4.5z"/><path d="M7 11v4.5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V11"/>',
    "/journey": '<path d="M4 20V5M4 5h11l-2 3.5 2 3.5H4"/>',
    "/donors": '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/>',
    "*": '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
  };
  function renderAz() {
    const a = state.data, tot = a.totals.visitors;
    const pct = (v, all) => (all ? Math.round((100 * v) / all) : 0);
    /* sources donut */
    const ch = a.channels.slice(0, 3);
    const rest = a.channels.slice(3).reduce((x, y) => x + y.visitors, 0);
    if (rest) ch.push({ k: "Others", visitors: rest });
    const sum = ch.reduce((x, y) => x + y.visitors, 0) || 1;
    const R = 52, C = 2 * Math.PI * R;
    let acc = 0, arcs = "";
    ch.forEach((x, i) => { const f = x.visitors / sum; arcs += `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${SCOL[i]}" stroke-width="20" stroke-dasharray="${Math.max(0, f * C - (ch.length > 1 ? 2 : 0)).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-acc * C).toFixed(2)}" transform="rotate(-90 70 70)"/>`; acc += f; });
    $("#azSrc").innerHTML = `<div class="az-donut"><svg viewBox="0 0 140 140" aria-hidden="true"><circle r="${R}" cx="70" cy="70" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="20"/>${arcs}</svg><span><b>${N(tot)}</b><small>Visitors</small></span></div>
      <div class="az-leg">${ch.length ? ch.map((x, i) => `<div><i style="background:${SCOL[i]}"></i><span>${SICO[x.k] ? "" : ""}${esc(x.k)}</span><b>${N(x.visitors)}</b><em>${pct(x.visitors, sum)}%</em></div>`).join("") : '<p class="az-none">No visits yet in this period.</p>'}</div>`;
    /* countries */
    const cs = a.countries.filter((c) => c.k !== "??");
    $("#azCtyN").textContent = cs.length + (cs.length === 1 ? " country" : " countries");
    const top = a.countries.slice(0, 3), mx = Math.max(1, ...top.map((x) => x.visitors));
    $("#azCty").innerHTML = top.length ? top.map((x) => { const k = x.k === "??" ? "" : x.k; return `<div class="az-cr"><span class="fl">${flag(k)}</span><span class="nm">${esc(cname(k))}</span><b>${N(x.visitors)}</b><em>${pct(x.visitors, tot)}%</em><div class="az-bar"><i style="width:${((100 * x.visitors) / mx).toFixed(1)}%"></i></div></div>`; }).join("") : '<p class="az-none">No countries yet.</p>';
    /* popular pages */
    const pages = a.pages.slice().sort((x, y) => y.views - x.views);
    const show = pages.slice(0, 4), others = pages.slice(4);
    const rows = show.map((p) => [PG_I[p.p] || PG_I["*"], pageName(p.p), p.views, p.avg]);
    if (others.length) { const v = others.reduce((x, y) => x + y.views, 0), tm = others.reduce((x, y) => x + y.time, 0); rows.push([PG_I["*"], "Others", v, v ? tm / v : 0]); }
    $("#azPages").innerHTML = rows.length ? rows.map(([ic, n, v, avg]) => `<div class="az-pr"><span class="az-pi"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></span><span class="nm">${esc(n)}</span><b>${N(v)}</b><em>${dur(avg)}</em></div>`).join("") : '<p class="az-none">No page views yet.</p>';
    /* recent visitors */
    const rec = a.visitors.slice().sort((x, y) => new Date(y.last) - new Date(x.last)).slice(0, 5);
    const now = Date.now();
    $("#azRecent").innerHTML = rec.length ? rec.map((v) => `<div class="az-rt" data-v="${v.v}"><span class="ls"><i class="${now - new Date(v.last) < 5 * 60e3 ? "on" : ""}"></i>${ago(v.last)}</span><span class="ip">${esc(v.ipm)}</span><span class="cty">${flag(v.cc)} ${esc(cname(v.cc))}</span><span class="n">${v.sess}</span><span class="n">${v.views}</span></div>`).join("") : '<p class="az-none">No visitors yet in this period.</p>';
  }
  $("#azRecent").addEventListener("click", (e) => { const r = e.target.closest("[data-v]"); if (r) openVisitor(r.dataset.v); });
  $("#azCty").addEventListener("click", () => document.getElementById("anCountries").scrollIntoView({ behavior: "smooth", block: "center" }));

  function renderChart() {
    const a = state.data, s = a.series, m = state.metric, box = $("#anChart");
    const W = box.clientWidth || 800, H = box.clientHeight || 300, L = 44, R = 12, T = 14, B = 28;
    const vals = s.map((x) => x[m]);
    const max = Math.max(1, ...vals), nice = (() => { const p = Math.pow(10, Math.floor(Math.log10(max))); return Math.ceil(max / p) * p; })();
    const X = (i) => L + (s.length < 2 ? (W - L - R) / 2 : (i / (s.length - 1)) * (W - L - R)), Y = (v) => T + (1 - v / nice) * (H - T - B);
    const fmt = (v) => (m === "time" ? dur(v) : N(Math.round(v)));
    let g = "";
    for (let k = 0; k <= 4; k++) { const v = (nice * k) / 4, y = Y(v); g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text class="ax" x="${L - 8}" y="${y + 3}" text-anchor="end">${m === "time" ? dur(v) : N(Math.round(v))}</text>`; }
    const step = Math.max(1, Math.ceil(s.length / 10));
    s.forEach((x, i) => { if (i % step === 0 || i === s.length - 1) g += `<text class="ax" x="${X(i)}" y="${H - 8}" text-anchor="middle">${a.range.hourly ? x.key.slice(0, 2) : new Date(x.key + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</text>`; });
    const pts = vals.map((v, i) => [X(i), Y(v)]);
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = line + ` L${X(s.length - 1)} ${Y(0)} L${X(0)} ${Y(0)} Z`;
    const second = null;
    const line2 = second ? second.map((v, i) => (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(Math.min(v, nice)).toFixed(1)).join(" ") : "";
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5b65a" stop-opacity=".38"/><stop offset="1" stop-color="#e5b65a" stop-opacity="0"/></linearGradient></defs>${g}
      <path d="${area}" fill="url(#ag)"/>${line2 ? `<path class="ln2" d="${line2}"/>` : ""}<path class="ln" d="${line}"/>
      ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${s.length > 40 ? 0 : s.length > 14 ? 2.5 : 4}" fill="#f8dd98" stroke="#0a2a1c" stroke-width="1.5"/>`).join("")}
      <line id="anCur" x1="0" x2="0" y1="${T}" y2="${H - B}" stroke="rgba(248,221,152,.5)" stroke-dasharray="3 3" opacity="0"/><circle id="anDot" r="5" fill="#f8dd98" stroke="#062217" stroke-width="2" opacity="0"/></svg><div class="an-tip" id="anTip"></div>`;
    const svg = box.querySelector("svg"), tip = $("#anTip"), cur = $("#anCur"), dot = $("#anDot");
    svg.addEventListener("mousemove", (e) => {
      const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W;
      const i = Math.max(0, Math.min(s.length - 1, Math.round(((x - L) / (W - L - R)) * (s.length - 1))));
      const d = s[i];
      cur.setAttribute("x1", X(i)); cur.setAttribute("x2", X(i)); cur.setAttribute("opacity", 1);
      dot.setAttribute("cx", X(i)); dot.setAttribute("cy", Y(d[m])); dot.setAttribute("opacity", 1);
      tip.style.left = (X(i) / W) * 100 + "%"; tip.style.top = (Y(d[m]) / H) * 100 + "%"; tip.style.opacity = 1;
      tip.innerHTML = `<b>${a.range.hourly ? d.key : new Date(d.key + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</b><br>${N(d.visitors)} visitors · ${N(d.views)} views<br>${N(d.sessions)} visits · ${dur(d.time)} on site`;
    });
    svg.addEventListener("mouseleave", () => { tip.style.opacity = 0; cur.setAttribute("opacity", 0); dot.setAttribute("opacity", 0); });
  }
  let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => state.data && renderChart(), 150); });

  function renderPages() {
    const a = state.data, t = state.pageTab;
    let list = a.pages.slice();
    if (t === "entries") list = list.filter((p) => p.entries).sort((x, y) => y.entries - x.entries);
    if (t === "exits") list = list.filter((p) => p.exits).sort((x, y) => y.exits - x.exits);
    const max = Math.max(1, ...list.map((p) => (t === "all" ? p.time : t === "entries" ? p.entries : p.exits)));
    $("#anPagesHead").innerHTML = `<tr><th>Page</th><th class="r">Visitors</th><th class="r">Views</th><th class="r">Avg. time</th><th>Scrolled</th><th class="r">${t === "exits" ? "Exits" : t === "entries" ? "Bounce" : "Entries"}</th><th class="r">${t === "all" ? "Total time" : t === "entries" ? "Entries" : "Exit rate"}</th></tr>`;
    $("#anPages").innerHTML = list.length ? list.map((p) => {
      const main = t === "all" ? p.time : t === "entries" ? p.entries : p.exits;
      const lastCol = t === "all" ? dur(p.time) : t === "entries" ? N(p.entries) : Math.round(100 * p.exits / Math.max(1, p.views)) + "%";
      return `<tr data-p="${esc(p.p)}"><td class="pg"><b>${esc(pageName(p.p))}</b><small class="pth">${esc(p.p)}</small></td><td class="r">${N(p.visitors)}</td><td class="r">${N(p.views)}</td><td class="r"><b>${dur(p.avg)}</b></td>
        <td><span class="an-scr"><i><em style="width:${p.scroll}%"></em></i>${p.scroll}%</span></td><td class="r">${t === "exits" ? N(p.exits) : t === "entries" ? p.bounce + "%" : N(p.entries)}</td>
        <td class="an-bar-cell"><i style="width:${Math.max(2, (100 * main) / max).toFixed(1)}%"></i><span>${lastCol}</span></td></tr>`;
    }).join("") : '<tr><td colspan="7" class="an-empty">No page views in this period yet.</td></tr>';
  }
  $("#anPages").addEventListener("click", (e) => { const r = e.target.closest("[data-p]"); if (r) setFilter("p", r.dataset.p); });

  const listHtml = (items, key, label, total) => {
    const max = Math.max(1, ...items.map((x) => x.visitors));
    return items.length ? items.map((x) => `<div class="an-li" data-k="${key}" data-v="${esc(x.k)}" title="${N(x.views)} page views · ${dur(x.time)} on site"><i style="width:${((100 * x.visitors) / max).toFixed(1)}%"></i><span>${label(x.k)}</span><b>${N(x.visitors)}</b><em>${total ? Math.round((100 * x.visitors) / total) + "%" : ""}</em></div>`).join("") : '<div class="an-empty">No data yet.</div>';
  };
  function renderCountries() {
    const a = state.data;
    $("#anCountryN").textContent = a.countries.filter((c) => c.k !== "??").length + " countries";
    $("#anCountries").innerHTML = listHtml(a.countries.map((c) => ({ ...c, k: c.k === "??" ? "" : c.k })), "cc", (k) => `${flag(k)} ${esc(cname(k))}`, a.totals.visitors);
  }
  function renderSources() {
    const a = state.data, t = state.srcTab;
    const items = t === "channels" ? a.channels : t === "referrers" ? a.referrers : a.campaigns;
    const key = t === "channels" ? "ch" : t === "referrers" ? "src" : "";
    const icon = { Direct: "↗", Social: "💬", Search: "🔍", Referral: "🔗", Campaign: "📣", Email: "✉", Paid: "💳" };
    $("#anSources").innerHTML = listHtml(items, key, (k) => (t === "channels" ? (icon[k] || "•") + " " : "") + esc(k.replace(/ \(link\)$/, " · tagged link")), a.totals.visitors)
      + (t === "campaigns" && !items.length ? '<p class="an-note">Add <code>?utm_source=instagram&amp;utm_campaign=day1</code> to the links you share to see campaigns here.</p>' : "");
  }
  const DCOL = ["#f3c86b", "#7ef0b0", "#7fb2ff", "#ff9bb3", "#c9a2ff", "#ffd27a", "#6fe3e3", "#a3b2d4"];
  function renderTech() {
    const a = state.data, t = state.techTab, items = a[t] || [];
    const total = items.reduce((s, x) => s + x.visitors, 0) || 1;
    let acc = 0, arcs = "";
    const R = 60, C = 2 * Math.PI * R;
    items.slice(0, 8).forEach((x, i) => { const f = x.visitors / total; arcs += `<circle r="${R}" cx="75" cy="75" fill="none" stroke="${DCOL[i]}" stroke-width="22" stroke-dasharray="${(f * C).toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-acc * C).toFixed(2)}" transform="rotate(-90 75 75)"/>`; acc += f; });
    $("#anDonut").innerHTML = `<svg viewBox="0 0 150 150"><circle r="${R}" cx="75" cy="75" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="22"/>${arcs}<text x="75" y="72" text-anchor="middle" fill="#fff" font-size="20" font-weight="700">${N(state.data.totals.visitors)}</text><text x="75" y="90" text-anchor="middle" fill="#6f80a8" font-size="10">visitors</text></svg>`;
    const lbl = (k, i) => `<span style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${DCOL[i] || "#a3b2d4"};margin-right:8px"></span>${t === "devices" ? devIcon(k) + " " : ""}${esc(t === "languages" ? (langNames && k ? langNames.of(k) : k || "Unknown") : k || "Unknown")}`;
    const max = Math.max(1, ...items.map((x) => x.visitors));
    $("#anTech").innerHTML = items.length ? items.map((x, i) => `<div class="an-li" ${t === "devices" ? `data-k="d" data-v="${esc(x.k)}"` : ""}><i style="width:${((100 * x.visitors) / max).toFixed(1)}%"></i><span>${lbl(x.k, i)}</span><b>${N(x.visitors)}</b><em>${Math.round((100 * x.visitors) / total)}%</em></div>`).join("") : '<div class="an-empty">No data yet.</div>';
  }
  for (const id of ["#anCountries", "#anSources", "#anTech"]) $(id).addEventListener("click", (e) => { const r = e.target.closest("[data-k]"); if (r && r.dataset.k && r.dataset.v) setFilter(r.dataset.k, r.dataset.v); });

  function renderHeat() {
    const h = state.data.heatmap, max = Math.max(1, ...h.flat());
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    let html = "";
    h.forEach((row, d) => { html += `<span>${days[d]}</span>` + row.map((v, hr) => `<i title="${days[d]} ${String(hr).padStart(2, "0")}:00 · ${v} page views" style="background:${v ? `rgba(229,182,90,${(0.12 + 0.88 * (v / max)).toFixed(2)})` : ""}"></i>`).join(""); });
    html += `<div class="hx"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>`;
    $("#anHeat").innerHTML = html;
  }

  function renderFunnel() {
    const a = state.data, ev = (n) => a.events.filter((e) => e.n === n).reduce((s, e) => s + e.visitors, 0);
    const donatePage = (a.pages.find((p) => p.p === "/donate") || {}).visitors || 0;
    const steps = [
      ["Visited site", a.totals.visitors],
      ["Donate page", donatePage],
      ["UPI copied", ev("Copy UPI ID") + ev("Open UPI app")],
      ["Form sent", ev("Donation form sent")]
    ];
    const top = Math.max(1, steps[0][1]);
    $("#anFunnel").innerHTML = steps.map(([l, v], i) => `<div class="az-fr" title="${i ? (steps[i - 1][1] ? Math.round((100 * v) / steps[i - 1][1]) : 0) + "% of the previous step" : "Everyone who visited"}"><span>${l}</span><div class="az-bar"><i style="width:${Math.max(v ? 3 : 0, (100 * v) / top).toFixed(1)}%"></i></div><b>${N(v)}</b><em>${Math.round((100 * v) / top)}%</em></div>`).join("") + `<p class="az-fnote">Visitor → form conversion <b>${steps[0][1] ? ((100 * steps[3][1]) / steps[0][1]).toFixed(1) : 0}%</b></p>`;
  }
  function renderEvents() {
    const a = state.data;
    $("#anEvN").textContent = N(a.totals.events) + " clicks tracked";
    $("#anEvents").innerHTML = a.events.length ? a.events.map((e) => `<tr><td><b>${esc(e.n)}</b></td><td>${esc(e.lb) || '<small>—</small>'}</td><td class="r">${N(e.count)}</td><td class="r">${N(e.visitors)}</td></tr>`).join("")
      : '<tr><td colspan="4" class="an-empty">No clicks yet. Donate buttons, UPI copy, social links and outbound links are counted automatically.</td></tr>';
  }

  function renderVisitors() {
    const a = state.data, q = state.q;
    const list = a.visitors.filter((v) => !q || [v.ipm, cname(v.cc), v.cc, v.ref, v.ch, v.d, v.b, v.o, ...v.paths.map(pageName)].join(" ").toLowerCase().includes(q));
    $("#anVisitors").innerHTML = list.length ? list.slice(0, state.shown).map((v) => `<tr data-v="${v.v}">
      <td><span class="ip">${esc(v.ipm)}</span><span class="an-badge ${v.isNew ? "new" : "ret"}">${v.isNew ? "NEW" : "RETURNING"}</span><small>first seen ${ago(v.first)}</small></td>
      <td>${flag(v.cc)} ${esc(cname(v.cc))}</td><td class="r">${v.sess}</td><td class="r">${v.views}</td><td class="r"><b>${dur(v.time)}</b></td>
      <td><div class="an-path">${v.paths.map((p) => esc(pageName(p))).join(" → ")}</div></td>
      <td>${esc(v.ch)}<small>${esc(v.ref) || "—"}</small></td><td>${devIcon(v.d)} ${esc(v.d)}<small>${esc(v.o)} · ${esc(v.b)}</small></td><td>${ago(v.last)}</td></tr>`).join("")
      : '<tr><td colspan="9" class="an-empty">No visitors match.</td></tr>';
    $("#anMore").hidden = list.length <= state.shown;
  }
  $("#anVisitors").addEventListener("click", (e) => { const r = e.target.closest("[data-v]"); if (r) openVisitor(r.dataset.v); });

  $(".az-all").addEventListener("click", (e) => { e.preventDefault(); state.shown = Math.max(state.shown, 100); renderVisitors(); $("#anVisTbl").scrollIntoView({ behavior: "smooth", block: "start" }); });
  $(".az-online").addEventListener("click", (e) => { e.preventDefault(); $("#anLive").scrollIntoView({ behavior: "smooth", block: "center" }); });

  /* ---------- live ---------- */
  function renderLive() {
    const l = state.live;
    $("#anOnline").textContent = l.online; $("#anOnlineTop").textContent = l.online;
    const max = Math.max(1, ...l.perMin);
    $("#anPerMin").innerHTML = l.perMin.map((v, i) => `<i title="${30 - i} min ago: ${v} views" style="height:${Math.max(4, (100 * v) / max)}%;opacity:${v ? 1 : 0.25}"></i>`).join("");
    $("#anLiveList").innerHTML = l.visitors.length ? l.visitors.map((v) => `<div class="an-lv" data-v="${v.v}"><span style="font-size:1.2rem">${flag(v.cc)}</span><span><b>${esc(pageName(v.p))}</b><small>${esc(v.ipm)} · ${devIcon(v.d)} ${esc(v.d)} · ${esc(v.ch)}${v.ref ? " (" + esc(v.ref) + ")" : ""} · ${v.pages} page${v.pages > 1 ? "s" : ""}</small></span><span class="t">${dur(v.onPage)}</span></div>`).join("")
      : '<div class="an-empty">Nobody on the site right now.</div>';
    $("#anFeed").innerHTML = l.events.map((e) => `<div><time>${clock(e.t)}</time><span>${flag(e.cc)} ${esc(e.n)}${e.lb ? " · " + esc(e.lb) : ""} <small style="color:var(--dim)">on ${esc(pageName(e.p))}</small></span></div>`).join("");
  }
  $("#anLiveList").addEventListener("click", (e) => { const r = e.target.closest("[data-v]"); if (r) openVisitor(r.dataset.v); });

  /* ---------- visitor drawer ---------- */
  const drawer = $("#anDrawer");
  const closeDrawer = () => { drawer.classList.remove("on"); drawer.setAttribute("aria-hidden", "true"); };
  $("#anDClose").addEventListener("click", closeDrawer);
  drawer.addEventListener("click", (e) => { if (e.target === drawer) closeDrawer(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  async function openVisitor(v) {
    drawer.classList.add("on"); drawer.setAttribute("aria-hidden", "false");
    $("#anDBody").innerHTML = '<div class="an-empty">Loading…</div>';
    let x; try { x = await call("admin/analytics/visitor?v=" + encodeURIComponent(v)); } catch (e) { $("#anDBody").innerHTML = `<div class="an-empty">${esc(e.message)}</div>`; return; }
    $("#anDBody").innerHTML = `<div class="an-dhead"><span class="kicker" style="margin-bottom:0">Visitor profile</span><h2 id="anDTitle">${flag(x.cc)} <span style="font-family:var(--mono)">${esc(x.ipm)}</span></h2>
      <p>${esc(cname(x.cc))} · ${devIcon(x.d)} ${esc(x.d)} · ${esc(x.o)} · ${esc(x.b)}${x.lang && langNames ? " · " + esc(langNames.of(x.lang)) : ""}${x.w ? " · " + x.w + "px screen" : ""}</p>
      <p>First seen ${ago(x.first)} · last seen ${ago(x.last)}</p></div>
      <div class="an-dstats"><div><span>Visits</span><b>${x.sessions.length}</b></div><div><span>Pages</span><b>${x.views}</b></div><div><span>Time on site</span><b>${dur(x.time)}</b></div><div><span>Clicks</span><b>${x.events}</b></div></div>
      ${x.sessions.map((s, i) => `<div class="an-sess"><header><b>Visit ${x.sessions.length - i} · ${new Date(s.start).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} ${clock(s.start)}</b><small>${esc(s.ch)}${s.ref ? " · " + esc(s.ref) : ""}${s.cmp ? " · " + esc(s.cmp) : ""} · ${dur(s.time)}</small></header>
        ${s.steps.map((st) => `<div class="an-step"><time>${clock(st.t)}</time><div><b>${esc(pageName(st.p))}</b> <small style="color:var(--dim);font-family:var(--mono)">${esc(st.p)}</small>${st.ev.length ? `<div class="ev">${st.ev.map((e) => `<span>${esc(e)}</span>`).join("")}</div>` : ""}</div><div class="du"><b>${dur(st.dur)}</b><small>scrolled ${st.sc}%</small></div></div>`).join("")}</div>`).join("")}`;
  }
}
