/* ILMA Global Academy · admin overview (mobile-first dashboard) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const call = async (path) => {
    const r = await fetch("api/" + path, { credentials: "same-origin" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || "Request failed"), { status: r.status });
    return j;
  };
  const N = (n) => Number(n || 0).toLocaleString("en-IN");
  const dur = (s) => { s = Math.round(s || 0); if (s < 60) return s + "s"; const m = Math.floor(s / 60); if (m < 60) return m + "m " + String(s % 60).padStart(2, "0") + "s"; return Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m"; };
  let regionNames = null; try { regionNames = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
  const flag = (cc) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0))) : "🌐");
  const cname = (cc) => (/^[A-Z]{2}$/.test(cc) ? (regionNames ? regionNames.of(cc) : cc) : "Unknown");
  const short = (cc) => ({ AE: "UAE", US: "United States", GB: "UK", SA: "Saudi Arabia" }[cc] || cname(cc));
  const PAGES = { "/": ["Home", "h-hero.jpg"], "/about": ["About", "l-hero.jpg"], "/academics": ["Academics", "ac-hero.jpg"], "/journey": ["365-Day Journey", "j-hero.jpg"], "/donors": ["Donor Wall", "m-hero.jpg"], "/donate": ["Donate", "d-hero.jpg"], "/tour": ["3D Campus Tour", "hero-campus.jpg"] };
  const I = (n) => `<svg class="i"><use href="#i-${n}"/></svg>`;

  const dash = $("#dash"), bar = $("#apBar");
  if (!dash) return;
  const st = { range: "7d", metric: "visitors", a: null, live: null, timer: 0, ltimer: 0 };

  /* ---------- sections ---------- */
  const SEC = { ov: "#sec-ov", vis: "#visitors", ids: "#sec-ids", pv: "#sec-pv", tm: "#sec-tm", cty: "#sec-cty", don: "#sec-don", room: "#sec-room", con: "#sec-con", set: "#sec-set" };
  const show = (s, scroll) => {
    for (const [k, sel] of Object.entries(SEC)) { const el = $(sel); if (el) el.hidden = k !== s; }
    { const tb = $("#apTabs"), host = $(SEC[s]), hero = host && $(":scope > .dm-hero", host); if (tb) { if (hero) hero.after(tb); else { const h = $(".ap-hello"); if (h && h.nextElementSibling !== tb) h.after(tb); } } }
    document.body.className = document.body.className.replace(/\bap-s-\w+/g, "").trim(); document.body.classList.add("ap-s-" + s);
    $$("#apTabs [data-s], #apBar [data-s]").forEach((b) => b.classList.toggle("on", b.dataset.s === s));
    const t = $(`#apTabs [data-s="${s}"]`); if (t) t.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    if (scroll !== false) scrollTo({ top: 0, behavior: "instant" });
    if (s === "ov") { load(); loadMoney(); }
    document.dispatchEvent(new CustomEvent("ap:show", { detail: s }));
    if (s === "con") renderContent();
    if (s === "set") renderSettings();
    history.replaceState(null, "", s === "ov" ? location.pathname : "#" + s);
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest("#apTabs [data-s], #apBar [data-s], .dm-crumb [data-s], .ap-go[data-s]"); if (!b) return;
    show(b.dataset.s);
  });

  /* quick actions */
  const sheet = $("#apSheet");
  $("#apPlus").addEventListener("click", () => { sheet.hidden = !sheet.hidden; });
  sheet.addEventListener("click", (e) => {
    const b = e.target.closest("[data-q]"); sheet.hidden = true; if (!b) return;
    const q = b.dataset.q;
    if (q === "add") { show("don", false); $("#addBtn").click(); }
    else if (q === "reel") { show("don", false); $("#reelBtn").click(); }
    else if (q === "pend") { show("don"); const p = $('#tabs [data-t="pending"]'); if (p) p.click(); }
    else if (q === "room") show("room");
    else if (q === "refresh") { $("#refBtn").click(); load(); loadLive(); }
  });
  $("#apOut").addEventListener("click", () => $("#outBtn").click());
  $("#apCsv").addEventListener("click", () => $("#csvBtn").click());
  $("#apRef").addEventListener("click", () => { $("#refBtn").click(); load(); loadLive(); renderSettings(); });
  $("#apMetric").addEventListener("change", (e) => { st.metric = e.target.value; renderChart(); });
  addEventListener("resize", () => { clearTimeout(st.rz); st.rz = setTimeout(renderChart, 150); });
  $("#apRange").addEventListener("change", (e) => { st.range = e.target.value; load(); });

  /* ---------- start when the dashboard opens ---------- */
  const start = () => {
    const on = !dash.hidden;
    document.body.classList.toggle("ap-on", on);
    bar.hidden = !on;
    clearInterval(st.timer); clearInterval(st.ltimer);
    if (!on) return;
    const s = (location.hash || "").slice(1);
    const qa = /^q-(add|reel|pend)$/.exec(s);
    show(qa ? "don" : SEC[s] ? s : "ov", false);
    if (qa) setTimeout(() => { if (qa[1] === "add") $("#addBtn").click(); else if (qa[1] === "reel") $("#reelBtn").click(); else { const p = $('#tabs [data-t="pending"]'); if (p) p.click(); } }, 700);
    loadLive();
    st.ltimer = setInterval(() => { if (!document.hidden && !$("#sec-ov").hidden) loadLive(); }, 10000);
    st.timer = setInterval(() => { if (!document.hidden && !$("#sec-ov").hidden) load(true); }, 60000);
    call("admin/me").then((j) => { const u = j.user || "admin"; $("#apUser").textContent = u; $("#apAv").textContent = u.trim()[0].toUpperCase(); }).catch(() => {});
    const X = window.ILMAX; if (X) $("#apDay").textContent = `Day ${X.day} of ${X.total}`;
  };
  new MutationObserver(start).observe(dash, { attributes: true, attributeFilter: ["hidden"] });
  if (!dash.hidden) start();

  async function load(quiet) {
    try { st.a = await call("admin/analytics?range=" + st.range); render(); }
    catch (e) { if (!quiet) $("#apUpd").textContent = "Could not load analytics: " + e.message; }
  }
  async function loadMoney() {
    try {
      const j = await call("admin/donations");
      const P = j.public || {}, B = j.base || {}, rows = j.rows || [];
      const total = P.raised || 0, founder = B.raised || 0, pub = Math.max(0, total - founder);
      const pubDonors = Math.max(0, (P.donors || 0) - (B.donors || 0)), gifts = P.gifts || 0;
      const pend = rows.filter((r) => r.status === "pending"), pendAmt = pend.reduce((a, r) => a + (+r.amount || 0), 0);
      const inr = (n) => n >= 1e7 ? "₹" + +(n / 1e7).toFixed(2) + " Cr" : n >= 1e5 ? "₹" + +(n / 1e5).toFixed(2) + " L" : "₹" + N(n);
      const goal = (window.ILMA || {}).goal || 0, pc = goal ? (100 * total) / goal : 0;
      $("#apMoney").innerHTML = `
        <div class="ap-card ap-mtot"><span class="ap-ml">Total Collected</span><b>${inr(total)}</b><small>${goal ? (pc < 1 ? pc.toFixed(2) : pc.toFixed(1)) + "% of " + inr(goal) + " goal" : ""}</small><i class="vzb"><i style="width:${Math.max(1, Math.min(100, pc)).toFixed(2)}%"></i></i></div>
        <div class="ap-card ap-mpub"><span class="ap-ml">Public Donations</span><b>${inr(pub)}</b><small>${N(pubDonors)} donor${pubDonors === 1 ? "" : "s"} · ${N(gifts)} verified gift${gifts === 1 ? "" : "s"} · founder not included</small></div>
        <div class="ap-card ap-mfnd"><span class="ap-ml">Founder Contribution</span><b>${inr(founder)}</b><small>${pend.length ? N(pend.length) + " pending gift" + (pend.length > 1 ? "s" : "") + " (" + inr(pendAmt) + ") waiting to verify" : "No pending gifts"}</small></div>`;
    } catch (e) { $("#apMoney").innerHTML = ""; }
  }
  async function loadLive() { try { st.live = await call("admin/analytics/live"); renderLive(); } catch (e) {} }

  /* ---------- render ---------- */
  const spark = (vals, up) => {
    const v = vals.length > 1 ? vals : [0, ...(vals.length ? vals : [0])];
    const max = Math.max(...v), min = Math.min(...v), W = 120, H = 34;
    const pts = v.map((x, i) => [(i / (v.length - 1)) * W, H - 4 - (max === min ? 0.5 : (x - min) / (max - min)) * (H - 10)]);
    let d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2; d += ` C${cx} ${y0.toFixed(1)} ${cx} ${y1.toFixed(1)} ${x1} ${y1.toFixed(1)}`; }
    return `<svg class="ap-spark${up === false ? " dn" : ""}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d} L${W} ${H} L0 ${H}Z" class="f"/><path d="${d}" class="l"/></svg>`;
  };
  const chip = (c, lowerIsGood) => {
    if (c === null || c === undefined) return `<em class="ap-chg n">• New</em>`;
    const up = c >= 0, good = lowerIsGood ? !up : up;
    return `<em class="ap-chg ${good ? "g" : "b"}">${up ? "↑" : "↓"} ${up ? "+" : ""}${Math.round(c)}%</em>`;
  };
  function render() {
    const a = st.a, t = a.totals, c = a.change || {}, S = a.series;
    const per = (f) => S.map(f);
    const K = [
      ["users", N(t.visitors), "Visitors", c.visitors, per((d) => d.visitors)],
      ["cursor", N(t.views), "Page Views", c.views, per((d) => d.views)],
      ["layers", N(t.sessions), "Sessions", c.sessions, per((d) => d.sessions)],
      ["clock", dur(t.avgVisit), "Avg. Time / Visitor", c.avgVisit, per((d) => (d.visitors ? d.time / d.visitors : 0))],
      ["stack", (t.pagesPerSession || 0).toFixed(2), "Pages / Visit", c.pagesPerSession, per((d) => (d.sessions ? d.views / d.sessions : 0))],
      ["globe", t.bounce + "%", "Bounce Rate", c.bounce, per((d) => d.views - d.sessions), true]
    ];
    const ICO = {
      users: I("users"), layers: I("layers"), globe: I("globe"),
      cursor: '<svg class="i" viewBox="0 0 24 24"><path d="M9 9l11 4-5 1.5L13.5 20z M4 4l2 2M9 2v3M2 9h3M4.5 13.5 6 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>',
      clock: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M12 9v4l2.5 2M10 2h4M12 2v3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
      stack: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3 3 8l9 5 9-5z M3 12.5l9 5 9-5M3 17l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
    };
    $("#apKpis").innerHTML = K.map(([ic, v, l, ch, sp, low]) => `<div class="ap-kpi"><span class="ap-kic">${ICO[ic]}</span><div class="ap-kv"><b>${v}</b><span>${l}</span></div>${chip(ch, low)}${spark(sp, ch === null || ch === undefined ? true : (low ? ch <= 0 : ch >= 0))}</div>`).join("");
    renderChart(); renderCountries(); renderSources(); renderFunnel(); renderPages();
    $("#apSub").textContent = t.visitors && innerWidth >= 900 ? `${N(t.visitors)} visitors · ${a.range.label.toLowerCase()}. Here’s what’s happening with ILMA.` : "Here’s what’s happening with ILMA today.";
    $("#apUpd").textContent = "Updated " + new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " · India time · refreshes every minute";
  }

  function renderChart() {
    const a = st.a; if (!a) return;
    const S = a.series, m = st.metric, vals = S.map((d) => d[m] || 0);
    const box = $("#apChart"), W = Math.max(300, Math.round(box.clientWidth || 340)), mob = innerWidth < 900, fs = mob ? Math.max(9, Math.round(W * 0.022)) : 11.5, H = Math.round(mob ? Math.max(118, W * 0.27) : Math.min(260, Math.max(190, W * 0.52))), L = Math.round(fs * 3), Rr = Math.round(fs * 1.4), T = Math.round(fs * 0.8), B = Math.round(fs * 2.5), w = W - L - Rr, h = H - T - B;
    const raw = Math.max(4, ...vals), stepV = Math.pow(10, Math.floor(Math.log10(raw / 4))), nice = [1, 2, 2.5, 5, 10].map((k) => k * stepV).find((s) => s * 4 >= raw) || raw / 4;
    const max = nice * 4;
    const X = (i) => L + (S.length === 1 ? w / 2 : (i / (S.length - 1)) * w), Y = (v) => T + h - (v / max) * h;
    let g = "";
    for (let k = 0; k <= 4; k++) { const v = nice * k, y = Y(v); g += `<line x1="${L}" x2="${W - Rr}" y1="${y}" y2="${y}" class="gl"/><text x="${L - fs}" y="${y + fs * 0.35}" class="yl">${N(+v.toFixed(1))}</text>`; }
    const every = Math.ceil(S.length / Math.max(3, Math.floor(W / (mob ? 46 : 62))));
    const lab = (k) => a.range.hourly ? k.slice(0, 2) : new Date(k + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    S.forEach((d, i) => { const last = i === S.length - 1; if ((i % every === 0 && (last || S.length - 1 - i >= every * 0.6)) || last) g += `<text x="${X(i)}" y="${H - fs * 0.5}" class="xl"${last && i && !mob ? ' text-anchor="end"' : ""}>${lab(d.key)}</text>`; });
    const pts = vals.map((v, i) => [X(i), Y(v)]);
    const line = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const area = line + ` L${pts[pts.length - 1][0]} ${T + h} L${pts[0][0]} ${T + h}Z`;
    const dots = S.length <= 31 ? pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${mob ? Math.max(3, fs * 0.45) : 4.5}" class="dt"><title>${lab(S[i].key)}: ${N(vals[i])}</title></circle>`).join("") : "";
    $("#apChart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="--fs:${fs}px" role="img" aria-label="${m} trend"><defs><linearGradient id="apG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c15c" stop-opacity=".55"/><stop offset="1" stop-color="#f0c15c" stop-opacity="0"/></linearGradient></defs>${g}<path d="${area}" fill="url(#apG)"/><path d="${line}" class="ln"/>${dots}</svg>`;
  }

  function renderLive() {
    const l = st.live; if (!l) return;
    $("#apOnline").textContent = l.online;
    const pm = l.perMin.slice(innerWidth < 900 ? -7 : -10), max = Math.max(1, ...pm);
    $("#apEq").innerHTML = pm.map((v) => `<i style="height:${Math.max(12, (100 * v) / max).toFixed(0)}%"${v ? "" : ' class="z"'}></i>`).join("");
  }

  function renderCountries() {
    const a = st.a, tot = Math.max(1, a.totals.visitors), list = a.countries.slice(0, 3);
    $("#apCty").innerHTML = list.length ? list.map((c) => { const p = Math.round((100 * c.visitors) / tot); return `<div class="ap-crow"><span class="fl">${flag(c.k)}</span><div><span class="nm">${esc(short(c.k))}</span><i class="bar"><i style="width:${Math.max(3, p)}%"></i></i></div><b>${N(c.visitors)}</b><small>${p}%</small></div>`; }).join("")
      : '<p class="ap-empty">No visitors yet.</p>';
  }

  function renderSources() {
    const a = st.a, tot = Math.max(1, a.totals.visitors), ch = a.channels.slice(0, 3);
    const COL = ["#f0c15c", "#7ee08f", "#4fb6ff", "#c58cff"];
    let acc = 0;
    const seg = ch.map((c, i) => { const p = (100 * c.visitors) / ch.reduce((s, x) => s + x.visitors, 0 || 1); const s = `${COL[i]} ${acc.toFixed(2)}% ${(acc + p - 0.6).toFixed(2)}%, transparent ${(acc + p - 0.6).toFixed(2)}% ${(acc + p).toFixed(2)}%`; acc += p; return s; }).join(",");
    $("#apSrc").innerHTML = `<div class="ap-donut" style="background:conic-gradient(${seg || "rgba(255,255,255,.1) 0 100%"})"><div><b>${N(a.totals.visitors)}</b><span>Visitors</span></div></div>
      <div class="ap-leg">${ch.length ? ch.map((c, i) => `<div><i style="background:${COL[i]}"></i><span>${esc(c.k)}</span><b>${N(c.visitors)}</b><small>${Math.round((100 * c.visitors) / tot)}%</small></div>`).join("") : '<p class="ap-empty">No data yet.</p>'}</div>`;
  }

  function renderFunnel() {
    const a = st.a, ev = (n) => a.events.filter((e) => e.n === n).reduce((s, e) => s + e.visitors, 0);
    const dp = (a.pages.find((p) => p.p === "/donate") || {}).visitors || 0;
    const steps = [["Visited Website", a.totals.visitors], ["Opened Donate Page", dp], ["Copied UPI / Opened UPI App", ev("Copy UPI ID") + ev("Open UPI app")], ["Sent Donation Form", ev("Donation form sent")]];
    const top = Math.max(1, steps[0][1]);
    $("#apFun").innerHTML = steps.map(([l, v]) => { const p = Math.round((100 * v) / top); return `<div class="ap-frow"><span>${l}</span><i class="bar"><i style="width:${v ? Math.max(4, p) : 0}%"></i></i><b>${N(v)}</b><small>${p}%</small></div>`; }).join("");
  }

  function renderPages() {
    const a = st.a, list = [...a.pages].sort((x, y) => y.visitors - x.visitors || y.views - x.views).slice(0, 5);
    $("#apPages").innerHTML = list.length ? list.map((p) => { const m = PAGES[p.p]; return `<div class="ap-tr"><span class="pg">${m ? `<img src="assets/img/${m[1]}" alt="" loading="lazy">` : `<em>${I("receipt")}</em>`}<span><b>${esc(p.p)}</b>${m ? `<small>${innerWidth < 900 ? "(" + esc(m[0]) + ")" : esc(m[0])}</small>` : ""}</span></span><span>${N(p.visitors)}</span><span>${N(p.views)}</span><span>${dur(p.avg)}</span></div>`; }).join("")
      : '<p class="ap-empty">No page views yet.</p>';
  }

  function renderSettings() {
    const X = window.ILMAX, C = window.ILMA || {};
    if (X) {
      const d = Math.max(0, Math.min(X.day, X.total));
      $("#stDayN").textContent = d; $("#stTot").textContent = X.total;
      $("#stRing").style.setProperty("--p", ((100 * d) / X.total).toFixed(2));
      $("#apDay").textContent = `Day ${d} of ${X.total}`;
      $("#stStart").textContent = new Date(X.startUTC + 330 * 60000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
      $("#stLeft").textContent = N(Math.max(0, X.total - d));
    }
    const fmt = (n) => n >= 1e7 ? "₹" + +(n / 1e7).toFixed(2) + " Cr" : n >= 1e5 ? "₹" + +(n / 1e5).toFixed(2) + " L" : "₹" + N(n);
    const showMoney = (raised, goal) => { const pc = goal ? (100 * raised) / goal : 0; $("#stRaised").textContent = fmt(raised); $("#stGoal").textContent = fmt(goal); $("#stBar").style.width = Math.max(1, Math.min(100, pc)).toFixed(2) + "%"; $("#stPct").textContent = (pc < 1 ? pc.toFixed(2) : pc.toFixed(1)) + "% of goal"; };
    showMoney(C.raised || 0, C.goal || 0);
    call("public").then((j) => showMoney(j.raised || C.raised || 0, j.goal || C.goal || 0)).catch(() => {});
    const SOC = [["youtube", "YouTube", "#ff0033", '<path d="M10 9l5 3-5 3z" fill="#fff"/>'], ["instagram", "Instagram", "#d62976", '<rect x="7" y="7" width="10" height="10" rx="3.2" fill="none" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="2.4" fill="none" stroke="#fff" stroke-width="1.7"/>'], ["facebook", "Facebook", "#1877f2", '<path d="M13 18v-5h1.7l.3-2h-2v-1.2c0-.6.2-.9 1-.9h1V7.1A13 13 0 0 0 13.5 7C12 7 11 7.9 11 9.6V11H9.5v2H11v5z" fill="#fff"/>'], ["whatsapp", "WhatsApp", "#25d366", '<path d="M9.3 8.3c.3-.3.7-.3.9.1l.7 1.4c.1.3 0 .5-.2.7l-.4.4c.5 1 1.3 1.8 2.3 2.3l.4-.4c.2-.2.4-.2.7-.1l1.4.7c.3.2.4.6.1.9-.8.9-1.9 1-3.4.2a7 7 0 0 1-2.7-2.7c-.8-1.5-.7-2.6.2-3.5z" fill="#fff"/>'], ["email", "Email", "#c58a26", '<rect x="6.5" y="8" width="11" height="8" rx="1.5" fill="none" stroke="#fff" stroke-width="1.6"/><path d="m7 8.8 5 3.7 5-3.7" fill="none" stroke="#fff" stroke-width="1.6"/>']];
    $("#stSoc").innerHTML = SOC.map(([k, n, col, path]) => { const v = C[k] || ""; const url = !v ? "" : k === "email" ? "mailto:" + v : k === "whatsapp" ? "https://wa.me/" + v.replace(/\D/g, "") : v;
      const shown = !v ? "Not added yet · add it in config.js" : k === "email" ? v : v.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      const ic = `<span class="st-ic so" style="background:${col}"><svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg></span>`;
      return url ? `<a class="st-row" href="${esc(url)}" target="_blank" rel="noopener">${ic}<span class="st-t"><b>${n}</b><small>${esc(shown)}</small></span><span class="st-ok">Linked</span></a>`
        : `<div class="st-row off">${ic}<span class="st-t"><b>${n}</b><small>${shown}</small></span><span class="st-ok no">Missing</span></div>`; }).join("");
  }

  function renderContent() {
    const J = ((window.ILMA || {}).journey || []).filter((e) => e && e.day).sort((a, b) => b.day - a.day);
    $("#apVidN").textContent = J.length + " posted";
    $("#apVids").innerHTML = J.length ? J.map((e) => `<a class="ap-vid" href="${esc(e.url || "#")}" target="_blank" rel="noopener"><span class="d">Day<b>${e.day}</b></span><span class="t"><b>${esc(e.title || "Day " + e.day)}</b><small>${esc((e.url || "No link yet").replace(/^https?:\/\//, ""))}</small></span>${I("play")}</a>`).join("") : '<p class="ap-empty">No videos added yet.</p>';
  }
})();
