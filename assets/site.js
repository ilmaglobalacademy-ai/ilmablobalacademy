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
    const board = $("#board"); if (!board) return;
    const full = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
    const hue = (t) => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
    const av = (name, photo, cls = "") => {
      const ini = esc(initials(name === "Anonymous supporter" ? "?" : name));
      const st = `style="--h:${hue(name)}"`;
      return photo ? `<span class="lb-av ${cls}" ${st}><img src="${esc(photo)}" alt="" loading="lazy" onerror="this.hidden=true"><i>${ini}</i></span>` : `<span class="lb-av ${cls}" ${st}><i>${ini}</i></span>`;
    };
    const tag = (g) => {
      const p = (g.purpose || "").toLowerCase();
      if (p.includes("brick")) { const n = Math.max(1, Math.floor(((g.by && g.by["Sponsor a brick"]) || g.total) / 500)); return [`${n} Brick${n > 1 ? "s" : ""}`, "i-brick"]; }
      if (p.includes("student")) return ["Sponsor a Student", "i-cap"];
      if (p.includes("patron")) return ["Founding Patron", "i-star"];
      return ["General Donation", "i-heart"];
    };
    if (!P) { board.innerHTML = '<div class="lb-empty">The leaderboard goes live with the website server. Verified gifts will appear here.</div>'; return; }
    $("#ctryCount").textContent = P.countries.length;
    const only = (k) => P.leaderboard.filter((g) => g.by && g.by[k]).map((g) => ({ ...g, total: g.by[k], purpose: k })).sort((a, b) => b.total - a.total);
    const lists = { top: P.leaderboard, brick: only("Sponsor a brick"), student: only("Sponsor a student") };
    const podium = (L) => {
      const slot = (g, r) => {
        if (!g) return `<div class="lb-pc r${r} open"><span class="lb-crown"><svg class="i"><use href="#i-crown"/></svg></span><span class="lb-ring"><span class="lb-av"><i>?</i></span><em>${r}</em></span><b>Your name here</b><strong>—</strong><a class="pill" href="donate.html">Take this spot</a></div>`;
        return `<div class="lb-pc r${r}">${r === 1 ? '<svg class="i lb-lr"><use href="#i-laurel"/></svg>' : ""}<span class="lb-crown"><svg class="i"><use href="#i-crown"/></svg></span><span class="lb-ring">${av(g.name, g.photo)}<em>${r}</em></span><b>${esc(g.name)}</b><strong>${full(g.total)}</strong><span class="pill">${esc(tag(g)[0])}</span></div>`;
      };
      return `<div class="lb-podium">${slot(L[1], 2)}${slot(L[0], 1)}${slot(L[2], 3)}<div class="lb-stage"></div></div>`;
    };
    const table = (rows, head) => `<div class="lb-table"><div class="lb-th"><span>#</span><span>${head}</span><span>Contribution</span></div>${rows}</div>`;
    const row = (g, i) => { const [t, ic] = tag(g); return `<div class="lb-tr"><span class="rk">${i + 1}</span>${av(g.name, g.photo)}<span class="nm"><b>${esc(g.name)}</b><small><svg class="i"><use href="#${ic}"/></svg>${esc(t)}${g.via ? `<span class="lb-via">via ${esc(g.via)}</span>` : ""}</small></span><span class="am">${full(g.total)}</span></div>`; };
    const empty = { top: "Be the first name on the wall.", brick: "No brick donors yet. Sponsor a brick for ₹500.", student: "No student sponsors yet. Sponsor a student for ₹2,000 a month." };
    const show = (t) => {
      if (t === "country") {
        const C = P.countries;
        board.innerHTML = C.length ? table(C.map((c, i) => `<div class="lb-tr"><span class="rk">${i + 1}</span>${av(c.country, "", "c")}<span class="nm"><b>${esc(c.country)}</b><small><svg class="i"><use href="#i-globe"/></svg>Supporters from ${esc(c.country)}</small></span><span class="am">${full(c.total)}</span></div>`).join(""), "Country")
          : '<div class="lb-empty">Countries will appear after the first verified gifts.</div>';
        return;
      }
      const L = lists[t];
      const rest = L.slice(3, 50).map((g, i) => row(g, i + 3)).join("");
      board.innerHTML = podium(L) + (rest ? table(rest, "Supporter") : `<div class="lb-empty">${L.length > 3 ? "" : L.length ? "More supporters will appear here as gifts are verified." : empty[t]} <a href="donate.html">Donate now →</a></div>`);
    };
    const tabs = $("#lbTabs");
    tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("button", tabs).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); }); show(b.dataset.t); });
    show("top");
  }

  /* ---------- header ---------- */
  const hdr = $("#hdr");
  const onScroll = () => { const s = scrollY > 24; hdr.classList.toggle("scrolled", s); document.body.classList.toggle("scrolled", s); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const burger = $("#burger"), menu = $("#menu");
  const mnav = $("#mnav"), small = matchMedia("(max-width:1100px)");
  const setNav = (on) => {
    if (!mnav) return;
    if (on) { mnav.hidden = false; requestAnimationFrame(() => mnav.classList.add("on")); } else { mnav.classList.remove("on"); setTimeout(() => { if (!mnav.classList.contains("on")) mnav.hidden = true; }, 300); }
    const H = document.documentElement, B = document.body;
    if (on && !H.classList.contains("mnav-open")) { B.dataset.sy = scrollY; B.style.top = -scrollY + "px"; }
    const wasOpen = H.classList.contains("mnav-open");
    H.classList.toggle("mnav-open", on);
    if (!on && wasOpen) { const y = +B.dataset.sy || 0; B.style.top = ""; scrollTo({ top: y, behavior: "instant" }); } burger.setAttribute("aria-expanded", on);
    const m = $("#tabMore"); if (m) m.classList.toggle("on", on);
  };
  if (mnav) {
    $$(".mnav-list a[data-p]", mnav).forEach((a) => a.classList.toggle("cur", a.dataset.p === page));
    $("#mnavX").addEventListener("click", () => setNav(false));
    mnav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !mnav.hidden) setNav(false); });
    small.addEventListener("change", () => { if (!small.matches) setNav(false); });
  }
  burger.addEventListener("click", (e) => {
    if (mnav && small.matches) { e.stopImmediatePropagation(); setNav(mnav.hidden); return; }
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
    hdr.classList.add("scrolled");
  });

  /* ---------- socials ---------- */
  const socUrl = { youtube: C.youtube, instagram: C.instagram, facebook: C.facebook, whatsapp: C.whatsapp ? "https://wa.me/" + C.whatsapp.replace(/\D/g, "") : "", email: C.email ? "mailto:" + C.email : "" };
  $$("[data-soc]").forEach((a) => { const u = socUrl[a.dataset.soc]; if (u) { a.href = u; if (!u.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; } } else { a.setAttribute("aria-disabled", "true"); const sm = a.querySelector("small"); if (sm) sm.textContent = "Coming soon"; } });
  $("#yr").textContent = new Date().getFullYear();
  const socials = [["#ff3b3b", "YouTube", socUrl.youtube], ["#e1306c", "Instagram", socUrl.instagram], ["#3b82f6", "Facebook", socUrl.facebook], ["#25d366", "WhatsApp", socUrl.whatsapp]];
  const links = socials.filter(([, , u]) => u).map(([, l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${l}</a></li>`);
  if (C.email) links.push(`<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>`);
  if ($("#ftrSocial")) $("#ftrSocial").innerHTML = links.join("") || '<li class="soon">Channels launching soon</li>';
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
  if (more) more.addEventListener("click", () => { if (mnav) setNav(mnav.hidden); else { scrollTo({ top: 0, behavior: "smooth" }); burger.click(); } });

  /* ---------- journey page ---------- */
  const daysEl = $("#days");
  if (daysEl) {
    const eps = (C.journey || []).filter((e) => e && e.day).sort((a, b) => b.day - a.day);
    const byDay = Object.fromEntries(eps.map((e) => [e.day, e]));
    const fmtDate = (n) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + n - 1).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
    let html = "";
    for (let i = 1; i <= total; i++) {
      const e = byDay[i];
      const cls = ["dcell", i < day ? "past" : "", e && e.url ? "video" : "", i === day ? "today" : "", i > 30 ? "more" : ""].join(" ").replace(/\s+/g, " ").trim();
      const title = `Day ${i} · ${fmtDate(i)}${e ? " · " + e.title : ""}`;
      html += e && e.url
        ? `<a class="${cls}" href="${esc(e.url)}" target="_blank" rel="noopener" title="${esc(title)}">${i}</a>`
        : `<span class="${cls}" title="${esc(title)}">${i}</span>`;
    }
    daysEl.innerHTML = html;
    const vids = eps.filter((e) => e.url);
    $("#vidCount").textContent = vids.length;
    const moreBtn = $("#jpMore");
    if (moreBtn) moreBtn.addEventListener("click", () => {
      const open = daysEl.classList.toggle("all");
      moreBtn.setAttribute("aria-expanded", open);
      moreBtn.firstChild.textContent = open ? "Show Less" : "View Full Calendar";
      if (!open) $("#calendar").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    if (day > 30 && moreBtn) moreBtn.click();
    /* roadmap, progress ring */
    $$("#jpSteps li").forEach((li) => li.classList.toggle("done", day >= +li.dataset.d));
    const done = Math.max(0, Math.min(total, day));
    const pc = (done / total) * 100;
    if ($("#jpRing")) { $("#jpRing").style.setProperty("--p", pc.toFixed(2)); $("#jpPct").textContent = (pc > 0 && pc < 1 ? pc.toFixed(1) : Math.round(pc)) + "%"; $("#jpDone").textContent = done; }
    if ($("#jpMsg")) $("#jpMsg").textContent = !done ? `Day 1 begins on ${start.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. We are at the beginning of a life-changing journey.` : done >= total ? "All 365 days complete. Alhamdulillah." : `${total - done} days to go. Every day brings the school closer.`;
    /* latest episode */
    const ep = $("#jpEp"), last = vids[0];
    if (ep && last) {
      ep.outerHTML = `<a class="jp-ep-l live" id="jpEp" href="${esc(last.url)}" target="_blank" rel="noopener"><span class="jp-clap play"><svg class="i"><use href="#i-play"/></svg></span><b>Day ${last.day}</b><span class="jp-tag">${esc(last.title || "Watch the latest episode")}</span></a>`;
      const w = $("#jpWatchBtn"); if (w) { w.href = last.url; w.target = "_blank"; w.rel = "noopener"; }
    } else if (ep) {
      const t = ep.querySelector(".jp-tag"); if (t && !done) t.textContent = "Day 1 · " + start.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    }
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

  /* academics: tabbar shows Academics, learning journey steps */
  if (page === "academics") {
    const t = $('.tabbar a[href="about.html"]');
    if (t) { t.href = "academics.html"; t.classList.add("on"); t.lastChild.textContent = "Academics"; }
    const lvl = $("#acLvl");
    $$("#acSteps button").forEach((b) => b.addEventListener("click", () => {
      $$("#acSteps button").forEach((x) => x.classList.toggle("on", x === b));
      if (lvl) lvl.textContent = b.dataset.t;
    }));
    const open = () => { const d = location.hash && $(location.hash); if (d && d.tagName === "DETAILS") d.open = true; };
    addEventListener("hashchange", open); open();
  }
}
