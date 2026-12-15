/* ILMA Global Academy · admin dashboard */
{
  const X = window.ILMAX;
  const $ = (s) => document.querySelector(s);
  const esc = X.esc, inr = X.inr;
  const API = "api/";
  let data = { rows: [], public: null, base: { raised: 0, donors: 0 } }, tab = "pending";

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
  function render() {
    const rows = data.rows, pub = data.public;
    const pend = rows.filter((r) => r.status === "pending");
    const today = new Date().toDateString();
    $("#kPend").textContent = pend.length;
    $("#kPendAmt").textContent = pend.length ? inr(pend.reduce((s, r) => s + r.amount, 0)) + " to check" : "All clear";
    $("#kRaised").textContent = inr(pub.raised);
    $("#kBase").textContent = data.base.raised ? "incl. " + inr(data.base.raised) + " founder base" : "";
    $("#kDonors").textContent = pub.donors;
    $("#kToday").textContent = rows.filter((r) => new Date(r.createdAt).toDateString() === today).length;
    const counts = { pending: pend.length, verified: 0, rejected: 0, all: rows.length };
    rows.forEach((r) => { if (r.status !== "pending") counts[r.status]++; });
    $("#tabs").innerHTML = ["pending", "verified", "rejected", "all"].map((t) => `<button type="button" class="tab${t === tab ? " on" : ""}" data-t="${t}">${t[0].toUpperCase() + t.slice(1)}<i>${counts[t]}</i></button>`).join("");
    const q = $("#q").value.trim().toLowerCase();
    const list = rows.filter((r) => (tab === "all" || r.status === tab) && (!q || [r.name, r.country, r.city, r.utr, r.contact, r.purpose].join(" ").toLowerCase().includes(q)))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    $("#rows").innerHTML = list.length ? list.map((r) => `<tr data-id="${r.id}">
      <td>${fmtD(r.createdAt)}<small>${r.source === "admin" ? "Added by admin" : "Website"}</small></td>
      <td><b>${esc(r.name)}</b>${r.public ? "" : ' <span class="st" style="border:1px solid var(--line2);color:var(--muted)">hidden</span>'}<small>${esc([r.city, r.country].filter(Boolean).join(", "))}${r.contact ? " · " + esc(r.contact) : ""}</small></td>
      <td class="amt">${inr(r.amount)}<small>${esc(r.purpose)}</small></td>
      <td>${r.utr ? `<code>${esc(r.utr)}</code>` : '<small>—</small>'}</td>
      <td><span class="st ${r.status}">${r.status}</span></td>
      <td><div class="acts">${r.status !== "verified" ? '<button class="ab yes" data-a="verified">✓ Yes</button>' : ""}${r.status !== "rejected" ? '<button class="ab no" data-a="rejected">✕ No</button>' : ""}${r.status !== "pending" ? '<button class="ab" data-a="pending">Undo</button>' : ""}<button class="ab" data-a="pub">${r.public ? "Hide name" : "Show name"}</button><button class="ab" data-a="photo">${r.photo ? "Change photo" : "Add photo"}</button><button class="ab no" data-a="del" aria-label="Delete">Delete</button></div></td></tr>`).join("")
      : `<tr><td colspan="6" class="empty-row">${tab === "pending" ? "No gifts waiting for verification." : "Nothing here yet."}</td></tr>`;
    $("#admLb").innerHTML = pub.leaderboard.length ? pub.leaderboard.slice(0, 10).map((g, i) => `<div class="lb-row glass" style="padding:12px 16px;grid-template-columns:44px 1fr auto"><span class="rk">${i + 1}</span><span><b>${esc(g.name)}</b><small>${esc(g.country)} · ${g.gifts} gift${g.gifts > 1 ? "s" : ""}</small></span><span class="amt" style="font-size:1.1rem">${inr(g.total)}</span></div>`).join("")
      : '<p style="color:var(--muted)">Verified donors will rank here.</p>';
  }
  $("#tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (b) { tab = b.dataset.t; render(); } });
  $("#q").addEventListener("input", render);

  $("#rows").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const id = b.closest("tr").dataset.id, r = data.rows.find((x) => x.id === id), a = b.dataset.a;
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

  /* ---------- CSV ---------- */
  $("#csvBtn").addEventListener("click", () => {
    const cols = ["createdAt", "status", "name", "country", "city", "contact", "amount", "purpose", "utr", "public", "source"];
    const csv = [cols.join(",")].concat(data.rows.map((r) => cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","))).join("\n");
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
  const mini = (list) => { list = list.slice(0, 8); const max = Math.max(1, ...list.map((x) => x.visitors)); return list.length ? list.map((x) => `<div><i style="width:${(100 * x.visitors / max).toFixed(1)}%"></i><span>${esc(x.k)}</span><b>${x.visitors}</b></div>`).join("") : '<p style="color:var(--muted)">No data yet.</p>'; };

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

    const maxD = Math.max(1, ...a.series.map((d) => d.views));
    const step = Math.ceil(a.series.length / 15);
    $("#vChart").innerHTML = a.series.map((d, i) => `<div class="d" title="${d.key}: ${d.visitors} visitors, ${d.views} page views"><div class="pair"><i class="a" style="height:${(100 * d.visitors / maxD).toFixed(1)}%"></i><i class="b" style="height:${(100 * d.views / maxD).toFixed(1)}%"></i></div><small>${i % step ? "&nbsp;" : a.range.hourly ? d.key.slice(0, 2) + "h" : new Date(d.key + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</small></div>`).join("");

    const maxT = Math.max(1, ...a.pages.map((p) => p.time));
    $("#vPages").innerHTML = a.pages.length ? a.pages.map((p) => `<tr><td class="barcell"><i style="width:${(100 * p.time / maxT).toFixed(1)}%"></i><span><b>${esc(pageName(p.p))}</b><small class="pth">${esc(p.p)}</small></span></td><td>${p.views}</td><td>${p.visitors}</td><td><b>${dur(p.avg)}</b></td><td>${dur(p.time)}</td></tr>`).join("")
      : '<tr><td colspan="5" class="empty-row">No visits in this period yet.</td></tr>';
    $("#vCountries").innerHTML = a.countries.length ? a.countries.slice(0, 12).map((c) => `<tr><td>${flag(c.k)} <b>${esc(cname(c.k))}</b></td><td>${c.visitors}</td><td>${c.views}</td></tr>`).join("")
      : '<tr><td colspan="3" class="empty-row">No visits yet.</td></tr>';
    $("#vRecent").innerHTML = a.visitors.length ? a.visitors.slice(0, 15).map((v) => `<tr><td>${ago(v.last)}<small>first ${ago(v.first)}</small></td><td><code>${esc(v.ipm)}</code></td><td>${flag(v.cc)} ${esc(cname(v.cc))}</td><td>${v.views}<small class="paths">${v.paths.map((p) => esc(pageName(p))).join(" → ")}</small></td><td><b>${dur(v.time)}</b></td><td>${esc(v.d)}<small>${esc(v.b)} · ${esc(v.o)}</small></td><td>${v.ref ? esc(v.ref) : '<small>' + esc(v.ch) + '</small>'}</td></tr>`).join("")
      : '<tr><td colspan="7" class="empty-row">No visitors yet.</td></tr>';
    $("#vRefs").innerHTML = mini(a.referrers);
    $("#vDevs").innerHTML = mini(a.devices);
    $("#vBrs").innerHTML = mini(a.browsers);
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
