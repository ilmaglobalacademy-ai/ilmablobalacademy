/* Founder page: name, age and start date come from assets/config.js */
{
  const C = window.ILMA || {}, X = window.ILMAX || {};
  const set = (k, v) => document.querySelectorAll('[data-fd="' + k + '"]').forEach((el) => (el.textContent = v));
  if (C.founderName) { set("name", C.founderName); set("cite", C.founderName + " · Founder, ILMA Global Academy"); document.title = C.founderName + " · Founder of ILMA Global Academy"; }
  if (C.founderAge) set("age", C.founderAge);
  if (X.start) set("start", X.start.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }));
}
