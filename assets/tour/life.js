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
  if (o.toon) return toonFace(skin, hair, o);
  if (o.detail) return realFace(skin, hair, o);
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

// natural, friendly student face: almond eyes with lids and lashes, soft nose and cheek shading, shaped lips
function realFace(skin, hair, o) {
  const key = 'real|' + skin + '|' + hair + '|' + (o.hijab ? 1 : 0) + (o.girl ? 1 : 0);
  if (FACEMAT.has(key)) return FACEMAT.get(key);
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const cx = W * 0.25, cy = H * 0.5;
  g.fillStyle = hex(skin); g.fillRect(0, 0, W, H);
  let gr = g.createRadialGradient(cx, cy + 10, 40, cx, cy + 10, 330); gr.addColorStop(0, 'rgba(255,236,220,.16)'); gr.addColorStop(0.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(80,40,18,.24)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const soft = (x, y, rx, ry, col) => { const q = g.createRadialGradient(x, y, 0, x, y, 1); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(x, y); g.scale(rx, ry); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore(); };
  soft(cx - 64, cy + 46, 34, 22, 'rgba(230,120,110,.20)'); soft(cx + 64, cy + 46, 34, 22, 'rgba(230,120,110,.20)');          // cheeks
  soft(cx - 60, cy + 10, 38, 20, 'rgba(110,55,35,.15)'); soft(cx + 60, cy + 10, 38, 20, 'rgba(110,55,35,.15)');               // eye sockets
  soft(cx - 18, cy + 32, 11, 40, 'rgba(110,55,35,.18)'); soft(cx + 18, cy + 32, 9, 36, 'rgba(110,55,35,.08)'); soft(cx, cy + 30, 9, 36, 'rgba(255,240,225,.16)');             // nose side + bridge light
  if (!o.hijab) {
    g.fillStyle = hex(hair); g.fillRect(0, 0, W, H * 0.29);
    g.beginPath(); g.moveTo(cx - 150, H * 0.29); g.quadraticCurveTo(cx - 60, H * 0.36, cx + 20, H * 0.33); g.quadraticCurveTo(cx + 100, H * 0.3, cx + 150, H * 0.31); g.lineTo(cx + 150, 0); g.lineTo(cx - 150, 0); g.fill();
    g.fillRect(W * 0.47, 0, W * 0.55, H * 0.57); g.fillRect(0, 0, W * 0.03, H * 0.57);
  }
  for (const sd of [-1, 1]) {
    const ex = cx + sd * 64, ey = cy + 4, E = 1.75;
    g.save(); g.translate(ex, ey); g.scale(sd * E, E); g.translate(-ex, -ey);                                                                                 // mirror: outer corner outward
    g.beginPath(); g.moveTo(ex - 20, ey + 1); g.quadraticCurveTo(ex - 3, ey - 13, ex + 20, ey - 1); g.quadraticCurveTo(ex + 2, ey + 10, ex - 20, ey + 1); g.closePath();
    g.save(); g.fillStyle = '#f6f1ea'; g.fill(); g.clip();
    const ir = g.createRadialGradient(ex, ey - 1, 1, ex, ey - 1, 9); ir.addColorStop(0, '#2a170c'); ir.addColorStop(0.45, '#5b3620'); ir.addColorStop(1, '#24140b');
    g.fillStyle = ir; g.beginPath(); g.arc(ex, ey - 1, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#0e0805'; g.beginPath(); g.arc(ex, ey - 1, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(60,30,15,.25)'; g.fillRect(ex - 22, ey - 14, 44, 6); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 3, ey - 4.5, 2.4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#1c100a'; g.lineWidth = o.girl ? 3.6 : 2.8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ex - 21, ey + 1); g.quadraticCurveTo(ex - 3, ey - 14, ex + 21, ey - 1); g.stroke();                       // upper lid
    if (o.girl) for (let k = 0; k < 5; k++) { const lx = ex - 12 + k * 7 + sd * 4, ly = ey - 9 + Math.abs(k - 2.4) * 1.6; g.lineWidth = 1.2; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + 1.5, ly - 3.2); g.stroke(); }
    g.strokeStyle = 'rgba(90,45,25,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(ex - 16, ey + 4); g.quadraticCurveTo(ex, ey + 9, ex + 17, ey + 1); g.stroke();   // lower lid
    g.strokeStyle = 'rgba(110,55,30,.32)'; g.beginPath(); g.moveTo(ex - 17, ey - 9); g.quadraticCurveTo(ex - 2, ey - 20, ex + 18, ey - 7); g.stroke();             // crease
    g.strokeStyle = o.hijab ? '#2a1a10' : hex(hair); g.lineWidth = o.girl ? 4.5 : 6.5;                                                                        // brow
    g.beginPath(); g.moveTo(ex - 22, ey - 22); g.quadraticCurveTo(ex + 4, ey - 31, ex + 24, ey - 22); g.stroke();
    g.restore();
  }
  g.strokeStyle = 'rgba(105,50,30,.5)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(cx - 16, cy + 52); g.quadraticCurveTo(cx, cy + 61, cx + 16, cy + 52); g.stroke();   // nose tip
  g.fillStyle = 'rgba(95,45,25,.45)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * 10, cy + 55, 5.5, 3, sd * 0.3, 0, Math.PI * 2); g.fill(); }
  const ly = cy + 88; g.save(); g.translate(cx, ly); g.scale(1.7, 1.6); g.translate(-cx, -ly);                                                                                                                                       // lips
  g.fillStyle = o.girl ? '#b4545a' : '#a65a52'; g.beginPath(); g.moveTo(cx - 22, ly); g.quadraticCurveTo(cx - 9, ly - 9, cx, ly - 4); g.quadraticCurveTo(cx + 9, ly - 9, cx + 22, ly); g.quadraticCurveTo(cx, ly + 2, cx - 22, ly); g.fill();
  g.fillStyle = o.girl ? '#c8686c' : '#b9695f'; g.beginPath(); g.moveTo(cx - 20, ly + 1); g.quadraticCurveTo(cx, ly + 16, cx + 20, ly + 1); g.quadraticCurveTo(cx, ly + 3, cx - 20, ly + 1); g.fill();
  g.strokeStyle = 'rgba(80,25,20,.6)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(cx - 22, ly); g.quadraticCurveTo(cx, ly + 4, cx + 22, ly); g.stroke();
  g.restore(); soft(cx, ly + 8, 9, 3, 'rgba(255,230,225,.35)'); soft(cx, ly + 34, 26, 10, 'rgba(110,55,30,.10)');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }); FACEMAT.set(key, m); return m;
}

