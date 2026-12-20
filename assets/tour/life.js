// ILMA Global Academy 3D tour - Phase 9: people.
// Procedural students and teachers (no external models): readers in the classroom and the library, a teacher
// writing on the smart board, a librarian, and students walking / chatting on the campus.
// Units: 1 unit = 1 foot. A person faces +z in its own space; plan (x, y) -> three (x, -y).
import * as THREE from 'three';

const MATS = new Map(), GEO = new Map();
function mat(color, rough = 0.78, metal = 0) {
  const k = color + '|' + rough + '|' + metal; let m = MATS.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); MATS.set(k, m); }
  return m;
}
const geo = (k, f) => { let g = GEO.get(k); if (!g) { g = f(); GEO.set(k, g); } return g; };
const cap = (r, l) => geo('c' + r + ',' + l, () => new THREE.CapsuleGeometry(r, l, 4, 10));
const sph = (r, w = 16, h = 12) => geo('s' + r + ',' + w + ',' + h, () => new THREE.SphereGeometry(r, w, h));
const cyl = (a, b, h, n = 16) => geo('y' + a + ',' + b + ',' + h + ',' + n, () => new THREE.CylinderGeometry(a, b, h, n));
const box = (x, y, z) => geo('b' + x + ',' + y + ',' + z, () => new THREE.BoxGeometry(x, y, z));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hex = (n) => '#' + n.toString(16).padStart(6, '0');

export const SKINS = [0xe9bf9c, 0xdcaa82, 0xc99068, 0xb57a52, 0xf1cdae];
const GREEN = 0x1f4a37, WHITE = 0xf2f0ea;

