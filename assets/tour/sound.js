// ILMA Global Academy 3D tour - Phase 9: sound.
// Everything is synthesised live with the Web Audio API (no recordings): wind and birds on the campus, a quiet
// classroom (pages, pencils, the teacher's marker, ceiling fans), a calm, airy masjid with a long natural echo,
// footsteps that change with the floor, and the doors. One volume slider + mute, remembered on this device.
const PROFILE = {
  //            wind  birds  air   hum   fan   murmur  verb (room/hall send)
  campus:    { wind: 0.16, birds: 1.0, air: 0, hum: 0, fan: 0, murmur: 0, room: 0, hall: 0 },
  mosque:    { wind: 0, birds: 0.12, air: 0.09, hum: 0.035, fan: 0, murmur: 0, room: 0, hall: 0.75 },
  lobby:     { wind: 0, birds: 0.08, air: 0, hum: 0.05, fan: 0, murmur: 0.035, room: 0.35, hall: 0 },
  classroom: { wind: 0, birds: 0.05, air: 0, hum: 0.04, fan: 0.06, murmur: 0.025, room: 0.3, hall: 0 },
  library:   { wind: 0, birds: 0.04, air: 0, hum: 0.04, fan: 0, murmur: 0.012, room: 0.25, hall: 0 },
  science:   { wind: 0, birds: 0.04, air: 0, hum: 0.05, fan: 0, murmur: 0.03, room: 0.3, hall: 0 },
  computer:  { wind: 0, birds: 0.03, air: 0, hum: 0.075, fan: 0, murmur: 0.02, room: 0.25, hall: 0 },
  dining:    { wind: 0, birds: 0.05, air: 0, hum: 0.05, fan: 0, murmur: 0.11, room: 0.35, hall: 0 },
  teachers:  { wind: 0, birds: 0.04, air: 0, hum: 0.05, fan: 0, murmur: 0.012, room: 0.25, hall: 0 },
  owner:     { wind: 0, birds: 0.04, air: 0, hum: 0.05, fan: 0, murmur: 0, room: 0.25, hall: 0 },
};
// little room events per place: [name, min gap s, max gap s]
const EVENTS = {
  classroom: [['page', 5, 11], ['pencil', 6, 13], ['chair', 16, 34]],
  library: [['page', 3, 8], ['chair', 20, 40]],
  computer: [['keys', 2.5, 6], ['click', 4, 9]],
  dining: [['clink', 0.7, 2.4], ['chair', 6, 14]],
  science: [['glass', 6, 14], ['page', 9, 18]],
  teachers: [['keys', 7, 15], ['page', 10, 20]],
  owner: [['keys', 9, 18], ['page', 12, 24]],
  lobby: [['far', 6, 14]],
};

