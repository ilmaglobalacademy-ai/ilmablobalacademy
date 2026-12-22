/* ILMA Global Academy · donation flow (UPI) */
{
  const C = window.ILMA || {};
  const X = window.ILMAX;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const upiId = C.upiId || "";
  const payee = C.payeeName || "ILMA Global Academy";

  /* ---------- QR ---------- */
  const qrSvg = (text) => {
    const q = qrcode(0, "H"); q.addData(text); q.make();
    return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  };
  const upiUrl = (amt, note) => {
    const p = [["pa", upiId], ["pn", payee]];
    if (amt) p.push(["am", Number(amt).toFixed(2)]);
    p.push(["cu", "INR"]);
    if (note) p.push(["tn", note]);
    return "upi://pay?" + p.map(([k, v]) => k + "=" + encodeURIComponent(v).replace(/%40/g, "@")).join("&");
  };
  $("#qrStatic").innerHTML = qrSvg(upiUrl(0, "ILMA donation"));

  /* ---------- open a UPI app directly ---------- */
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  const appUrl = (app, url) => {
    const q = url.slice(url.indexOf("?"));
    if (app === "gpay") return (isIOS ? "gpay://upi/pay" : "tez://upi/pay") + q;
    if (app === "phonepe") return "phonepe://pay" + q;
    if (app === "paytm") return "paytmmp://pay" + q;
    // BHIM and Navi open through the standard UPI link (Android lists them in the UPI app chooser)
    return url;
  };
  // Merchant (business) UPI IDs refuse link payments ("scan the merchant's QR code to pay").
  // With upiLinks false the buttons save the QR to the phone and open the app, where the donor scans it from the gallery.
  const linkPay = C.upiLinks === true;
  // Each app's own link opens it on its home screen (no Play Store fallback). BHIM and Navi have none, so the donor opens them.
  const APP_LINK = { phonepe: "phonepe://", paytm: "paytmmp://", gpay: isIOS ? "gpay://" : "tez://upi/" };
  const APP_NAME = { phonepe: "PhonePe", paytm: "Paytm", gpay: "Google Pay", bhim: "BHIM", navi: "Navi" };
  let qrSaved = false;
  const saveQr = () => new Promise((done) => {
    const svg = $("#qrBig svg"); if (!svg) return done(false);
    const img = new Image(), W = 900, PAD = 60;
    img.onload = () => {
      const c = document.createElement("canvas"); c.width = W; c.height = W + 140;
      const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, PAD, PAD, W - PAD * 2, W - PAD * 2);
      g.fillStyle = "#0d4626"; g.textAlign = "center"; g.font = "bold 44px sans-serif";
      g.fillText(payee, W / 2, W + 30);
      g.font = "36px sans-serif"; g.fillText("Donation " + X.inr(amount) + "  ·  UPI", W / 2, W + 90);
      c.toBlob((b) => {
        if (!b) return done(false);
        const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "ILMA-donation-QR.png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        qrSaved = true; done(true);
      }, "image/png");
    };
    img.onerror = () => done(false);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg));
  });
  const openApp = async (app, url) => {
    if (!isMobile) { X.toast("Scan the QR code with your phone to pay"); return; }
    if (linkPay) {
      const t = Date.now();
      location.href = appUrl(app, url);
      // app not installed: fall back to the system UPI chooser
      if (app === "gpay" || app === "phonepe" || app === "paytm") setTimeout(() => { if (!document.hidden && Date.now() - t < 2500) location.href = url; }, 1600);
      return;
    }
    const ok = qrSaved || await saveQr();
    const name = APP_NAME[app];
    X.toast((ok ? "QR saved. " : "") + (APP_LINK[app] ? "In " + name + " tap Scan, then pick the QR from your gallery" : "Open " + name + ", tap Scan, then pick the QR from your gallery"));
    if (APP_LINK[app]) setTimeout(() => { location.href = APP_LINK[app]; }, 900);
  };
  $("#upiTxt").textContent = $("#upiTxt2").textContent = upiId;
  $$("[data-copy-upi]").forEach((b) => b.addEventListener("click", () => {
    try { navigator.clipboard.writeText(upiId).then(() => X.toast("UPI ID copied"), () => X.toast(upiId)); } catch (e) { X.toast(upiId); }
  }));
  if (C.international) $("#intlTxt").innerHTML = `Give by card or international transfer: <a href="${X.esc(C.international)}" target="_blank" rel="noopener" style="color:var(--gold-l)">donate online →</a>`;

  /* ---------- amounts ---------- */
  const presets = [10, 50, 100, 500, 1000];
  const meta = { 10: ["sprout", "Small Support"], 50: ["book", "For Education"], 100: ["heart", "Most Popular"], 500: ["hand", "Big Support"], 1000: ["star", "For a Better Future"] };
  const label = (n) => n >= 1e5 ? "₹" + n / 1e5 + " L" : "₹" + n.toLocaleString("en-IN");
  const amtWrap = $("#amounts"), amtIn = $("#amt");
  amtWrap.innerHTML = presets.map((n) => `<button type="button" class="amt-btn${n === 100 ? " pop" : ""}" data-v="${n}"><svg class="i"><use href="#i-${meta[n][0]}"/></svg><b>${label(n)}</b><small>${meta[n][1]}</small></button>`).join("");
  let amount = 100;
  const setAmount = (n, fromInput) => {
    amount = n > 0 ? Math.round(n) : 0;
    $$(".amt-btn", amtWrap).forEach((b) => b.classList.toggle("on", +b.dataset.v === amount && !fromInput));
    if (!fromInput) amtIn.value = presets.includes(amount) ? "" : amount || "";
    $("#errAmt").classList.remove("on");
  };
  setAmount(100);
  amtWrap.addEventListener("click", (e) => { const b = e.target.closest(".amt-btn"); if (b) setAmount(+b.dataset.v); });
  amtIn.addEventListener("input", () => setAmount(+amtIn.value, true));
  const purpose = () => ($("input[name=pfor]:checked") || {}).value || "General donation";

  // Phase 18: arriving from the 3D tour ("Help build the Library") preselects Brick and remembers the place
  const QS = new URLSearchParams(location.search);
  const ROOM = (QS.get("room") || "").replace(/[^A-Za-z0-9 '&·–\-]/g, "").replace(/\s+/g, " ").trim().slice(0, 50);
  const FOR = { brick: "Sponsor a brick", student: "Sponsor a student", patron: "Founding patron" }[QS.get("for")];
  if (FOR) { const r = $(`input[name=pfor][value="${FOR}"]`); if (r) r.checked = true; }
  if (ROOM) {
    const b = document.createElement("div"); b.className = "dv-room";
    b.innerHTML = `<span aria-hidden="true">🧱</span><p>From the 3D tour: you are helping build the <b></b>. <small>Concept visualisation of the planned campus.</small></p>`;
    b.querySelector("b").textContent = ROOM === "ILMA Global Academy" ? "ILMA Global Academy campus" : ROOM;
    const h = $("#give .dv-h"); if (h) h.after(b);
  }

  // tier buttons on the page preselect a purpose
  $$("[data-pick]").forEach((a) => a.addEventListener("click", () => {
    const r = $(`input[name=pfor][value="${a.dataset.pick}"]`);
    if (r) r.checked = true;
    go(1);
  }));

  /* ---------- countries ---------- */
  const codes = "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI KH CM CA CV CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW".split(" ");
  let dn = null; try { dn = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) {}
  const nameOf = (c) => (dn && dn.of(c)) || c;
  const popular = ["IN", "BD", "AE", "SA", "QA", "KW", "OM", "GB", "US", "CA", "MY", "SG", "AU"];
  const tzMap = {
    "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Dhaka": "BD", "Asia/Karachi": "PK", "Asia/Dubai": "AE", "Asia/Riyadh": "SA", "Asia/Qatar": "QA",
    "Asia/Kuwait": "KW", "Asia/Bahrain": "BH", "Asia/Muscat": "OM", "Asia/Kathmandu": "NP", "Asia/Katmandu": "NP", "Asia/Colombo": "LK", "Indian/Maldives": "MV",
    "Asia/Singapore": "SG", "Asia/Kuala_Lumpur": "MY", "Asia/Jakarta": "ID", "Asia/Tokyo": "JP", "Asia/Hong_Kong": "HK", "Asia/Shanghai": "CN",
    "Europe/London": "GB", "Europe/Dublin": "IE", "Europe/Paris": "FR", "Europe/Berlin": "DE", "Europe/Amsterdam": "NL", "Europe/Rome": "IT", "Europe/Madrid": "ES",
    "Europe/Stockholm": "SE", "Europe/Istanbul": "TR", "Africa/Cairo": "EG", "Africa/Johannesburg": "ZA", "Africa/Lagos": "NG", "Africa/Nairobi": "KE",
    "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US", "America/Phoenix": "US", "America/Toronto": "CA",
    "America/Vancouver": "CA", "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Perth": "AU", "Pacific/Auckland": "NZ"
  };
  const detect = () => {
    try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; if (tzMap[tz]) return tzMap[tz]; } catch (e) {}
    for (const l of navigator.languages || [navigator.language || ""]) { const r = (l.split("-")[1] || "").toUpperCase(); if (codes.includes(r)) return r; }
    return "";
  };
  const sorted = codes.map((c) => [c, nameOf(c)]).sort((a, b) => a[1].localeCompare(b[1]));
  const ct = $("#ct");
  ct.innerHTML = `<option value="">Select your country</option><optgroup label="Popular">${popular.map((c) => `<option value="${c}">${nameOf(c)}</option>`).join("")}</optgroup>`
    + `<optgroup label="All countries">${sorted.map(([c, n]) => `<option value="${c}">${n}</option>`).join("")}</optgroup>`
    + `<option value="__other">Other · type it manually</option>`;
  const country = () => ct.value === "__other" ? $("#ctManual").value.trim() : (ct.value ? nameOf(ct.value) : "");
  const geoTxt = $("#geoTxt"), more = $("#moreBox");
  let auto = "", userSet = false;
  const syncCountry = () => {
    $("#ctManualWrap").hidden = ct.value !== "__other";
    const c = country();
    if (!c) geoTxt.innerHTML = "Country not detected · <b>add it below</b> (optional)";
    else geoTxt.innerHTML = "<b>" + X.esc(c) + "</b>" + ($("#city").value.trim() ? " · " + X.esc($("#city").value.trim()) : "") + (ct.value === auto && !userSet ? " <span class=\"geo-auto\">Detected automatically</span>" : "");
  };
  const setAuto = (cc) => { if (!cc || userSet || !codes.includes(cc)) return; auto = cc; ct.value = cc; syncCountry(); };
  setAuto(detect());
  if (!ct.value) syncCountry();
  // the server reads the country from the visitor's IP (offline database, nothing is sent to third parties)
  try {
    const ac = new AbortController(); setTimeout(() => ac.abort(), 2500);
    fetch("api/geo", { signal: ac.signal }).then((r) => r.ok ? r.json() : null).then((g) => { if (g && g.cc) setAuto(g.cc); }).catch(() => {});
  } catch (e) {}
  ct.addEventListener("change", () => { userSet = true; syncCountry(); });
  $("#ctManual").addEventListener("input", () => { userSet = true; syncCountry(); });
  $("#city").addEventListener("input", syncCountry);
  $("#geoEdit").addEventListener("click", () => { more.open = true; ct.focus(); });
  more.addEventListener("toggle", () => $("#geoEdit").setAttribute("aria-expanded", more.open));
  $("#nm").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $('[data-next="3"]').click(); } });

  /* ---------- steps ---------- */
  const panes = $$(".pane"), stepLis = $$("#steps li");
  let cur = 1;
  const go = (n, scroll = true) => {
    cur = n;
    panes.forEach((p) => p.classList.toggle("on", +p.dataset.step === n));
    stepLis.forEach((li, i) => { li.classList.toggle("on", i + 1 === n); li.classList.toggle("done", i + 1 < n); });
    if (n === 2) {
      $("#s2Amt").textContent = X.inr(amount);
      $("#s2Pay").textContent = X.inr(amount);
    }
    if (n === 3) buildPay();
    if (scroll) $("#wiz").scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const valid = (n) => {
    if (n >= 2 && !(amount >= 1)) { go(1); $("#errAmt").classList.add("on"); return false; }
    if (n >= 3) {
      const nm = $("#nm").value.trim();
      $("#errNm").classList.toggle("on", !nm);
      if (!nm) { $("#nm").focus(); return false; }
    }
    return true;
  };
  $$("[data-next]").forEach((b) => b.addEventListener("click", () => { const n = +b.dataset.next; if (n < cur || valid(n)) go(n); }));
  $("#wiz").addEventListener("submit", (e) => e.preventDefault());

  /* ---------- pay ---------- */
  let receipt = null;
  const rows = (r) => [["Purpose", r.purpose], ...(r.room ? [["For", r.room]] : []), ["Name", r.name], ["From", (r.country || "Detected on submit") + (r.city ? " · " + r.city : "")], ["Amount", X.inr(r.amount), "tot"]]
    .map(([k, v, c]) => `<div${c ? ` class="${c}"` : ""}><span>${k}</span><b>${X.esc(v)}</b></div>`).join("");
  function buildPay() {
    const name = $("#nm").value.trim(), c = country(), city = $("#city").value.trim();
    const note = ("ILMA " + name + " " + (ct.value && ct.value !== "__other" ? ct.value : c)).slice(0, 50);
    receipt = { purpose: purpose(), room: ROOM, name, country: c, city, contact: $("#ph").value.trim(), public: $("#pub").checked, amount, note };
    const url = upiUrl(amount, note);
    $("#qrBig").innerHTML = qrSvg(url);
    $(".dv-s3 h3").textContent = "Pay " + X.inr(amount) + " with UPI";
    qrSaved = false;
    $(".dv-s3 .sub").textContent = isMobile ? "Scan this QR with any UPI app. Paying from this phone? Tap Save QR, then in your UPI app tap Scan and pick it from your gallery." : "Scan the QR code with any UPI app on your phone. The amount and your name are already filled in.";
    $$(".dv-paybtns [data-app]").forEach((a) => { a.href = linkPay ? appUrl(a.dataset.app, url) : "#"; a.onclick = (e) => { e.preventDefault(); openApp(a.dataset.app, url); }; });
    $$(".dv-steps3").forEach((o) => { o.hidden = !isMobile || linkPay; });
    $$("[data-save-qr]").forEach((b) => { b.hidden = !isMobile; b.onclick = () => saveQr().then((ok) => X.toast(ok ? "QR saved to your phone" : "Long-press the QR to save it")); });
    $("#sum").innerHTML = rows(receipt);
    $("#warnIntl").classList.toggle("on", !!ct.value && ct.value !== "IN");
  }
  $("#paid").addEventListener("click", async () => {
    const btn = $("#paid"); btn.disabled = true;
    receipt.utr = $("#utr").value.trim();
    receipt.date = new Date().toISOString();
    let saved = false;
    try {
      const r = await fetch("api/donations", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: receipt.name, country: receipt.country, city: receipt.city, contact: receipt.contact, amount: receipt.amount, purpose: receipt.purpose, room: receipt.room, utr: receipt.utr, public: receipt.public }) });
      saved = r.ok;
    } catch (e) {}
    btn.disabled = false;
    $("#saveNote").innerHTML = saved
      ? "Your gift is now <b style=\"color:#ffd27a\">waiting for verification</b>. Once our team confirms the payment, your name appears on the <a href=\"donors.html\" style=\"color:var(--gold-l)\">Donor Wall</a>."
      : "We could not record your details automatically. Please keep a screenshot of your UPI payment" + (C.whatsapp ? " and send it to us on <a href=\"https://wa.me/" + C.whatsapp.replace(/\D/g, "") + "\" style=\"color:var(--gold-l)\">WhatsApp</a>." : ".");
    try { const all = JSON.parse(localStorage.getItem("ilma-gifts") || "[]"); all.push(receipt); localStorage.setItem("ilma-gifts", JSON.stringify(all)); } catch (e) {}
    $("#tyName").textContent = receipt.name.split(" ")[0];
    $("#tySum").innerHTML = rows(receipt) + (receipt.utr ? `<div><span>UPI ref</span><b>${X.esc(receipt.utr)}</b></div>` : "");
    const msg = `I just donated to build ILMA Global Academy, an Islamic international school where children become Hafiz, doctors, engineers and developers. Join me, even ₹10 helps: ${location.href.split("#")[0]}`;
    $("#share").href = "https://wa.me/?text=" + encodeURIComponent(msg);
    stepLis.forEach((li) => { li.classList.remove("on"); li.classList.add("done"); });
    panes.forEach((p) => p.classList.toggle("on", p.dataset.step === "4"));
    $("#wiz").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#again").addEventListener("click", () => { $("#utr").value = ""; go(1); });
}
