/* ILMA Global Academy · shared admin navigation for admin sub-pages (analytics) */
(() => {
  const app = document.getElementById("anApp"), bar = document.getElementById("apBar"), sheet = document.getElementById("apSheet"), plus = document.getElementById("apPlus");
  if (!app || !bar) return;
  const sync = () => { const on = !app.hidden; document.body.classList.toggle("ap-on", on); bar.hidden = !on; if (!on) sheet.hidden = true; };
  new MutationObserver(sync).observe(app, { attributes: true, attributeFilter: ["hidden"] });
  sync();
  plus.addEventListener("click", () => { sheet.hidden = !sheet.hidden; });
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) { sheet.hidden = true; return; }
    const b = e.target.closest("[data-q]"); if (b) { sheet.hidden = true; location.reload(); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") sheet.hidden = true; });
})();
