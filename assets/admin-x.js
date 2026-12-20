/* ILMA Global Academy · admin detail pages: Visitor IDs, Page Views, Time on Page, Countries */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  if (!$("#sec-ids")) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const call = async (path) => {
    const r = await fetch("api/" + path, { credentials: "same-origin" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Request failed");
    return j;
  };
  const N = (n) => Number(n || 0).toLocaleString("en-IN");
  const dur = (s) => { s = Math.round(s || 0); if (s < 60) return s + "s"; const m = Math.floor(s / 60); if (m < 60) return m + "m " + String(s % 60).padStart(2, "0") + "s"; return Math.floor(m / 60) + "h " + String(m % 60).padStart(2, "0") + "m"; };
  const when = (iso) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  let regionNames = null; try { regionNames = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
  const flag = (cc) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0))) : "🌐");
  const cname = (cc) => (/^[A-Z]{2}$/.test(cc) ? (regionNames ? regionNames.of(cc) : cc) : "Unknown");
  const NAMES = { "/": "Home", "/about": "About", "/academics": "Academics", "/journey": "365-Day Journey", "/donors": "Donor Wall", "/donate": "Donate", "/tour": "3D Campus Tour", "/contact": "Contact", "/terms": "Terms", "/privacy": "Privacy", "/refund": "Refunds" };
  const IMG = { "/": "h-hero.jpg", "/about": "l-hero.jpg", "/academics": "ac-hero.jpg", "/journey": "j-hero.jpg", "/donors": "m-hero.jpg", "/donate": "d-hero.jpg", "/tour": "hero-campus.jpg" };
  const DOC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z M14 3v4h4M9 12h6M9 16h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const pname = (p) => NAMES[p] || p;
  const pcell = (p, bar) => `<span class="pg">${IMG[p] ? `<img src="assets/img/${IMG[p]}" alt="" loading="lazy">` : `<em>${DOC}</em>`}<span><b>${esc(pname(p))}</b><small>${esc(p)}</small>${bar !== undefined ? `<i class="vzb"><i style="width:${bar.toFixed(1)}%"></i></i>` : ""}</span></span>`;
  const shortId = (v) => "#" + String(v).slice(0, 8).toUpperCase();
  const K = (label, val, small) => `<div class="dm-k${/^[\d.,%₹\s]+$|^\d+[hms]/.test(String(val)) ? "" : " tx"}"><div><span>${label}</span><b>${val}</b>${small ? `<small>${small}</small>` : ""}</div></div>`;
  const empty = '<p class="vz-empty">No visits in this period yet.</p>';

  const st = { range: "7d", cache: {}, cur: "", shown: 30, q: "" };
  const get = async (range) => {
    const c = st.cache[range];
    if (c && Date.now() - c.t < 60e3) return c.a;
    const a = await call("admin/analytics?range=" + range);
    st.cache[range] = { a, t: Date.now() };
    return a;
  };

  async function load(s) {
    st.cur = s;
    $$(`#sec-${s} .xr-range .tab`).forEach((b) => b.classList.toggle("on", b.dataset.d === st.range));
    let a;
    try { a = await get(st.range); } catch (e) { $(`#xk-${s}`).innerHTML = `<p class="vz-empty">Could not load: ${esc(e.message)}</p>`; return; }
    if (st.cur !== s) return;
    ({ ids: renderIds, pv: renderPv, tm: renderTm, cty: renderCty })[s](a);
  }

  /* ---------- Visitor IDs ---------- */
  function renderIds(a) {
    const t = a.totals, V = a.visitors || [];
    $("#xk-ids").innerHTML = K("Visitors", N(t.visitors), a.range.label) + K("New", N(t.newVisitors), "first visit in this period")
      + K("Returning", N(t.returning), "came back from earlier") + K("Avg. time / visitor", dur(t.avgVisit), N(t.pagesPerSession) + " pages per visit");
    $("#xn-ids").textContent = V.length < t.visitors ? `latest ${N(V.length)} of ${N(t.visitors)}` : `${N(V.length)} visitor${V.length === 1 ? "" : "s"}`;
    const q = st.q.trim().toLowerCase();
    const L = q ? V.filter((v) => [shortId(v.v), v.v, v.ipm, v.cc, cname(v.cc), v.d, v.b, v.ref, ...(v.paths || []).map(pname)].join(" ").toLowerCase().includes(q.replace(/^#/, ""))) : V;
    const show = L.slice(0, st.shown);
    $("#xl-ids").innerHTML = show.length ? show.map((v) => `<div class="xr-v" data-v="${esc(v.v)}">
        <button type="button" class="xr-vh" aria-expanded="false">
          <span class="fl">${flag(v.cc)}</span>
          <span class="mn"><span class="l1"><code>${shortId(v.v)}</code>${v.isNew ? '<em class="nw">New</em>' : '<em class="rt">Returning</em>'}<span class="ct">${esc(cname(v.cc))}</span></span>
            <span class="l2">${esc(v.ipm || "")} · ${esc(v.d)} · ${esc(v.b)} · ${v.ref ? "from " + esc(v.ref) : esc(v.ch || "Direct")}</span>
            <span class="l2">First ${when(v.first)} · Last ${when(v.last)}</span></span>
          <span class="tm"><b>${dur(v.time)}</b><small>${N(v.views)} page${v.views === 1 ? "" : "s"} · ${N(v.sess)} visit${v.sess === 1 ? "" : "s"}</small></span>
        </button>
        <div class="xr-vd" hidden></div></div>`).join("")
      : (q ? '<p class="vz-empty">No visitor matches your search.</p>' : empty);
    $("#xm-ids").hidden = L.length <= st.shown;
    $("#xm-ids").textContent = `Show more (${N(L.length - st.shown)} left)`;
  }
  $("#xm-ids").addEventListener("click", () => { st.shown += 30; load("ids"); });
  $("#xq-ids").addEventListener("input", (e) => { st.q = e.target.value; st.shown = 30; load("ids"); });
  $("#xl-ids").addEventListener("click", async (e) => {
    const h = e.target.closest(".xr-vh"); if (!h) return;
    const box = h.parentElement, d = $(".xr-vd", box), open = d.hidden;
    d.hidden = !open; h.setAttribute("aria-expanded", open);
    if (!open || d.dataset.ok) return;
    d.innerHTML = '<p class="vz-empty">Loading…</p>';
    try {
      const x = await call("admin/analytics/visitor?v=" + encodeURIComponent(box.dataset.v));
      d.dataset.ok = 1;
      d.innerHTML = `<p class="xr-vs">All time: ${N(x.views)} pages · ${dur(x.time)} · ${N(x.sessions.length)} visit${x.sessions.length === 1 ? "" : "s"} · ${esc(x.o || "")}${x.lang ? " · " + esc(x.lang) : ""}</p>`
        + x.sessions.slice(0, 10).map((s) => `<div class="xr-ses"><div class="xr-sh"><b>${when(s.start)}</b><span>${s.ref ? "from " + esc(s.ref) : esc(s.ch || "Direct")}${s.cmp ? " · " + esc(s.cmp) : ""} · ${dur(s.time)}</span></div>
          <ol>${s.steps.map((p) => `<li><span>${esc(pname(p.p))}</span><small>${dur(p.dur)}${p.sc ? " · scrolled " + p.sc + "%" : ""}</small>${p.ev.length ? `<em>${p.ev.map(esc).join(", ")}</em>` : ""}</li>`).join("")}</ol></div>`).join("")
        + (x.sessions.length > 10 ? `<p class="vz-empty">+ ${x.sessions.length - 10} older visits</p>` : "");
    } catch (err) { d.innerHTML = `<p class="vz-empty">Could not load: ${esc(err.message)}</p>`; }
  });

  /* ---------- Page Views ---------- */
  function renderPv(a) {
    const t = a.totals, P = [...a.pages].sort((x, y) => y.views - x.views || y.visitors - x.visitors), top = P[0];
    $("#xk-pv").innerHTML = K("Page views", N(t.views), a.range.label) + K("Pages / visit", (t.pagesPerSession || 0).toFixed(2), N(t.sessions) + " visits")
      + K("Most viewed", top ? esc(pname(top.p)) : "–", top ? N(top.views) + " views" : "") + K("Bounce rate", t.bounce + "%", "left after one page");
    const max = Math.max(1, ...P.map((p) => p.views));
    $("#xl-pv").innerHTML = P.length ? P.map((p) => `<div class="vz-tr xr-pv">${pcell(p.p, (100 * p.views) / max)}<span class="g">${N(p.views)}</span><span>${N(p.visitors)}</span><span>${N(p.entries)}</span><span>${p.bounce}%</span></div>`).join("") : empty;
    const H = Array(24).fill(0); (a.heatmap || []).forEach((row) => row.forEach((v, h) => { H[h] += v; }));
    const mh = Math.max(1, ...H), best = H.indexOf(Math.max(...H));
    $("#xh-pv").innerHTML = t.views ? `<div class="xr-bars">${H.map((v, h) => `<div title="${String(h).padStart(2, "0")}:00 · ${N(v)} views"><i style="height:${Math.max(v ? 4 : 0, (100 * v) / mh).toFixed(1)}%"${h === best ? ' class="on"' : ""}></i><small>${h % 3 ? "" : h}</small></div>`).join("")}</div><p class="vz-empty">Busiest hour: <b>${String(best).padStart(2, "0")}:00–${String((best + 1) % 24).padStart(2, "0")}:00</b></p>` : empty;
  }

  /* ---------- Time on Page ---------- */
  function renderTm(a) {
    const t = a.totals, P = a.pages.filter((p) => p.views).sort((x, y) => y.avg - x.avg || y.time - x.time), top = P[0];
    const most = [...a.pages].sort((x, y) => y.time - x.time)[0];
    $("#xk-tm").innerHTML = K("Longest avg. time", top ? esc(pname(top.p)) : "–", top ? dur(top.avg) + " per view" : "")
      + K("Most total time", most ? esc(pname(most.p)) : "–", most ? dur(most.time) + " in all" : "")
      + K("Avg. time / visitor", dur(t.avgVisit), a.range.label) + K("Avg. time / page", dur(t.avgView), "all pages");
    const max = Math.max(1, ...P.map((p) => p.avg));
    $("#xl-tm").innerHTML = P.length ? P.map((p) => `<div class="vz-tr xr-tm">${pcell(p.p, (100 * p.avg) / max)}<span class="g">${dur(p.avg)}</span><span>${dur(p.time)}</span><span>${N(p.views)}</span><span>${p.scroll ? p.scroll + "%" : "–"}</span></div>`).join("") : empty;
  }

  /* ---------- Countries ---------- */
  function renderCty(a) {
    const t = a.totals, C = a.countries || [], tv = Math.max(1, t.visitors), top = C[0];
    const known = C.filter((c) => /^[A-Z]{2}$/.test(c.k));
    $("#xk-cty").innerHTML = K("Countries", N(known.length), a.range.label) + K("Top country", top ? flag(top.k) + " " + esc(cname(top.k)) : "–", top ? N(top.visitors) + " visitors" : "")
      + K("From India", N((C.find((c) => c.k === "IN") || {}).visitors || 0), Math.round((100 * ((C.find((c) => c.k === "IN") || {}).visitors || 0)) / tv) + "% of visitors")
      + K("From abroad", N(known.filter((c) => c.k !== "IN").reduce((s, c) => s + c.visitors, 0)), "outside India");
    $("#xn-cty").textContent = C.length ? N(C.length) + " in total" : "";
    const max = Math.max(1, ...C.map((c) => c.visitors));
    $("#xl-cty").innerHTML = C.length ? C.map((c, i) => `<div class="vz-tr xr-ct"><span class="pg xr-cn"><span class="rk">${i + 1}</span><span class="fl">${flag(c.k)}</span><span><b>${esc(cname(c.k))}</b><i class="vzb"><i style="width:${((100 * c.visitors) / max).toFixed(1)}%"></i></i></span></span><span class="g">${N(c.visitors)}</span><span>${N(c.views)}</span><span>${dur(c.views ? c.time / c.visitors : 0)}</span><span>${Math.round((100 * c.visitors) / tv)}%</span></div>`).join("") : empty;
  }

  document.addEventListener("ap:show", (e) => { if (["ids", "pv", "tm", "cty"].includes(e.detail)) load(e.detail); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".xr-range [data-d]"); if (!b) return;
    st.range = b.dataset.d; st.shown = 30; load(b.closest(".xr").id.slice(4));
  });
})();
