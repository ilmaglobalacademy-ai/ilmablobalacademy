// ILMA Global Academy - live chat inside the 3D tour (game-style chat box).
// Everyone who is in the tour sees the same messages. The server keeps the last few hundred,
// blocks links and phone numbers, masks rude words and limits how fast one can send.
// Messages from the admin (logged in on this browser) show as "ILMA Team" with a gold badge.
const QUICK = ['Assalamu alaikum 👋', 'MashaAllah! 🤩', 'JazakAllah khair 🤲', 'Beautiful campus 😍', 'Where are you watching from? 🌍', 'Insha\'Allah we build it together 🧱'];
const PLACE_TAG = { campus: 'Campus', mosque: 'Masjid', lobby: 'Wing B', lobbyA: 'Wing A', classroom: 'Classroom', teachers: 'Teachers', owner: 'Office',
  library: 'Library', science: 'Science', computer: 'Computer', dining: 'Dining' };
const COLORS = ['#f8dd98', '#8fe3b5', '#9cc9ff', '#ffb3a1', '#d7b4ff', '#7fe0e0', '#ffd27a', '#b8f08a'];
const flag = (cc) => (/^[A-Z]{2}$/.test(cc || '') ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : '');
const hue = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return COLORS[h % COLORS.length]; };
const ago = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 45 ? 'now' : s < 3600 ? Math.round(s / 60) + 'm' : s < 86400 ? Math.round(s / 3600) + 'h' : Math.round(s / 86400) + 'd'; };

