(function () {
  const C = window.ILMA || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Language ---------- */
  const setLang = (lang) => {
    document.body.dataset.lang = lang;
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
    $("langBtn").textContent = lang === "bn" ? "English" : "বাংলা";
    try { localStorage.setItem("ilma-lang", lang); } catch (e) {}
  };
  let saved = null;
  try { saved = localStorage.getItem("ilma-lang"); } catch (e) {}
  setLang(saved || ((navigator.language || "").startsWith("bn") ? "bn" : "en"));
  $("langBtn").addEventListener("click", () => setLang(document.body.dataset.lang === "bn" ? "en" : "bn"));

  /* ---------- Nav ---------- */
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  $("menuBtn").addEventListener("click", () => $("navLinks").classList.toggle("open"));
  $("navLinks").addEventListener("click", (e) => { if (e.target.closest("a")) $("navLinks").classList.remove("open"); });

  /* ---------- Money format (lakh / crore) ---------- */
  const fmt = (n) => {
    if (n >= 1e7) return "৳" + +(n / 1e7).toFixed(2) + " Cr";
    if (n >= 1e5) return "৳" + +(n / 1e5).toFixed(2) + " L";
    return "৳" + Number(n).toLocaleString("en-IN");
  };

  /* ---------- Tracker ---------- */
  const total = C.totalDays || 365;
  const start = new Date((C.challengeStart || "2027-01-01") + "T00:00:00");
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const diff = Math.floor((today - start) / 864e5);
  const day = Math.max(0, Math.min(total, diff + 1));
  const goal = C.goal || 1e8, raised = C.raised || 0;
  const pct = Math.min(100, (raised / goal) * 100);

  $("dayTotal").textContent = total;
  $("goal").textContent = fmt(goal);
  $("donors").textContent = (C.donors || 0).toLocaleString("en-IN");
  $("daysLeft").textContent = total - day;
  $("pct").textContent = (pct < 1 ? pct.toFixed(1) : Math.round(pct)) + "%";
  $("updated").textContent = C.lastUpdated || "—";
  $("year").textContent = new Date().getFullYear();

  const animate = (el, to, render, ms = 1600) => {
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3);
      el.textContent = render(to * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  animate($("dayNum"), day, (v) => Math.round(v));
  animate($("raised"), raised, (v) => fmt(Math.round(v)));
  requestAnimationFrame(() => {
    $("dayBar").style.width = (day / total) * 100 + "%";
    $("moneyBar").style.width = Math.max(pct, 0.8) + "%";
  });

  /* ---------- Donation methods ---------- */
  const soon = '<span class="soon"><span class="en">Coming soon</span><span class="bn">শীঘ্রই আসছে</span></span>';
  const val = (v) => v ? `<b>${esc(v)}<button class="copy" data-copy="${esc(v)}">Copy</button></b>` : soon;
  const b = C.bank || {};
  const bankRows = [["Account name", b.accountName], ["Account no.", b.accountNumber], ["Bank", b.bankName], ["Branch", b.branch], ["Routing", b.routing], ["SWIFT", b.swift]]
    .filter(([, v], i) => v || i < 2)
    .map(([k, v]) => `<div class="row"><span>${k}</span>${val(v)}</div>`).join("");
  const intl = C.international
    ? `<div class="row"><span>Online</span><b><a class="btn btn-gold" style="padding:8px 16px" href="${esc(C.international)}" target="_blank" rel="noopener">Donate online →</a></b></div>`
    : `<div class="row"><span>Online</span>${soon}</div>`;
  $("methods").innerHTML = `
    <div class="method"><header><div class="logo" style="background:#e2136e">bKash</div><h3>bKash</h3></header>
      <div class="row"><span><span class="en">Number</span><span class="bn">নম্বর</span></span>${val(C.bkash)}</div>
      <div class="row"><span><span class="en">Reference</span><span class="bn">রেফারেন্স</span></span><b>ILMA</b></div></div>
    <div class="method"><header><div class="logo" style="background:#f6921e">Nagad</div><h3>Nagad</h3></header>
      <div class="row"><span><span class="en">Number</span><span class="bn">নম্বর</span></span>${val(C.nagad)}</div>
      <div class="row"><span><span class="en">Reference</span><span class="bn">রেফারেন্স</span></span><b>ILMA</b></div></div>
    <div class="method"><header><div class="logo" style="background:#0f3d2e">🏦</div><h3><span class="en">Bank transfer</span><span class="bn">ব্যাংক ট্রান্সফার</span></h3></header>${bankRows}</div>
    <div class="method"><header><div class="logo" style="background:#c9a24a">🌍</div><h3><span class="en">From abroad</span><span class="bn">বিদেশ থেকে</span></h3></header>
      <p style="color:var(--muted);font-size:.93rem;margin-bottom:6px"><span class="en">For brothers and sisters living outside Bangladesh: card / PayPal / international transfer.</span><span class="bn">প্রবাসী ভাই-বোনদের জন্য: কার্ড / পেপাল / আন্তর্জাতিক ট্রান্সফার।</span></p>${intl}</div>`;

  /* ---------- Socials & contact ---------- */
  const socials = [["yt", "▶ YouTube", C.youtube], ["ig", "◎ Instagram", C.instagram], ["fb", "f Facebook", C.facebook],
    ["wa", "✆ WhatsApp", C.whatsapp ? "https://wa.me/" + C.whatsapp.replace(/\D/g, "") : ""]];
  $("socials").innerHTML = socials.map(([cls, label, url]) =>
    `<a class="${cls}" href="${url ? esc(url) : "#journey"}" ${url ? 'target="_blank" rel="noopener"' : 'style="opacity:.55" title="Coming soon"'}>${label}</a>`).join("");
  const contact = [];
  if (C.email) contact.push(`<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>`);
  if (C.whatsapp) contact.push(`<li><a href="https://wa.me/${esc(C.whatsapp.replace(/\D/g, ""))}">WhatsApp</a></li>`);
  socials.slice(0, 3).forEach(([, label, url]) => { if (url) contact.push(`<li><a href="${esc(url)}" target="_blank" rel="noopener">${label.slice(2)}</a></li>`); });
  $("contactList").innerHTML = contact.join("") || `<li>${soon}</li>`;

  /* ---------- Copy buttons ---------- */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]"); if (!btn) return;
    navigator.clipboard && navigator.clipboard.writeText(btn.dataset.copy).then(() => {
      const t = $("toast"); t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1600);
    });
  });

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  } else document.querySelectorAll(".reveal").forEach((el) => el.classList.add("in"));
})();
