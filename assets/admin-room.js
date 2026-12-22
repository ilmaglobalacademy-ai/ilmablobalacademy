/* ILMA Global Academy · admin: 3D Room Donations (gifts made from inside the 3D tour, place by place) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const host = $("#sec-room"); if (!host) return;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");
  const call = async (path, opts = {}) => {
    const r = await fetch("api/" + path, { credentials: "same-origin", headers: opts.body ? { "Content-Type": "application/json" } : {}, ...opts });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "Request failed");
    return j;
  };
  // the 24 places of the 3D tour (same keys as the tour and visit/<key>.html)
  const PLACES = [
    ["campus", "🌳", "Campus (whole school)"], ["mosque", "🕌", "Mosque"], ["lobby", "🏢", "Academic Wing – B"], ["lobbyA", "🏢", "Academic Wing – A"],
    ["lobby3", "🛏", "Boys' Hostel floors (Wing B)"], ["lobbyA3", "🛏", "Girls' Hostel floors (Wing A)"], ["roofB", "🌇", "Roof Garden"],
    ["classroom", "🏫", "Smart Classroom"], ["library", "📚", "Library"], ["science", "🔬", "Science Lab"], ["computer", "💻", "Computer Lab"], ["dining", "🍽", "Dining Hall"],
    ["medical", "🩺", "Medical Centre"], ["owner", "🏛", "Founder & Chairman's Office"], ["admin", "🗂", "Admin Office"], ["exam", "📝", "Exam Office"], ["teachers", "👩‍🏫", "Teachers' Office"],
    ["dorm", "🛏", "Hostel Dormitory"], ["common", "🛋", "Hostel Common Room"], ["prayer", "🕌", "Hostel Prayer Room"], ["study", "📖", "Hostel Study Hall"],
    ["warden", "🗝", "Hostel Warden Office"], ["laundry", "🧺", "Hostel Laundry Room"], ["sickbay", "🩺", "Hostel Sick Bay"]
  ];
  const P = Object.fromEntries(PLACES.map(([k, i, n]) => [k, { k, i, n }]));
  // gifts made before places were stored carry only the room's name: match it back to its place
  const BYNAME = { "ilma global academy": "campus", "campus": "campus", "academic wing – b": "lobby", "academic wing – a": "lobbyA", "roof garden – wing b": "roofB",
    "wing b – 3rd floor · boys' hostel": "lobby3", "wing a – 3rd floor · girls' hostel": "lobbyA3", "smart classroom": "classroom", "teachers' office": "teachers" };
  for (const [k, , n] of PLACES) BYNAME[n.toLowerCase()] = BYNAME[n.toLowerCase()] || k;
  const placeOf = (r) => r.place || (r.room ? BYNAME[r.room.toLowerCase()] || "" : "");
  const when = (iso) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  const st = { rows: [], tab: "pending", place: "", q: "", busy: false };

  async function load() {
    if (st.busy) return; st.busy = true;
    try { const j = await call("admin/donations"); st.rows = (j.rows || []).filter((r) => placeOf(r)); render(); }
    catch (e) { $("#rmList").innerHTML = `<p class="rm-empty">${esc(e.message)}</p>`; }
    st.busy = false;
  }
  function render() {
    const rows = st.rows;
    const pend = rows.filter((r) => r.status === "pending"), ok = rows.filter((r) => r.status === "verified");
    const byPlace = {};
    for (const r of rows) { const k = placeOf(r); const g = byPlace[k] || (byPlace[k] = { ok: 0, n: 0, pend: 0, pendAmt: 0, donors: new Set() }); if (r.status === "verified") { g.ok += r.amount; g.n++; g.donors.add(r.public ? r.name.toLowerCase() : r.id); } if (r.status === "pending") { g.pend++; g.pendAmt += r.amount; } }
    const top = Object.entries(byPlace).filter(([, g]) => g.ok).sort((a, b) => b[1].ok - a[1].ok)[0];
    $("#rmKpis").innerHTML = [
      ["pend", "Pending requests", pend.length, inr(pend.reduce((s, r) => s + r.amount, 0)) + " waiting"],
      ["", "Accepted via 3D tour", inr(ok.reduce((s, r) => s + r.amount, 0)), ok.length + " gifts"],
      ["", "Places with donors", Object.values(byPlace).filter((g) => g.ok).length + "/" + PLACES.length, "of the planned campus"],
      ["", "Top place", top ? (P[top[0]] ? P[top[0]].i + " " + P[top[0]].n : top[0]) : "—", top ? inr(top[1].ok) : "no accepted gifts yet"]
    ].map(([c, l, v, s]) => `<div class="dm-k rm-k ${c}"><div><span>${l}</span><b>${esc(v)}</b><small>${esc(s)}</small></div></div>`).join("");
    const navBadge = $('#apTabs [data-s="room"] i'); if (navBadge) { navBadge.textContent = pend.length; navBadge.hidden = !pend.length; }
    const counts = { pending: pend.length, verified: ok.length, rejected: rows.filter((r) => r.status === "rejected").length, all: rows.length };
    const TL = { pending: "Pending", verified: "Accepted", rejected: "Rejected", all: "All" };
    $("#rmTabs").innerHTML = Object.keys(TL).map((t) => `<button type="button" class="tab${t === st.tab ? " on" : ""}" data-t="${t}">${TL[t]} (${counts[t]})</button>`).join("");
    const sel = $("#rmPlace"), cur = st.place;
    sel.innerHTML = `<option value="">All places</option>` + PLACES.map(([k, i, n]) => `<option value="${k}"${k === cur ? " selected" : ""}>${i} ${esc(n)}${byPlace[k] ? " · " + (byPlace[k].pend ? byPlace[k].pend + " pending" : inr(byPlace[k].ok)) : ""}</option>`).join("");
    const q = st.q.toLowerCase();
    const list = rows.filter((r) => (st.tab === "all" || r.status === st.tab) && (!st.place || placeOf(r) === st.place) && (!q || [r.name, r.contact, r.utr, r.room, r.itemName, r.country].join(" ").toLowerCase().includes(q)))
      .sort((a, b) => st.tab === "pending" ? a.createdAt.localeCompare(b.createdAt) : (b.verifiedAt || b.createdAt).localeCompare(a.verifiedAt || a.createdAt));
    $("#rmList").innerHTML = list.length ? list.map((r) => {
      const k = placeOf(r), p = P[k] || { i: "🧱", n: r.room || k };
      return `<article class="rm-req ${r.status}" data-id="${r.id}">
        <a class="rm-ph" href="tour.html?place=${encodeURIComponent(k)}" target="_blank" rel="noopener" title="Open this place in the 3D tour"><img src="assets/share/${encodeURIComponent(k)}.jpg" alt="" loading="lazy" onerror="this.remove()"><span>${p.i} ${esc(p.n)}</span></a>
        <div class="rm-who"><b>${esc(r.name)}</b>${r.itemName ? `<em class="rm-obj">◈ ${esc(r.itemName)}</em>` : ""}${r.public ? "" : `<em class="rm-anon">Anonymous on wall</em>`}
          <small>${when(r.createdAt)}${r.country ? " · " + esc(r.country) : ""}${r.city ? ", " + esc(r.city) : ""}</small>
          <small>${r.utr ? "UPI ref <code>" + esc(r.utr) + "</code>" : "No UPI ref given"}${r.contact ? " · 📞 " + esc(r.contact) : ""}</small></div>
        <div class="rm-amt">${inr(r.amount)}<small>${esc(r.purpose || "Sponsor a brick")}</small></div>
        <div class="rm-act">${r.status === "pending"
          ? `<button type="button" class="rm-ok" data-a="verified">✓ Accept</button><button type="button" class="rm-no" data-a="rejected">✕ Reject</button>`
          : `<span class="dm-st ${r.status}">${r.status === "verified" ? "Accepted" : "Rejected"}</span><button type="button" class="rm-undo" data-a="pending">Undo</button>`}</div>
      </article>`;
    }).join("") : `<p class="rm-empty">${st.tab === "pending" ? "No pending requests. 🤲 New gifts from the 3D tour will show here." : "Nothing here yet."}</p>`;
    $("#rmGrid").innerHTML = PLACES.map(([k, i, n]) => { const g = byPlace[k]; return `<button type="button" class="rm-card${st.place === k ? " on" : ""}" data-k="${k}">
      <span class="rm-img"><img src="assets/share/${k}.jpg" alt="" loading="lazy" onerror="this.remove()">${g && g.pend ? `<i>${g.pend} pending</i>` : ""}</span>
      <b>${i} ${esc(n)}</b><span class="rm-tot">${inr(g ? g.ok : 0)}</span><small>${g && g.n ? g.donors.size + " donor" + (g.donors.size === 1 ? "" : "s") + " · " + g.n + " gift" + (g.n === 1 ? "" : "s") : "No accepted gifts yet"}</small></button>`; }).join("");
  }
  host.addEventListener("click", async (e) => {
    const t = e.target.closest("#rmTabs .tab"); if (t) { st.tab = t.dataset.t; render(); return; }
    const c = e.target.closest(".rm-card"); if (c) { st.place = st.place === c.dataset.k ? "" : c.dataset.k; st.tab = "all"; render(); $("#rmTabs").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const a = e.target.closest(".rm-act button"); if (!a) return;
    const card = a.closest(".rm-req"), id = card.dataset.id, r = st.rows.find((x) => x.id === id);
    if (a.dataset.a === "rejected" && !confirm(`Reject ${r.name}'s gift of ${inr(r.amount)}? Do this only if no payment arrived.`)) return;
    card.classList.add("busy");
    try { const j = await call("admin/donations/" + id, { method: "PATCH", body: JSON.stringify({ status: a.dataset.a }) }); Object.assign(r, j.row); render(); }
    catch (err) { card.classList.remove("busy"); alert(err.message); }
  });
  $("#rmPlace").addEventListener("change", (e) => { st.place = e.target.value; render(); });
  $("#rmQ").addEventListener("input", (e) => { st.q = e.target.value; render(); });
  $("#rmRef").addEventListener("click", load);
  document.addEventListener("ap:show", (e) => { if (e.detail === "room") load(); });
  // keep the pending badge on the tab fresh
  const tick = () => { if (!$("#dash") || $("#dash").hidden) return; if (!host.hidden) load(); else call("admin/donations").then((j) => { const n = (j.rows || []).filter((r) => placeOf(r) && r.status === "pending").length; const b = $('#apTabs [data-s="room"] i'); if (b) { b.textContent = n; b.hidden = !n; } }).catch(() => {}); };
  setTimeout(tick, 1500); setInterval(() => { if (!document.hidden) tick(); }, 45000);
})();
