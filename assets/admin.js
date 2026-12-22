/* ILMA Global Academy · admin dashboard */
{
  const X = window.ILMAX;
  const $ = (s) => document.querySelector(s);
  const $$q = (s) => [...document.querySelectorAll(s)];
  const esc = X.esc, inr = X.inr;
  const API = "api/";
  let data = { rows: [], public: null, base: { raised: 0, donors: 0 } }, tab = "all", srcF = "all", sortO = "amount", pg = 1;

  const call = async (path, opts = {}) => {
    const r = await fetch(API + path, { credentials: "same-origin", headers: opts.body ? { "Content-Type": "application/json" } : {}, ...opts });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(j.error || "Request failed"), { status: r.status });
    return j;
  };

  /* ---------- login ---------- */
  const showDash = (on) => { $("#loginView").hidden = on; $("#dash").hidden = !on; };
  $("#loginView").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = $("#loginBtn"), err = $("#loginErr");
    btn.disabled = true; err.classList.remove("on");
    try {
      await call("admin/login", { method: "POST", body: JSON.stringify({ username: $("#u").value.trim(), password: $("#p").value }) });
      $("#p").value = ""; showDash(true); load();
    } catch (ex) {
      err.textContent = ex.status ? ex.message : "Can't reach the server. The admin panel works on the live site once the API is running.";
      err.classList.add("on");
    } finally { btn.disabled = false; }
  });
  $("#outBtn").addEventListener("click", async () => { try { await call("admin/logout", { method: "POST", body: "{}" }); } catch (e) {} showDash(false); });

  /* ---------- data ---------- */
  async function load() {
    loadVisits();
    try { data = await call("admin/donations"); render(); }
    catch (e) { if (e.status === 401) showDash(false); else X.toast(e.message); }
  }
  $("#refBtn").addEventListener("click", load);

  const fmtD = (iso) => { const d = new Date(iso); return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + "<small>" + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + "</small>"; };
  const P_CLS = { YouTube: "yt", Instagram: "ig", Facebook: "fb", WhatsApp: "wa", TikTok: "tt", Other: "ot" };
  const srcTag = (r) => r.source === "reel" && r.reel
    ? `<small class="rl-tag ${P_CLS[r.reel.platform] || "ot"}">${esc(r.reel.platform)}${r.reel.day ? " · Day " + r.reel.day : ""}${r.reel.video ? ` · <a href="${esc(r.reel.video)}" target="_blank" rel="noopener">video ↗</a>` : ""}</small>${r.reel.handle ? `<small>${esc(r.reel.handle)}</small>` : ""}`
    : `<small>${r.source === "admin" ? "Offline · added by admin" : "Website"}</small>`;
  function renderReels(rows) {
    const R = rows.filter((r) => r.source === "reel" && r.status === "verified");
    const sum = R.reduce((s, r) => s + r.amount, 0);
    $("#kReel").textContent = inr(sum);
    $("#kReelN").textContent = R.length ? `${R.length} gift${R.length > 1 ? "s" : ""} from ${new Set(R.map((r) => (r.reel.platform + r.reel.day))).size} reel${R.length > 1 ? "s" : ""}` : "No reel gifts yet";
    const g = new Map();
    R.forEach((r) => { const k = r.reel.platform + "|" + (r.reel.day || ""); const x = g.get(k) || { p: r.reel.platform, d: r.reel.day, n: 0, t: 0, video: "" }; x.n++; x.t += r.amount; if (r.reel.video) x.video = r.reel.video; g.set(k, x); });
    const list = [...g.values()].sort((a, b) => b.t - a.t), max = Math.max(1, ...list.map((x) => x.t));
    const byP = {}; R.forEach((r) => { byP[r.reel.platform] = (byP[r.reel.platform] || 0) + r.amount; });
    $("#reelStats").innerHTML = list.length
      ? `<div class="rl-split">${Object.entries(byP).sort((a, b) => b[1] - a[1]).map(([p, t]) => `<span class="${P_CLS[p] || "ot"}" style="flex:${t}" title="${esc(p)} ${inr(t)}"></span>`).join("")}</div>
         <div class="rl-legend">${Object.entries(byP).sort((a, b) => b[1] - a[1]).map(([p, t]) => `<span><i class="${P_CLS[p] || "ot"}"></i>${esc(p)} <b>${inr(t)}</b></span>`).join("")}</div>
         <div class="rl-list">${list.slice(0, 8).map((x, i) => `<div class="rl-row"><span class="rk">${i + 1}</span><span class="nm"><b><i class="dot ${P_CLS[x.p] || "ot"}"></i>${esc(x.p)}${x.d ? " · Day " + x.d : ""}</b><small>${x.n} gift${x.n > 1 ? "s" : ""}${x.video ? ` · <a href="${esc(x.video)}" target="_blank" rel="noopener">watch ↗</a>` : ""}</small><em style="width:${(100 * x.t / max).toFixed(1)}%"></em></span><span class="am">${inr(x.t)}</span></div>`).join("")}</div>`
      : '<p style="color:var(--muted);font-size:.92rem">When someone donates after watching a reel, add it with <b>Donation from a reel</b>. You will see here which reels and platforms bring the most support.</p>';
  }
  const ini = (n) => (String(n || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("") || "?").toUpperCase();
  const ST = { verified: "✓ Verified", pending: "◷ Pending", rejected: "✕ Rejected" };
  const SRC_I = {
    reel: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="13" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="m15.5 10.5 6-3.5v10l-6-3.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>',
    upi: '<svg class="upl" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l6 9-6 9z" fill="#f29222"/><path d="M12 3l6 9-6 9z" fill="#1aa260"/></svg>',
    off: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6" rx="8" ry="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 6v4c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 10v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4M4 14v4c0 1.7 3.6 3 8 3s8-1.3 8-3v-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
  };
  const PL_I = {
    Instagram: '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="igG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".45" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#igG)"/><rect x="6" y="6" width="12" height="12" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.6" cy="7.4" r="1" fill="#fff"/></svg>',
    YouTube: '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="5" width="21" height="14" rx="4" fill="#ff0033"/><path d="m10 9 5 3-5 3z" fill="#fff"/></svg>',
    Facebook: '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#1877f2"/><path d="M13.3 20v-6h2l.3-2.4h-2.3v-1.5c0-.7.2-1.1 1.2-1.1h1.2V6.9a16 16 0 0 0-1.8-.1c-1.8 0-3 1.1-3 3.1v1.7H9v2.4h1.9v6z" fill="#fff"/></svg>',
    WhatsApp: '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#25d366"/><path d="M8.3 7.5c.3-.3.8-.3 1 .1l.9 1.8c.1.3 0 .6-.2.8l-.5.5c.6 1.3 1.6 2.3 2.9 2.9l.5-.5c.2-.2.5-.3.8-.2l1.8.9c.4.2.4.7.1 1-1 1.1-2.3 1.3-4.2.2a9 9 0 0 1-3.3-3.3c-1.1-1.9-.9-3.2.2-4.2z" fill="#fff"/></svg>',
    TikTok: '<svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6" fill="#111"/><path d="M13.5 6v8.2a2.4 2.4 0 1 1-2.4-2.4M13.5 6c.3 1.7 1.5 2.9 3.3 3.1" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };
  const srcCell = (r) => r.source === "reel" ? `${PL_I[r.reel && r.reel.platform] || SRC_I.reel}<span>Reel</span>` : r.source === "admin" ? `${SRC_I.off}<span>Offline</span>` : `${SRC_I.upi}<span>UPI</span>`;
  const cinr = (n) => n >= 1e7 ? "₹" + +(n / 1e7).toFixed(2) + " Cr" : n >= 1e5 ? "₹" + +(n / 1e5).toFixed(2) + " L" : inr(n);
  function render() {
    const rows = data.rows, pub = data.public;
    renderReels(rows);
    const pend = rows.filter((r) => r.status === "pending");
    const today = new Date().toDateString();
    $("#kPend").textContent = pend.length;
    $("#kPendAmt").textContent = pend.length ? inr(pend.reduce((s, r) => s + r.amount, 0)) + " to check" : "All clear";
    $("#kRaised").textContent = cinr(pub.raised); $("#kRaised").title = inr(pub.raised);
    $("#kBase").textContent = data.base.raised ? "incl. " + cinr(data.base.raised) + " founder base" : "";
    $("#kDonors").textContent = pub.donors;
    $("#kToday").textContent = rows.filter((r) => new Date(r.createdAt).toDateString() === today).length;
    const yest = new Date(Date.now() - 864e5).toDateString();
    const nT = rows.filter((r) => new Date(r.createdAt).toDateString() === today).length, nY = rows.filter((r) => new Date(r.createdAt).toDateString() === yest).length;
    const chg = $("#kTodayChg");
    if (nT || nY) { const up = nT >= nY; chg.hidden = false; chg.className = "dm-chg" + (up ? "" : " dn"); chg.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${up ? "M7 17 17 7M9 7h8v8" : "M7 7l10 10M17 9v8H9"}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${nY ? (up ? "+" : "") + Math.round((100 * (nT - nY)) / nY) + "%" : "+" + nT + " new"}`; chg.title = `Today ${nT} · yesterday ${nY}`; }
    else chg.hidden = true;
    const kind = (r) => (r.source === "reel" ? "reel" : r.source === "admin" ? "off" : "upi");
    const counts = { pending: pend.length, verified: 0, rejected: 0, all: rows.length };
    rows.forEach((r) => { if (r.status !== "pending") counts[r.status]++; });
    const TL = { all: "All Gifts", pending: "Pending", verified: "Verified", rejected: "Rejected" };
    $("#tabs").innerHTML = ["all", "pending", "verified", "rejected"].map((t) => `<button type="button" role="tab" aria-selected="${t === tab}" class="tab${t === tab ? " on" : ""}" data-t="${t}">${TL[t]} (${counts[t]})</button>`).join("");
    const inTab = rows.filter((r) => tab === "all" || r.status === tab);
    const sc = { all: inTab.length, reel: 0, upi: 0, off: 0 }; inTab.forEach((r) => sc[kind(r)]++);
    $("#dmSrc").innerHTML = [["all", "All", ""], ["reel", "Reels", SRC_I.reel], ["upi", "UPI", SRC_I.upi], ["off", "Offline", SRC_I.off]].map(([k, l, ic]) => `<button type="button" data-src="${k}" class="${k === srcF ? "on" : ""}">${ic}${l}${k === "all" ? "" : ` (${sc[k]})`}</button>`).join("");
    const q = $("#q").value.trim().toLowerCase();
    const list = inTab.filter((r) => (srcF === "all" || kind(r) === srcF) && (!q || [r.name, r.country, r.city, r.utr, r.contact, r.purpose, r.reel && r.reel.platform, r.reel && r.reel.handle, r.reel && r.reel.day && "day " + r.reel.day].join(" ").toLowerCase().includes(q)))
      .sort((a, b) => sortO === "amount" ? b.amount - a.amount || b.createdAt.localeCompare(a.createdAt) : sortO === "old" ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt));
    const per = innerWidth < 900 ? 4 : 10, pages = Math.max(1, Math.ceil(list.length / per));
    pg = Math.min(Math.max(1, pg), pages);
    const from = (pg - 1) * per, view = list.slice(from, from + per);
    $("#rows").innerHTML = view.length ? view.map((r, i) => { const n = from + i + 1; return `<div class="dm-row" data-id="${r.id}">
      <span class="dm-n">${n === 1 && sortO === "amount" && r.status === "verified" ? '<svg class="cr" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z" fill="#f0c15c"/></svg>' : ""}${n}</span>
      <span class="dm-d">${r.photo ? `<img class="dm-av" src="${esc(r.photo)}" alt="" loading="lazy">` : `<i class="dm-av">${esc(ini(r.name))}</i>`}<span><b>${esc(r.name)}${r.public ? "" : ' <em class="dm-hid">hidden</em>'}</b><small>${esc(r.country || r.city || "—")}</small></span></span>
      <span class="dm-a">${inr(r.amount)}</span>
      <span class="dm-s">${srcCell(r)}</span>
      <span class="dm-st ${r.status}">${ST[r.status] || esc(r.status)}</span>
      <span class="dm-m"><button type="button" class="dm-dots" data-a="menu" aria-label="Actions for ${esc(r.name)}" aria-expanded="false"><i></i><i></i><i></i></button>
        <div class="dm-menu" hidden>
          <div class="dm-info"><b>${esc(r.name)} · ${inr(r.amount)}</b><small>${fmtD(r.createdAt).replace("<small>", " · ").replace("</small>", "")}${r.utr ? " · UTR " + esc(r.utr) : ""}</small>${r.purpose ? `<small>${esc(r.purpose)}${r.room ? " · 🧱 " + esc(r.room) + (r.itemName ? " › " + esc(r.itemName) : "") + " (3D tour)" : ""}</small>` : ""}${r.contact ? `<small>${esc(r.contact)}</small>` : ""}${srcTag(r)}</div>
          ${r.status !== "verified" ? '<button class="ab yes" data-a="verified">✓ Verify · payment received</button>' : ""}${r.status !== "rejected" ? '<button class="ab no" data-a="rejected">✕ Reject · not received</button>' : ""}${r.status !== "pending" ? '<button class="ab" data-a="pending">↺ Move back to pending</button>' : ""}<button class="ab" data-a="pub">${r.public ? "Hide name on Donor Wall" : "Show name on Donor Wall"}</button><button class="ab" data-a="photo">${r.photo ? "Change photo" : "Add photo"}</button><button class="ab no" data-a="del">Delete</button>
        </div></span></div>`; }).join("")
      : `<p class="empty-row">${tab === "pending" ? "No gifts waiting for verification." : q ? "No gifts match your search." : "Nothing here yet."}</p>`;
    $("#dmShow").textContent = list.length ? `Showing ${from + 1}–${from + view.length} of ${list.length}` : "Showing 0 of 0";
    const nums = []; for (let k = 1; k <= pages; k++) if (k === 1 || k === pages || Math.abs(k - pg) <= 1) nums.push(k); else if (nums[nums.length - 1] !== "…") nums.push("…");
    $("#dmPages").innerHTML = `<button type="button" class="pv" data-p="${pg - 1}" ${pg === 1 ? "disabled" : ""} aria-label="Previous page"><svg viewBox="0 0 24 24"><path d="M19 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${nums.map((k) => k === "…" ? "<i>…</i>" : `<button type="button" data-p="${k}" class="${k === pg ? "on" : ""}">${k}</button>`).join("")}<button type="button" class="nx" data-p="${pg + 1}" ${pg === pages ? "disabled" : ""} aria-label="Next page"><svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    $("#admLb").innerHTML = pub.leaderboard.length ? pub.leaderboard.slice(0, 10).map((g, i) => `<div class="lb-row glass" style="padding:12px 16px;grid-template-columns:44px 1fr auto"><span class="rk">${i + 1}</span><span><b>${esc(g.name)}</b><small>${esc(g.country)} · ${g.gifts} gift${g.gifts > 1 ? "s" : ""}</small></span><span class="amt" style="font-size:1.1rem">${inr(g.total)}</span></div>`).join("")
      : '<p style="color:var(--muted)">Verified donors will rank here.</p>';
  }
  $("#tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) { tab = b.dataset.t; pg = 1; render(); } });
  $("#q").addEventListener("input", () => { pg = 1; render(); });
  $("#dmSrc").addEventListener("click", (e) => { const b = e.target.closest("[data-src]"); if (b) { srcF = b.dataset.src; pg = 1; render(); } });
  $("#dmPages").addEventListener("click", (e) => { const b = e.target.closest("[data-p]"); if (b && !b.disabled) { pg = +b.dataset.p; render(); $(".dm-tbl").scrollIntoView({ block: "nearest", behavior: "smooth" }); } });
  const sortBox = $("#dmSort");
  $("#dmSortBtn").addEventListener("click", () => { sortBox.hidden = !sortBox.hidden; $("#dmSortBtn").setAttribute("aria-expanded", !sortBox.hidden); });
  sortBox.addEventListener("click", (e) => { const b = e.target.closest("[data-o]"); if (!b) return; sortO = b.dataset.o; pg = 1; $$q("#dmSort [data-o]").forEach((x) => x.classList.toggle("on", x === b)); sortBox.hidden = true; render(); });
  const closeMenus = (except) => $$q(".dm-menu").forEach((m) => { if (m !== except) { m.hidden = true; const d = m.parentNode.querySelector(".dm-dots"); if (d) d.setAttribute("aria-expanded", "false"); m.closest(".dm-row").classList.remove("open"); } });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dm-m")) closeMenus(); if (!e.target.closest(".dm-find")) sortBox.hidden = true; });
  addEventListener("resize", () => { clearTimeout(render.t); render.t = setTimeout(() => { if (data.public) render(); }, 200); });

  $("#rows").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const row = b.closest("[data-id]"), id = row.dataset.id, r = data.rows.find((x) => x.id === id), a = b.dataset.a;
    if (a === "menu") { const m = row.querySelector(".dm-menu"); closeMenus(m); m.hidden = !m.hidden; b.setAttribute("aria-expanded", !m.hidden); row.classList.toggle("open", !m.hidden); m.classList.remove("up"); if (!m.hidden) { const rc = m.getBoundingClientRect(), rb = b.getBoundingClientRect(); if (rc.bottom > innerHeight - 100 && rb.top - rc.height > 80) m.classList.add("up"); else if (rc.bottom > innerHeight - 100) scrollBy({ top: rc.bottom - innerHeight + 110, behavior: "smooth" }); } return; }
    try {
      if (a === "del") {
        if (b.dataset.sure !== "1") { b.dataset.sure = "1"; b.textContent = "Confirm?"; setTimeout(() => { b.dataset.sure = ""; b.textContent = "Delete"; }, 3000); return; }
        await call("admin/donations/" + id, { method: "DELETE", body: "{}" }); X.toast("Deleted");
      } else if (a === "photo") {
        const u = prompt("Donor photo link (https://…). Leave empty to remove and show initials instead.", r.photo || "");
        if (u === null) return;
        await call("admin/donations/" + id, { method: "PATCH", body: JSON.stringify({ photo: u.trim() }) }); X.toast(u.trim() ? "Photo saved" : "Photo removed");
      } else if (a === "pub") {
        await call("admin/donations/" + id, { method: "PATCH", body: JSON.stringify({ public: !r.public }) });
      } else {
        await call("admin/donations/" + id, { method: "PATCH", body: JSON.stringify({ status: a }) });
        X.toast(a === "verified" ? "Verified · now on the Donor Wall" : a === "rejected" ? "Marked as not received" : "Moved back to pending");
      }
      load();
    } catch (ex) { X.toast(ex.message); if (ex.status === 401) showDash(false); }
  });

  /* ---------- add offline gift ---------- */
  const modal = $("#addModal");
  $("#addBtn").addEventListener("click", () => { modal.classList.add("on"); $("#aN").focus(); });
  $("#addCancel").addEventListener("click", () => modal.classList.remove("on"));
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("on"); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.classList.remove("on"); });
  $("#addForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await call("admin/donations", { method: "POST", body: JSON.stringify({ name: $("#aN").value, amount: +$("#aA").value, country: $("#aC").value, purpose: $("#aP").value, public: $("#aPub").checked }) });
      modal.classList.remove("on"); e.target.reset(); $("#aC").value = "India"; tab = "verified"; X.toast("Gift added"); load();
    } catch (ex) { X.toast(ex.message); }
  });

  /* ---------- donation from a reel ---------- */
  const rModal = $("#reelModal");
  const openReel = () => {
    const J = ((window.ILMA || {}).journey || []).filter((e) => e && e.day);
    $("#rDays").innerHTML = J.map((e) => `<option value="${e.day}">${esc(e.title || "Day " + e.day)}</option>`).join("");
    rModal.classList.add("on"); $("#rD").focus();
  };
  $("#reelBtn").addEventListener("click", openReel);
  $("#reelBtn2").addEventListener("click", openReel);
  $("#reelCancel").addEventListener("click", () => rModal.classList.remove("on"));
  rModal.addEventListener("click", (e) => { if (e.target === rModal) rModal.classList.remove("on"); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") rModal.classList.remove("on"); });
  $("#rD").addEventListener("change", () => { const e = ((window.ILMA || {}).journey || []).find((x) => x.day === +$("#rD").value); if (e && e.url && !$("#rV").value) $("#rV").value = e.url; });
  $("#rQuick").addEventListener("click", (e) => { const b = e.target.closest("[data-v]"); if (b) { $("#rA").value = b.dataset.v; $$q("#rQuick button").forEach((x) => x.classList.toggle("on", x === b)); } });
  $("#rA").addEventListener("input", () => $$q("#rQuick button").forEach((x) => x.classList.toggle("on", x.dataset.v === $("#rA").value)));
  $("#reelForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("[type=submit]"); btn.disabled = true;
    try {
      await call("admin/donations", { method: "POST", body: JSON.stringify({
        channel: "reel", platform: (document.querySelector("input[name=rP]:checked") || {}).value, day: +$("#rD").value || null, video: $("#rV").value.trim(), handle: $("#rH").value.trim(),
        name: $("#rN").value, amount: +$("#rA").value, country: $("#rC").value, purpose: $("#rPu").value, utr: $("#rU").value.trim(), note: $("#rNo").value, public: $("#rPub").checked }) });
      rModal.classList.remove("on"); e.target.reset(); $("#rC").value = "India"; $$q("#rQuick button").forEach((x) => x.classList.remove("on"));
      tab = "reels"; X.toast("Reel donation added · now on the Donor Wall"); load();
    } catch (ex) { X.toast(ex.message); if (ex.status === 401) showDash(false); }
    finally { btn.disabled = false; }
  });

  /* ---------- CSV ---------- */
  $("#csvBtn").addEventListener("click", () => {
    const cols = ["createdAt", "status", "name", "country", "city", "contact", "amount", "purpose", "room", "itemName", "utr", "public", "source", "platform", "reelDay", "video", "handle", "note"];
    const val = (r, c) => c === "platform" ? r.reel && r.reel.platform : c === "reelDay" ? r.reel && r.reel.day : c === "video" ? r.reel && r.reel.video : c === "handle" ? r.reel && r.reel.handle : r[c];
    const csv = [cols.join(",")].concat(data.rows.map((r) => cols.map((c) => `"${String(val(r, c) ?? "").replace(/"/g, '""')}"`).join(","))).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "ilma-donations-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
  });

  /* ---------- website visitors ---------- */
  let vDays = 7;
  const PAGE_NAMES = { "/": "Home", "/about": "About", "/academics": "Academics", "/journey": "365-Day Journey", "/donors": "Donor Wall", "/donate": "Donate", "/tour": "3D Campus Tour" };
  const pageName = (p) => PAGE_NAMES[p] || p;
  let regionNames = null; try { regionNames = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
  const flag = (cc) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0))) : "🌐");
  const cname = (cc) => (/^[A-Z]{2}$/.test(cc) ? (regionNames ? regionNames.of(cc) : cc) : "Unknown");
  const dur = (s) => { s = Math.round(s || 0); if (s < 60) return s + "s"; const m = Math.floor(s / 60); if (m < 60) return m + "m " + (s % 60) + "s"; return Math.floor(m / 60) + "h " + (m % 60) + "m"; };
  const ago = (iso) => { const s = (Date.now() - new Date(iso)) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.floor(s / 60) + " min ago" : s < 86400 ? Math.floor(s / 3600) + " h ago" : new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" }); };
  const mini = (list, tot) => { list = (list || []).slice(0, 6); const max = Math.max(1, ...list.map((x) => x.visitors)); return list.length ? list.map((x, i) => `<div class="vz-mr"><span><b>${esc(x.k || "Direct")}</b><em>${x.visitors.toLocaleString("en-IN")}<small>${tot ? Math.round((100 * x.visitors) / tot) + "%" : ""}</small></em></span><i class="vzb c${i % 4}"><i style="width:${(100 * x.visitors / max).toFixed(1)}%"></i></i></div>`).join("") : '<p class="vz-empty">No data yet.</p>'; };
  const V_IMG = { "/": "h-hero.jpg", "/about": "l-hero.jpg", "/academics": "ac-hero.jpg", "/journey": "j-hero.jpg", "/donors": "m-hero.jpg", "/donate": "d-hero.jpg", "/tour": "hero-campus.jpg" };
  const V_DOC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z M14 3v4h4M9 12h6M9 16h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const DEV_I = (d) => /mobile|phone/i.test(d) ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11 18.5h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
    : /tablet/i.test(d) ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11 18.5h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="19" height="12.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 20.5h8M12 16.5v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  let vList = [], vShown = 5;
  function renderRecent() {
    const L = vList.slice(0, vShown);
    $("#vRecent").innerHTML = L.length ? L.map((v) => `<div class="vz-v"><span class="av">${flag(v.cc)}</span>
      <div class="mn"><div class="l1"><code>${esc(v.ipm)}</code><span class="ct">${esc(cname(v.cc))}</span><span class="ag">${ago(v.last)}</span></div>
        <div class="pth">${v.paths.slice(0, 6).map((p) => `<span>${esc(pageName(p))}</span>`).join('<i>›</i>')}${v.paths.length > 6 ? `<i>+${v.paths.length - 6}</i>` : ""}</div>
        <div class="l3"><span class="dv">${DEV_I(v.d)}${esc(v.d)} · ${esc(v.b)} · ${esc(v.o)}</span><span class="rf">${v.ref ? "from " + esc(v.ref) : esc(v.ch || "Direct")}</span></div></div>
      <div class="tm"><b>${dur(v.time)}</b><small>${v.views} page${v.views > 1 ? "s" : ""}</small></div></div>`).join("")
      : '<p class="vz-empty">No visitors yet.</p>';
    $("#vMore").hidden = vList.length <= vShown;
    $("#vMore").textContent = `Show more (${vList.length - vShown} left)`;
  }
  $("#vMore").addEventListener("click", () => { vShown += 10; renderRecent(); });
  $("#visRefresh").addEventListener("click", () => loadVisits());

  async function loadVisits() {
    let a;
    try { a = await call("admin/analytics?range=" + (vDays === 1 ? "today" : vDays + "d")); } catch (e) { return; }
    const t = a.totals;
    $("#vVis").textContent = t.visitors.toLocaleString("en-IN");
    $("#vRet").textContent = t.returning ? t.returning + " came back on another day" : "";
    $("#vViews").textContent = t.views.toLocaleString("en-IN");
    $("#vBounce").textContent = t.visitors ? t.bounce + "% left after one page" : "";
    $("#vAvg").textContent = dur(t.avgVisit);
    $("#vAvgV").textContent = "Per page: " + dur(t.avgView);
    $("#vOnline").textContent = a.online;

    $("#vRet").textContent = t.returning ? t.returning + " came back another day" : t.visitors ? (t.newVisitors || t.visitors) + " new visitors" : "";

    /* daily chart */
    const S = a.series, maxD = Math.max(1, ...S.map((d) => d.views));
    const nice = (() => { const st = Math.pow(10, Math.floor(Math.log10(Math.max(4, maxD) / 4))); return [1, 2, 2.5, 5, 10].map((k) => k * st).find((x) => x * 4 >= maxD) || maxD / 4; })(), top = nice * 4;
    const lab = (d) => a.range.hourly ? d.key.slice(0, 2) + "h" : new Date(d.key + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    const step = Math.ceil(S.length / (innerWidth < 900 ? 7 : 15));
    $("#vChart").innerHTML = `<div class="vz-y">${[4, 3, 2, 1, 0].map((k) => `<span>${(nice * k).toLocaleString("en-IN")}</span>`).join("")}</div>
      <div class="vz-plot"><div class="vz-gr">${[0, 1, 2, 3, 4].map((k) => `<i class="gl" style="bottom:${k * 25}%"></i>`).join("")}</div>
      <div class="vz-cols${S.length > 31 ? " thin" : ""}">${S.map((d, i) => `<div class="c" title="${lab(d)}: ${d.visitors} visitors, ${d.views} page views"><div class="pr"><i class="a" style="height:${(100 * d.visitors / top).toFixed(1)}%"></i><i class="b" style="height:${(100 * d.views / top).toFixed(1)}%"></i></div><small>${i % step && i !== S.length - 1 ? "" : lab(d)}</small></div>`).join("")}</div></div>`;

    /* pages */
    const maxT = Math.max(1, ...a.pages.map((p) => p.time));
    $("#vPages").innerHTML = a.pages.length ? a.pages.slice(0, 10).map((p) => { const im = V_IMG[p.p]; return `<div class="vz-tr vz-pg"><span class="pg">${im ? `<img src="assets/img/${im}" alt="" loading="lazy">` : `<em>${V_DOC}</em>`}<span><b>${esc(pageName(p.p))}</b><small>${esc(p.p)}</small><i class="vzb"><i style="width:${(100 * p.time / maxT).toFixed(1)}%"></i></i></span></span><span>${p.views.toLocaleString("en-IN")}</span><span>${p.visitors.toLocaleString("en-IN")}</span><span class="g">${dur(p.avg)}</span></div>`; }).join("")
      : '<p class="vz-empty">No visits in this period yet.</p>';

    /* countries */
    const tv = Math.max(1, t.visitors), maxC = Math.max(1, ...a.countries.map((c) => c.visitors));
    $("#vCtyN").textContent = a.countries.length ? a.countries.length + " countr" + (a.countries.length > 1 ? "ies" : "y") : "";
    $("#vCountries").innerHTML = a.countries.length ? a.countries.slice(0, 10).map((c, i) => `<div class="vz-cty"><span class="rk">${i + 1}</span><span class="fl">${flag(c.k)}</span><span class="nm"><b>${esc(cname(c.k))}</b><i class="vzb"><i style="width:${(100 * c.visitors / maxC).toFixed(1)}%"></i></i></span><span class="v"><b>${c.visitors.toLocaleString("en-IN")}</b><small>${c.views.toLocaleString("en-IN")} views</small></span><span class="pc">${Math.round((100 * c.visitors) / tv)}%</span></div>`).join("")
      : '<p class="vz-empty">No visits yet.</p>';

    /* recent visitors */
    vList = a.visitors; vShown = innerWidth < 900 ? 5 : 10; renderRecent();

    /* sources, devices, browsers */
    $("#vRefs").innerHTML = mini(a.referrers.length ? a.referrers : a.channels || [], tv);
    $("#vDevs").innerHTML = mini(a.devices, tv);
    $("#vBrs").innerHTML = mini(a.browsers, tv);
    $("#vGeo").innerHTML = (a.geo ? "" : "Country database not installed yet, so countries show as Unknown. Run the install script again to download it. ")
      + 'Time counts only while the page is open on screen. Your own visits are not counted while you are logged in here. IP to country data: <a href="https://db-ip.com" target="_blank" rel="noopener">IP Geolocation by DB-IP</a>.';
  }
  $("#visRange").addEventListener("click", (e) => {
    const b = e.target.closest("[data-d]"); if (!b) return;
    vDays = +b.dataset.d;
    document.querySelectorAll("#visRange .tab").forEach((x) => x.classList.toggle("on", x === b));
    loadVisits();
  });

  /* ---------- resume session ---------- */
  call("session").then((j) => { if (j.loggedIn) { showDash(true); load(); } else showDash(false); }).catch(() => showDash(false));
}