// cartoon student face (big dark eyes with a sparkle, short brows, small smile, rosy cheeks)
function toonFace(skin, hair, o) {
  const key = 'toon|' + skin + '|' + hair + '|' + (o.hijab ? 1 : 0);
  if (FACEMAT.has(key)) return FACEMAT.get(key);
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = hex(skin); g.fillRect(0, 0, W, H);
  const cx = W * 0.25, cy = H * 0.5;
  const sh = g.createRadialGradient(cx, cy + 6, 20, cx, cy + 6, 160); sh.addColorStop(0, 'rgba(255,245,235,.12)'); sh.addColorStop(1, 'rgba(90,45,20,.16)');
  g.fillStyle = sh; g.fillRect(0, 0, W, H);
  if (!o.hijab) { g.fillStyle = hex(hair); g.fillRect(0, 0, W, H * 0.33); g.fillRect(W * 0.42, 0, W * 0.6, H * 0.58); g.fillRect(0, 0, W * 0.08, H * 0.58); }
  g.fillStyle = 'rgba(240,120,120,.3)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 44, cy + 30, 13, 7, 0, 0, Math.PI * 2); g.fill(); }
  for (const s of [-1, 1]) {
    const ex = cx + s * 30, ey = cy + 8;
    g.fillStyle = '#fbf8f4'; g.beginPath(); g.ellipse(ex, ey, 12.5, 15, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#21140c'; g.beginPath(); g.ellipse(ex + s * 0.5, ey + 1.5, 10.5, 13.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5b3621'; g.beginPath(); g.ellipse(ex + s * 0.5, ey + 5, 7.5, 7.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#120a06'; g.beginPath(); g.ellipse(ex + s * 0.5, ey + 3, 4.5, 5.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 3.5, ey - 4.5, 3.8, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(ex + 3.5, ey + 6, 1.7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#120a06'; g.lineWidth = 3; g.beginPath(); g.ellipse(ex, ey + 1, 12, 14.5, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(ex - 10, ey - 23); g.quadraticCurveTo(ex, ey - 28, ex + 10, ey - 24); g.stroke();
  }
  g.strokeStyle = 'rgba(150,80,50,.55)'; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy + 22, 3.5, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.fillStyle = '#a8343c'; g.beginPath(); g.moveTo(cx - 13, cy + 31); g.quadraticCurveTo(cx, cy + 47, cx + 13, cy + 31); g.quadraticCurveTo(cx, cy + 35, cx - 13, cy + 31); g.fill();
  g.fillStyle = '#e57f86'; g.beginPath(); g.ellipse(cx, cy + 40, 5, 2.4, 0, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }); FACEMAT.set(key, m); return m;
}

