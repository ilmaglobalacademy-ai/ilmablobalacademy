/* ILMA Global Academy · shared site script */
{
  const C = window.ILMA || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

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
  const goal = C.goal || 1e8, raised = C.raised || 0;
  const pct = Math.min(100, (raised / goal) * 100);
  window.ILMAX = { inr, esc, day, total, start, toast: null };

  const vals = {
    day, total, raised: inr(raised), goal: inr(goal), donors: (C.donors || 0).toLocaleString("en-IN"),
    pct: (pct < 1 ? pct.toFixed(1) : Math.round(pct)) + "%", left: total - day, updated: C.lastUpdated || "—"
  };
  const animate = (el, to, render) => {
    if (reduce) { el.textContent = render(to); return; }
    const t0 = performance.now(), ms = 1800;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      el.textContent = render(to * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  $$("[data-k]").forEach((el) => {
    const k = el.dataset.k;
    if (k === "day") animate(el, day, Math.round);
    else if (k === "raised") animate(el, raised, inr);
    else el.textContent = vals[k];
  });
  setTimeout(() => {
    $$("[data-bar=day]").forEach((el) => (el.style.width = Math.max((day / total) * 100, 1.2) + "%"));
    $$("[data-bar=money]").forEach((el) => (el.style.width = Math.max(pct, 1.2) + "%"));
  }, 250);

  /* ---------- header ---------- */
  const hdr = $("#hdr");
  const onScroll = () => hdr.classList.toggle("scrolled", scrollY > 24);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const burger = $("#burger"), menu = $("#menu");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
    hdr.classList.add("scrolled");
  });

  /* ---------- footer ---------- */
  $("#yr").textContent = new Date().getFullYear();
  const socials = [["#ff3b3b", "YouTube", C.youtube], ["#e1306c", "Instagram", C.instagram], ["#3b82f6", "Facebook", C.facebook],
    ["#25d366", "WhatsApp", C.whatsapp ? "https://wa.me/" + C.whatsapp.replace(/\D/g, "") : ""]];
  const links = socials.filter(([, , u]) => u).map(([, l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${l}</a></li>`);
  if (C.email) links.push(`<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>`);
  $("#ftrSocial").innerHTML = links.join("") || '<li class="soon">Channels launching soon</li>';
  const soc = $("#socials");
  if (soc) soc.innerHTML = socials.map(([c, l, u]) => u
    ? `<a href="${esc(u)}" target="_blank" rel="noopener"><i style="background:${c}"></i>${l}</a>`
    : `<a aria-disabled="true" title="Launching soon"><i style="background:${c}"></i>${l}</a>`).join("");
  if (document.body.dataset.page === "donate") $(".float-don").remove();

  /* ---------- toast & copy ---------- */
  const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 1800); };
  window.ILMAX.toast = toast;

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
    const epsEl = $("#eps");
    epsEl.innerHTML = eps.length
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
      const n = Math.round((W * H) / 9000);
      stars = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + .2, a: Math.random(), s: Math.random() * .015 + .003, g: Math.random() < .12 }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        s.a += s.s; const o = .25 + Math.abs(Math.sin(s.a)) * .75;
        ctx.fillStyle = s.g ? `rgba(248,221,152,${o})` : `rgba(200,215,255,${o * .8})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
      }
      if (!reduce) requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(() => { size(); if (reduce) draw(); });
    ro.observe(document.documentElement);
    size(); draw();
  }
}