export function createSound() {
  let ctx = null, master, comp, dry, roomIn, hallIn, roomOut, hallOut, place = 'campus', started = false;
  let vol = 0.6, muted = false;
  try { const v = parseFloat(localStorage.getItem('ilmaTourVol')); if (v >= 0 && v <= 1) vol = v; muted = localStorage.getItem('ilmaTourMute') === '1'; } catch (e) {}
  const L = {}; const next = {}; const voices = []; let birdT = 1;
  const R = Math.random;

  function noise(sec, kind) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = R() * 2 - 1;
      if (kind === 'pink') { b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2; }
      else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else d[i] = w;
    }
    return b;
  }
  function impulse(sec, decay) {
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  const loop = (buf) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, R() * buf.duration); return s; };
  const filt = (type, f, q = 0.7) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
  const gain = (v = 0) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; };

  function build() {
    master = gain(muted ? 0 : vol * vol); comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
    chain(master, comp, ctx.destination);
    dry = gain(1); dry.connect(master);
    roomIn = gain(0); hallIn = gain(0);
    const rc = ctx.createConvolver(); rc.buffer = impulse(0.9, 3.2); roomOut = gain(0.9); chain(roomIn, rc, roomOut, master);
    const hc = ctx.createConvolver(); hc.buffer = impulse(4.2, 2.4); hallOut = gain(0.8); chain(hallIn, hc, hallOut, master);
    const W = noise(3, 'white'), P = noise(5, 'pink'), Br = noise(5, 'brown');
    L.wind = gain(); L.windF = filt('lowpass', 420); chain(loop(P), L.windF, L.wind, dry);
    L.birds = gain(); L.birds.connect(dry);
    L.air = gain(); chain(loop(P), filt('highpass', 180), filt('lowpass', 1400), L.air); L.air.connect(hallIn); L.air.connect(dry);
    L.hum = gain(); chain(loop(Br), filt('lowpass', 200), L.hum, dry);
    // ceiling fans: soft whoosh pulsing with the blades
    L.fan = gain(); const am = gain(0.7), lfo = ctx.createOscillator(), dep = gain(0.3); lfo.frequency.value = 2.1; chain(lfo, dep); dep.connect(am.gain); lfo.start();
    chain(loop(P), filt('lowpass', 900), am, L.fan, dry);
    // murmur: a few band-passed noise "voices" with syllable-like envelopes, far away in the room
    L.murmur = gain(); L.murmur.connect(roomIn); L.murmur.connect(dry);
    for (let i = 0; i < 4; i++) { const f = filt('bandpass', 400 + R() * 400, 4), e = gain(0); chain(loop(W), f, e, L.murmur); voices.push({ f, e, t: 0 }); }
    L.fx = gain(1); L.fx.connect(dry); L.fxRoom = gain(0); L.fx.connect(L.fxRoom); L.fxRoom.connect(roomIn); L.fxHall = gain(0); L.fx.connect(L.fxHall); L.fxHall.connect(hallIn);
    L.W = W;
  }
  function applyPlace(fast) {
    const p = PROFILE[place] || PROFILE.lobby, t = ctx.currentTime, k = fast ? 0.05 : 0.9;
    for (const n of ['wind', 'birds', 'air', 'hum', 'fan', 'murmur']) L[n].gain.setTargetAtTime(p[n], t, k);
    L.fxRoom.gain.setTargetAtTime(p.room, t, 0.1); L.fxHall.gain.setTargetAtTime(p.hall, t, 0.1);
    roomIn.gain.setTargetAtTime(1, t, 0.1); hallIn.gain.setTargetAtTime(1, t, 0.1);
    for (const k2 in next) delete next[k2];
  }

  // ---- one-shot sounds
  function burst({ type = 'bandpass', f = 1000, q = 1, amp = 0.3, tau = 0.03, at = 0, rate = 1, pan = 0, att = 0.002, dest = L.fx }) {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(); s.buffer = L.W; s.playbackRate.value = rate;
    const fl = filt(type, f, q), g = gain(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + att); g.gain.setTargetAtTime(0, t + att, tau);
    let last = g; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); last = p; }
    chain(s, fl, g); last.connect(dest); s.start(t, R() * 2); s.stop(t + att + tau * 8 + 0.05);
    return fl;
  }
  function tone({ f = 440, f2 = 0, amp = 0.1, tau = 0.05, at = 0, type = 'sine', dur = 0, pan = 0, att = 0.004, dest = L.fx }) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + (dur || tau * 3));
    const g = gain(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + att); g.gain.setTargetAtTime(0, t + att + dur, tau);
    let last = g; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); last = p; }
    chain(o, g); last.connect(dest); o.start(t); o.stop(t + att + dur + tau * 8 + 0.05);
    return o;
  }
  function bird() {
    const pan = R() * 1.6 - 0.8, kind = R(), amp = 0.05 + R() * 0.05, d = L.birds;
    if (kind < 0.45) {                                   // chirps
      const n = 2 + Math.floor(R() * 4), f0 = 2800 + R() * 1600; let at = 0;
      for (let i = 0; i < n; i++) { tone({ f: f0 * (0.95 + R() * 0.1), f2: f0 * (1.2 + R() * 0.2), dur: 0.05, tau: 0.03, amp, at, pan, dest: d }); at += 0.12 + R() * 0.08; }
    } else if (kind < 0.75) {                            // a fast trill
      const n = 8 + Math.floor(R() * 8), f0 = 4600 + R() * 1200;
      for (let i = 0; i < n; i++) tone({ f: f0 - i * 25, f2: f0 - i * 25 - 600, dur: 0.02, tau: 0.012, amp: amp * 0.8, at: i * 0.05, pan, dest: d });
    } else {                                             // a distant koel-like rising call, repeated
      const n = 2 + Math.floor(R() * 2);
      for (let i = 0; i < n; i++) tone({ f: 820 + i * 90, f2: 1250 + i * 120, dur: 0.32, tau: 0.06, amp: amp * 0.55, at: i * 0.75, pan, dest: d });
    }
  }
  const FX = {
    page(pan = R() - 0.5) { const fl = burst({ type: 'bandpass', f: 3200, q: 0.6, amp: 0.045, tau: 0.12, att: 0.06, pan }); fl.frequency.setTargetAtTime(1800, ctx.currentTime + 0.1, 0.1); },
    pencil() { const pan = R() - 0.5, n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) burst({ type: 'highpass', f: 2600, amp: 0.03, tau: 0.008, at: i * (0.09 + R() * 0.07), pan }); },
    chair() { const fl = burst({ type: 'bandpass', f: 500, q: 6, amp: 0.035, tau: 0.12, att: 0.08, pan: R() - 0.5, rate: 0.6 }); fl.frequency.setTargetAtTime(900, ctx.currentTime, 0.15); },
    marker() { const o = tone({ f: 1700 + R() * 700, f2: 2100 + R() * 600, dur: 0.12 + R() * 0.2, tau: 0.03, amp: 0.012, type: 'triangle', pan: 0.15 }); void o; },
    keys() { const n = 5 + Math.floor(R() * 10), pan = R() - 0.5; let at = 0; for (let i = 0; i < n; i++) { burst({ type: 'highpass', f: 2200, amp: 0.025, tau: 0.006, at, pan }); at += 0.07 + R() * 0.1; } },
    ding() { for (const [f, at] of [[1318.5, 0], [1046.5, 0.34]]) for (const r of [1, 2.01, 3.03]) tone({ f: f * r, amp: 0.06 / (r * r), tau: 0.9 / r, at }); },
    lift() { burst({ type: 'lowpass', f: 200, amp: 0.06, tau: 1.6, att: 0.6, rate: 0.5 }); tone({ f: 62, amp: 0.04, tau: 1.4, att: 0.5, dur: 2.6 }); },
    click() { burst({ type: 'highpass', f: 3000, amp: 0.03, tau: 0.004 }); burst({ type: 'highpass', f: 3000, amp: 0.025, tau: 0.004, at: 0.09 }); },
    clink() { const pan = R() * 1.4 - 0.7, a = 0.012 + R() * 0.015, f = 2600 + R() * 1800; for (const r of [1, 1.52, 2.31]) tone({ f: f * r, amp: a / r, tau: 0.18, pan }); },
    glass() { const f = 3200 + R() * 1500; for (const r of [1, 2.76]) tone({ f: f * r, amp: 0.012 / r, tau: 0.35, pan: R() - 0.5 }); },
    far() { const pan = R() * 1.6 - 0.8; for (let i = 0; i < 4; i++) burst({ type: 'bandpass', f: 900, q: 1.2, amp: 0.012, tau: 0.03, at: i * 0.52, pan }); },
  };
  // footsteps by floor
  function step(surface, run) {
    const a = (run ? 1.35 : 1) * (0.9 + R() * 0.2), r = 0.85 + R() * 0.3;
    if (surface === 'grass') { burst({ type: 'bandpass', f: 2400 * r, q: 0.8, amp: 0.11 * a, tau: 0.05, att: 0.012 }); burst({ type: 'highpass', f: 4000, amp: 0.05 * a, tau: 0.03, at: 0.02 }); }
    else if (surface === 'carpet') { burst({ type: 'lowpass', f: 380 * r, amp: 0.2 * a, tau: 0.04, att: 0.006 }); }
    else if (surface === 'wood') { burst({ type: 'bandpass', f: 750 * r, q: 1.4, amp: 0.16 * a, tau: 0.03 }); tone({ f: 140 * r, amp: 0.1 * a, tau: 0.035 }); }
    else if (surface === 'marble') { burst({ type: 'bandpass', f: 2700 * r, q: 3, amp: 0.1 * a, tau: 0.022 }); tone({ f: 105 * r, amp: 0.12 * a, tau: 0.025 }); }
    else if (surface === 'stone') { burst({ type: 'bandpass', f: 1500 * r, q: 1.1, amp: 0.13 * a, tau: 0.02 }); burst({ type: 'highpass', f: 5000, amp: 0.03 * a, tau: 0.02, at: 0.01 }); tone({ f: 85 * r, amp: 0.12 * a, tau: 0.03 }); }
    else { burst({ type: 'bandpass', f: 2200 * r, q: 1.8, amp: 0.1 * a, tau: 0.014 }); tone({ f: 115 * r, amp: 0.1 * a, tau: 0.025 }); }   // tile
  }
  // doors: latch click + air for a swing door, a soft motor + air for a sliding door; then the close behind you
  function door(kind) {
    if (kind === 'slide') {
      const o = tone({ f: 92, amp: 0.05, tau: 0.12, dur: 0.75, type: 'sawtooth', att: 0.1 }); void o;
      const fl = burst({ type: 'bandpass', f: 900, q: 0.8, amp: 0.07, tau: 0.25, att: 0.3 }); fl.frequency.setTargetAtTime(2200, ctx.currentTime, 0.35);
      tone({ f: 70, amp: 0.12, tau: 0.05, at: 0.82 });
      burst({ type: 'bandpass', f: 1200, q: 0.8, amp: 0.05, tau: 0.2, att: 0.25, at: 1.55 }); tone({ f: 75, amp: 0.1, tau: 0.05, at: 2.0 });
    } else {
      burst({ type: 'highpass', f: 3500, amp: 0.09, tau: 0.006 }); tone({ f: 2100, amp: 0.035, tau: 0.02 });
      const fl = burst({ type: 'bandpass', f: 350, q: 0.7, amp: 0.13, tau: 0.3, att: 0.35 }); fl.frequency.setTargetAtTime(1300, ctx.currentTime + 0.05, 0.3);
      tone({ f: 62, amp: 0.2, tau: 0.08, at: 1.75 }); burst({ type: 'lowpass', f: 300, amp: 0.15, tau: 0.05, at: 1.75 });
      burst({ type: 'highpass', f: 3500, amp: 0.07, tau: 0.006, at: 1.82 });
    }
  }

  // Phase 29: drone propeller hum (two slightly detuned saws and an octave, low-passed); pitch follows the speed
  let dr = null;
  function droneHum(on, sp) {
    if (!dr) {
      const o = [ctx.createOscillator(), ctx.createOscillator(), ctx.createOscillator()]; o[0].type = o[1].type = 'sawtooth'; o[2].type = 'triangle';
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 800; f.Q.value = 0.8; const g = ctx.createGain(); g.gain.value = 0;
      const am = ctx.createOscillator(), amg = ctx.createGain(); am.frequency.value = 31; amg.gain.value = 0.012; am.connect(amg); amg.connect(g.gain);   // blade flutter
      o.forEach((x) => { x.connect(f); x.start(); }); am.start(); f.connect(g); g.connect(master); dr = { o, f, g };
    }
    const t = ctx.currentTime, b = 112 + sp * 2.4;
    dr.o[0].frequency.setTargetAtTime(b, t, 0.2); dr.o[1].frequency.setTargetAtTime(b * 1.013 + 2.5, t, 0.2); dr.o[2].frequency.setTargetAtTime(b * 2.01, t, 0.2);
    dr.f.frequency.setTargetAtTime(650 + sp * 28, t, 0.25); dr.g.gain.setTargetAtTime(on ? 0.045 : 0, t, on ? 0.35 : 0.25);
  }
  const api = {
    get volume() { return vol; }, get muted() { return muted; },
    start() {
      if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); build(); applyPlace(true); }
      started = true; if (ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    setPlace(p) { place = p; if (ctx) applyPlace(false); },
    setVolume(v) { vol = Math.max(0, Math.min(1, v)); if (vol > 0) muted = false; save(); },
    setMuted(m) { muted = m; save(); },
    step(surface, run) { if (ctx && started && !muted) step(surface, run); },
    door(kind) { if (ctx && started && !muted) door(kind); },
    event(name) { if (ctx && started && !muted && FX[name]) FX[name](); },
    drone(on, sp = 0) { if (ctx && started && (on || dr)) droneHum(on && !muted, sp); },
    tick(dt) {
      if (!ctx || !started || ctx.state !== 'running') return;
      const t = ctx.currentTime, p = PROFILE[place] || PROFILE.lobby;
      if (p.wind) { L.windF.frequency.setTargetAtTime(330 + 260 * (0.5 + 0.5 * Math.sin(t * 0.13) * Math.sin(t * 0.071 + 1)), t, 0.5); }
      if (p.birds) { birdT -= dt; if (birdT < 0) { bird(); birdT = (place === 'campus' ? 1.2 : 4) + R() * (place === 'campus' ? 4.5 : 9); } }
      if (p.murmur) for (const v of voices) if (t > v.t) {
        const talk = R() < 0.72, d = talk ? 0.09 + R() * 0.2 : 0.4 + R() * 1.4;
        v.e.gain.setTargetAtTime(talk ? 0.5 + R() * 0.8 : 0, t, 0.025); v.f.frequency.setTargetAtTime(380 + R() * 520, t, 0.03); v.t = t + d;
      }
      for (const [n, a, b] of EVENTS[place] || []) { if (next[n] === undefined) next[n] = t + a + R() * (b - a); else if (t > next[n]) { FX[n](); next[n] = t + a + R() * (b - a); } }
    },
    suspend() { if (ctx && ctx.state === 'running') ctx.suspend(); },
    resume() { if (ctx && started && ctx.state !== 'running') ctx.resume().catch(() => {}); },
  };
  function save() {
    if (master) master.gain.setTargetAtTime(muted ? 0 : vol * vol, ctx.currentTime, 0.05);
    try { localStorage.setItem('ilmaTourVol', String(vol)); localStorage.setItem('ilmaTourMute', muted ? '1' : '0'); } catch (e) {}
  }
  return api;
}
