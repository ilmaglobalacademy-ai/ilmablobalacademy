/* ILMA Global Academy · page-view and time-on-page counter (no cookies, no third parties) */
(() => {
  if (document.body && document.body.dataset.page === "admin") return;
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
  if (location.protocol === "file:") return;
  const API = "api/track";
  const q = new URLSearchParams(location.search);
  let id = "", active = 0, since = document.visibilityState === "visible" ? Date.now() : 0, sent = -1;

  const seconds = () => Math.round((active + (since ? Date.now() - since : 0)) / 1000);
  const post = (body, beacon) => {
    const data = JSON.stringify(body);
    if (beacon && navigator.sendBeacon) return navigator.sendBeacon(API, new Blob([data], { type: "text/plain" }));
    return fetch(API, { method: "POST", body: data, keepalive: true, headers: { "Content-Type": "text/plain" } }).then((r) => r.json()).catch(() => ({}));
  };
  const flush = (beacon) => {
    if (!id) return;
    const d = seconds();
    if (d !== sent) { sent = d; post({ e: "t", id, d }, beacon); }
  };

  post({ e: "pv", p: location.pathname, r: document.referrer, s: q.get("utm_source") || q.get("ref") || "" }).then((j) => { if (j && j.id) id = j.id; });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { if (since) { active += Date.now() - since; since = 0; } flush(true); }
    else since = Date.now();
  });
  addEventListener("pagehide", () => flush(true));
  setInterval(() => { if (since) flush(false); }, 20000);
})();