export function createChat({ getPlace, onSound, isTouch }) {
  const $ = (s) => document.querySelector(s);
  const btn = $('#chatBtn'), badge = $('#chatBadge'), box = $('#chat'), list = $('#chatList'), feed = $('#chatFeed');
  const form = $('#chatForm'), inp = $('#chatIn'), nameIn = $('#chatName'), nameRow = $('#chatNameRow'), status = $('#chatStatus'), online = $('#chatOn');
  let sid = ''; try { sid = localStorage.getItem('ilmaChatSid') || ''; } catch (e) {}
  if (!/^[A-Za-z0-9]{16,24}$/.test(sid)) { sid = ((crypto.randomUUID && crypto.randomUUID()) || Math.random().toString(36).slice(2) + Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, '').slice(0, 24); try { localStorage.setItem('ilmaChatSid', sid); } catch (e) {} }
  let name = ''; try { name = localStorage.getItem('ilmaChatName') || ''; } catch (e) {}
  let last = 0, open = false, unread = 0, admin = false, timer = null, busy = false, offline = false, started = false;
  const seen = new Map();                          // id -> element
  const mine = new Set();

  function setName(n) { name = n; try { localStorage.setItem('ilmaChatName', n); } catch (e) {} showName(); }
  function showName() {
    nameRow.hidden = !!name && !nameRow.dataset.edit;
    $('#chatMe').textContent = name ? '✎ ' + name : '';
    inp.placeholder = name ? 'Say something kind…' : 'First write your name above';
  }
  $('#chatMe').onclick = () => { nameRow.dataset.edit = '1'; nameIn.value = name; showName(); nameIn.focus(); };
  nameIn.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); inp.focus(); } };

  function row(m, toFeed) {
    const el = document.createElement('div'); el.className = 'cm' + (m.team ? ' team' : '') + (mine.has(m.id) ? ' me' : '');
    const head = document.createElement('div'); head.className = 'cm-h';
    const nm = document.createElement('b'); nm.textContent = (flag(m.cc) ? flag(m.cc) + ' ' : '') + m.name; nm.style.color = m.team ? '' : hue(m.name);
    head.append(nm);
    if (m.team) { const t = document.createElement('span'); t.className = 'cm-team'; t.textContent = '✓ Official'; head.append(t); }
    if (m.place && PLACE_TAG[m.place]) { const t = document.createElement('span'); t.className = 'cm-pl'; t.textContent = PLACE_TAG[m.place]; head.append(t); }
    const tm = document.createElement('time'); tm.dataset.t = m.t; tm.textContent = ago(m.t); head.append(tm);
    const tx = document.createElement('p'); tx.textContent = m.text;
    el.append(head, tx);
    if (!toFeed) {
      const act = document.createElement('div'); act.className = 'cm-a';
      if (admin) {
        for (const [lab, ban] of [['Delete', false], ['Delete + mute 24h', true]]) {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = lab;
          b.onclick = () => adminRemove(m.id, ban); act.append(b);
        }
      } else if (!m.team && !mine.has(m.id)) {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = '⚑ Report'; b.title = 'Report this message';
        b.onclick = () => { report(m.id); b.textContent = 'Reported'; b.disabled = true; }; act.append(b);
      }
      if (act.childNodes.length) el.append(act);
    }
    return el;
  }
  function add(m) {
    if (seen.has(m.id)) return;
    const el = row(m); seen.set(m.id, el);
    const atEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
    list.append(el); while (list.children.length > 120) { const f = list.firstChild; f.remove(); }
    if (atEnd || mine.has(m.id)) list.scrollTop = list.scrollHeight;
    return el;
  }
  function toast(m) {                               // when the chat is closed: a few recent lines float on screen, like in a game
    if (open || !started) return;
    const el = row(m, true); el.classList.add('ft'); feed.append(el);
    while (feed.children.length > 3) feed.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 600); }, 7000);
  }
  function setStatus(t, err) { status.textContent = t || ''; status.classList.toggle('err', !!err); }

  async function poll() {
    if (busy) return; busy = true;
    try {
      const r = await fetch('api/tour/chat?after=' + last, { credentials: 'same-origin' });
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      if (offline) { offline = false; setStatus(''); }
      if (j.admin !== admin) { admin = !!j.admin; for (const [, el] of seen) el.remove(); seen.clear(); last = 0; busy = false; return poll(); }
      const first = last === 0;
      for (const id of j.removed || []) { const el = seen.get(id); if (el) { el.remove(); } }
      for (const m of j.msgs || []) {
        if (seen.has(m.id)) continue;
        add(m);
        if (!first && !mine.has(m.id)) { if (!open) { unread++; toast(m); } onSound && onSound(); }
      }
      if (!list.children.length) setStatus('No messages yet. Say salam to everyone in the tour! 👋');
      else if (!offline && status.textContent.startsWith('No messages')) setStatus('');
      last = Math.max(last, j.last || 0);
      online.textContent = j.watching >= 1 ? j.watching.toLocaleString('en-IN') + ' in the tour' : '';
      badge.hidden = !unread; badge.textContent = unread > 9 ? '9+' : unread;
    } catch (e) {
      if (!offline) { offline = true; setStatus('Chat is offline right now. It works on the live website.', true); }
    }
    busy = false;
  }
  function schedule() { clearInterval(timer); timer = setInterval(() => { if (document.visibilityState === 'visible') poll(); }, open ? 3000 : 12000); }
  setInterval(() => { for (const t of list.querySelectorAll('time')) t.textContent = ago(+t.dataset.t); }, 30000);

  async function send(text) {
    text = String(text || '').trim(); if (!text) return;
    if (!name) {
      const n = nameIn.value.trim();
      if (n.length < 2) { setStatus('Please write your name first (2 to 20 letters).', true); nameIn.focus(); return; }
      setName(n);
    } else if (nameRow.dataset.edit) {
      const n = nameIn.value.trim(); if (n.length >= 2) setName(n); delete nameRow.dataset.edit; showName();
    }
    setStatus('Sending…');
    try {
      const r = await fetch('api/tour/chat', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ sid, name, text, place: getPlace() }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setStatus(j.error || 'Could not send. Please try again.', true); return false; }
      mine.add(j.msg.id); add(j.msg); setStatus(''); inp.value = ''; return true;
    } catch (e) { setStatus('Chat is offline right now. It works on the live website.', true); return false; }
  }
  async function report(id) { try { await fetch('api/tour/chat/report', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ id }) }); } catch (e) {} }
  async function adminRemove(id, ban) {
    if (ban && !confirm('Delete this message and mute the sender for 24 hours?')) return;
    try {
      const r = await fetch('api/admin/tourchat/remove', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ban }) });
      if (r.ok) { const el = seen.get(id); el && el.remove(); poll(); } else setStatus('Could not delete (log in on the admin page first).', true);
    } catch (e) {}
  }

  form.onsubmit = (e) => { e.preventDefault(); send(inp.value); };
  const qk = $('#chatQuick');
  for (const q of QUICK) { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => send(q); qk.append(b); }

  function setOpen(v) {
    open = v; box.hidden = !v; btn.classList.toggle('on', v); document.body.classList.toggle('chatting', v);
    if (v) {
      unread = 0; badge.hidden = true; feed.textContent = ''; showName();
      if (document.pointerLockElement) document.exitPointerLock();
      requestAnimationFrame(() => { list.scrollTop = list.scrollHeight; box.classList.add('show'); if (!isTouch) (name ? inp : nameIn).focus(); });
      poll();
    } else { box.classList.remove('show'); inp.blur(); nameIn.blur(); }
    schedule();
  }
  btn.onclick = (e) => { e.stopPropagation(); setOpen(!open); };
  $('#chatX').onclick = () => setOpen(false);
  box.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') setOpen(false); });
  box.addEventListener('keyup', (e) => e.stopPropagation());
  showName();
  return {
    start() { if (started) return; started = true; btn.hidden = false; if (location.protocol !== 'file:') { poll(); schedule(); } },
    toggle() { setOpen(!open); },
    get open() { return open; },
  };
}
