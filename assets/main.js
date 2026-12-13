{
  const C = window.ILMA || {};
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = (en, bn) => `<span class="en">${en}</span><span class="bn">${bn}</span>`;
  const icon = (id) => `<span class="ico"><svg class="i"><use href="#i-${id}"/></svg></span>`;

  /* ---------- Content ---------- */
  const pillars = [
    ["book", "Hifz &amp; Qur'an", "হিফজ ও কুরআন", "A structured Hifz programme with Tajweed, alongside regular classes, so no child falls behind in either.", "তাজবীদসহ পরিকল্পিত হিফজ প্রোগ্রাম, নিয়মিত ক্লাসের পাশাপাশি। কোনো দিকেই পিছিয়ে পড়বে না।", "Future Hafiz", "ভবিষ্যতের হাফেজ"],
    ["steth", "Science &amp; Medicine", "বিজ্ঞান ও চিকিৎসা", "Hands-on biology and chemistry labs and early medical exposure: the first step toward becoming a doctor.", "হাতে-কলমে বায়োলজি ও কেমিস্ট্রি ল্যাব, ডাক্তার হওয়ার প্রথম ধাপ।", "Future doctor", "ভবিষ্যতের ডাক্তার"],
    ["gear", "Engineering &amp; Robotics", "ইঞ্জিনিয়ারিং ও রোবটিক্স", "Maths, physics, robotics and maker projects that teach children to build things that matter.", "গণিত, পদার্থবিজ্ঞান, রোবটিক্স আর প্রজেক্ট, যাতে শিশুরা দরকারি জিনিস বানাতে শেখে।", "Future engineer", "ভবিষ্যতের ইঞ্জিনিয়ার"],
    ["code", "Coding &amp; AI", "কোডিং ও এআই", "Programming from primary level, from web and apps to AI, so our students build the technology of tomorrow.", "প্রাইমারি থেকেই প্রোগ্রামিং: ওয়েব, অ্যাপ, এআই। আমাদের ছাত্ররা আগামীর প্রযুক্তি বানাবে।", "Future developer", "ভবিষ্যতের ডেভেলপার"],
    ["globe", "English &amp; Leadership", "ইংরেজি ও নেতৃত্ব", "Fluent English and Arabic, public speaking and debate, to represent Islam with confidence anywhere in the world.", "সাবলীল ইংরেজি ও আরবি, বক্তৃতা ও বিতর্ক, যাতে পৃথিবীর যেকোনো জায়গায় আত্মবিশ্বাসের সাথে ইসলামকে তুলে ধরতে পারে।", "Global leader", "বিশ্বনেতা"],
    ["heart", "Akhlaq &amp; Tarbiyah", "আখলাক ও তারবিয়াহ", "Salah, adab, honesty and service to others, because knowledge without character is not enough.", "সালাত, আদব, সততা আর মানুষের সেবা, কারণ চরিত্র ছাড়া জ্ঞান যথেষ্ট নয়।", "Good human", "ভালো মানুষ"]
  ];
  $("pillars").innerHTML = pillars.map(([ic, he, hb, pe, pb, te, tb]) =>
    `<article class="card reveal">${icon(ic)}<h3>${t(he, hb)}</h3><p>${t(pe, pb)}</p><span class="to">${t(te, tb)}</span></article>`).join("");

  const road = [
    ["Days 1–90", "দিন ১–৯০", "First classroom", "প্রথম ক্লাসরুম", "A rented space: Hifz programme plus Play to KG, 20 to 40 children.", "ভাড়া বাড়িতে হিফজ + প্লে থেকে কেজি, ২০–৪০ জন শিশু।", "৳10–30 L", true],
    ["Days 90–200", "দিন ৯০–২০০", "Primary school", "প্রাইমারি স্কুল", "Class I to V, English medium, science corner and coding club.", "ক্লাস ১–৫, ইংলিশ মিডিয়াম, সায়েন্স কর্নার ও কোডিং ক্লাব।", "৳1–2 Cr"],
    ["Days 200–365", "দিন ২০০–৩৬৫", "Our own land", "নিজস্ব জমি", "Purchase land as Waqf and begin designing the permanent campus.", "ওয়াকফ হিসেবে জমি কেনা এবং স্থায়ী ক্যাম্পাসের নকশা শুরু।", "৳5–8 Cr"],
    ["Year 2+", "বছর ২+", "Full campus", "পূর্ণ ক্যাম্পাস", "Labs, library, masjid, hostel, and Class VI to XII with international exams.", "ল্যাব, লাইব্রেরি, মসজিদ, হোস্টেল, ক্লাস ৬–১২ ও আন্তর্জাতিক পরীক্ষা।", "৳10 Cr"]
  ];
  $("road").innerHTML = road.map(([we, wb, he, hb, pe, pb, amt, active], i) =>
    `<div class="step reveal${active ? " active" : ""}"><span class="n">${i + 1}</span><div class="when">${t(we, wb)}</div><h3>${t(he, hb)}</h3><p>${t(pe, pb)}</p><span class="amt">≈ ${amt}</span></div>`).join("");

  const tiers = [
    ["seed", "A Seed", "একটি বীজ", "৳10+", "any amount", "যেকোনো পরিমাণ", "The price of a cup of tea. Together, thousands of seeds become a school.", "এক কাপ চায়ের দাম। হাজারো বীজ মিলে একটি স্কুল।", "Give now", "এখনই দিন", "#donate"],
    ["brick", "Sponsor a Brick", "একটি ইট দিন", "৳500", "per brick", "প্রতি ইট", "Your name on the Founders' Donor Wall, forever part of the building.", "আপনার নাম থাকবে ডোনার ওয়ালে, চিরকাল ভবনের অংশ।", "Lay a brick", "ইট দিন", "#donate", true],
    ["cap", "Sponsor a Student", "একজন ছাত্রকে স্পন্সর", "৳2,000", "per month", "প্রতি মাস", "Cover the full education of a child whose family cannot afford it.", "এমন একটি শিশুর পুরো পড়াশোনার খরচ, যার পরিবারের সামর্থ্য নেই।", "Sponsor", "স্পন্সর করুন", "#donate"],
    ["build", "Founding Patron", "ফাউন্ডিং প্যাট্রন", "৳1 Lakh+", "one time", "এককালীন", "Name a classroom or lab after yourself or your parents, as Sadaqah Jariyah.", "একটি ক্লাসরুম বা ল্যাবের নাম হবে আপনার বা আপনার বাবা-মায়ের নামে, সাদাকায়ে জারিয়া।", "Talk to us", "যোগাযোগ করুন", "#contact"]
  ];
  $("tiers").innerHTML = tiers.map(([ic, he, hb, price, pe, pb, de, db, be, bb, href, feat]) =>
    `<div class="tier reveal${feat ? " featured" : ""}">${feat ? `<span class="ribbon">${t("Most loved", "সবচেয়ে প্রিয়")}</span>` : ""}${icon(ic)}
      <h3>${t(he, hb)}</h3><div class="price">${price}</div><div class="per">${t(pe, pb)}</div><p>${t(de, db)}</p>
      <a class="btn ${feat ? "btn-gold" : "btn-line"}" href="${href}">${t(be, bb)}</a></div>`).join("");

  const timeline = [
    ["Day 0", "The decision: ৳10 lakh of my own savings committed.", "সিদ্ধান্ত: নিজের ১০ লাখ টাকা দিয়ে শুরু।", true],
    ["Day 1", "Launch: why I am doing this.", "শুরু: কেন আমি এটা করছি।"],
    ["Day 30", "First transparency report and the space secured.", "প্রথম হিসাব রিপোর্ট, জায়গা ঠিক।"],
    ["Day 90", "First classroom opens, in sha Allah.", "প্রথম ক্লাসরুম চালু, ইনশাআল্লাহ।"],
    ["Day 365", "Land purchased. The campus begins.", "জমি কেনা। ক্যাম্পাস শুরু।"]
  ];
  $("timeline").innerHTML = timeline.map(([d, e, b, done]) => `<div class="tl${done ? " done" : ""}"><div class="d">${d}</div><p>${t(e, b)}</p></div>`).join("");

  /* ---------- Language (default English) ---------- */
  const setLang = (lang) => {
    document.body.dataset.lang = lang;
    document.documentElement.lang = lang;
    $("langBtn").textContent = lang === "bn" ? "English" : "বাংলা";
    try { localStorage.setItem("ilma-lang", lang); } catch (e) {}
  };
  let saved = null;
  try { saved = localStorage.getItem("ilma-lang"); } catch (e) {}
  setLang(saved === "bn" ? "bn" : "en");
  $("langBtn").addEventListener("click", () => setLang(document.body.dataset.lang === "bn" ? "en" : "bn"));

  /* ---------- Nav ---------- */
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  $("menuBtn").addEventListener("click", () => $("navLinks").classList.toggle("open"));
  $("navLinks").addEventListener("click", (e) => { if (e.target.closest("a")) $("navLinks").classList.remove("open"); });

  /* ---------- Tracker ---------- */
  const fmt = (n) => {
    if (n >= 1e7) return "৳" + +(n / 1e7).toFixed(2) + " Cr";
    if (n >= 1e5) return "৳" + +(n / 1e5).toFixed(2) + " L";
    return "৳" + Number(n).toLocaleString("en-IN");
  };
  const total = C.totalDays || 365;
  const [y, m, d] = (C.challengeStart || "2027-01-01").split("-").map(Number);
  const start = new Date(y, m - 1, d);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const day = Math.max(0, Math.min(total, Math.round((today - start) / 864e5) + 1));
  const goal = C.goal || 1e8, raised = C.raised || 0;
  const pct = Math.min(100, (raised / goal) * 100);

  $("dayTotal").textContent = total;
  $("goal").textContent = fmt(goal);
  $("donors").textContent = (C.donors || 0).toLocaleString("en-IN");
  $("daysLeft").textContent = total - day;
  $("pct").textContent = (pct < 1 ? pct.toFixed(1) : Math.round(pct)) + "%";
  $("updated").textContent = C.lastUpdated || "—";
  $("year").textContent = new Date().getFullYear();

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animate = (el, to, render, ms = 1600) => {
    if (reduce) { el.textContent = render(to); return; }
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      el.textContent = render(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  animate($("dayNum"), day, (v) => Math.round(v));
  animate($("raised"), raised, (v) => fmt(Math.round(v)));
  requestAnimationFrame(() => {
    $("dayBar").style.width = Math.max((day / total) * 100, 1) + "%";
    $("moneyBar").style.width = Math.max(pct, 1) + "%";
  });

  /* ---------- Donation methods ---------- */
  const soon = `<span class="soon">${t("Coming soon", "শীঘ্রই আসছে")}</span>`;
  const val = (v) => v ? `<b>${esc(v)}<button class="copy" type="button" data-copy="${esc(v)}">Copy</button></b>` : soon;
  const b = C.bank || {};
  const bankRows = [["Account name", "অ্যাকাউন্টের নাম", b.accountName], ["Account no.", "অ্যাকাউন্ট নম্বর", b.accountNumber], ["Bank", "ব্যাংক", b.bankName], ["Branch", "শাখা", b.branch], ["Routing", "রাউটিং", b.routing], ["SWIFT", "SWIFT", b.swift]]
    .filter(([, , v], i) => v || i < 2)
    .map(([k, kb, v]) => `<div class="row"><span>${t(k, kb)}</span>${val(v)}</div>`).join("");
  const intl = C.international
    ? `<div class="row"><span>Online</span><b><a class="btn btn-gold" style="min-height:38px;padding:0 16px" href="${esc(C.international)}" target="_blank" rel="noopener">${t("Donate online", "অনলাইনে দিন")} →</a></b></div>`
    : `<div class="row"><span>Online</span>${soon}</div>`;
  const ref = `<div class="row"><span>${t("Reference", "রেফারেন্স")}</span><b>ILMA</b></div>`;
  $("methods").innerHTML = `
    <div class="method"><header><div class="mlogo" style="background:#e2136e">bKash</div><h3>bKash</h3></header>
      <div class="row"><span>${t("Number", "নম্বর")}</span>${val(C.bkash)}</div>${ref}</div>
    <div class="method"><header><div class="mlogo" style="background:#ec6b1c">Nagad</div><h3>Nagad</h3></header>
      <div class="row"><span>${t("Number", "নম্বর")}</span>${val(C.nagad)}</div>${ref}</div>
    <div class="method"><header><div class="mlogo" style="background:var(--n4)"><svg class="i"><use href="#i-bank"/></svg></div><h3>${t("Bank transfer", "ব্যাংক ট্রান্সফার")}</h3></header>${bankRows}</div>
    <div class="method"><header><div class="mlogo" style="background:var(--gold)"><svg class="i"><use href="#i-plane"/></svg></div><h3>${t("From abroad", "বিদেশ থেকে")}</h3></header>
      <p style="color:var(--muted);font-size:.93rem;margin-bottom:6px">${t("For brothers and sisters living outside Bangladesh: card, PayPal or international transfer.", "প্রবাসী ভাই-বোনদের জন্য: কার্ড, পেপাল বা আন্তর্জাতিক ট্রান্সফার।")}</p>${intl}</div>`;

  /* ---------- Socials & contact ---------- */
  const socials = [["#ff0000", "YouTube", C.youtube], ["#d62976", "Instagram", C.instagram], ["#1877f2", "Facebook", C.facebook],
    ["#25d366", "WhatsApp", C.whatsapp ? "https://wa.me/" + C.whatsapp.replace(/\D/g, "") : ""]];
  $("socials").innerHTML = socials.map(([color, label, url]) =>
    `<a href="${url ? esc(url) : "#journey"}" ${url ? 'target="_blank" rel="noopener"' : 'aria-disabled="true" title="Coming soon"'}><i style="background:${color}"></i>${label}</a>`).join("");
  const contact = [];
  if (C.email) contact.push(`<li><a href="mailto:${esc(C.email)}">${esc(C.email)}</a></li>`);
  socials.forEach(([, label, url]) => { if (url) contact.push(`<li><a href="${esc(url)}" target="_blank" rel="noopener">${label}</a></li>`); });
  $("contactList").innerHTML = contact.join("") || `<li>${soon}</li>`;

  /* ---------- Copy ---------- */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]"); if (!btn) return;
    const done = () => { const el = $("toast"); el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 1600); };
    try { navigator.clipboard.writeText(btn.dataset.copy).then(done, () => {}); } catch (err) {}
  });

  /* ---------- Reveal ---------- */
  const els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.1 });
    els.forEach((el) => io.observe(el));
  } else els.forEach((el) => el.classList.add("in"));
}