// ---- a jointed person: hips -> thighs/knees/ankles, torso -> shoulders/elbows, neck -> head
export function person(o = {}) {
  const s = o.s ?? 0.92, skin = o.skin ?? SKINS[0], hair = o.hair ?? 0x1d120b, D = o.toon || o.detail;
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
    const thigh = G(hips, sd * 0.2, -0.05, 0), knee = G(thigh, 0, -1.3, 0), ankle = G(knee, 0, -1.25, 0);
    if (o.shorts) {                                     // half pant: shorts to above the knee, bare knees, white socks
      add(cyl(0.27, 0.25, 0.8, 14), pants, thigh, 0, -0.36, 0);
      add(cap(0.16, 0.96), skinM, thigh, 0, -0.65, 0); add(cap(0.145, 0.97), skinM, knee, 0, -0.62, 0);
      add(cyl(0.16, 0.155, 0.62, 12), mat(0xf6f6f3, 0.85), knee, 0, -0.94, 0);
    } else { add(cap(o.toon ? 0.2 : D ? 0.18 : 0.17, 0.96), pants, thigh, 0, -0.65, 0); add(cap(o.toon ? 0.18 : D ? 0.15 : 0.14, 0.97), pants, knee, 0, -0.62, 0); }
    add(D ? cap(0.15, 0.34) : box(0.3, 0.16, 0.62), shoe, ankle, 0, -0.07, 0.13).rotation.x = D ? Math.PI / 2 : 0;
    if (D) { add(box(0.34, 0.05, 0.68), mat(0xe8e4dc, 0.8), ankle, 0, -0.165, 0.13); }
    legs.push({ thigh, knee, ankle, sd });
  }
  let tunic = null;
  if (o.tunic === 'full') { tunic = add(cyl(0.46, 0.82, 2.62, 24), mat(o.tunicColor ?? o.top ?? WHITE, 0.85), hips, 0, -1.17, 0); tunic.scale.z = 0.8; }   // burkha to the ankles
  else if (o.tunic === 'knee') { tunic = add(cyl(0.46, 0.66, 1.55, 22), mat(o.tunicColor ?? o.top ?? WHITE, 0.85), hips, 0, -0.62, 0); tunic.scale.z = 0.78; }  // half burkha
  else if (o.tunic) { tunic = add(cyl(0.45, o.tunic === 'long' ? 0.64 : 0.55, 1.3, 20), mat(o.tunicColor ?? o.top ?? WHITE, 0.82), hips, 0, -0.5, 0); tunic.scale.z = 0.74; }
  const torso = G(hips, 0, 0.1, 0);
  add(cap(0.4, 1.0), top, torso, 0, 0.85, 0).scale.set(o.toon ? 1.22 : D ? 1.14 : 1.1, 1, o.toon ? 0.78 : D ? 0.72 : 0.68);
  if (D && o.tie) {                               // shirt details: placket with buttons, chest pocket with the gold ILMA badge
    add(box(0.26, 0.28, 0.02), mat(0xf3f2ee, 0.85), torso, 0.25, 1.12, 0.3).rotation.y = 0.35;
    add(box(0.12, 0.14, 0.025), mat(0xd9b062, 0.35, 0.7), torso, 0.25, 1.17, 0.315).rotation.y = 0.35;
  }
  if (o.tie) {
    const tm = mat(o.tieColor ?? GREEN, 0.55), zf = o.toon ? 0.03 : D ? 0.015 : 0;
    add(box(0.17, 0.16, 0.08), tm, torso, 0, 1.55, 0.26 + zf).rotation.x = -0.3;
    const bl = add(geo('tieB', () => { const g = new THREE.CylinderGeometry(0.13, 0.05, 0.9, 4); g.rotateY(Math.PI / 4); g.scale(1, 1, 0.22); return g; }), tm, torso, 0, 1.03, 0.3 + zf); bl.rotation.x = -0.06; bl.rotation.z = Math.PI;
    add(cyl(0.21, 0.27, 0.14, 14), top, torso, 0, 1.7, 0);
    for (const sd of [-1, 1]) { const cp = add(box(0.2, 0.05, 0.16), top, torso, sd * 0.12, 1.66, 0.2); cp.rotation.set(0.5, 0, -sd * 0.55); }   // collar points
    if (D) add(cyl(0.425, 0.425, 0.09, 20), mat(0x141416, 0.5), torso, 0, 0.12, 0).scale.set(1.08, 1, 0.7);              // belt
  }
  if (o.badge) add(box(0.16, 0.18, 0.02), mat(0xd9b062, 0.35, 0.7), torso, 0.2, 1.38, 0.27);
  const arms = [];
  for (const sd of [-1, 1]) {
    const sh = G(torso, sd * (o.toon ? 0.56 : D ? 0.53 : 0.52), 1.52, 0); add(sph(o.toon ? 0.19 : D ? 0.165 : 0.15, 12, 8), top, sh);
    const el = G(sh, 0, -0.98, 0);
    if (o.sleeve === 'short') { const k = o.toon ? 1 : 0.85; add(cyl(0.2 * k, 0.23 * k, 0.6, 14), top, sh, 0, -0.27, 0); add(cap(0.125 * k, 0.74), skinM, sh, 0, -0.49, 0); add(cap(0.115 * k, 0.66), skinM, el, 0, -0.43, 0); }
    else { add(cap(o.toon ? 0.15 : D ? 0.13 : 0.12, 0.74), top, sh, 0, -0.49, 0); add(cap(o.toon ? 0.13 : D ? 0.11 : 0.1, 0.66), top, el, 0, -0.43, 0); }
    add(sph(o.toon ? 0.14 : D ? 0.115 : 0.11, 10, 8), skinM, el, 0, -0.9, 0.02);
    arms.push({ sh, el, sd });
  }
  const neck = G(torso, 0, 1.72, 0); add(cyl(0.13, 0.15, 0.32, 10), skinM, neck, 0, 0.1, 0);
  const head = G(neck, 0, 0.25, 0); if (o.toon) { head.scale.setScalar(1.62); head.position.y = 0.1; } else if (o.headK) head.scale.setScalar(o.headK);
  const face = add(sph(0.42, 28, 18), faceMat(skin, hair, o), head, 0, 0.38, 0); face.scale.set(0.92, 1.08, 0.98);
  if (o.cap) { const c = add(cyl(0.36, 0.39, 0.2, 24), mat(0xf7f5ef, 0.9), head, 0, 0.7, -0.03); c.rotation.x = -0.12; }
  else if (!o.hijab) {
    const hm = mat(hair, 0.9);
    add(geo('hairB', () => new THREE.SphereGeometry(0.44, 20, 10, Math.PI + 0.3, Math.PI - 0.6, 0, 0.62 * Math.PI)), hm, head, 0, 0.38, -0.01).scale.set(0.93, 1.09, 0.99);
    add(geo('hairT', () => new THREE.SphereGeometry(0.445, 20, 6, 0, Math.PI * 2, 0, 0.3 * Math.PI)), hm, head, 0, 0.39, 0).scale.set(0.93, 1.09, 0.99);
    if (o.detail && !o.toon) {                         // natural short haircut: fuller crown, soft side-swept fringe
      const hr = add(geo('hairR', () => new THREE.SphereGeometry(0.452, 32, 14, 0, Math.PI * 2, 0, 0.38 * Math.PI)), hm, head, 0, 0.4, -0.01); hr.scale.set(0.97, 1.12, 1.02); hr.rotation.set(0.12, 0, -0.04);
      for (const sd of [-1, 1]) { const e = add(sph(0.09, 12, 10), skinM, head, sd * 0.385, 0.35, 0.0); e.scale.set(0.45, 1, 0.8); }     // ears
    }
    if (o.toon) {                                       // a full, slightly messy cartoon haircut with a swept fringe
      add(geo('hairV', () => new THREE.SphereGeometry(0.47, 24, 12, 0, Math.PI * 2, 0, 0.42 * Math.PI)), hm, head, 0, 0.4, -0.03).scale.set(1, 1.08, 1.02);
      // swept fringe: soft tufts sitting on the hairline, pointing forward-down and to one side
      const tufts = [[-0.24, 0.66, 0.3, -0.5], [-0.09, 0.7, 0.34, -0.3], [0.07, 0.7, 0.35, -0.15], [0.21, 0.67, 0.31, 0.1], [0.32, 0.6, 0.22, 0.35], [-0.34, 0.6, 0.2, -0.7], [0.0, 0.8, 0.22, -0.2]];
      for (const [x, y, z, rz] of tufts) { const t = add(geo('tuft', () => new THREE.ConeGeometry(0.12, 0.34, 10)), hm, head, x, y, z); t.rotation.set(2.25, 0, rz); t.scale.set(1, 1, 0.7); }
      for (const sd of [-1, 1]) add(sph(0.08, 10, 8), skinM, head, sd * 0.38, 0.35, 0.02).scale.set(0.6, 1, 0.9);   // ears
    }
  }
  if (o.hijab) {
    const hm = mat(o.hijab, 0.9);
    add(sph(0.48, 24, 16), hm, head, 0, 0.38, -0.13).scale.set(0.98, 1.1, 1.0);
    add(cyl(0.3, 0.6, 0.8, 20), hm, torso, 0, 1.56, -0.03).scale.z = 0.78;
    if (o.niqab) {                                      // face veil: only a narrow opening for the eyes
      const nm = mat(o.niqab, 0.92);
      add(geo('niqT', () => new THREE.SphereGeometry(0.437, 28, 10, 0, Math.PI * 2, 0, 0.445 * Math.PI)), nm, head, 0, 0.38, 0.005).scale.set(0.93, 1.09, 1.0);
      add(geo('niqB', () => new THREE.SphereGeometry(0.437, 28, 12, 0, Math.PI * 2, 0.535 * Math.PI, 0.465 * Math.PI)), nm, head, 0, 0.38, 0.005).scale.set(0.93, 1.09, 1.0);
      const fl = add(geo('niqF', () => new THREE.CylinderGeometry(0.3, 0.42, 0.62, 20, 1, true, -Math.PI / 2, Math.PI)), nm, head, 0, -0.02, 0.06); fl.scale.z = 0.85;
    }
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

// ---- the four school uniforms
//  jb  junior boy:  white short-sleeve shirt, red tie, black half pant, white socks, black shoes
//  sb  senior boy:  white shirt, red tie, black full pant, black shoes
//  jg  junior girl: white half burkha (to the knee) + white hijab, black pant below
//  sg  senior girl: full white burkha to the ankles, white hijab and niqab (face covered)
export function uniform(k, skin = SKINS[1], extra = {}) {
  const base = { detail: true, skin, hair: 0x141010, shoe: 0x17171a, ...extra };
  if (k === 'jb') return { ...base, s: 0.78, headK: 1.12, top: 0xfbfbf8, pants: 0x1c1c20, tie: true, tieColor: 0xa8232d, shorts: true, sleeve: 'short', ...extra };
  if (k === 'sb') return { ...base, s: 0.96, top: 0xfbfbf8, pants: 0x1c1c20, tie: true, tieColor: 0xa8232d, sleeve: 'short', ...extra };
  if (k === 'jg') return { ...base, s: 0.8, headK: 1.1, girl: true, hijab: 0xfbfbf8, top: 0xfbfbf8, tunic: 'knee', tunicColor: 0xfbfbf8, pants: 0x1c1c20, ...extra };
  return { ...base, s: 0.95, girl: true, hijab: 0xfbfbf8, niqab: 0xfbfbf8, top: 0xfbfbf8, tunic: 'full', tunicColor: 0xfbfbf8, pants: 0xf4f4f0, ...extra };
}

// ---- per-place casts
export function createLife({ scene, CM, LOW, isTouch }) {
  const casts = {}; let cur = null;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  // boys study in Wing B, girls in Wing A (the east wing). 'b' / 'g' = a junior or senior at random
  const student = (g, extra = {}) => {
    const k = g === 'b' ? (rnd() < 0.5 ? 'jb' : 'sb') : g === 'g' ? (rnd() < 0.5 ? 'jg' : 'sg') : g;
    return uniform(k, pick(SKINS), extra);
  };
  const build = {
    classroom(C) {
      const seats = []; for (const y of [9, 15, 21]) for (const x of [-13.5, -6.5, 6.5, 13.5]) seats.push([x, y - 2.4]);
      const use = LOW ? [0, 3, 5, 9] : [0, 1, 3, 4, 6, 7, 9, 10, 11];
      for (const i of use) { const [x, y] = seats[i]; C.add(reader(student('sb'), C, x, y - 0.2, Math.PI, 1.8, [2.82, 1.75], rnd)); }      // Wing B classroom: senior boys
      C.add(teacher(C, 1.2, 29.7, rnd));
    },
    library(C) {
      const seats = [];
      for (const tx of [-1.5, 8.5]) for (const ty of [9, 16.5, 24]) for (const dx of [-1.8, 1.8]) { seats.push([tx + dx, ty - 2.3 - 0.2, Math.PI]); seats.push([tx + dx, ty + 2.3 + 0.2, 0]); }
      const use = LOW ? [0, 7, 14] : [0, 3, 7, 10, 14, 17, 21];
      // boys read at the west tables, girls at the east tables (by the librarian)
      for (const i of use) { const [x, y, yaw] = seats[i]; C.add(reader(student(x < 3.5 ? 'sb' : 'sg'), C, x, y, yaw, 1.6, [2.96, 1.3], rnd)); }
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
