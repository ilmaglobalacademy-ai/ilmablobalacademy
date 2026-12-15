/* ILMA Global Academy · page views, time on page, scroll depth and key clicks
   No cookies, no third parties. Respects Do Not Track and Global Privacy Control. */
(() => {
  if (document.body && /^(admin|analytics)$/.test(document.body.dataset.page)) return;
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  if (location.protocol === "file:") return;
  const API = "api/track";
  const q = new URLSearchParams(location.search);
  let id = "", active = 0, since = document.visibilityState === "visible" ? Date.now() : 0, sent = "", scroll = 0;
  const queue = [];

  const seconds = () => Math.round((active + (since ? Date.now() - since : 0)) / 1000);
  const post = (body, beacon) => {
    const data = JSON.stringify(body);
    if (beacon && navigator.sendBeacon) return navigator.sendBeacon(API, new Blob([data], { type: "text/plain" }));
    return fetch(API, { method: "POST", body: data, keepalive: true, headers: { "Content-Type": "text/plain" } }).then((r) => r.json()).catch(() => ({}));
  };
  const flush = (beacon) => {
    if (!id) return;
    const d = seconds(), key = d + ":" + scroll;
    if (key !== sent) { sent = key; post({ e: "t", id, d, sc: scroll }, beacon); }
  };
  const event = (n, lb) => { if (id) post({ e: "ev", id, n, lb: lb || "" }, true); else queue.push([n, lb]); };
  window.ilmaTrack = event;

  post({ e: "pv", p: location.pathname, r: document.referrer, s: q.get("utm_source") || q.get("ref") || "", m: q.get("utm_medium") || "", c: q.get("utm_campaign") || "", w: screen.width, l: navigator.language })
    .then((j) => { if (j && j.id) { id = j.id; queue.splice(0).forEach(([n, lb]) => event(n, lb)); } });

  const measure = () => {
    const h = document.documentElement, max = h.scrollHeight - innerHeight;
    const pct = max <= 0 ? 100 : Math.round(100 * Math.min(1, scrollY / max));
    if (pct > scroll) scroll = pct;
  };
  addEventListener("scroll", () => requestAnimationFrame(measure), { passive: true });
  addEventListener("load", measure);

  // key clicks: donate flow, social and outbound links, anything with data-track="Name"
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a,button,[data-track]");
    if (!el) return;
    const txt = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40);
    if (el.dataset.track) return event(el.dataset.track, txt);
    if (el.matches("[data-copy-upi]")) return event("Copy UPI ID");
    if (el.id === "upiLink") return event("Open UPI app");
    if (el.id === "paid") return event("Donation form sent");
    if (el.id === "share") return event("Share on WhatsApp");
    if (el.dataset.pick) return event("Choose purpose", el.dataset.pick);
    if (el.classList.contains("amt-btn")) return event("Choose amount", "₹" + (el.dataset.v || txt));
    if (el.dataset.soc) return event("Social link", el.dataset.soc);
    if (el.tagName === "A" && el.href) {
      let u; try { u = new URL(el.href, location.href); } catch (err) { return; }
      if (u.protocol === "upi:") return event("Open UPI app");
      if (u.host && u.host !== location.host) return event("Outbound link", u.hostname.replace(/^www\./, ""));
      if (/donate/.test(u.pathname) && !/donate/.test(location.pathname)) return event("Donate button", txt);
      if (/tour/.test(u.pathname)) return event("Open 3D tour", txt);
    }
  }, true);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { if (since) { active += Date.now() - since; since = 0; } measure(); flush(true); }
    else since = Date.now();
  });
  addEventListener("pagehide", () => { measure(); flush(true); });
  setInterval(() => { if (since) { measure(); flush(false); } }, 20000);
})();
