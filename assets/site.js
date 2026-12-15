/* ILMA Global Academy · shared site script */
{
  const C = window.ILMA || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = document.body.dataset.page;

  /* ---------- money ---------- */
  const inr = (n) => {
    n = Math.round(n);
    if (n >= 1e7) return "₹" + +(n / 1e7).toFixed(2) + " Cr";
    if (n >= 1e5) return "₹" + +(n / 1e5).toFixed(2) + " L";
    return "₹" + n.toLocaleString("en-IN");
  };

  /* ---------- challenge maths ---------- */
  const total = C.totalDays || 365;
  const [y, m, d] = (C.challengeStart || "2027-01-01").split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = Math.max(0, Math.min(total, Math.round((today - start) / 864e5) + 1));
  const goal = C.goal || 1e8;
  const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2000); };
  window.ILMAX = { inr, esc, day, total, start, toast };

  const animate = (el, to, render) => {
    if (reduce) { el.textContent = render(to); return; }
    const from = el._v || 0, t0 = performance.now(), ms = 1600;
    el._v = to;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      el.textContent = render(from + (to - from) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const fill = (raised, donors, updated) => {
    const pct = Math.min(100, (raised / goal) * 100);
    const inrLong = (n) => { const t = (v) => (Math.round(v * 100) / 100).toLocaleString("en-IN"); return n >= 1e7 ? "₹" + t(n / 1e7) + " Crore" : n >= 1e5 ? "₹" + t(n / 1e5) + " Lakh" : "₹" + Math.round(n).toLocaleString("en-IN"); };
    const vals = { total, goal: inr(goal), goalLong: inrLong(goal), raisedLong: inrLong(raised), donors: donors.toLocaleString("en-IN"), pct: (pct < 1 ? pct.toFixed(1) : Math.round(pct)) + "%", left: total - day, updated };
    $$("[data-k]").forEach((el) => {
      const k = el.dataset.k;
      if (k === "day") animate(el, day, Math.round);
      else if (k === "raised") animate(el, raised, inr);
      else if (k in vals) el.textContent = vals[k];
    });
    $$("[data-pl]").forEach((el) => { el.textContent = (el.dataset.pl === "donors" ? donors : 0) === 1 ? el.dataset.one : el.dataset.many; });
    setTimeout(() => {
      $$("[data-bar=day]").forEach((el) => (el.style.width = Math.max((day / total) * 100, 1.2) + "%"));
      $$("[data-bar=money]").forEach((el) => (el.style.width = Math.max(pct, 1.2) + "%"));
      $$("[data-ring=money]").forEach((el) => el.style.setProperty("--p", Math.max(pct, 1.5)));
    }, 250);
  };
  fill(C.raised || 0, C.donors || 0, C.lastUpdated || "—");

  /* ---------- live data from the API (when the server is running) ---------- */
  const initials = (n) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "★";
  const lbRow = (g, i) => `<div class="lb-row glass"><span class="rk">${i + 1}</span><span><b>${esc(g.name)}</b><small>${esc(g.country)} · ${g.gifts} gift${g.gifts > 1 ? "s" : ""}</small></span><span class="amt">${inr(g.total)}</span></div>`;
  fetch("api/public", { cache: "no-store" }).then((r) => (r.ok ? r.json() : Promise.reject())).then((P) => {
    fill(P.raised, P.donors, new Date(P.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));
    const top = $("#topLb");
    if (top && P.leaderboard.length) { top.innerHTML = P.leaderboard.slice(0, 5).map(lbRow).join(""); $("#supporters").hidden = false; }
    if (page === "donors") renderWall(P);
  }).catch(() => { if (page === "donors") renderWall(null); });

  function renderWall(P) {
    const board = $("#board"), wall = $("#wall"), ctry = $("#ctry");
    if (!P) {
      const msg = '<div class="glass offline">The Donor Wall goes live with the website server. Verified gifts will appear here.</div>';
      board.innerHTML = msg; wall.innerHTML = ""; ctry.innerHTML = '<p style="color:var(--muted)">No data yet.</p>'; return;
    }
    $("#giftCount").textContent = P.gifts.toLocaleString("en-IN");
    $("#ctryCount").textContent = P.countries.length;
    const L = P.leaderboard;
    if (!L.length) { board.innerHTML = '<div class="glass offline">Be the first name on the wall. <a href="donate.html" style="color:var(--gold-l)">Donate now →</a></div>'; }
    else {
      const pod = [L[1], L[0], L[2]].map((g, i) => g ? `<div class="pod glass p${[2, 1, 3][i]} rv in"><div class="medal">${[2, 1, 3][i]}</div><b>${esc(g.name)}</b><span>${esc(g.country)}</span><em>${inr(g.total)}</em></div>` : "<div></div>").join("");
      board.innerHTML = `<div class="podium">${pod}</div><div class="lb">${L.slice(3, 25).map((g, i) => lbRow(g, i + 3)).join("")}</div>`;
    }
    wall.innerHTML = P.recent.length ? P.recent.map((r) => `<div class="donor glass"><span class="av">${esc(initials(r.name))}</span><span><b>${esc(r.name)}</b><small>${esc([r.city, r.country].filter(Boolean).join(", "))} · ${new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</small></span><span class="a">${inr(r.amount)}</span></div>`).join("")
      : '<div class="glass offline" style="grid-column:1/-1">Recent gifts will appear here.</div>';
    const max = Math.max(1, ...P.countries.map((c) => c.total));
    ctry.innerHTML = P.countries.length ? P.countries.slice(0, 12).map((c) => `<div class="cbar"><span>${esc(c.country)}</span><span class="t"><i style="width:${(c.total / max) * 100}%"></i></span><b>${inr(c.total)}</b></div>`).join("")
      : '<p style="color:var(--muted)">No data yet.</p>';
  }

  /* ---------- header ---------- */
  const hdr = $("#hdr");
  const onScroll = () => { const s = scrollY > 24; hdr.classList.toggle("scrolled", s); document.body.classList.toggle("scrolled", s); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const burger = $("#burger"), menu = $("#menu");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
    hdr.classList.add("scrolled");
  });

  /* ---------- socials ---------- */
  const socUrl = { youtube: C.youtube, instagram: C.instagram, facebook: C.facebook, whatsapp: C.whatsapp ? "https://wa.me/" + C.whatsapp.replace(/\D/g, "") : "" };
  $$("[data-soc]").forEach((a) => { const u = socUrl[a.dataset.soc]; if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener"; } else a.setAttribute("aria-disabled", "true"); });
  $("#yr").textContent = new Date().getFullYear();
  const socials = [["#ff3b3b", "YouTube", socUrl.youtube], ["#e1306c", "Instagram", socUrl.instagram], ["#3b82f6", "Facebook", socUrl.facebook], ["#25d366", "WhatsApp", socUrl.whatsapp]];
  const links = socials.filter(([, , u]) => u).map(([, l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${l}</a></li>`);
  if (C.email) links.push(`<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>`);
  $("#ftrSocial").innerHTML = links.join("") || '<li class="soon">Channels launching soon</li>';
  const soc = $("#socials");
  if (soc) soc.innerHTML = socials.map(([c, l, u]) => u
    ? `<a href="${esc(u)}" target="_blank" rel="noopener"><i style="background:${c}"></i>${l}</a>`
    : `<a aria-disabled="true" title="Launching soon"><i style="background:${c}"></i>${l}</a>`).join("");
  /* ---------- quick search ---------- */
  const sBtn = $("#searchBtn");
  if (sBtn) {
    const items = [["Home", "index.html", "start welcome campus"], ["About us · our story & vision", "about.html", "mission founder vision story"], ["Roadmap", "about.html#roadmap", "plan timeline phases"], ["The campus", "about.html#campus", "building mosque classrooms"],
      ["Academics · six pillars", "academics.html#pillars", "quran hifz islamic stem ai robotics coding sports leadership"], ["Classes I – XII", "academics.html#structure", "class grade english medium curriculum"], ["A day at ILMA", "academics.html#day", "routine timetable salah"],
      ["365-day journey", "journey.html", "reels videos daily updates challenge"], ["Donor wall & leaderboard", "donors.html", "supporters donors top"], ["Donate via UPI", "donate.html", "pay upi gpay phonepe paytm zakat sadaqah give"],
      ["Sponsor a student", "donate.html#tiers", "sponsor child scholarship patron"], ["Donation FAQ", "donate.html#faq", "questions receipt tax refund"], ["3D campus tour", "tour.html", "virtual walk 3d model video"]];
    const box = document.createElement("div");
    box.className = "srch"; box.hidden = true;
    box.innerHTML = '<div class="srch-in" role="dialog" aria-modal="true" aria-label="Search the site"><input type="search" placeholder="Search ILMA… e.g. donate, Hifz, tour" aria-label="Search"><ul></ul></div>';
    document.body.appendChild(box);
    const inp = box.querySelector("input"), ul = box.querySelector("ul");
    const draw = () => { const q = inp.value.trim().toLowerCase(); const hit = items.filter(([t, , k]) => !q || (t + " " + k).toLowerCase().includes(q)); ul.innerHTML = hit.length ? hit.map(([t, u]) => `<li><a href="${u}">${esc(t)}</a></li>`).join("") : "<li class=\"none\">Nothing found</li>"; };
    const close = () => { box.hidden = true; sBtn.focus(); };
    sBtn.addEventListener("click", () => { box.hidden = false; inp.value = ""; draw(); inp.focus(); });
    inp.addEventListener("input", draw);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { const a = ul.querySelector("a"); if (a) location.href = a.href; } });
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) close(); });
  }
  const bell = $(".hdr-ic.bell");
  if (bell) { const last = Math.max(0, ...(C.journey || []).map((e) => e.day || 0)); if (!last || localStorage.getItem("ilmaSeenDay") >= last) bell.classList.add("seen"); bell.addEventListener("click", () => localStorage.setItem("ilmaSeenDay", last)); }

  /* ---------- program carousel dots (phones) ---------- */
  const cards = $(".hx-cards"), dots = $(".hx-dots");
  if (cards && dots) {
    const sync = () => {
      const n = cards.children.length, w = cards.children[0] ? cards.children[0].getBoundingClientRect().width : 1, pages = Math.max(1, n - Math.floor(cards.clientWidth / w) + 1);
      if (dots.children.length !== pages) dots.innerHTML = Array.from({ length: pages }, () => "<i></i>").join("");
      const max = cards.scrollWidth - cards.clientWidth, at = max > 0 ? Math.round((cards.scrollLeft / max) * (pages - 1)) : 0;
      [...dots.children].forEach((d, i) => d.classList.toggle("on", i === at));
      dots.hidden = pages < 2;
    };
    cards.addEventListener("scroll", sync, { passive: true }); addEventListener("resize", sync); sync();
    /* auto-slide: one card right every 3s, back left at the end; pauses while touched */
    let dir = 1, hold = 0;
    const pause = () => { hold = Date.now() + 6000; };
    ["pointerdown", "touchstart", "wheel", "mouseenter"].forEach((ev) => cards.addEventListener(ev, pause, { passive: true }));
    dots.addEventListener("click", (e) => { const i = [...dots.children].indexOf(e.target); if (i < 0) return; pause(); const max = cards.scrollWidth - cards.clientWidth, pages = dots.children.length; cards.scrollTo({ left: pages > 1 ? (max * i) / (pages - 1) : 0, behavior: "smooth" }); });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => {
      const max = cards.scrollWidth - cards.clientWidth;
      if (max < 4 || Date.now() < hold || document.hidden) return;
      const r = cards.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const step = cards.children[0].getBoundingClientRect().width + parseFloat(getComputedStyle(cards).columnGap || 0);
      if (dir > 0 && cards.scrollLeft >= max - 4) dir = -1; else if (dir < 0 && cards.scrollLeft <= 4) dir = 1;
      cards.scrollBy({ left: dir * step, behavior: "smooth" });
    }, 3000);
  }

  const more = $("#tabMore");
  if (more) more.addEventListener("click", () => { scrollTo({ top: 0, behavior: "smooth" }); burger.click(); });

  /* ---------- journey page ---------- */
  const daysEl = $("#days");
  if (daysEl) {
    const eps = (C.journey || []).filter((e) => e && e.day).sort((a, b) => b.day - a.day);
    const byDay = Object.fromEntries(eps.map((e) => [e.day, e]));
    const fmtDate = (n) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + n - 1).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    let html = "";
    for (let i = 1; i <= total; i++) {
      const e = byDay[i];
      const cls = ["dcell", i < day || (i === day && e) ? "past" : "", e && e.url ? "video" : "", i === day ? "today" : ""].join(" ");
      const title = `Day ${i} · ${fmtDate(i)}${e ? " · " + e.title : ""}`;
      html += e && e.url
        ? `<a class="${cls}" href="${esc(e.url)}" target="_blank" rel="noopener" title="${esc(title)}">${i}</a>`
        : `<span class="${cls}" title="${esc(title)}">${i}</span>`;
    }
    daysEl.innerHTML = html;
    $("#vidCount").textContent = eps.filter((e) => e.url).length;
    $("#eps").innerHTML = eps.length
      ? `<div class="eps">${eps.slice(0, 6).map((e) => `<a class="ep glass hover-lift" href="${esc(e.url || "#days")}" ${e.url ? 'target="_blank" rel="noopener"' : ""}><span class="d">DAY ${e.day} · ${fmtDate(e.day).toUpperCase()}</span><b>${esc(e.title || "Episode " + e.day)}</b><span>${e.url ? "Watch episode →" : "Coming soon"}</span></a>`).join("")}</div>`
      : `<div class="glass empty"><img src="assets/mascot.svg" alt="" width="110" height="176"><b style="font-family:var(--serif);font-size:1.5rem">Day 1 premieres on ${start.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</b><span style="color:var(--muted)">Follow us so you don't miss the first episode.</span></div>`;
  }

  /* ---------- reveal ---------- */
  const rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    rv.forEach((el) => io.observe(el));
  } else rv.forEach((el) => el.classList.add("in"));

  /* ---------- starfield ---------- */
  const cv = $("#stars");
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    let W, H, stars = [];
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.min(220, Math.round((W * H) / 11000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + .2, a: Math.random() * 6, s: Math.random() * .015 + .003, g: Math.random() < .12 }));
    };
    // light, battery-friendly: 30 fps, paused in background tabs, static on phones
    const still = reduce || innerWidth < 760 || (navigator.hardwareConcurrency || 4) <= 2;
    let last = 0, raf = 0;
    const paint = () => {
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        const o = .25 + Math.abs(Math.sin(s.a)) * .75;
        ctx.fillStyle = s.g ? `rgba(248,221,152,${o})` : `rgba(200,215,255,${o * .8})`;
        ctx.fillRect(s.x, s.y, s.r * 1.6, s.r * 1.6);
      }
    };
    const draw = (now = 0) => {
      raf = 0;
      if (document.hidden) return;
      if (now - last > 33) { last = now; for (const s of stars) s.a += s.s * 2; paint(); }
      raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", () => { if (!document.hidden && !still && !raf) raf = requestAnimationFrame(draw); });
    let rt;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== W || Math.abs(innerHeight - H) > 140) { size(); paint(); } }, 150); });
    size(); paint(); if (!still) raf = requestAnimationFrame(draw);
  }
}
