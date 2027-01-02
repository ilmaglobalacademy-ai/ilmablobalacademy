/* ILMA language switcher. Dictionaries: assets/i18n/<lang>.json (key = English text, <n> = inner element, #n = live number).
   A sentence is looked up as a whole; live numbers and icons inside it stay as the same DOM nodes. */
(() => {
  "use strict";
  const VER = "20270104a";
  const LANGS = [
    ["en", "English", "English"], ["bn", "বাংলা", "Bangla"], ["hi", "हिन्दी", "Hindi"], ["ur", "اردو", "Urdu"],
    ["ar", "العربية", "Arabic"], ["id", "Bahasa Indonesia", "Indonesian"], ["tr", "Türkçe", "Turkish"], ["fr", "Français", "French"]
  ];
  const FONT = { bn: "Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@600;700", hi: "Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@600;700", ur: "Noto+Naskh+Arabic:wght@400;500;600;700", ar: "Noto+Naskh+Arabic:wght@400;500;600;700" };
  const root = document.documentElement, store = { get: () => { try { return localStorage.getItem("ilmaLang"); } catch (e) { return null; } }, set: (v) => { try { localStorage.setItem("ilmaLang", v); } catch (e) { /* private mode */ } } };
  const ok = (c) => LANGS.some((l) => l[0] === c);
  const q = new URLSearchParams(location.search).get("lang");
  if (ok(q)) store.set(q);
  const lang = ok(q) ? q : ok(store.get()) ? store.get() : "en";
  const page = () => document.body.dataset.page;
  const off = () => page() === "admin" || page() === "analytics";
  const rtl = lang === "ar" || lang === "ur";

  /* ---------- text engine ---------- */
  const LET = /[A-Za-z]{2}/, NUM = /<\/?\d+\/?>|\d[\d,.]*\d|\d/g;
  const SKIP = "script,style,svg,img,input,textarea,select,canvas,iframe,video,[data-k],body [lang=ar],.notr,#langBox";
  const sq = (s) => s.replace(/\s+/g, " ");
  const isText = (n) => n.nodeType === 3 && n.data.trim();
  const opaque = (e) => e.matches(SKIP) || !LET.test(e.textContent);
  let dict = null;
  const DATE = /(?:[A-Z][a-z]{2,8}, )?\d{1,2} [A-Z][a-z]{2,8}(?: \d{4})?/;
  const day = (s) => s.replace(DATE, (m) => {
    const y = /\d{4}$/.test(m), d = new Date(y ? m : m + " 2028"); if (isNaN(d)) return m;
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : lang, { weekday: m.includes(",") ? "short" : undefined, day: "numeric", month: "short", year: y ? "numeric" : undefined }).format(d);
  });
  const find = (key) => {
    if (dict[key]) return dict[key];
    let x = key.match(/^Day (\d+) <1>(.+)<\/1>$/);
    if (x && DATE.test(x[2])) return `${dict["Day #"].replace("#1", x[1])} <1>${day(x[2])}</1>`;
    if ((x = key.match(/^(.+) · (\d+) gifts?$/))) return `${x[1]} · ${dict.Gifts}: ${x[2]}`;
    if (/^(?:[A-Z][a-z]{2,8}, )?\d{1,2} [A-Z][a-z]{2,8}(?: \d{4})?$/.test(key)) return day(key);
    const nums = [], k = key.replace(NUM, (m) => (m[0] === "<" ? m : (nums.push(m), "#")));
    return nums.length && dict[k] ? dict[k].replace(/#(\d)/g, (m, i) => nums[i - 1] || "") : null;
  };
  const ser = (el, kids) => sq([...el.childNodes].map((n) => {
    if (n.nodeType === 3) return n.data;
    if (n.nodeType !== 1) return "";
    const i = kids.push(n);
    return opaque(n) ? `<${i}/>` : `<${i}>${ser(n, kids)}</${i}>`;
  }).join("")).trim();
  const plain = (el) => { const t = [...el.childNodes].filter(isText); return t.length === 1 && [...el.children].every((c) => !c.textContent.trim()) ? t[0] : null; };
  const fill = (el, s, kids) => {
    const out = document.createDocumentFragment(), re = /<(\d+)\/>|<(\d+)>([\s\S]*?)<\/\2>/g;
    let p = 0, m;
    while ((m = re.exec(s))) {
      if (m.index > p) out.append(s.slice(p, m.index));
      const k = kids[(m[1] || m[2]) - 1];
      if (k) { if (m[2]) fill(k, m[3], kids); out.append(k); }
      p = re.lastIndex;
    }
    if (p < s.length) out.append(s.slice(p));
    el.replaceChildren(out);
  };
  const mark = (el) => { if (rtl) el.dir = "rtl"; };
  const unit = (el, seen) => {
    const t = plain(el);
    if (t) {
      const k = sq(t.data).trim(); if (!LET.test(k)) return;
      if (seen) { seen.add(k); return; }
      const v = find(k); if (v) { t.data = t.data.match(/^\s*/)[0] + v + t.data.match(/\s*$/)[0]; mark(el); }
      return;
    }
    const kids = [], k = ser(el, kids); if (!LET.test(k.replace(/<[^>]*>/g, ""))) return;
    if (seen) { seen.add(k); return; }
    const v = find(k); if (v) { fill(el, v, kids); mark(el); return; }
    for (const c of el.children) walk(c);
  };
  const walk = (el, seen) => {
    if (el.nodeType !== 1) return;
    for (const a of ["placeholder", "aria-label"]) {
      const v = el.getAttribute(a); if (!v || !LET.test(v)) continue;
      if (seen) { if (a === "placeholder") seen.add(v); } else { const t = find(v); if (t) el.setAttribute(a, t); }
    }
    if (el.matches(SKIP)) return;
    if ([...el.childNodes].some(isText)) { unit(el, seen); return; }
    for (const c of el.children) walk(c, seen);
  };
  window.ilmaI18n = { lang, collect: () => { const s = new Set([document.title]); walk(document.body, s); return [...s]; } };

  const show = () => root.classList.remove("i18n-wait");
  let boot = null;
  if (lang !== "en") {
    root.lang = lang; root.classList.add("i18n-wait", "lng-" + lang); if (rtl) root.classList.add("lng-rtl");
    setTimeout(show, 1800);
    if (FONT[lang]) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?family=${FONT[lang]}&display=swap`; document.head.append(l); }
    boot = fetch(`assets/i18n/${lang}.json?v=${VER}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  }
  const start = async () => {
    if (off()) { show(); return; }
    ui();
    if (!boot) return;
    dict = await boot;
    if (!dict) { show(); return; }
    const opt = { childList: true, characterData: true, subtree: true };
    const mo = new MutationObserver((list) => {
      const els = new Set();
      for (const r of list) {
        if (r.type === "characterData") { if (r.target.parentElement) els.add(r.target.parentElement); continue; }
        if ([...r.addedNodes].some((n) => n.nodeType === 3)) els.add(r.target);
        for (const n of r.addedNodes) if (n.nodeType === 1) els.add(n);
      }
      mo.disconnect();
      for (const e of els) if (e.isConnected && !e.closest(SKIP)) walk(e);
      mo.observe(document.body, opt);
    });
    const t = find(document.title); if (t) document.title = t;
    walk(document.body); mo.observe(document.body, opt); show();
    if (["privacy", "refund", "terms"].includes(page()) && dict["@legal"]) {
      const m = document.querySelector("main"), n = document.createElement("p");
      n.className = "lng-note notr"; n.textContent = dict["@legal"]; mark(n); m.prepend(n);
    }
  };

  /* ---------- language picker ---------- */
  const pick = (c) => {
    store.set(c);
    const u = new URL(location.href); u.searchParams.delete("lang");
    if (u.href === location.href) location.reload(); else location.replace(u.href);
  };
  const ui = () => {
    const btns = [...document.querySelectorAll("[data-lang-open]")], cur = LANGS.find((l) => l[0] === lang);
    const box = document.createElement("div");
    box.id = "langBox"; box.className = "lngbox"; box.hidden = true;
    box.innerHTML = `<div class="lngbox-in" role="dialog" aria-modal="true" aria-labelledby="lgT"><div class="lngbox-top"><svg class="i"><use href="#i-globe"/></svg><div><b id="lgT">Choose language</b><small>ILMA Global Academy</small></div><button type="button" class="lngbox-x" aria-label="Close"><svg class="i"><use href="#i-x"/></svg></button></div><div class="lngbox-ls">${LANGS.map((l) => `<button type="button" class="lngbox-o" data-c="${l[0]}" aria-pressed="${l[0] === lang}"><span class="cd">${l[0].toUpperCase()}</span><span class="nm"><b lang="${l[0]}">${l[1]}</b><small>${l[2]}</small></span><svg class="i"><use href="#i-check"/></svg></button>`).join("")}</div></div>`;
    document.body.append(box);
    let from = null;
    const close = () => { box.hidden = true; btns.forEach((b) => b.setAttribute("aria-expanded", "false")); if (from) from.focus({ preventScroll: true }); };
    btns.forEach((b) => {
      b.setAttribute("aria-haspopup", "dialog"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-label", `Language: ${cur[2]}`);
      b.querySelectorAll("[data-lang-cur]").forEach((e) => { e.textContent = e.dataset.langCur === "name" ? cur[1] : cur[0].toUpperCase(); });
      b.addEventListener("click", () => {
        from = b; box.hidden = false; b.setAttribute("aria-expanded", "true");
        const r = b.getBoundingClientRect(), wide = innerWidth > 760 && r.width > 0;
        box.classList.toggle("drop", wide);
        box.firstChild.style.cssText = wide ? `top:${r.bottom + 12}px;right:${Math.max(16, innerWidth - r.right - 120)}px` : "";
        box.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
      });
    });
    box.addEventListener("click", (e) => {
      const o = e.target.closest(".lngbox-o");
      if (o) { if (o.dataset.c === lang) close(); else pick(o.dataset.c); } else if (e.target === box || e.target.closest(".lngbox-x")) close();
    });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      const f = [...box.querySelectorAll("button")], a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