// ---- faces: painted on the head sphere (front of a SphereGeometry is u = 0.25)
const FACEMAT = new Map();
function faceMat(skin, hair, o = {}) {
  const key = skin + '|' + hair + '|' + (o.beard ? 1 : 0) + (o.hijab ? 1 : 0) + (o.girl ? 1 : 0);
  if (FACEMAT.has(key)) return FACEMAT.get(key);
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = hex(skin); g.fillRect(0, 0, W, H);
  const cx = W * 0.25, cy = H * 0.5;
  const sh = g.createRadialGradient(cx, cy + 8, 18, cx, cy + 8, 150); sh.addColorStop(0, 'rgba(255,240,225,.10)'); sh.addColorStop(1, 'rgba(70,35,15,.22)');
  g.fillStyle = sh; g.fillRect(0, 0, W, H);
  if (!o.hijab) {                                         // hair: crown, the back of the head and a soft hairline
    g.fillStyle = hex(hair);
    g.fillRect(0, 0, W, H * 0.3);
    g.beginPath(); g.ellipse(cx, H * 0.29, 70, 16, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(W * 0.43, 0, W * 0.57, H * (o.girl ? 0.78 : 0.6)); g.fillRect(0, 0, W * 0.07, H * (o.girl ? 0.78 : 0.6));
    if (o.girl) { g.fillRect(cx - 64, 0, 16, H * 0.62); g.fillRect(cx + 48, 0, 16, H * 0.62); }
  }
  // cheeks
  g.fillStyle = 'rgba(225,120,110,.16)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 32, cy + 20, 13, 8, 0, 0, Math.PI * 2); g.fill(); }
  // eyes: white, brown iris, pupil, highlight, upper lid line
  for (const s of [-1, 1]) {
    const ex = cx + s * 24, ey = cy - 2;
    g.fillStyle = '#f7f3ee'; g.beginPath(); g.ellipse(ex, ey, 9, 5.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#4a2c17'; g.beginPath(); g.arc(ex, ey + 0.5, 4.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#130b06'; g.beginPath(); g.arc(ex, ey + 0.5, 2.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 1.5, ey - 1.2, 1.2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2a170c'; g.lineWidth = 2.2; g.beginPath(); g.ellipse(ex, ey + 0.6, 9.4, 5.8, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    g.strokeStyle = o.hijab ? '#2b1a10' : hex(hair); g.lineWidth = 3.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ex - 11, ey - 10); g.quadraticCurveTo(ex, ey - 15, ex + 11, ey - 10); g.stroke();
  }
  // nose and mouth
  g.strokeStyle = 'rgba(120,60,35,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 2, cy + 2); g.quadraticCurveTo(cx - 5, cy + 14, cx - 1, cy + 16); g.stroke();
  g.fillStyle = 'rgba(110,50,30,.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 4, cy + 17, 2.2, 1.4, 0, 0, Math.PI * 2); g.fill(); }
  if (o.beard) {
    g.fillStyle = hex(hair); g.beginPath(); g.ellipse(cx, cy + 40, 40, 22, 0, 0, Math.PI * 2); g.fill();
    g.fillRect(cx - 40, cy + 14, 8, 28); g.fillRect(cx + 32, cy + 14, 8, 28);
    g.fillStyle = hex(skin); g.beginPath(); g.ellipse(cx, cy + 27, 12, 4, 0, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#9a4a3c'; g.lineWidth = 2.6; g.beginPath(); g.arc(cx, cy + 20, 9, 0.22 * Math.PI, 0.78 * Math.PI); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.62 }); FACEMAT.set(key, m); return m;
}

// ---- a jointed person: hips -> thighs/knees/ankles, torso -> shoulders/elbows, neck -> head
export function person(o = {}) {
  const s = o.s ?? 0.92, skin = o.skin ?? SKINS[0], hair = o.hair ?? 0x1d120b;
  const top = mat(o.top ?? WHITE, 0.82), pants = mat(o.pants ?? GREEN, 0.8), skinM = mat(skin, 0.6), shoe = mat(o.shoe ?? 0x1b1b1e, 0.42);
  const root = new THREE.Group(), body = new THREE.Group(); body.scale.setScalar(s); root.add(body);
  const meshes = [];
  const G = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const add = (gm, m, p, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(gm, m); me.position.set(x, y, z); p.add(me); meshes.push(me); return me; };
  const HIP = 2.75;
  const hips = G(body, 0, HIP, 0);
  add(cyl(0.4, 0.42, 0.4), o.tunic ? mat(o.tunicColor ?? o.top ?? WHITE, 0.82) : pants, hips).scale.z = 0.7;
  const legs = [];
  for (const sd of [-1, 1]) {
    const thigh = G(hips, sd * 0.2, -0.05, 0); add(cap(0.17, 0.96), pants, thigh, 0, -0.65, 0);
    const knee = G(thigh, 0, -1.3, 0); add(cap(0.14, 0.97), pants, knee, 0, -0.62, 0);
    const ankle = G(knee, 0, -1.25, 0); add(box(0.3, 0.16, 0.62), shoe, ankle, 0, -0.08, 0.12);
    legs.push({ thigh, knee, ankle, sd });
  }
  let tunic = null;
  if (o.tunic) { tunic = add(cyl(0.45, o.tunic === 'long' ? 0.64 : 0.55, 1.3, 20), mat(o.tunicColor ?? o.top ?? WHITE, 0.82), hips, 0, -0.5, 0); tunic.scale.z = 0.74; }
  const torso = G(hips, 0, 0.1, 0);
  add(cap(0.4, 1.0), top, torso, 0, 0.85, 0).scale.set(1.1, 1, 0.68);
  if (o.tie) {
    add(box(0.13, 0.14, 0.06), mat(GREEN, 0.6), torso, 0, 1.55, 0.25);
    const bl = add(box(0.13, 0.62, 0.03), mat(GREEN, 0.6), torso, 0, 1.12, 0.29); bl.rotation.x = -0.06;
    add(box(0.135, 0.035, 0.035), mat(0xd9b062, 0.35, 0.8), torso, 0, 1.2, 0.305);
    add(cyl(0.21, 0.27, 0.14, 14), top, torso, 0, 1.7, 0);
  }
  if (o.badge) add(box(0.16, 0.18, 0.02), mat(0xd9b062, 0.35, 0.7), torso, 0.2, 1.38, 0.27);
  const arms = [];
  for (const sd of [-1, 1]) {
    const sh = G(torso, sd * 0.52, 1.52, 0); add(sph(0.15, 12, 8), top, sh);
    add(cap(0.12, 0.74), top, sh, 0, -0.49, 0);
    const el = G(sh, 0, -0.98, 0); add(cap(0.1, 0.66), top, el, 0, -0.43, 0);
    add(sph(0.11, 10, 8), skinM, el, 0, -0.9, 0.02);
    arms.push({ sh, el, sd });
  }
  const neck = G(torso, 0, 1.72, 0); add(cyl(0.13, 0.15, 0.32, 10), skinM, neck, 0, 0.1, 0);
  const head = G(neck, 0, 0.25, 0);
  const face = add(sph(0.42, 28, 18), faceMat(skin, hair, o), head, 0, 0.38, 0); face.scale.set(0.92, 1.08, 0.98);
  if (o.cap) { const c = add(cyl(0.36, 0.39, 0.2, 24), mat(0xf7f5ef, 0.9), head, 0, 0.7, -0.03); c.rotation.x = -0.12; }
  else if (!o.hijab) {
    const hm = mat(hair, 0.9);
    add(geo('hairB', () => new THREE.SphereGeometry(0.44, 20, 10, Math.PI, Math.PI, 0, 0.62 * Math.PI)), hm, head, 0, 0.38, -0.01).scale.set(0.93, 1.09, 0.99);
    add(geo('hairT', () => new THREE.SphereGeometry(0.445, 20, 6, 0, Math.PI * 2, 0, 0.3 * Math.PI)), hm, head, 0, 0.39, 0).scale.set(0.93, 1.09, 0.99);
  }
  if (o.hijab) {
    const hm = mat(o.hijab, 0.9);
    add(sph(0.48, 24, 16), hm, head, 0, 0.38, -0.13).scale.set(0.98, 1.1, 1.0);
    add(cyl(0.3, 0.6, 0.8, 20), hm, torso, 0, 1.56, -0.03).scale.z = 0.78;
  }
  for (const m of meshes) { m.castShadow = !!o.shadow; m.receiveShadow = false; }
  return { root, body, hips, torso, neck, head, legs, arms, tunic, s, HIP, a: 0.98, b: 0.9 };
}

// two-bone arm IK in the torso's space: shoulder pitch from the target direction, elbow from the triangle
function reachTo(P, A, t) {
  const dx = t.x - A.sh.position.x, dy = t.y - A.sh.position.y, dz = t.z - A.sh.position.z;
  const r3 = Math.hypot(dx, dy, dz), a = P.a, b = P.b;
  A.sh.rotation.z = Math.asin(clamp(dx / Math.max(r3, 1e-3), -0.9, 0.9));
  const d = clamp(Math.hypot(dy, dz), Math.abs(a - b) + 1e-3, a + b - 1e-3), phi = Math.atan2(dz, -dy);
  const cA = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), cC = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  A.sh.rotation.x = -(phi - cA); A.el.rotation.x = -(Math.PI - cC);
}
function sit(P, seat) {
  P.hips.position.y = (seat + 0.12) / P.s;
  for (const L of P.legs) { L.thigh.rotation.x = -1.25; L.knee.rotation.x = 1.05; L.ankle.rotation.x = 0.2; }
  if (P.tunic) { P.tunic.scale.y = 0.42; P.tunic.position.y = -0.18; }
}
function gait(P, p, amp, dt) {               // walking cycle; amp 0..1 blends to a relaxed stand
  P.hips.position.y = P.HIP + amp * (0.05 * Math.cos(2 * p) - 0.04);
  P.hips.rotation.y = 0.12 * amp * Math.sin(p);
  P.torso.rotation.y = -P.hips.rotation.y * 1.3;
  for (const L of P.legs) {
    const q = p + (L.sd > 0 ? Math.PI : 0), th = -0.45 * amp * Math.sin(q);
    const kn = 0.05 + amp * 0.95 * Math.pow(Math.max(0, Math.cos(q)), 1.5) * (0.6 + 0.4 * Math.max(0, Math.sin(q + 0.6)));
    L.thigh.rotation.x = th; L.knee.rotation.x = kn; L.ankle.rotation.x = -(th + kn) * 0.85;
  }
  for (const A of P.arms) {
    const q = p + (A.sd > 0 ? 0 : Math.PI);
    A.sh.rotation.x += (-0.38 * amp * Math.sin(q) - A.sh.rotation.x) * Math.min(1, dt * 12);
    A.sh.rotation.z = A.sd * 0.07; A.el.rotation.x = -0.25 - 0.15 * amp;
  }
}
function makeBook(cover) {
  const g = new THREE.Group(), pg = mat(0xf4efe2, 0.95);
  const c = new THREE.Mesh(box(0.98, 0.04, 0.66), mat(cover, 0.6)); g.add(c);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(box(0.45, 0.06, 0.6), pg); m.position.set(s * 0.235, 0.045, 0); m.rotation.z = -s * 0.07; g.add(m); }
  const piv = new THREE.Group(); piv.position.y = 0.085; g.add(piv);
  const leaf = new THREE.Mesh(geo('leaf', () => { const q = new THREE.PlaneGeometry(0.44, 0.58); q.rotateX(-Math.PI / 2); q.translate(0.22, 0, 0); return q; }),
    geo('leafM', () => new THREE.MeshStandardMaterial({ color: 0xf7f2e6, roughness: 0.95, side: THREE.DoubleSide })));
  piv.add(leaf); g.userData.piv = piv; return g;
}

// a seated reader; face: yaw of the person, seat height, where the book lies (in the person's space)
function reader(o, place, x, y, yaw, seat, book, rnd) {
  const P = person(o);
  P.root.position.set(x, 0, -y); P.root.rotation.y = yaw;
  sit(P, seat); P.torso.rotation.x = 0.2 + rnd() * 0.08;
  P.root.updateMatrixWorld(true);
  const bk = makeBook([0x1f5a3d, 0x7a2430, 0x23395f, 0x8a6a2a][Math.floor(rnd() * 4)]);
  bk.position.set(0, book[0], book[1]); bk.rotation.x = -0.32; P.root.add(bk);
  const loc = (dx) => P.torso.worldToLocal(P.root.localToWorld(new THREE.Vector3(dx, book[0] + 0.05, book[1] - 0.12)));
  const T = [loc(-0.36), loc(0.36)];
  const st = { ph: rnd() * 6, flip: 4 + rnd() * 10, fT: -1, up: 0, upT: 8 + rnd() * 14, lean: P.torso.rotation.x };
  for (let i = 0; i < 2; i++) reachTo(P, P.arms[i], T[i]);
  return {
    P, tick(dt, t) {
      P.torso.rotation.x = st.lean + Math.sin(t * 1.6 + st.ph) * 0.012;
      st.upT -= dt; if (st.upT < 0) { st.up = st.up ? 0 : 1; st.upT = st.up ? 1.6 + rnd() * 1.5 : 9 + rnd() * 16; }
      const tx = st.up ? -0.05 : 0.45 + Math.sin(t * 0.35 + st.ph) * 0.05;
      P.neck.rotation.x += (tx - P.neck.rotation.x) * Math.min(1, dt * 3);
      P.neck.rotation.y = Math.sin(t * 0.23 + st.ph) * 0.12 * (1 - st.up);
      st.flip -= dt;
      if (st.flip < 0 && st.fT < 0) { st.fT = 0; place.emit && place.emit('page', P.root.position); }
      if (st.fT >= 0) {
        st.fT += dt; const k = Math.min(1, st.fT / 0.75);
        bk.userData.piv.rotation.z = Math.PI * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
        if (st.fT > 1.0) { st.fT = -1; st.flip = 8 + rnd() * 14; bk.userData.piv.rotation.z = 0; }
      }
      // the turning hand follows the page
      const A = P.arms[1]; A.sh.rotation.x += Math.sin(Math.max(0, st.fT) * 4.2) * (st.fT > 0 ? 0.004 : 0);
    },
  };
}

// the teacher at the smart board: writes, then turns to the class, then writes again
function teacher(place, x, y, rnd) {
  const P = person({ s: 1, skin: SKINS[2], hair: 0x16100b, top: WHITE, tunic: 'long', pants: 0x4b4f57, cap: true, beard: true, shadow: false });
  P.root.position.set(x, 0, -y);
  const marker = new THREE.Mesh(cyl(0.035, 0.035, 0.34, 8), mat(0x123d2c, 0.5)); marker.position.set(0, -0.95, 0.08); marker.rotation.x = Math.PI / 2; P.arms[0].el.add(marker);
  const st = { mode: 'write', T: 7 + rnd() * 4, yaw: Math.PI, k: 0, sq: 0.5 };
  const tgt = new THREE.Vector3();
  return {
    P, tick(dt, t) {
      st.T -= dt;
      if (st.T < 0) {
        st.mode = st.mode === 'write' ? 'turn' : st.mode === 'turn' ? 'talk' : st.mode === 'talk' ? 'back' : 'write';
        st.T = st.mode === 'write' ? 8 + rnd() * 5 : st.mode === 'talk' ? 4 + rnd() * 3 : 1.1;
      }
      const goal = st.mode === 'write' || st.mode === 'back' ? Math.PI : 0.35;
      const dy = Math.atan2(Math.sin(goal - st.yaw), Math.cos(goal - st.yaw));
      st.yaw += dy * Math.min(1, dt * 2.6); P.root.rotation.y = st.yaw;
      const turning = Math.abs(dy) > 0.08;
      st.k = turning ? st.k + dt * 7 : st.k;
      gait(P, st.k, turning ? 0.35 : 0, dt);
      const w = st.mode === 'write' && !turning;
      if (w) {
        tgt.set(-0.55 + Math.sin(t * 0.5) * 0.3, 1.95 + Math.sin(t * 9) * 0.035 + Math.sin(t * 2.3) * 0.05, 1.78);
        reachTo(P, P.arms[0], tgt);
        P.neck.rotation.x += (-0.22 - P.neck.rotation.x) * Math.min(1, dt * 4);
        st.sq -= dt; if (st.sq < 0) { st.sq = 0.5 + rnd() * 1.2; place.emit && place.emit('marker', P.root.position); }
      } else {
        const A = P.arms[0], B = P.arms[1], talk = st.mode === 'talk';
        A.sh.rotation.x += ((talk ? -0.5 + Math.sin(t * 2.2) * 0.15 : -0.1) - A.sh.rotation.x) * Math.min(1, dt * 5);
        A.el.rotation.x += ((talk ? -1.3 : -0.4) - A.el.rotation.x) * Math.min(1, dt * 5); A.sh.rotation.z = -0.1;
        B.sh.rotation.x += ((talk ? -0.35 + Math.sin(t * 1.7 + 1) * 0.25 : 0) - B.sh.rotation.x) * Math.min(1, dt * 5);
        B.el.rotation.x += ((talk ? -1.0 + Math.sin(t * 2.6) * 0.3 : -0.2) - B.el.rotation.x) * Math.min(1, dt * 5);
        P.neck.rotation.x += ((talk ? Math.sin(t * 1.9) * 0.08 : 0) - P.neck.rotation.x) * Math.min(1, dt * 4);
        P.neck.rotation.y = talk ? Math.sin(t * 0.6) * 0.35 : 0;
      }
    },
  };
}

// a student walking round a closed path (three-space points)
function walker(o, pts, s0, speed, lat, rnd) {
  const P = person(o); const segs = []; let L = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const l = a.distanceTo(b); segs.push({ a, b, l, s: L }); L += l; }
  const st = { s: s0 * L, p: rnd() * 6, yaw: 0, first: true };
  const pos = new THREE.Vector3(), dir = new THREE.Vector3();
  return {
    P, tick(dt) {
      st.s = (st.s + speed * dt) % L;
      let g = segs[0]; for (const q of segs) if (st.s >= q.s) g = q;
      const k = (st.s - g.s) / g.l; pos.lerpVectors(g.a, g.b, k); dir.subVectors(g.b, g.a).normalize();
      // look a little ahead so the corners are rounded
      const ahead = (st.s + 3) % L; let g2 = segs[0]; for (const q of segs) if (ahead >= q.s) g2 = q;
      const d2 = new THREE.Vector3().subVectors(g2.b, g2.a).normalize(); dir.add(d2).normalize();
      P.root.position.set(pos.x + dir.z * lat, 0, pos.z - dir.x * lat);
      const yaw = Math.atan2(dir.x, dir.z);
      st.yaw = st.first ? yaw : st.yaw + Math.atan2(Math.sin(yaw - st.yaw), Math.cos(yaw - st.yaw)) * Math.min(1, dt * 5); st.first = false;
      P.root.rotation.y = st.yaw;
      st.p += speed / (2.3 * P.s) * Math.PI * dt; gait(P, st.p, 1, dt);
      P.neck.rotation.y = Math.sin(st.p * 0.07) * 0.25;
    },
  };
}
// two students standing and talking
function chatter(o, x, y, yaw, rnd) {
  const P = person(o); P.root.position.set(x, 0, -y); P.root.rotation.y = yaw;
  const ph = rnd() * 10;
  return {
    P, tick(dt, t) {
      gait(P, 0, 0, dt);
      const talk = Math.sin(t * 0.4 + ph) > 0;
      const A = P.arms[(Math.floor(t * 0.4 + ph) & 1)];
      A.sh.rotation.x = talk ? -0.45 + Math.sin(t * 2.4 + ph) * 0.18 : -0.05; A.el.rotation.x = talk ? -1.2 + Math.sin(t * 3.1) * 0.25 : -0.25;
      P.neck.rotation.x = talk ? Math.sin(t * 2.0 + ph) * 0.07 : 0.06;
      P.torso.rotation.x = Math.sin(t * 1.5 + ph) * 0.015;
    },
  };
}

// ---- per-place casts
export function createLife({ scene, CM, LOW, isTouch }) {
  const casts = {}; let cur = null;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  // boys study in Wing B, girls in Wing A (the east wing): g = 'b' | 'g'
  const student = (g, extra = {}) => {
    const girl = g === 'g', skin = pick(SKINS);
    return girl ? { s: 0.9, skin, hair: 0x1a100a, girl: true, hijab: pick([0xf4f2ec, 0xf4f2ec, 0xe9e4d8]), top: GREEN, tunic: 'long', tunicColor: GREEN, pants: GREEN, ...extra }
      : { s: 0.92, skin, hair: pick([0x1a100a, 0x22150c, 0x120c08]), top: WHITE, pants: GREEN, tie: true, badge: true, cap: rnd() < 0.55, ...extra };
  };
  const build = {
    classroom(C) {
      const seats = []; for (const y of [9, 15, 21]) for (const x of [-13.5, -6.5, 6.5, 13.5]) seats.push([x, y - 2.4]);
      const use = LOW ? [0, 3, 5, 9] : [0, 1, 3, 4, 6, 7, 9, 10, 11];
      for (const i of use) { const [x, y] = seats[i]; C.add(reader(student('b'), C, x, y - 0.2, Math.PI, 1.8, [2.82, 1.75], rnd)); }      // Wing B classroom: boys
      C.add(teacher(C, 1.2, 29.7, rnd));
    },
    library(C) {
      const seats = [];
      for (const tx of [-1.5, 8.5]) for (const ty of [9, 16.5, 24]) for (const dx of [-1.8, 1.8]) { seats.push([tx + dx, ty - 2.3 - 0.2, Math.PI]); seats.push([tx + dx, ty + 2.3 + 0.2, 0]); }
      const use = LOW ? [0, 7, 14] : [0, 3, 7, 10, 14, 17, 21];
      // boys read at the west tables, girls at the east tables (by the librarian)
      for (const i of use) { const [x, y, yaw] = seats[i]; C.add(reader(student(x < 3.5 ? 'b' : 'g'), C, x, y, yaw, 1.6, [2.96, 1.3], rnd)); }
      C.add(reader({ s: 1, skin: SKINS[1], girl: true, hijab: 0x2e5a47, top: 0x2e5a47, tunic: 'long', tunicColor: 0x2e5a47, pants: 0x2e5a47 }, C, 13.5, 6.6, 0, 1.6, [3.78, 1.05], rnd));
    },
    campus(C) {
      const P = (p) => { const [x, y] = CM(p); return new THREE.Vector3(x, 0, -y); };
      const ring = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; ring.push(P([100 + 11.5 * Math.cos(a), -30 + 11.5 * Math.sin(a)])); }
      // boys on the Wing B (west) side of the plaza, girls on the Wing A (east) side
      const promB = [P([26, -61]), P([90, -61]), P([90, -64.5]), P([26, -64.5])], promG = [P([110, -61]), P([174, -61]), P([174, -64.5]), P([110, -64.5])];
      const sh = !isTouch, S = (g) => student(g, { shadow: sh });
      C.add(walker(S('b'), ring, 0.0, 3.4, 0.8, rnd)); C.add(walker(S('b'), ring, 0.012, 3.4, -0.9, rnd));
      C.add(walker(S('b'), promB, 0.1, 3.6, 0.9, rnd)); C.add(walker(S('b'), promB, 0.11, 3.6, -0.9, rnd));
      C.add(walker(S('g'), promG, 0.3, 3.4, 0.9, rnd)); C.add(walker(S('g'), promG, 0.31, 3.4, -0.9, rnd));
      if (!LOW) { C.add(walker(S('b'), promB, 0.65, 3.2, 0, rnd)); C.add(walker(S('g'), promG, 0.8, 3.3, 0, rnd)); }
      const [ax, ay] = CM([66, -22]), [gx, gy] = CM([134, -22]);
      C.add(chatter(S('b'), ax - 1.4, ay, Math.PI / 2, rnd)); C.add(chatter(S('b'), ax + 1.4, ay, -Math.PI / 2, rnd));
      C.add(chatter(S('g'), gx - 1.4, gy, Math.PI / 2, rnd)); C.add(chatter(S('g'), gx + 1.4, gy, -Math.PI / 2, rnd));
    },
  };
  function cast(place) {
    if (casts[place] !== undefined) return casts[place];
    if (!build[place]) { casts[place] = null; return null; }
    const C = { group: new THREE.Group(), actors: [], emit: null, add(a) { this.actors.push(a); this.group.add(a.P.root); } };
    C.group.name = 'People_' + place; build[place](C); casts[place] = C; return C;
  }
  const api = {
    onEvent: null,
    enter(place) {
      if (cur) scene.remove(cur.group);
      cur = cast(place);
      if (cur) { cur.emit = (n, p) => api.onEvent && api.onEvent(n, p); scene.add(cur.group); }
    },
    update(dt, t) { if (cur) for (const a of cur.actors) a.tick(dt, t); },
    // seated people and the teacher are obstacles for the player (plan coordinates)
    obstacles(place) { return place === 'classroom' ? [[1.2, 29.7, 1.1]] : []; },
  };
  return api;
}
