/* ILMA · invite visitors into the 3D campus tour (once per visit, never on the tour or admin pages) */
(() => {
  const path = location.pathname;
  if (/tour\.html|admin|analytics/.test(path)) return;
  const KEY = 'ilmaTourInvite';
  let st = {}; try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  const now = Date.now();
  if (st.opened || (st.closed && now - st.closed < 3 * 864e5) || sessionStorage.getItem(KEY)) return;
  const save = (k) => { st[k] = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  document.querySelectorAll('a[href="tour.html"]').forEach((a) => a.addEventListener('click', () => save('opened')));
  const show = () => {
    if (document.hidden || document.querySelector('.ti')) return;
    sessionStorage.setItem(KEY, '1');
    const el = document.createElement('aside'); el.className = 'ti'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '3D campus tour');
    el.innerHTML = '<button class="ti-x" type="button" aria-label="Close">✕</button>' +
      '<a class="ti-art" href="tour.html?src=invite"><img src="assets/share/campus.jpg" alt="" loading="lazy" width="320" height="168"><span class="ti-live"><i></i>3D · Walk-through</span><span class="ti-pl"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span></a>' +
      '<div class="ti-b"><small>Concept visualisation · planned campus</small><b>Walk through ILMA in 3D</b><p>Classrooms, masjid, library and hostel: 24 places you can explore from your phone. Sponsor any room or object on the way.</p>' +
      '<a class="ti-go" href="tour.html?src=invite">Start the 3D tour <span>→</span></a></div>';
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 350); save('closed'); };
    el.querySelector('.ti-x').onclick = close;
    el.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => save('opened')));
  };
  // after 9 s, or once the visitor has scrolled a third of the page, whichever comes first
  let done = false; const go = () => { if (!done) { done = true; show(); } };
  setTimeout(go, 9000);
  addEventListener('scroll', () => { if (scrollY > innerHeight * 0.6) go(); }, { passive: true });
})();
