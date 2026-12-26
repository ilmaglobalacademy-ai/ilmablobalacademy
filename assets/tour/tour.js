// ILMA Global Academy - 3D virtual tour (concept visualisation of the planned campus).
// Units: 1 unit = 1 foot. Models are exported from Blender (Z up) to glTF (Y up):
// Blender (x, y, z)  ->  three.js (x, z, -y).  All plan coordinates below are written in Blender (x, y).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { createLife } from './life.js?v=20261220p9f';
import { createSound } from './sound.js?v=20261222p29';
import { createChat } from './chat.js?v=20261220c1';

const $ = (s) => document.querySelector(s);
const canvas = $('#view');
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (isTouch) document.body.classList.add('touch');

// ------------------------------------------------------------------ renderer / scene
// quality: high (desktop: AO + bloom + soft shadows), low (phones: bloom only). Override with ?q=low|high
// quality: high (AO + bloom + 2K soft shadows), medium (bloom + soft shadows), low (plain shadows, no post effects).
// Auto picks by device; the choice in the Quality menu is remembered. Override with ?q=low|medium|high
const QLEVELS = ['low', 'medium', 'high', 'ultra'];
function autoQuality() {
  const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
  if (isTouch) return cores >= 8 && mem >= 6 ? 'medium' : 'low';
  return cores <= 4 || mem <= 4 ? 'medium' : cores >= 8 && mem >= 8 ? 'ultra' : 'high';
}
let savedQ = null; try { savedQ = localStorage.getItem('ilmaTourQ'); } catch (e) {}
const urlQ = new URLSearchParams(location.search).get('q');
const QPICK = QLEVELS.includes(urlQ) ? urlQ : QLEVELS.includes(savedQ) ? savedQ : 'auto';
const Q = QPICK === 'auto' ? autoQuality() : QPICK;
const ULTRA = Q === 'ultra', HIGH = Q === 'high' || ULTRA, LOW = Q === 'low';
// Phase 43: a "lite" step under Low for weak phones (old Mali / Adreno 5xx / PowerVR GPUs, 3 GB memory or 4 cores):
// 1x resolution, no shadows, fewer far woods, leafy trees drawn in full only close by. ?vlow forces it.
function weakGPU() {
  try { const c = document.createElement('canvas'), gl = c.getContext('webgl'); if (!gl) return true;
    const e = gl.getExtension('WEBGL_debug_renderer_info'), r = e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
    const lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext();
    return /Mali-(4\d\d|T\d+|G31|G51|G52|G57)|Adreno \(TM\) ([2-5]\d\d|60\d|61\d)|PowerVR|SGX|GE8\d{3}|IMG |Intel\(R\) HD Graphics( [2-5]\d{3})?$/i.test(r);
  } catch (e) { return false; }
}
const VLOW = new URLSearchParams(location.search).has('vlow') || (LOW && isTouch && ((navigator.deviceMemory || 4) <= 3 || (navigator.hardwareConcurrency || 4) <= 4 || weakGPU()));
let LODK = VLOW ? 0.6 : 1;   // scales the near/far switch distance of leafy trees; the adaptive loop can lower it
// Phase 24: HD graphics pack: 2K interior materials (marble, walls, oak, fabrics …), downloaded once before the tour
// starts and then served from the browser cache. High and Ultra always use it; Medium on phones with 6 GB+ memory.
const HDTEX = HIGH || (Q === 'medium' && (navigator.deviceMemory || 4) >= 6);
const HDSET = new Set(['ceil', 'fabric', 'leather', 'marble', 'oak', 'velvet', 'wall'].flatMap((n) => ['diff', 'nor', 'rough'].map((k) => 'in_' + n + '_' + k)));
// Phase 28: the campus lawns and roads get 2K maps too (same Poly Haven CC0 sets as the 1K ones: leafy_grass, asphalt_02)
for (const n of ['grass_diff', 'grass_nor', 'grass_rough', 'asphalt_diff']) HDSET.add(n);
const QSET = {
  low: { pr: isTouch && !VLOW ? 1.25 : 1, shadow: 2048, shadowType: THREE.PCFShadowMap, bloom: false, smaa: isTouch },   // phones: keep edges clean (cheap at this resolution)
  medium: { pr: isTouch ? 1.5 : 1.25, shadow: 2048, shadowType: THREE.PCFSoftShadowMap, bloom: true, smaa: true },
  high: { pr: 1.5, shadow: 4096, shadowType: THREE.PCFSoftShadowMap, bloom: true, smaa: true },
  ultra: { pr: 2, shadow: 4096, shadowType: THREE.PCFSoftShadowMap, bloom: true, smaa: true },
}[Q];
// Phase 31: Low draws straight to the screen (no post chain, so no SMAA): the GPU's own 4x edge smoothing keeps edges clean
const renderer = new THREE.WebGLRenderer({ canvas, antialias: LOW, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, QSET.pr));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = QSET.shadowType;
renderer.info.autoReset = false;   // count a whole frame (all post passes), reset in frame()
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.3, 4000);
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;
// Phase 26: clear blue midday sky with soft clouds (Poly Haven 'Kloofendal 48d Partly Cloudy Pure Sky', CC0): background photo + HDR light
const SKYPHOTO = new THREE.TextureLoader().load('assets/tour/tex/sky_day.webp?v=26', (t) => { t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; });
let skyEnv = null;
new RGBELoader().setDataType(THREE.FloatType).load('assets/tour/tex/sky_day_env.hdr?v=26', (t) => {
  const d = t.image.data; alignSky(t); for (let i = 0; i < d.length; i++) if (d[i] > 6) d[i] = 6;   // tame the sun disc: no glare on grazing surfaces
  t.mapping = THREE.EquirectangularReflectionMapping; skyEnv = pmrem.fromEquirectangular(t).texture; t.dispose(); if (OUTD(player.place)) scene.environment = skyEnv; });

// ------------------------------------------------------------------ post-processing
// Phase 32: Medium/High/Ultra smooth edges with the GPU's own 4x multisampling on the post chain instead of SMAA's three
// extra full-screen passes: sharper edges, and much cheaper on phone GPUs
const MSAA = !LOW && renderer.capabilities.isWebGL2;
const composer = new EffectComposer(renderer, MSAA ? new THREE.WebGLRenderTarget(innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio(), { type: THREE.HalfFloatType, samples: 4 }) : undefined);
composer.addPass(new RenderPass(scene, camera));
let gtao = null;
if (HIGH || (Q === 'medium' && !isTouch)) {
  gtao = new GTAOPass(scene, camera, innerWidth, innerHeight);
  gtao.updateGtaoMaterial({ radius: 1.2, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: ULTRA ? 16 : HIGH ? 12 : 8 });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  gtao.blendIntensity = 0.85; composer.addPass(gtao);
}
// Phase 10 (93): depth of field, switched on only in photo mode
const bokeh = new BokehPass(scene, camera, { focus: 20, aperture: 0.0004, maxblur: 0.01 });
bokeh.enabled = false; composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.32, 0.55, 0.88);
bloom.enabled = QSET.bloom; composer.addPass(bloom);
composer.addPass(new OutputPass());
// golden-hour colour grade: warm highlights, a little extra saturation and contrast, soft vignette
const grade = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uWarm: { value: 0.015 }, uSat: { value: 1.2 }, uCon: { value: 1.1 }, uVig: { value: 0.22 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uWarm, uSat, uCon, uVig; varying vec2 vUv;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 col = c.rgb;
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(vec3(l), col, uSat);
      col = (col - 0.5) * uCon + 0.5;
      col += uWarm * vec3(1.0, 0.45, -0.35) * smoothstep(0.25, 1.0, l);
      vec2 d = vUv - 0.5; col *= 1.0 - uVig * dot(d, d) * 2.2;
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), c.a); }`,
});
composer.addPass(grade);
const smaa = new SMAAPass(innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio());
smaa.enabled = QSET.smaa && !MSAA; composer.addPass(smaa);

// ------------------------------------------------------------------ realistic PBR surfaces (Poly Haven CC0 textures)
const texL = new THREE.TextureLoader(); const texCache = {}; let texPending = 0;
const TEX_JPG = new Set(['grass_diff', 'grass_nor']);   // these stay JPEG (smaller than WebP at the same quality)
function ptex(name, srgb) {
  if (texCache[name]) return texCache[name];
  const hd = HDTEX && HDSET.has(name); texPending++; const done = () => { texPending--; };
  const t = texL.load('assets/tour/tex/' + (hd ? 'hd/' : '') + name + (!hd && TEX_JPG.has(name) ? '.jpg' : '.webp'), done, undefined, done); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return (texCache[name] = t);
}
// world-space (top-down) UVs, so the ground textures tile at their real size whatever the model's own UVs are.
// Phase 3: opt.blend hides the tiling (a second, rotated, larger sample mixed in by a noise mask), opt.macro adds
// large soft light/dark variation, opt.dry adds dry/worn patches, opt.wear fades a paint layer (road lines).
const NOISE_GLSL = `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { return 0.55 * vnoise(p) + 0.3 * vnoise(p * 2.03 + 11.7) + 0.15 * vnoise(p * 4.1 + 3.1); }`;
function worldUV(m, scale, opt = {}) {
  const blend = opt.blend ? 1 : 0, macro = opt.macro ?? 0, dry = opt.dry ?? 0, wear = opt.wear ?? 0, grime = opt.grime ?? 0;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWS = { value: scale };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);');
    let fs = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uWS; vec2 wuv;' + NOISE_GLSL)
      .replace('#include <uv_pars_fragment>', '#include <uv_pars_fragment>\n#define vMapUv wuv\n#define vNormalMapUv wuv\n#define vRoughnessMapUv wuv')
      .replace('void main() {', 'void main() {\n  vec3 an = abs(vWN); wuv = (an.y > 0.6 ? vWP.xz : (an.x > an.z ? vWP.zy : vWP.xy)) * uWS;');
    if (blend || macro || dry || wear || grime) fs = fs.replace('#include <map_fragment>', `
#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D(map, wuv);
  vec2 gp = vWP.xz;
  if (${blend}.0 > 0.5) {
    vec4 s2 = texture2D(map, mat2(0.80, -0.60, 0.60, 0.80) * wuv * 0.43 + vec2(0.37, 0.11));
    sampledDiffuseColor = mix(sampledDiffuseColor, s2, smoothstep(0.38, 0.62, fbm(gp * 0.018)));
  }
  sampledDiffuseColor.rgb *= 1.0 + ${macro.toFixed(3)} * (fbm(gp * 0.035 + 5.3) - 0.5) * 2.0;
  float dryM = ${dry.toFixed(3)} * smoothstep(0.62, 0.86, fbm(gp * 0.022 + 17.0));
  float l = dot(sampledDiffuseColor.rgb, vec3(0.3, 0.55, 0.15));
  sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, vec3(0.72, 0.60, 0.40) * (l * 1.6 + 0.1), dryM);
  if (${grime.toFixed(3)} > 0.0) {
    float gb = (1.0 - smoothstep(0.0, 3.5, vWP.y)) * (0.55 + 0.45 * fbm(vec2(vWP.x + vWP.z, vWP.y) * 0.4));
    float st = smoothstep(0.58, 0.92, fbm(vec2((vWP.x + vWP.z) * 0.45, vWP.y * 0.015)));
    sampledDiffuseColor.rgb *= 1.0 - ${grime.toFixed(3)} * (0.32 * gb + 0.09 * st);
  }
  diffuseColor *= sampledDiffuseColor;
  if (${wear.toFixed(3)} > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.16, 0.17), ${wear.toFixed(3)} * smoothstep(0.45, 0.8, fbm(gp * 0.6)));
#endif`);
    sh.fragmentShader = fs;
  };
  m.customProgramCacheKey = () => 'wuv' + scale + '_' + blend + macro + dry + wear + '_' + grime;
}
function pbr(m, kind, opt = {}) {
  m.map = ptex(kind + '_diff', true); m.normalMap = ptex(kind + '_nor'); m.roughnessMap = ptex(kind + '_rough');
  if (opt.tint) m.color.set(opt.tint); else m.color.set(0xffffff);
  m.normalScale.set(opt.ns ?? 1, opt.ns ?? 1); m.roughness = opt.rough ?? 1; m.metalness = 0;
  worldUV(m, opt.scale ?? 0.12, opt); m.needsUpdate = true;
}

// ------------------------------------------------------------------ Phase 4: building exterior
// canvas-made textures: solar cells (38) and brushed metal (36)
const cvCache = {};
function cvTex(name, draw, srgb = true) {
  if (cvCache[name]) return cvCache[name];
  const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return (cvCache[name] = t);
}
const solarCells = () => cvTex('solar', (g) => {
  g.fillStyle = '#c9ccd2'; g.fillRect(0, 0, 256, 256);                              // silver gap between cells
  const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#13213f'); gr.addColorStop(1, '#0b1730');
  g.fillStyle = gr; g.fillRect(4, 4, 248, 248);
  g.fillStyle = '#ffffff'; for (const x of [0, 252]) g.fillRect(x, 0, 4, 256); for (const y of [0, 252]) g.fillRect(0, y, 256, 4);
  g.fillStyle = 'rgba(205,210,220,0.85)'; for (const x of [64, 128, 192]) g.fillRect(x - 1.5, 4, 3, 248);   // busbars
  g.fillStyle = 'rgba(160,170,190,0.25)'; for (let y = 8; y < 252; y += 6) g.fillRect(4, y, 248, 1);    // fine fingers
  g.fillStyle = '#c9ccd2'; for (const [x, y] of [[4, 4], [244, 4], [4, 244], [244, 244]]) g.fillRect(x, y, 8, 8); // clipped corners
});
const brushed = () => cvTex('brushed', (g) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const y = Math.random() * 256, v = 90 + Math.random() * 80 | 0; g.fillStyle = `rgba(${v},${v},${v},0.35)`; g.fillRect(Math.random() * 256, y, 20 + Math.random() * 120, 1); }
}, false);
// 33: windows show a lit room behind the glass (interior mapping: each pane looks into a fake room box with floor,
// ceiling, side walls and a back wall; some rooms are brighter, a few are dark), plus the sky reflection of the glass
function interiorMap(m) {
  const EMI = (m.emissiveIntensity * 0.75).toFixed(3);
  m.color.set(0x0c0d10); m.roughness = 0.06; m.metalness = 0.0; m.envMapIntensity = 1.0; m.emissive.set(0xffffff);
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2; varying vec3 vWN2;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP2 = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN2 = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2; varying vec3 vWN2;\n' + NOISE_GLSL)
      .replace('#include <emissivemap_fragment>', `
  {
    vec3 N = normalize(vWN2), V = normalize(vWP2 - cameraPosition);
    vec3 col = vec3(1.0, 0.8, 0.55);
    if (abs(N.y) < 0.6) {
      vec3 n = abs(N.x) > abs(N.z) ? vec3(sign(N.x), 0.0, 0.0) : vec3(0.0, 0.0, sign(N.z));
      vec3 t = vec3(-n.z, 0.0, n.x);
      vec3 S = vec3(7.0, 11.0, 12.0);
      vec3 p = vec3(dot(vWP2, t), vWP2.y, 0.0), d = vec3(dot(V, t), V.y, -dot(V, n));
      d.z = max(d.z, 0.05);
      vec2 cid = floor(p.xy / S.xy); vec3 q = vec3(p.xy - cid * S.xy, 0.0);
      float tx = d.x > 0.0 ? (S.x - q.x) / d.x : -q.x / min(d.x, -1e-4);
      float ty = d.y > 0.0 ? (S.y - q.y) / d.y : -q.y / min(d.y, -1e-4);
      float tz = S.z / d.z; float th = min(tx, min(ty, tz)); vec3 h = q + d * th;
      float r = h21(cid + 3.1), on = step(0.18, r), warm = 0.75 + 0.5 * h21(cid + 9.7);
      vec3 wall = mix(vec3(0.93, 0.86, 0.74), vec3(0.80, 0.88, 0.84), step(0.7, h21(cid + 1.3)));
      vec3 c;
      if (th == tz) {                                   // back wall: a board / shelf band and a door
        c = wall * 0.9; float bx = h.x / S.x;
        if (h.y > 3.2 && h.y < 7.0 && abs(bx - 0.5) < 0.28) c = mix(vec3(0.16, 0.34, 0.24), vec3(0.95), step(0.5, h21(cid + 5.0)));
        if (bx < 0.16 && h.y < 7.2) c = vec3(0.45, 0.30, 0.18);
      } else if (th == ty) {
        c = d.y < 0.0 ? vec3(0.55, 0.46, 0.38) * (0.85 + 0.15 * vnoise(h.xz * 2.0)) : vec3(1.0, 0.96, 0.88) * (1.0 + 1.8 * smoothstep(1.2, 0.0, abs(h.z - S.z * 0.5)) * step(abs(h.x - S.x * 0.5), 1.6));
      } else c = wall * 0.78;
      float depthFade = 1.0 - 0.35 * clamp(h.z / S.z, 0.0, 1.0);
      col = c * depthFade * mix(0.08, 1.0, on) * warm * vec3(1.0, 0.88, 0.72);
    }
    totalEmissiveRadiance = col * ${EMI};
  }`);
  };
  m.customProgramCacheKey = () => 'interior1';
  m.needsUpdate = true;
}
function exteriorMaterial(m, n) {                      // campus only
  if (n === 'Stone_White') { pbr(m, 'plaster', { tint: 0xffe6bf, scale: 0.3, ns: 0.3, rough: 0.8, macro: 0.04, grime: 0.6 }); m.emissive.set(0x6b4a1c); m.emissiveIntensity = 0.55; return true; }   // warm ivory like the reference
  if (n === 'Stone_Cream') { pbr(m, 'sstone', { tint: 0xf9d9a0, scale: 0.16, ns: 0.4, rough: 0.75, macro: 0.05, grime: 0.6 }); m.emissive.set(0x6b4818); m.emissiveIntensity = 0.5; return true; }
  if (n === 'Roof_Grey') { pbr(m, 'acrylic', { tint: 0xe4ded2, scale: 0.1, ns: 0.6, rough: 0.92, macro: 0.18, dry: 0 }); return true; }
  if (n === 'Interior_Warm' || n === 'Interior_Warm_Dim') { interiorMap(m); return true; }
  if (n === 'Solar_Panel') { m.map = solarCells(); m.color.set(0xb9cdff); m.roughness = 0.12; m.metalness = 0.35; m.envMapIntensity = 1.3; worldUV(m, 1 / 1.12); m.needsUpdate = true; return true; }
  if (n === 'Gold_Trim' || n === 'Letter_Gold') {
    m.metalness = 1; m.color.set(0xe3bd74); m.roughness = n === 'Gold_Trim' ? 0.34 : 0.28; m.roughnessMap = brushed(); m.bumpMap = brushed(); m.bumpScale = 0.4;
    m.envMapIntensity = 0.9; worldUV(m, 1.5); m.needsUpdate = true; return true;
  }
  if (n === 'Letter_Cream') { m.roughness = 0.38; m.envMapIntensity = 0.9; return true; }
  if (n === 'Glass_Rail') { m.color.set(0xe9efe9); m.transparent = true; m.opacity = 0.32; m.roughness = 0.05; m.metalness = 0; m.envMapIntensity = 1.2; m.depthWrite = false; m.needsUpdate = true; return true; }   // clear balcony glass, not teal
  if (n === 'Mullion_Dark') { m.color.set(0xe0c07e); m.metalness = 0.35; m.roughness = 0.35; m.envMapIntensity = 1.2; m.emissive.set(0x4a3410); m.emissiveIntensity = 0.6; m.roughnessMap = brushed(); worldUV(m, 1.0); m.needsUpdate = true; return true; }   // MB2: champagne-gold window frames, like the reference
  if (n === 'Steel_Grey') { m.metalness = 0.75; m.roughness = 0.4; m.roughnessMap = brushed(); worldUV(m, 1.0); m.needsUpdate = true; return true; }
  return false;
}

// ------------------------------------------------------------------ Phase 5: nature (wind, flowers, water, trees, birds, clouds)
const NAT = { t: { value: 0 } };
// 43: leaves sway in the wind (whole crown slowly, leaf tips flutter faster); 41/44/45: each plant gets its own shade
function foliage(m, o) {
  const H0 = (o.h0 ?? 0).toFixed(2), H1 = (o.h1 ?? 30).toFixed(2), SW = (o.sway ?? 0.3).toFixed(3), FL = (o.flutter ?? 0.05).toFixed(3);
  const VA = (o.vary ?? 0.15).toFixed(3), CL = (o.clump ?? 0).toFixed(3), AA = (o.altA ?? 0).toFixed(3);
  const ALT = new THREE.Color(o.alt ?? 0xffffff); const AC = `vec3(${ALT.r.toFixed(3)}, ${ALT.g.toFixed(3)}, ${ALT.b.toFixed(3)})`;
  if (o.rough != null) m.roughness = o.rough;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = NAT.t;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec3 vFW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  {
    #ifdef USE_INSTANCING
      mat4 MW = modelMatrix * instanceMatrix;
    #else
      mat4 MW = modelMatrix;
    #endif
    vec3 fwp = (MW * vec4(transformed, 1.0)).xyz; vFW = fwp;
    #ifdef USE_INSTANCING
      vec3 org = (MW * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float hh = clamp((fwp.y - org.y - ${H0}) / (${H1} - ${H0}), 0.0, 1.0);
    #else
      float hh = clamp((fwp.y - ${H0}) / (${H1} - ${H0}), 0.0, 1.0);
    #endif
    float ph = dot(floor(fwp.xz / 6.0), vec2(1.7, 2.3));
    vec3 d = vec3(sin(uT * 1.1 + ph) * 0.6 + sin(uT * 2.3 + ph * 1.7) * 0.25, 0.0, cos(uT * 0.9 + ph * 1.3) * 0.4) * ${SW} * hh * hh;
    d += vec3(sin(uT * 6.0 + fwp.y * 1.3 + fwp.x * 0.9), 0.5 * sin(uT * 7.1 + fwp.z), cos(uT * 5.3 + fwp.z * 1.1)) * ${FL} * hh;
    transformed += inverse(mat3(MW)) * d;
  }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFW;' + NOISE_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    float pv = h21(floor(vFW.xz / 9.0) + 0.37);                       // one value per plant
    diffuseColor.rgb *= 1.0 + ${VA} * (pv - 0.5) * 2.0;
    diffuseColor.rgb = mix(diffuseColor.rgb, ${AC} * (0.85 + 0.3 * pv), ${AA} * smoothstep(0.55, 0.85, h21(floor(vFW.xz / 2.5) + 4.1)));
    diffuseColor.rgb *= 1.0 - ${CL} * (1.0 - vnoise(vFW.xz * 0.9 + vFW.y * 0.7) * 1.3);   // leaf clumps: darker gaps
    ${o.leaf ? `{                                                      // Phase 26: small leaves and blossoms instead of a smooth blob
      vec3 q = vFW * ${o.leaf.toFixed(2)};
      float lf = vnoise(q.xz * 1.0 + q.y * 0.8) * 0.6 + vnoise(q.zy * 2.1 + q.x * 0.5) * 0.4;
      float ld = smoothstep(0.25, 0.75, lf);
      vec3 base = ${o.petal ? 'vec3(0.045, 0.2, 0.05) * (0.9 + 0.3 * pv)' : 'diffuseColor.rgb'};
      vec3 col = base * (0.5 + 0.85 * ld);
      ${o.petal ? `float dotp = 0.0;
      for (int L = 0; L < 3; L++) {                // three layers of small five-petal blossoms
        vec3 pc = q * (2.0 + float(L) * 0.9) + float(L) * 0.37; vec3 cc = floor(pc);
        vec3 f = fract(pc) - 0.5 + (vec3(h21(cc.xy + 1.3), h21(cc.yz + 2.1), h21(cc.zx + 3.7)) - 0.5) * 0.35;
        float r = length(f), an = atan(f.z, f.x + f.y * 0.5);
        float petal = ${o.dense ? '0.33' : '0.27'} + 0.1 * cos(an * 5.0 + h21(cc.xz) * 6.28);
        dotp = max(dotp, (1.0 - smoothstep(petal - 0.06, petal, r)) * step(${o.dense ? '0.06' : '0.35'}, h21(cc.xz + cc.y * 7.13 + float(L))));
      }
      col = mix(col, diffuseColor.rgb * (0.8 + 0.4 * vnoise(q.xz * 3.1 + q.y)) * (0.75 + 0.5 * ld), dotp);` : ''}
      diffuseColor.rgb = col;
    }` : ''}
  }`);
  };
  m.customProgramCacheKey = () => 'fol' + [H0, H1, SW, FL, VA, CL, AA, AC, o.leaf || 0, o.petal ? 1 : 0, o.dense ? 1 : 0].join('_');
  m.needsUpdate = true;
}
// 46: water ripples (moving wave normals) with a sharp sky reflection
function waterMat(m) {
  m.roughness = 0.02; m.metalness = 0.1; m.envMapIntensity = 1.7; m.color.multiplyScalar(0.62).lerp(new THREE.Color(0x1f9fb0), 0.25);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = NAT.t;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT; varying vec3 vWW;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  {
    vec2 p = vWW.xz; float t = uT;
    vec2 g = vec2(cos(p.x * 0.9 + t * 1.6) * 0.9 + cos((p.x + p.y) * 1.7 - t * 2.1) * 0.5 + cos(p.x * 3.7 - p.y * 1.3 + t * 3.3) * 0.22,
                  cos(p.y * 1.1 - t * 1.4) * 0.9 + cos((p.x - p.y) * 1.9 + t * 2.4) * 0.5 + cos(p.y * 4.1 + p.x * 0.7 - t * 3.0) * 0.22);
    vec2 fc = p - vec2(${FNT.c[0].toFixed(1)}, ${(-FNT.c[1]).toFixed(1)}); float rr = length(fc);
    if (rr < 7.0 && rr > 0.01) {   // Phase 24d: rings from the jets landing, and from the centre column
      float w = sin(rr * 10.0 - t * 7.5) * exp(-abs(rr - ${FNT.r1.toFixed(2)}) * 1.4) * 1.3 + sin(rr * 7.0 - t * 5.0) * exp(-rr * 0.55) * 0.6;
      g += fc / rr * w;
    }
    normal = normalize(normal + (viewMatrix * vec4(g.x, 0.0, g.y, 0.0)).xyz * 0.09);
  }`);
  };
  m.customProgramCacheKey = () => 'water2'; m.needsUpdate = true;
}
// Phase 25: realistic palms. The model's palms (simple trunks and leaf shapes) are replaced, tree for tree, by
// date palms built here: a gently curved trunk with leaf-scar bark and a rough "boot" under the crown, a crown of
// arching fronds made of hundreds of fine leaflets (one drawn texture), a few dry fronds hanging below, and the
// whole crown moving in the wind. All trees share three trunk shapes and two crowns, drawn as instances.
function palmCv(name, draw, W, H, clamp) {
  if (cvCache[name]) return cvCache[name];
  const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d'), W, H);
  const t = new THREE.CanvasTexture(c); t.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.colorSpace = THREE.SRGBColorSpace; return (cvCache[name] = t);
}
function palmBarkTex() {
  return palmCv('palmbark2', (g, W, H) => {
    g.fillStyle = '#7a5d40'; g.fillRect(0, 0, W, H);
    const rows = 14, cols = 5;
    for (let r = 0; r < rows; r++) for (let c = 0; c <= cols; c++) {
      const x = (c + (r % 2) * 0.5) / cols * W, y = (r + 0.5) / rows * H, w = W / cols * 0.62, h = H / rows * 0.78;
      const gr = g.createLinearGradient(x, y - h / 2, x, y + h / 2);
      gr.addColorStop(0, '#5a4230'); gr.addColorStop(0.35, '#a88664'); gr.addColorStop(0.7, '#8d6e4d'); gr.addColorStop(1, '#3c2c1f');
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - h * 0.75, x + w / 2, y); g.quadraticCurveTo(x, y + h * 0.4, x - w / 2, y); g.fill();
      g.strokeStyle = 'rgba(40,28,18,0.55)'; g.lineWidth = 2; g.stroke();
    }
    for (let i = 0; i < 1600; i++) { const v = 60 + Math.random() * 110 | 0; g.fillStyle = `rgba(${v},${v * 0.78 | 0},${v * 0.58 | 0},0.18)`; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 2, 3 + Math.random() * 7); }
  }, 256, 512, false);
}
function palmFrondTex() {
  return palmCv('palmfrond2', (g, W, H) => {
    g.clearRect(0, 0, W, H);
    // v (canvas y) runs from the base of the frond (bottom) to its tip (top); leaflets slant towards the tip
    const n = 70;
    for (let i = 0; i < n; i++) {
      const s = i / n, y = H * (1 - s) - 8, len = W * 0.5 * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, s * 1.05 + 0.08))) * (0.92 + Math.random() * 0.1);
      for (const side of [-1, 1]) {
        const ang = (0.95 + Math.random() * 0.12) * side, x0 = W / 2, tipX = x0 + Math.sin(ang) * len, tipY = y - Math.cos(ang) * len * 0.62;
        const k = Math.random(), base = [62 + k * 30, 112 + k * 40, 38 + k * 20];
        const gr = g.createLinearGradient(x0, y, tipX, tipY);
        gr.addColorStop(0, `rgb(${base[0] * 0.7 | 0},${base[1] * 0.75 | 0},${base[2] * 0.7 | 0})`);
        gr.addColorStop(0.55, `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`);
        gr.addColorStop(1, `rgb(${base[0] * 1.35 + 20 | 0},${base[1] * 1.15 + 10 | 0},${base[2] * 1.1 | 0})`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(x0, y + 3);
        g.quadraticCurveTo((x0 + tipX) / 2 + side * 4, (y + tipY) / 2 - 12, tipX, tipY);
        g.quadraticCurveTo((x0 + tipX) / 2 - side * 3, (y + tipY) / 2 + 5, x0, y - 6); g.fill();
      }
    }
    g.strokeStyle = '#6f7d3a'; g.lineWidth = 5; g.beginPath(); g.moveTo(W / 2, H); g.lineTo(W / 2, 4); g.stroke();   // the midrib
    g.strokeStyle = 'rgba(210,220,150,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(W / 2 - 1, H); g.lineTo(W / 2 - 1, 4); g.stroke();
  }, 256, 1024, true);
}
// one frond: a folded ribbon arching out and drooping; aB = 0 at the stem .. 1 at the tip (for the wind)
function frondParts(L, W, seg, pitch, yaw, dry, out) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const base = out.P.length / 3;
  for (let i = 0; i <= seg; i++) {
    const s = i / seg, droop = dry ? 1.6 : 0.62;
    const x = L * s, y = L * (0.28 * s - droop * s * s * 0.55), w = W * Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.92 + 0.08)), 0.55), fold = w * 0.32;
    for (const [side, u] of [[-1, 0], [0, 0.5], [1, 1]]) {
      const lx = x, ly = y - (side ? fold : 0), lz = side * w;
      // pitch the frond up/down (about z), then turn it around the trunk (about y)
      const px = lx * cp - ly * sp, py = lx * sp + ly * cp;
      out.P.push(px * cy - lz * sy, py, px * sy + lz * cy);
      out.U.push(u, s); out.B.push(s);
      const c = dry ? [0.62, 0.48, 0.3] : [1, 1, 1]; out.C.push(...c);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < 2; j++) {
    const a = base + i * 3 + j, b = a + 1, c = a + 3, d = a + 4;
    out.I.push(a, c, b, b, c, d);
  }
}
function crownGeo(fronds, seg, seed) {
  const out = { P: [], U: [], B: [], C: [], I: [] }; let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < fronds; k++) {
    const yaw = k * 2.39996 + rnd() * 0.2, age = k / fronds;           // young fronds stand up, old ones bend down
    frondParts(5.4 + rnd() * 1.6, 1.12 + rnd() * 0.15, seg, 0.8 - age * 1.25, yaw, false, out);
  }
  for (let k = 0; k < (fronds / 3 | 0); k++) frondParts(3.6 + rnd() * 1.0, 0.95, Math.max(5, seg - 3), 1.05 + rnd() * 0.25, k * 2.39996 + 1.1, false, out);
  for (let k = 0; k < 4; k++) frondParts(2.8 + rnd(), 0.4, Math.max(4, seg / 2 | 0), -1.0 - rnd() * 0.3, k * 1.7 + rnd(), true, out);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(out.U, 2));
  g.setAttribute('aB', new THREE.Float32BufferAttribute(out.B, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.C, 3));
  g.setIndex(out.I); g.computeVertexNormals(); return g;
}
function trunkGeo(bend, radial) {
  const pts = []; for (let i = 0; i <= 10; i++) { const s = i / 10; pts.push(new THREE.Vector3(Math.sin(s * 1.4) * bend, s, Math.sin(s * 2.1) * bend * 0.35)); }
  const curve = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(curve, 20, 1, radial, false);
  // taper: wide at the foot, slimmer above, a little wider again at the boot under the crown
  const p = g.attributes.position, uv = g.attributes.uv, c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const s = uv.getX(i); curve.getPointAt(s, c);
    const rad = 0.42 - 0.11 * s + 0.1 * Math.exp(-s * 16) + 0.11 * Math.exp(-(1 - s) * 12);
    p.setXYZ(i, c.x + (p.getX(i) - c.x) * rad, c.y, c.z + (p.getZ(i) - c.z) * rad);
    uv.setXY(i, uv.getY(i), s * 7);
  }
  g.computeVertexNormals(); return { g, top: curve.getPointAt(1) };
}
function palmWind(m, crown) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uT = NAT.t;
    if (crown) sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', `{
        vec2 tp = vMapUv * vec2(256.0, 1024.0); vec2 dx = dFdx(tp), dy = dFdy(tp);
        float mip = max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy))));
        diffuseColor.a *= 1.0 + mip * 0.32;
      }
      #include <alphatest_fragment>`);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;' + (crown ? '\nattribute float aB;' : ''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      {
        vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]); float ph = ip.x * 0.37 + ip.z * 0.21;
        ${crown ? `float b = aB * aB;
        transformed.y += sin(uT * 1.6 + ph + aB * 3.0) * 0.12 * b + sin(uT * 4.3 + ph * 2.0 + position.x) * 0.035 * aB;
        transformed.xz += vec2(sin(uT * 0.9 + ph), cos(uT * 0.7 + ph)) * 0.16 * b;`
        : `transformed.xz += vec2(sin(uT * 0.9 + ph), cos(uT * 0.7 + ph)) * 0.035 * position.y * position.y;`}
      }`);
  };
  m.customProgramCacheKey = () => (crown ? 'palmC' : 'palmT');
}
function buildPalms(root) {
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3(), leafM = [], trunkM = [];
  root.traverse((o) => {
    if (!o.isMesh) return; const nm = (Array.isArray(o.material) ? o.material[0] : o.material).name || '';
    if (nm !== 'Palm_Leaf' && nm !== 'Palm_Trunk') return;
    if (!o.geometry.index) { const n = o.geometry.attributes.position.count, ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; o.geometry.setIndex(new THREE.BufferAttribute(ix, 1)); }
    (nm === 'Palm_Leaf' ? leafM : trunkM).push(o);
  });
  // crowns: palm leaves high up (the same material is used for low bushes, which stay as they are)
  const heads = [], cg = new Map(), CS = 4;
  for (const o of leafM) { const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (v.y < 5) continue;
      const gx = Math.floor(v.x / CS), gz = Math.floor(v.z / CS); let c = null;
      for (let dx = -1; dx <= 1 && !c; dx++) for (let dz = -1; dz <= 1 && !c; dz++) for (const k of cg.get((gx + dx) + ',' + (gz + dz)) || []) if (Math.hypot(k.x / k.n - v.x, k.z / k.n - v.z) < 4) { c = k; break; }
      if (!c) { c = { x: 0, z: 0, n: 0, lo: 1e9 }; heads.push(c); const key = gx + ',' + gz; (cg.get(key) || cg.set(key, []).get(key)).push(c); }
      c.x += v.x; c.z += v.z; c.n++; c.lo = Math.min(c.lo, v.y); } }
  for (const c of heads) { c.x /= c.n; c.z /= c.n; c.bl = 1e9; c.th = -1e9; }
  const near = (x, z, R) => { const gx = Math.floor(x / CS), gz = Math.floor(z / CS); let best = null, bd = R; for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (const c of cg.get((gx + dx) + ',' + (gz + dz)) || []) { const d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; best = c; } } return best; };
  // each crown's trunk: its lowest point (the foot) and its highest (under the crown)
  for (const o of trunkM) { const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i += 2) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); const c = near(v.x, v.z, 4); if (!c) continue;
      if (v.y < c.bl) { c.bl = v.y; c.bx = v.x; c.bz = v.z; } if (v.y > c.th) { c.th = v.y; c.tx = v.x; c.tz = v.z; } } }
  const palms = heads.filter((c) => c.th - c.bl > 3);
  if (!palms.length) return;
  const pg = new Map(); for (const c of palms) { const key = Math.floor(c.x / CS) + ',' + Math.floor(c.z / CS); (pg.get(key) || pg.set(key, []).get(key)).push(c); }
  const nearPalm = (x, z, R) => { const gx = Math.floor(x / CS), gz = Math.floor(z / CS); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (const c of pg.get((gx + dx) + ',' + (gz + dz)) || []) if (Math.hypot(c.x - x, c.z - z) < R) return c; return null; };
  // take the old palms out of the model, triangle by triangle (bushes and other trees keep theirs)
  const strip = (o, test) => { const g = o.geometry, p = g.attributes.position, idx = g.index.array, keep = [];
    const t = (i) => { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); return test(v); };
    for (let k = 0; k < idx.length; k += 3) if (!(t(idx[k]) && t(idx[k + 1]) && t(idx[k + 2]))) keep.push(idx[k], idx[k + 1], idx[k + 2]);
    if (keep.length < idx.length) g.setIndex(keep); };
  // a big crown can be counted as several pieces: every high piece next to a found palm goes with it
  const og = new Map(); for (const c of heads) if (c.th - c.bl > 3 || nearPalm(c.x, c.z, 8)) { const key = Math.floor(c.x / CS) + ',' + Math.floor(c.z / CS); (og.get(key) || og.set(key, []).get(key)).push(c); }
  const ownLeaf = (x, z, R = 5.5) => { const gx = Math.floor(x / CS), gz = Math.floor(z / CS); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (const c of og.get((gx + dx) + ',' + (gz + dz)) || []) if (Math.hypot(c.x - x, c.z - z) < R) return true; return false; };
  for (const o of leafM) strip(o, (q) => q.y > 4.5 && ownLeaf(q.x, q.z, q.y > 8 ? 9.5 : 5.5));   // Phase 28: long drooping fronds of the old palms went past 5.5 m
  for (const o of trunkM) strip(o, (q) => !!nearPalm(q.x, q.z, 4.3));
  const trunks = palms.map((c) => ({ x: c.bx, z: c.bz, lo: c.bl, hi: c.th, tx: c.tx, tz: c.tz }));
  // Phase 30: more palms in rows, as in the aerial concept (in front of both wings and in the plaza beds)
  const addRow = (y, x0, x1, st) => { for (let x = x0; x <= x1; x += st) { const X = x, Z = -y;
    if (trunks.some((t) => Math.hypot(t.x - X, t.z - Z) < 7.5)) continue; const k = (Math.abs(x * 7 + y * 3) % 5);
    trunks.push({ x: X, z: Z, lo: 0, hi: 8.5 + k * 0.7, tx: X + (k - 2) * 0.25, tz: Z + (k % 3 - 1) * 0.25 }); } };
  addRow(-7, -100, 62, 13); addRow(-7, 138, 300, 13); addRow(-44, -38, 58, 16); addRow(-44, 142, 238, 16);
  if (!trunks.length) return;
  const LITE = isTouch || LOW, bark = palmBarkTex(), frond = palmFrondTex();
  const tMat = new THREE.MeshStandardMaterial({ map: bark, bumpMap: bark, bumpScale: 3.4, roughness: 0.92, color: 0xd8cfc4, emissive: 0xffa75a, emissiveIntensity: 0.5 }); palmWind(tMat, false);
  { const ob = tMat.onBeforeCompile; tMat.onBeforeCompile = (sh, r) => { ob(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= exp(-vMapUv.y * 0.75) * (0.6 + 0.4 * diffuseColor.r);'); };
    const ok = tMat.customProgramCacheKey; tMat.customProgramCacheKey = () => ok.call(tMat) + 'up'; }
  const cMat = new THREE.MeshStandardMaterial({ map: frond, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.62, metalness: 0, vertexColors: true, color: 0xe8f0d8 }); palmWind(cMat, true);
  const shapes = [trunkGeo(0.0, LITE ? 7 : 10), trunkGeo(0.04, LITE ? 7 : 10), trunkGeo(0.07, LITE ? 7 : 10)];
  const crowns = [crownGeo(LITE ? 24 : 38, LITE ? 7 : 12, 7), crownGeo(LITE ? 24 : 38, LITE ? 7 : 12, 91)];
  const inv = root.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const T = shapes.map((s) => new THREE.InstancedMesh(s.g, tMat, trunks.length)), Cr = crowns.map((g) => new THREE.InstancedMesh(g, cMat, trunks.length));
  // Phase 28: far palms use a light version (fewer fronds and sides); swapped by distance after the site is tiled
  [0.0, 0.04, 0.07].forEach((b, i) => { T[i].userData.lod = { geo: trunkGeo(b, 5).g, d: 95 }; });
  [7, 91].forEach((sd, i) => { Cr[i].userData.lod = { geo: crownGeo(14, 4, sd), d: 95 }; });
  const tn = [0, 0, 0], cn = [0, 0];
  trunks.forEach((t, i) => {
    const dir = new THREE.Vector3(t.tx - t.x, t.hi - t.lo, t.tz - t.z), h = Math.max(3, dir.length() * 0.97), vi = i % 3, ci = (i * 7) % 2, yaw = (i * 2.39996) % (Math.PI * 2);
    q.setFromUnitVectors(up, dir.normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(up, yaw));
    sc.set(1 + (i % 5) * 0.04, h, 1 + (i % 5) * 0.04); pos.set(t.x, t.lo - 0.15, t.z);
    m4.compose(pos, q, sc).premultiply(inv); T[vi].setMatrixAt(tn[vi]++, m4);
    const top = shapes[vi].top.clone().multiply(sc).applyQuaternion(q).add(pos);
    const cs = 1.08 + ((i * 13) % 7) * 0.045; sc.set(cs, cs, cs);
    q.setFromAxisAngle(up, yaw * 1.7 + 0.5); m4.compose(top, q, sc).premultiply(inv); Cr[ci].setMatrixAt(cn[ci]++, m4);
  });
  const G = new THREE.Group(); G.name = 'Palms';
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,196,120,0.75)'); gr.addColorStop(0.35, 'rgba(255,170,90,0.3)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const gm = new THREE.InstancedMesh(new THREE.PlaneGeometry(4.2, 4.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.55 }), trunks.length);
    trunks.forEach((t, i) => { m4.makeTranslation(t.x, t.lo + 0.06, t.z).premultiply(inv); gm.setMatrixAt(i, m4); });
    gm.renderOrder = 1; gm.computeBoundingSphere(); G.add(gm);
  }
  T.forEach((m, i) => { m.count = tn[i]; m.castShadow = !isTouch; m.receiveShadow = true; m.computeBoundingSphere(); G.add(m); });
  Cr.forEach((m, i) => { m.count = cn[i]; m.castShadow = !isTouch; m.receiveShadow = true; m.computeBoundingSphere(); G.add(m); });
  root.add(G);
}
// Phase 27: the planters along the main facade become clipped box hedges with round topiary balls and slim cone
// trees, as in the concept render. The rows follow the shrubs already planted in the model (found by position).
function buildHedges(root) {
  root.updateMatrixWorld(true);
  const rows = [[4.4, 7.6], [10.4, 13.6]], bins = rows.map(() => new Map()), v = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return; const nm = ((Array.isArray(o.material) ? o.material[0] : o.material).name || '').replace(/\.\d+$/, '');
    if (nm !== 'Shrub') return; const P = o.geometry.attributes.position;
    for (let i = 0; i < P.count; i += 3) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld);
      if (v.y > 2.2 || v.x < 15 || v.x > 185) continue;
      rows.forEach(([z0, z1], r) => { if (v.z > z0 && v.z < z1) { const k = Math.floor(v.x); const b = bins[r].get(k) || { y: 9, n: 0 }; b.y = Math.min(b.y, v.y); b.n++; bins[r].set(k, b); } });
    }
  });
  const segs = []; rows.forEach(([z0, z1], r) => {
    const ks = [...bins[r].keys()].sort((a, b) => a - b); let s0 = null, last = null, y = 9;
    const close = () => { if (s0 != null && last - s0 > 2.5) segs.push({ x0: s0 - 0.3, x1: last + 1.3, z: (z0 + z1) / 2, y }); };
    for (const k of ks) { if (last != null && k - last > 2.6) { close(); s0 = null; y = 9; } if (s0 == null) s0 = k; last = k; y = Math.min(y, bins[r].get(k).y); }
    close();
  });
  if (!segs.length) return;
  const LITE = isTouch || LOW;
  const hedgeM = new THREE.MeshStandardMaterial({ color: 0x24601f, roughness: 0.9 }); foliage(hedgeM, { h0: 0, h1: 3, sway: 0.015, flutter: 0.008, vary: 0.08, clump: 0.3, rough: 0.9, leaf: 4.4 });
  const topM = new THREE.MeshStandardMaterial({ color: 0x2c6a24, roughness: 0.9 }); foliage(topM, { h0: 0, h1: 4, sway: 0.03, flutter: 0.01, vary: 0.12, clump: 0.25, rough: 0.9, leaf: 5.0 });
  const coneM = new THREE.MeshStandardMaterial({ color: 0x1d4f22, roughness: 0.9 }); foliage(coneM, { h0: 0, h1: 4, sway: 0.06, flutter: 0.015, vary: 0.1, clump: 0.3, rough: 0.9, leaf: 5.5 });
  const potM = new THREE.MeshStandardMaterial({ color: 0xe9e1d2, roughness: 0.45 });
  const lumpy = (g, k) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
      const n = Math.sin(x * 7.1 + z * 3.3) * 0.5 + Math.sin(y * 9.7 + x * 4.1) * 0.3 + Math.sin(z * 11.3 - y * 5.1) * 0.2; const f = 1 + n * k; P.setXYZ(i, x * f, y * (y > 0.05 ? f : 1), z * f); }
    g.computeVertexNormals(); return g; };
  const G = new THREE.Group(); G.name = 'Hedges';
  const hedges = [], balls = [], cones = [];
  for (const sg of segs) {
    // skip the stretch right in front of the main entrance so the doors stay open to view
    const parts = sg.x0 < 80 && sg.x1 > 120 ? [[sg.x0, 80], [120, sg.x1]] : [[sg.x0, sg.x1]];
    for (const [a, b] of parts) {
      if (b - a < 2) continue; const L = b - a;
      const g = new THREE.BoxGeometry(L, 1.0, 1.25, Math.max(4, Math.round(L * (LITE ? 1.2 : 2.5))), 4, 4); g.translate(0, 0.5, 0);
      const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i);   // rounded top edges, clipped look
        const e = Math.max(0, (Math.abs(z) - 0.42) / 0.2) * Math.max(0, (y - 0.7) / 0.3); P.setY(i, y - e * 0.16);
        if (y > 0.05) P.setZ(i, z * (1 + 0.04 * Math.sin(x * 5.3 + y * 7.0))); }
      g.computeVertexNormals(); g.translate(a + L / 2, sg.y, sg.z); hedges.push(g);
      for (let x = a + 2.2; x < b - 1.5; x += 7.5) balls.push([x, sg.y, sg.z]);
      if (sg.z > 9) for (let x = a + 5.9; x < b - 2; x += 15) cones.push([x, sg.y, sg.z]);
    }
  }
  const hedge = new THREE.Mesh(mergeGeometries(hedges), hedgeM); hedges.forEach((g) => g.dispose()); hedge.castShadow = !isTouch; hedge.receiveShadow = true; G.add(hedge);
  const ballG = lumpy(new THREE.SphereGeometry(0.85, LITE ? 14 : 24, LITE ? 10 : 16), 0.035); ballG.translate(0, 1.75, 0);
  const potG = new THREE.CylinderGeometry(0.55, 0.42, 0.9, LITE ? 12 : 24); potG.translate(0, 0.45, 0);
  const coneG = lumpy(new THREE.ConeGeometry(0.9, 3.6, LITE ? 12 : 20, 8), 0.04); coneG.translate(0, 2.7, 0);
  const inv = root.matrixWorld.clone().invert(), m4 = new THREE.Matrix4();
  const place = (geo, mat, list) => { const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, y, z], i) => { m4.makeTranslation(x, y, z).premultiply(inv); im.setMatrixAt(i, m4); });
    im.castShadow = !isTouch; im.receiveShadow = true; im.computeBoundingSphere(); G.add(im); };
  place(ballG, topM, balls); place(potG, potM, balls); place(coneG, coneM, cones);
  hedge.geometry.applyMatrix4(inv); root.add(G);
}
// Phase 28: real leafy bushes and trees. The model's shrubs and round trees were smooth low-poly blobs (they read as green
// rocks). Each blob is found as its own connected piece, taken out, and a plant made of many small leaf cards (with a
// dense inner core so no gaps show) is grown in its place, the same size. Leaves sway with the shared foliage shader.
function leafTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  const R = (a, b) => a + Math.random() * (b - a);
  const tones = kind === 'tree' ? [[44, 96, 38], [58, 112, 42], [36, 82, 34], [74, 124, 48], [30, 70, 30]] : [[40, 98, 36], [56, 118, 44], [32, 84, 32], [70, 130, 50], [86, 140, 56]];
  const n = kind === 'tree' ? 70 : 90;
  for (let i = 0; i < n; i++) {
    const r = Math.hypot(R(-1, 1), R(-1, 1)); const a = R(0, 6.283), d = Math.min(1, r) * 100;
    const x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, L = kind === 'tree' ? R(16, 28) : R(12, 22), W = L * R(0.38, 0.5);
    const t = tones[i % tones.length], k = R(0.82, 1.18);
    g.save(); g.translate(x, y); g.rotate(a + R(-0.7, 0.7) + Math.PI / 2);
    g.beginPath(); g.moveTo(0, -L); g.quadraticCurveTo(W, -L * 0.2, 0, L); g.quadraticCurveTo(-W, -L * 0.2, 0, -L);
    const gr = g.createLinearGradient(-W, 0, W, 0); gr.addColorStop(0, `rgb(${t[0] * k * 0.8 | 0},${t[1] * k * 0.8 | 0},${t[2] * k * 0.8 | 0})`); gr.addColorStop(1, `rgb(${t[0] * k * 1.12 | 0},${t[1] * k * 1.12 | 0},${t[2] * k * 1.12 | 0})`);
    g.fillStyle = gr; g.fill();
    g.strokeStyle = `rgba(190,220,140,0.35)`; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -L * 0.9); g.lineTo(0, L * 0.95); g.stroke();
    g.restore();
  }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.generateMipmaps = true; return tx;
}
// unit plant: base at y=0, radius 1 sideways, top at y=2. `cards` leaf quads around a lumpy core.
function plantGeo(cards, coreDetail, seed) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const core = new THREE.IcosahedronGeometry(0.86, coreDetail); { const P = core.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const f = 1 + 0.09 * Math.sin(x * 6.1 + z * 3.7) + 0.07 * Math.sin(y * 7.3 - x * 4.4);
      P.setXYZ(i, x * f, y * f + 1, z * f); } core.computeVertexNormals(); }
  const pos = [], nor = [], uv = [], idx = []; let vb = 0;
  const up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), q = new THREE.Quaternion();
  for (let i = 0; i < cards; i++) {
    // point on the outer shell (fewer underneath), card faces outward with a random spin and tilt
    const yy = rnd() * 1.75 - 0.75, a = rnd() * 6.283, r = Math.sqrt(Math.max(0, 1 - yy * yy));
    n.set(Math.cos(a) * r, yy, Math.sin(a) * r).normalize(); const rad = 0.72 + rnd() * 0.32;
    const c = n.clone().multiplyScalar(rad); c.y += 1;
    t1.crossVectors(Math.abs(n.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : up, n).normalize(); t2.crossVectors(n, t1).normalize();
    q.setFromAxisAngle(n, rnd() * 6.283); t1.applyQuaternion(q); t2.applyQuaternion(q);
    const tilt = (rnd() - 0.5) * 0.9; const tn = n.clone().addScaledVector(t2, tilt).normalize(); t2.addScaledVector(n, -tilt).normalize();
    const S = 0.34 + rnd() * 0.22, u0 = Math.floor(rnd() * 2) * 0.5, v0 = Math.floor(rnd() * 2) * 0.5;
    for (const [sx, sy, uu, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) {
      pos.push(c.x + (t1.x * sx + t2.x * sy) * S, c.y + (t1.y * sx + t2.y * sy) * S, c.z + (t1.z * sx + t2.z * sy) * S);
      // normals bent outward from the plant centre: the whole bush shades like a soft rounded mass
      const bn = new THREE.Vector3(c.x, c.y - 1, c.z).normalize().lerp(tn, 0.3).normalize(); nor.push(bn.x, bn.y, bn.z);
      uv.push(u0 + uu * 0.5, v0 + vv * 0.5);
    }
    idx.push(vb, vb + 1, vb + 2, vb, vb + 2, vb + 3); vb += 4;
  }
  const leaves = new THREE.BufferGeometry(); leaves.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  leaves.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); leaves.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); leaves.setIndex(idx);
  return { core, leaves };
}
function buildPathLights(root) {    // Phase 30: rows of warm bollard lights like the concept render (glow through bloom, no real lights)
  const pts = [];
  const line = (x0, y0, x1, y1, st) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / st)); for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
  line(-60, -74, 264, -74, 5.5); line(-70, -80, -70, -290, 7); line(274, -80, 274, -290, 7);
  for (const [a, b] of [[-34, 61], [148, 234]]) { line(a, -35.5, b, -35.5, 4.5); line(a, -58, b, -58, 4.5); }
  for (let i = 0; i < 28; i++) { const t = i / 28 * Math.PI * 2; pts.push([100 + Math.cos(t) * 19.5, -30 + Math.sin(t) * 19.5]); }
  const post = new THREE.CylinderGeometry(0.11, 0.15, 0.85, 7); post.translate(0, 0.425, 0);
  const cap = new THREE.CylinderGeometry(0.17, 0.13, 0.22, 7); cap.translate(0, 0.95, 0);
  const pm = new THREE.MeshStandardMaterial({ color: 0x3a3631, roughness: 0.5, metalness: 0.6 });
  const gm = new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0xffc77a, emissiveIntensity: 3.2, roughness: 0.4 });
  const P = new THREE.InstancedMesh(post, pm, pts.length), G = new THREE.InstancedMesh(cap, gm, pts.length), m4 = new THREE.Matrix4(), inv = root.matrixWorld.clone().invert();
  pts.forEach(([x, y], i) => { m4.makeTranslation(x, 0, -y).premultiply(inv); P.setMatrixAt(i, m4); G.setMatrixAt(i, m4); });
  for (const im of [P, G]) { im.computeBoundingBox(); im.computeBoundingSphere(); im.castShadow = false; im.receiveShadow = false; root.add(im); }
  return pts.length;
}
// Phase 30 (steps 12-14): the plaza of the aerial concept: a mosaic ring and radial stone paths around the fountain,
// pink bougainvillea along the planting beds, and warm string lights on the bed hedges.
const PLAZA_BEDS = [[-28, 60, -6.5, -14], [140, 227, -6.5, -14], [-33, 60, -38.5, -55.5], [149, 233, -38.5, -55.5]];   // x0, x1, y top, y bottom
function mosaicTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#efe3c9'; g.fillRect(0, 0, 1024, 64);
  g.fillStyle = '#c9a25a'; g.fillRect(0, 0, 1024, 5); g.fillRect(0, 59, 1024, 5);
  for (let i = 0; i < 32; i++) {                     // eight-point stars and diamonds, teal and gold, like inlaid stone
    const x = i * 32 + 16; g.save(); g.translate(x, 32);
    g.fillStyle = i % 2 ? '#1f6f5c' : '#b98d45';
    for (let r = 0; r < 2; r++) { g.save(); g.rotate(r * Math.PI / 4); g.fillRect(-10, -10, 20, 20); g.restore(); }
    g.fillStyle = '#f6edd9'; g.beginPath(); g.arc(0, 0, 5, 0, Math.PI * 2); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function buildPlazaDecor(root) {
  const inv = root.matrixWorld.clone().invert(), grp = new THREE.Group(); grp.matrixAutoUpdate = false; grp.matrix.copy(inv); root.add(grp);
  const deco = (m, f) => { m.polygonOffset = true; m.polygonOffsetFactor = -f; m.polygonOffsetUnits = -f * 2; return m; };
  // mosaic band around the fountain ring
  const ring = new THREE.RingGeometry(20.6, 22.8, 128, 1), uv = ring.attributes.uv, pp = ring.attributes.position;
  for (let i = 0; i < pp.count; i++) { const a = Math.atan2(pp.getY(i), pp.getX(i)); uv.setXY(i, (a / (Math.PI * 2) + 0.5) * 6, Math.hypot(pp.getX(i), pp.getY(i)) > 21.7 ? 1 : 0); }
  const mt = mosaicTex(); const rm = new THREE.Mesh(ring, deco(new THREE.MeshStandardMaterial({ map: mt, roughness: 0.35, metalness: 0.05, envMapIntensity: 1.2 }), 3));
  rm.rotation.x = -Math.PI / 2; rm.position.set(100, 0.04, 30); rm.receiveShadow = true; grp.add(rm);
  // radial paths: light stone strips with gold edges leaving the ring, as in the render
  const sp = new THREE.PlaneGeometry(2.4, 17); sp.rotateX(-Math.PI / 2); sp.translate(0, 0, -31.5);
  const sm = deco(new THREE.MeshStandardMaterial({ color: 0xf8eedc, roughness: 0.28, envMapIntensity: 1.3 }), 3);
  const eg = new THREE.PlaneGeometry(0.18, 17); eg.rotateX(-Math.PI / 2);
  const em = deco(new THREE.MeshStandardMaterial({ color: 0xd6b06a, metalness: 0.8, roughness: 0.35 }), 4);
  const angs = [30, 60, 120, 150, 210, 240, 300, 330];
  const S = new THREE.InstancedMesh(sp, sm, angs.length), E = new THREE.InstancedMesh(eg, em, angs.length * 2), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  angs.forEach((d, i) => { q.setFromAxisAngle(up, d * Math.PI / 180); m4.compose(new THREE.Vector3(100, 0.05, 30), q, one); S.setMatrixAt(i, m4);
    for (const k of [-1, 1]) { const o = new THREE.Vector3(k * 1.2, 0.06, -31.5).applyQuaternion(q).add(new THREE.Vector3(100, 0, 30)); m4.compose(o, q, one); E.setMatrixAt(i * 2 + (k > 0 ? 1 : 0), m4); } });
  for (const im of [S, E]) { im.receiveShadow = true; im.computeBoundingSphere(); grp.add(im); }
  // bougainvillea and string lights along the long edges of the four beds
  const fl = [], lights = [], R = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  let n = 0;
  for (const [x0, x1, yt, yb] of PLAZA_BEDS) for (const [y, inw] of [[yt, -0.9], [yb, 0.9]]) {
    for (let x = x0 + 1; x <= x1 - 1; x += 1.25) { lights.push([x, y + inw * 0.3, 0.62 + Math.sin(x * 0.9) * 0.05]); }
    for (let x = x0 + 1.5; x <= x1 - 1.5; x += 1.9 + R(++n) * 1.6) { if (R(n * 3) < 0.15) continue; fl.push([x, y + inw * (1.0 + R(n * 5) * 0.7), 0.8 + R(n * 7) * 0.6, n]); }
  }
  // Phase 33: soft round shrubs (smooth normals, gentle lumps) covered in small leaves and five-petal blossoms,
  // instead of faceted coloured blobs
  const fg = new THREE.SphereGeometry(1, LOW ? 12 : isTouch ? 18 : 28, LOW ? 8 : isTouch ? 12 : 18);   // Phase 44: lighter on phones { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const k = 0.86 + 0.14 * Math.sin(v.x * 4.1 + v.z * 2.3) * Math.cos(v.z * 3.7 - v.y * 2.9) + 0.04 * Math.sin(v.y * 5.0 + v.x * 4.0); p.setXYZ(i, v.x * k, Math.max(-0.25, v.y) * k * 0.82, v.z * k); } fg.computeVertexNormals(); }
  const fm = new THREE.MeshStandardMaterial({ roughness: 0.62, color: 0xffffff });
  foliage(fm, { h0: 0, h1: 3, sway: 0.03, flutter: 0.02, vary: 0.1, rough: 0.6, clump: 0.15, leaf: 1.9, petal: true, dense: true });
  const F = new THREE.InstancedMesh(fg, fm, fl.length), col = new THREE.Color(), pinks = [0xd9407f, 0xe85a9c, 0xc23270, 0xf07fb4, 0xf4f0e8];
  fl.forEach(([x, y, r, k], i) => { m4.compose(new THREE.Vector3(x, r * 0.55, -y), q.setFromAxisAngle(up, k), new THREE.Vector3(r * 1.25, r, r * 1.1)); F.setMatrixAt(i, m4); F.setColorAt(i, col.setHex(pinks[k % 5])); });
  const lg = new THREE.SphereGeometry(0.11, 6, 4), lm = new THREE.MeshStandardMaterial({ color: 0xfff4d8, emissive: 0xffc46e, emissiveIntensity: 4 });
  const L = new THREE.InstancedMesh(lg, lm, lights.length);
  lights.forEach(([x, y, h], i) => { m4.makeTranslation(x, h, -y); L.setMatrixAt(i, m4); });
  for (const im of [F, L]) { im.computeBoundingBox(); im.computeBoundingSphere(); grp.add(im); }
  F.castShadow = !isTouch;
  return { flowers: fl.length, lights: lights.length };
}
// Phase 30 (step 10): the corner tower signs as in the concept render: a deep green panel with a gold frame,
// the ILMA emblem on top, the words in white and a gold divider. Drawn on a canvas, so the text stays sharp.
function towerSignTex(lines) {
  const W = 1024, H = 1388, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const bg = g.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H * 0.5, H * 0.75); bg.addColorStop(0, '#16704b'); bg.addColorStop(0.6, '#0d5536'); bg.addColorStop(1, '#073a25');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#d8b264'; g.lineWidth = 10; g.strokeRect(34, 34, W - 68, H - 68);
  g.lineWidth = 3; g.strokeRect(58, 58, W - 116, H - 116);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 12;
  g.font = '700 128px Inter, "Segoe UI", Arial, sans-serif';
  lines.forEach((t, i) => g.fillText(t, W / 2, 735 + i * 150));
  g.shadowBlur = 0; const y = 1185; g.strokeStyle = '#d8b264'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(W / 2 - 250, y); g.lineTo(W / 2 - 30, y); g.moveTo(W / 2 + 30, y); g.lineTo(W / 2 + 250, y); g.stroke();
  g.fillStyle = '#e6c27a'; g.beginPath(); g.moveTo(W / 2, y - 20); g.lineTo(W / 2 + 18, y); g.lineTo(W / 2, y + 20); g.lineTo(W / 2 - 18, y); g.closePath(); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8;
  const im = new Image(); im.onload = () => { const w = 560, h = w * im.height / im.width; g.drawImage(im, (W - w) / 2, 200, w, h); t.needsUpdate = true; }; im.src = 'assets/tour/tex/chest_emblem.png';
  return t;
}
// Phase 39: the name board over the main entrance. The raised 3D letters were low-poly (jagged edges), glowed into a
// haze and sat off-centre next to a stray gold diamond. They are taken out and the board carries a crisp painted
// panel: ILMA emblem at both ends, the name centred in the site's serif (Playfair Display), gold double frame.
function mainSignTex() {
  const W = 4096, H = 497, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 16;
  let emb = null;
  const draw = () => {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#13643f'); bg.addColorStop(0.5, '#1a7a4e'); bg.addColorStop(1, '#0d4f31');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const gold = g.createLinearGradient(0, 0, 0, H); gold.addColorStop(0, '#f4dc9a'); gold.addColorStop(0.5, '#d4a853'); gold.addColorStop(1, '#b98a35');
    g.strokeStyle = gold; g.lineWidth = 16; g.strokeRect(14, 14, W - 28, H - 28); g.lineWidth = 5; g.strokeRect(44, 44, W - 88, H - 88);
    if (emb) { const h = H - 150, w = Math.min(h * emb.width / emb.height, 400); for (const x of [120, W - 120 - w]) g.drawImage(emb, x, 75, w, h); }
    // the name: warm ivory with a thin gold edge and a soft shadow, centred, letter-spaced
    g.textAlign = 'center'; g.textBaseline = 'middle';
    // fit the name between the two emblems
    const room = W - 2 * 560; let fs = 250; try { g.letterSpacing = '16px'; } catch (e) {}
    for (; fs > 120; fs -= 6) { g.font = '700 ' + fs + 'px "Playfair Display", Georgia, "Times New Roman", serif'; if (g.measureText('ILMA GLOBAL ACADEMY').width <= room) break; }
    g.shadowColor = 'rgba(0,20,10,.55)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
    g.fillStyle = '#fff6e0'; g.fillText('ILMA GLOBAL ACADEMY', W / 2, H / 2 + 6);
    g.shadowBlur = 0; g.shadowOffsetY = 0; g.lineWidth = 4; g.strokeStyle = 'rgba(216,178,100,.9)'; g.strokeText('ILMA GLOBAL ACADEMY', W / 2, H / 2 + 6);
    t.needsUpdate = true;
  };
  draw();
  const im = new Image(); im.onload = () => { emb = im; draw(); }; im.src = 'assets/tour/tex/chest_emblem.png';
  if (document.fonts && document.fonts.load) document.fonts.load('700 262px "Playfair Display"').then(draw).catch(() => {});
  return t;
}
function buildMainSign(root) {
  const v = new THREE.Vector3(), inSign = (q) => q.x > 60 && q.x < 140 && q.y > 48 && q.y < 62 && ((-q.z > -6 && -q.z < 6) || (-q.z > 80 && -q.z < 92));
  root.traverse((o) => { if (!o.isMesh || !o.material || !/^(Letter_Cream|Letter_Gold)$/.test(o.material.name) || !o.geometry.index) return;
    const g = o.geometry, p = g.attributes.position, idx = g.index.array, keep = [], t = (i) => inSign(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
    for (let k = 0; k < idx.length; k += 3) if (!(t(idx[k]) && t(idx[k + 1]) && t(idx[k + 2]))) keep.push(idx[k], idx[k + 1], idx[k + 2]);
    if (keep.length < idx.length) g.setIndex(keep); });
  let n = 0;
  root.traverse((o) => { if (!o.isMesh || !o.material || o.material.name !== 'Sign_ILMA') return;
    const m = o.material.clone(), tx = mainSignTex(); m.map = tx; m.emissiveMap = tx; m.emissive.setHex(0xffffff); m.emissiveIntensity = 0.42; m.roughness = 0.5; m.metalness = 0; m.toneMapped = true;
    m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1; m.needsUpdate = true; o.material = m; n++; });
  return n;
}
function buildTowerSigns(root) {
  // the old raised letters in front of the two banners go; the new panel carries the words
  const v = new THREE.Vector3(), inSign = (q) => ((q.x > -123 && q.x < -85) || (q.x > 285 && q.x < 323)) && q.y > 12 && q.y < 61 && -q.z > -14 && -q.z < -1;
  root.traverse((o) => { if (!o.isMesh || !o.material || o.material.name !== 'Letter_Cream' || !o.geometry.index) return;
    const g = o.geometry, p = g.attributes.position, idx = g.index.array, keep = [], t = (i) => inSign(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
    for (let k = 0; k < idx.length; k += 3) if (!(t(idx[k]) && t(idx[k + 1]) && t(idx[k + 2]))) keep.push(idx[k], idx[k + 1], idx[k + 2]);
    if (keep.length < idx.length) g.setIndex(keep); });
  root.traverse((o) => { if (!o.isMesh || !o.material || o.material.name !== 'Banner_W') return;
    o.geometry.computeBoundingBox(); const c = o.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o.matrixWorld);
    const m = o.material.clone(); const t = towerSignTex(c.x < 100 ? ['Knowledge', 'Faith', 'Excellence'] : ['Building', 'a Better', 'Generation']);
    m.map = t; m.emissiveMap = t; m.emissive.set(0xffffff); m.emissiveIntensity = 0.55; m.color.set(0xffffff); m.roughness = 0.45; m.needsUpdate = true; o.material = m; });
}
// Phase 30 (step 16): the bleacher canopies become rows of white peaked tensile sails, as in the render.
function buildCanopies(root) {
  root.traverse((o) => { if (o.isMesh && o.material && o.material.name === 'Canvas') o.visible = false; });
  const inv = root.matrixWorld.clone().invert(), grp = new THREE.Group(); grp.matrixAutoUpdate = false; grp.matrix.copy(inv); root.add(grp);
  const mat = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.5, side: THREE.DoubleSide, emissive: 0x8a847c, emissiveIntensity: 0.35, envMapIntensity: 0.8 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 0.8, roughness: 0.35 });
  const NB = 6, Y0 = -273.9, Y1 = -93.7, BL = (Y1 - Y0) / NB, NU = 14, NV = 18;
  for (const [xIn, xOut] of [[-68, -93], [268, 293]]) {
    const pos = [], idx = [];
    for (let b = 0; b < NB; b++) {
      const base = pos.length / 3;
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
        const u = i / NU, v = j / NV * 2 - 1, x = xIn + (xOut - xIn) * u, y = Y0 + BL * (b + (v + 1) / 2);
        const sag = 1 - Math.pow(Math.abs(v), 1.15), h = 14.4 + 15.1 * u + 9 * Math.pow(sag, 1.6) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.15)));
        pos.push(x, h, -y);
      }
      for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = base + j * (NU + 1) + i, c = a + NU + 1; idx.push(a, c, a + 1, a + 1, c, c + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const sail = new THREE.Mesh(g, mat); sail.castShadow = true; sail.receiveShadow = true; grp.add(sail);
    // masts at the outer edge between sails, and a tie cable to the ground
    const mg = new THREE.CylinderGeometry(0.22, 0.3, 1, 8);
    const M = new THREE.InstancedMesh(mg, steel, NB + 1), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (let b = 0; b <= NB; b++) { const y = Y0 + BL * b, hTop = 31; m4.compose(new THREE.Vector3(xOut, hTop / 2, -y), q.identity(), new THREE.Vector3(1, hTop, 1)); M.setMatrixAt(b, m4); }
    M.castShadow = true; M.computeBoundingSphere(); grp.add(M);
  }
}
// Phase 30 (step 18): tall floodlight masts behind the main building, as in the concept render
function buildMasts(root) {
  const inv = root.matrixWorld.clone().invert(), grp = new THREE.Group(); grp.matrixAutoUpdate = false; grp.matrix.copy(inv); root.add(grp);
  const steel = new THREE.MeshStandardMaterial({ color: 0xb8bcc4, metalness: 0.8, roughness: 0.35 });
  const lamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4de, emissiveIntensity: 3.2 });
  const H = 96, pole = new THREE.CylinderGeometry(0.45, 0.9, H, 8); pole.translate(0, H / 2, 0);
  const frame = new THREE.BoxGeometry(7.5, 4.2, 0.6); frame.translate(0, H + 1.2, 0);
  const face = new THREE.PlaneGeometry(6.6, 3.4); face.translate(0, H + 1.2, 0.32);   // the lamp face looks towards the campus
  for (const [x, y] of [[-176, 132], [-40, 132], [240, 132], [376, 132]]) {
    const g = new THREE.Group(); g.position.set(x, 0, -y);
    const P = new THREE.Mesh(pole, steel), F = new THREE.Mesh(frame, steel), L = new THREE.Mesh(face, lamp);
    for (const m of [P, F]) { m.castShadow = true; }
    g.add(P, F, L); grp.add(g);
  }
}
// Phase 30b: big solar arrays covering the four flat wing roofs (62 m), as in the concept render. The few small old
// panels there are taken out; the arrays use the same solar-cell material.
const SOLAR_ROOFS = [[-77, 1], [7, 49], [151, 193], [199, 277]];   // x ranges; all run y 11..80 at 62 m
function buildSolar(root) {
  let sm = null; const v = new THREE.Vector3();
  const onRoof = (q) => q.y < 66 && -q.z > 9 && -q.z < 82 && SOLAR_ROOFS.some(([a, b]) => q.x > a - 2 && q.x < b + 2);
  root.traverse((o) => { if (!o.isMesh || !o.material || o.material.name !== 'Solar_Panel') return; sm = o.material; if (!o.geometry.index) return;
    const g = o.geometry, p = g.attributes.position, idx = g.index.array, keep = [], t = (i) => onRoof(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
    for (let k = 0; k < idx.length; k += 3) if (!(t(idx[k]) && t(idx[k + 1]) && t(idx[k + 2]))) keep.push(idx[k], idx[k + 1], idx[k + 2]);
    if (keep.length < idx.length) g.setIndex(keep); });
  if (!sm) return 0;
  const pts = [];
  for (const [a, b] of SOLAR_ROOFS) for (let y = 14.5; y <= 77; y += 4.6) {
    let i = 0; for (let x = a + 3; x <= b - 3; x += 2.1) { if (++i % 7 === 0) continue; pts.push([x, y]); }   // a service gap every six panels
  }
  const geo = new THREE.BoxGeometry(2.0, 0.1, 3.4), base = new THREE.BoxGeometry(1.6, 0.6, 0.12);
  const S = new THREE.InstancedMesh(geo, sm, pts.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.2), one = new THREE.Vector3(1, 1, 1), inv = root.matrixWorld.clone().invert();
  pts.forEach(([x, y], i) => { m4.compose(new THREE.Vector3(x, 62.75, -y), q, one).premultiply(inv); S.setMatrixAt(i, m4); });
  S.computeBoundingBox(); S.computeBoundingSphere(); S.receiveShadow = true; root.add(S);
  return pts.length;
}
// Phase 36: real stadium seats on the two grandstands. The model had one flat green slab per tier; each slab is
// taken out and a row of individual seats (pan + backrest, facing the pitch) stands on the tread, with an aisle
// every 24 seats. Phones get a light seat (a few faces); desktops a solid one.
function buildSeats(root) {
  let sm = null; const v = new THREE.Vector3(), tiers = [];
  root.traverse((o) => { if (!o.isMesh || !o.material || o.material.name !== 'Seat_Green' || !o.geometry.index) return; sm = o.material;
    const g = o.geometry, P = g.attributes.position, I = g.index.array;
    for (let k = 0; k < I.length; k += 36) { const bb = new THREE.Box3(); for (let j = k; j < k + 36 && j < I.length; j++) bb.expandByPoint(v.fromBufferAttribute(P, I[j]).applyMatrix4(o.matrixWorld)); tiers.push(bb); }
    g.setIndex([]); });
  if (!sm || !tiers.length) return 0;
  const LITE = isTouch || LOW;
  let geo;
  if (LITE) {   // pan top, backrest front and back: 6 triangles
    const q = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d];
    const P = [ ...q([-0.21, 0.44, -0.23], [-0.21, 0.44, 0.23], [0.21, 0.44, 0.23], [0.21, 0.44, -0.23]),
      ...q([-0.2, 0.44, 0.23], [-0.2, 0.44, -0.23], [-0.26, 0.9, -0.23], [-0.26, 0.9, 0.23]),
      ...q([-0.2, 0.44, -0.23], [-0.2, 0.44, 0.23], [-0.26, 0.9, 0.23], [-0.26, 0.9, -0.23]) ];
    geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.computeVertexNormals();
  } else {
    const pan = new THREE.BoxGeometry(0.42, 0.07, 0.46); pan.translate(0, 0.44, 0);
    const back = new THREE.BoxGeometry(0.06, 0.46, 0.46); back.rotateZ(-0.14); back.translate(-0.22, 0.68, 0);
    const stem = new THREE.BoxGeometry(0.1, 0.4, 0.1); stem.translate(-0.05, 0.2, 0);
    geo = mergeGeometries([pan, back, stem]); [pan, back, stem].forEach((x) => x.dispose());
  }
  const mat = sm.clone(); mat.color.setHex(0xffffff); mat.roughness = 0.45; mat.side = THREE.DoubleSide;
  const pts = [];
  for (const bb of tiers) {
    const left = bb.max.x < 100, cx = (bb.min.x + bb.max.x) / 2, y0 = -bb.max.z + 0.6, y1 = -bb.min.z - 0.6, h = bb.min.y;   // seats stand on the tread
    let i = 0; for (let y = y0; y <= y1; y += 0.58) { if (++i % 26 >= 24) continue; pts.push([cx, y, h, left]); }
  }
  const S = new THREE.InstancedMesh(geo, mat, pts.length), m4 = new THREE.Matrix4(), inv = root.matrixWorld.clone().invert(), one = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
  const qL = new THREE.Quaternion(), qR = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);
  pts.forEach(([x, y, h, left], i) => { m4.compose(new THREE.Vector3(x, h, -y), left ? qL : qR, one).premultiply(inv); S.setMatrixAt(i, m4);
    S.setColorAt(i, C.setHex(0x1f8a5a).multiplyScalar(0.92 + ((i * 7919) % 13) / 100)); });
  S.computeBoundingBox(); S.computeBoundingSphere(); S.castShadow = !LITE; S.receiveShadow = true; root.add(S);
  return pts.length;
}
// Phase 37: the long outer walls of the two grandstands were 180 m of bare stone. They now carry the main
// building's language: cream pilasters every 15 m, a green panel with a gold pointed arch and lattice in each bay,
// and a gold band along the top.
function archTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#1b6d48'); gr.addColorStop(1, '#0f4a31'); g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  const arch = (m) => { g.beginPath(); g.moveTo(28 + m, 300 - m); g.lineTo(28 + m, 140); g.quadraticCurveTo(28 + m, 60 + m * 0.6, 128, 22 + m * 1.3); g.quadraticCurveTo(228 - m, 60 + m * 0.6, 228 - m, 140); g.lineTo(228 - m, 300 - m); g.closePath(); };
  g.save(); arch(10); g.clip(); g.strokeStyle = 'rgba(214,178,96,0.32)'; g.lineWidth = 2;          // lattice inside the arch
  for (let k = -320; k < 576; k += 26) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 320, 320); g.stroke(); g.beginPath(); g.moveTo(k + 320, 0); g.lineTo(k, 320); g.stroke(); }
  g.restore();
  g.strokeStyle = '#d9b563'; g.lineWidth = 7; arch(0); g.stroke(); g.lineWidth = 3; arch(14); g.stroke();
  g.fillStyle = '#d9b563'; g.beginPath(); g.arc(128, 6, 6, 0, 6.283); g.fill();
  g.strokeStyle = '#c9a457'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 314);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function buildStandWalls(root) {
  const mats = {}; root.traverse((o) => { if (o.isMesh && o.material && !Array.isArray(o.material)) mats[o.material.name] = o.material; });
  const stone = mats.Stone_Cream, gold = mats.Gold_Trim; if (!stone || !gold) return 0;
  const inv = root.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  const Y0 = -273.5, Y1 = -93.5, BAY = 15, N = Math.round((Y1 - Y0) / BAY), bw = (Y1 - Y0) / N;
  const sides = [[-92.01, -1], [292.01, 1]];
  const pilG = new THREE.BoxGeometry(0.7, 12.4, 1.3); pilG.translate(0, 6.2, 0);
  const panG = new THREE.PlaneGeometry(bw - 2.6, 9.2); panG.translate(0, 6.3, 0);
  const pm = new THREE.MeshStandardMaterial({ map: archTex(), roughness: 0.55, metalness: 0.1 });
  const pil = new THREE.InstancedMesh(pilG, stone, 2 * (N + 1)), pan = new THREE.InstancedMesh(panG, pm, 2 * N);
  let ip = 0, ia = 0;
  for (const [x, sx] of sides) {
    const q = new THREE.Quaternion().setFromAxisAngle(up, sx < 0 ? -Math.PI / 2 : Math.PI / 2);
    for (let i = 0; i <= N; i++) { m4.compose(new THREE.Vector3(x + sx * 0.3, 0, -(Y0 + i * bw)), q, one).premultiply(inv); pil.setMatrixAt(ip++, m4); }
    for (let i = 0; i < N; i++) { m4.compose(new THREE.Vector3(x + sx * 0.04, 0, -(Y0 + (i + 0.5) * bw)), q, one).premultiply(inv); pan.setMatrixAt(ia++, m4); }
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, Y1 - Y0 + 1.4), gold);
    band.position.set(x + sx * 0.25, 12.15, -(Y0 + Y1) / 2); band.updateMatrix(); band.applyMatrix4(inv); root.add(band);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, Y1 - Y0 + 1.4), stone);
    plinth.position.set(x + sx * 0.22, 0.45, -(Y0 + Y1) / 2); plinth.updateMatrix(); plinth.applyMatrix4(inv); root.add(plinth);
  }
  for (const im of [pil, pan]) { im.computeBoundingBox(); im.computeBoundingSphere(); im.receiveShadow = true; im.castShadow = !isTouch; root.add(im); }
  return ip + ia;
}
// Phase 41: the east, west and north boundary walls were plain grey-white slabs 9 m high, seen along every road.
// They get the same dress as the gate side: cream pilasters every ~10 m, green arched lattice panels between, a gold
// band under the coping and a stone plinth. Faces measured from the model (outer face, outward normal).
function buildBoundaryWalls(root) {
  const mats = {}; root.traverse((o) => { if (o.isMesh && o.material && !Array.isArray(o.material)) mats[o.material.name] = o.material; });
  const stone = mats.Stone_Cream, gold = mats.Gold_Trim; if (!stone || !gold) return 0;
  const segs = [  // [x0, y0, x1, y1, nx, ny] in Blender coordinates
    [422.0, -371, 422.0, -151, 1, 0], [422.0, -117, 422.0, 122, 1, 0],
    [-194.1, -371, -194.1, -151, -1, 0], [-194.1, -117, -194.1, 122, -1, 0],
    [-192, 122.97, 420, 122.97, 0, 1]];
  const inv = root.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  const H = 9.0, BAY = 10;
  let NP = 0, NA = 0; const lay = segs.map((sg) => { const L = Math.hypot(sg[2] - sg[0], sg[3] - sg[1]), n = Math.max(1, Math.round(L / BAY)); NP += n + 1; NA += n; return { sg, L, n, bw: L / n }; });
  const pilG = new THREE.BoxGeometry(0.75, H - 0.15, 1.0); pilG.translate(0, (H - 0.15) / 2, 0);
  const capG = new THREE.BoxGeometry(1.05, 0.3, 1.25); capG.translate(0, H - 0.05, 0); const pilM = mergeGeometries([pilG.toNonIndexed(), capG.toNonIndexed()]);
  const bwAvg = lay[0].bw, panG = new THREE.PlaneGeometry(bwAvg - 2.0, 6.4); panG.translate(0, 4.3, 0);
  const pm = new THREE.MeshStandardMaterial({ map: archTex(), roughness: 0.55, metalness: 0.1 });
  const pil = new THREE.InstancedMesh(pilM, stone, NP), pan = new THREE.InstancedMesh(panG, pm, NA);
  let ip = 0, ia = 0;
  for (const { sg, L, n, bw } of lay) {
    const [x0, y0, x1, y1, nx, ny] = sg, tx = (x1 - x0) / L, ty = (y1 - y0) / L;
    const q = new THREE.Quaternion().setFromAxisAngle(up, Math.atan2(nx, -ny)), at = (d, o) => new THREE.Vector3(x0 + tx * d + nx * o, 0, -(y0 + ty * d + ny * o));
    for (let i = 0; i <= n; i++) { m4.compose(at(i * bw, 0.45), q, one).premultiply(inv); pil.setMatrixAt(ip++, m4); }
    for (let i = 0; i < n; i++) { m4.compose(at((i + 0.5) * bw, 0.04), q, new THREE.Vector3(bw / bwAvg, 1, 1)).premultiply(inv); pan.setMatrixAt(ia++, m4); }
    const mid = at(L / 2, 0), band = new THREE.Mesh(new THREE.BoxGeometry(L + 1, 0.4, 0.5), gold);
    band.position.copy(at(L / 2, 0.22)).setY(H - 0.45); band.quaternion.copy(q); band.updateMatrix(); band.applyMatrix4(inv); root.add(band);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(L + 1, 0.8, 0.5), stone);
    plinth.position.copy(at(L / 2, 0.22)).setY(0.4); plinth.quaternion.copy(q); plinth.updateMatrix(); plinth.applyMatrix4(inv); plinth.receiveShadow = true; root.add(plinth);
    void mid;
  }
  for (const im of [pil, pan]) { im.computeBoundingBox(); im.computeBoundingSphere(); im.receiveShadow = true; im.castShadow = !isTouch && im === pil; root.add(im); }
  return ip + ia;
}
// Phase 38: the parked cars and buses on the roads were stacks of boxes. Each one is found from its head and tail
// lights (position, heading, length), the boxes are taken out, and a shaped vehicle stands in its place: a car with
// a curved side profile, glass cabin, wheel arches, wheels and lights; a bus with a window band. Colours are kept.
function carGeos(L, W, bus) {
  const sh = new THREE.Shape(), h = L / 2;
  if (bus) {
    sh.moveTo(-h, 0.9); sh.lineTo(-h, 5.0); sh.quadraticCurveTo(-h, 5.3, -h + 0.4, 5.3); sh.lineTo(h - 1.0, 5.3); sh.quadraticCurveTo(h, 5.3, h, 4.4); sh.lineTo(h, 0.9);
  } else {
    sh.moveTo(-h, 0.95); sh.lineTo(-h, 2.55); sh.quadraticCurveTo(-h, 3.05, -h + 0.7, 3.1); sh.lineTo(h - 1.3, 3.05); sh.quadraticCurveTo(h - 0.05, 2.95, h, 2.35); sh.lineTo(h, 0.95);
  }
  const wx = bus ? h - 6.2 : h - 2.75, wr = 1.3;   // wheel arches
  sh.lineTo(wx + wr + 0.25, 0.95); sh.absarc(wx, 0.95, wr + 0.25, 0, Math.PI, false); sh.lineTo(-wx + wr + 0.25, 0.95); sh.absarc(-wx, 0.95, wr + 0.25, 0, Math.PI, false); sh.lineTo(-h, 0.95);
  const body = new THREE.ExtrudeGeometry(sh, { depth: W - 0.5, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.25, bevelSegments: LOW ? 1 : 3, curveSegments: LOW ? 5 : 10 }); body.translate(0, 0, -(W - 0.5) / 2);
  const gs = new THREE.Shape();
  if (bus) { gs.moveTo(-h + 0.6, 2.8); gs.lineTo(-h + 0.6, 4.7); gs.lineTo(h - 0.3, 4.7); gs.lineTo(h + 0.05, 3.0); gs.lineTo(h + 0.05, 2.8); }
  else { gs.moveTo(-h + 2.3, 3.0); gs.quadraticCurveTo(-h + 3.2, 4.55, -h + 4.6, 4.65); gs.lineTo(h - 6.4, 4.7); gs.quadraticCurveTo(h - 5.2, 4.6, h - 3.7, 3.0); }
  const glass = new THREE.ExtrudeGeometry(gs, { depth: bus ? W + 0.06 : W - 1.0, bevelEnabled: !bus, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: LOW ? 1 : 3, curveSegments: LOW ? 4 : 8 }); glass.translate(0, 0, -(bus ? W + 0.06 : W - 1.0) / 2);
  const parts = [body, glass];
  if (!bus) { const roof = new THREE.BoxGeometry(L * 0.33, 0.12, W - 1.3); roof.translate(-h + 4.6 + L * 0.165 - 0.6, 4.72, 0); parts.push(roof.toNonIndexed()); }
  return { body: mergeGeometries(bus ? [body] : [body, parts[2]]), glass, wx, wr };
}
function buildCars(root) {
  const v = new THREE.Vector3(), heads = [], tails = [], colours = [];
  const grab = (o, list) => { const g = o.geometry, P = g.attributes.position, I = g.index ? g.index.array : null, n = I ? I.length : P.count;
    for (let k = 0; k < n; k += 3) { v.set(0, 0, 0); for (let j = 0; j < 3; j++) v.add(new THREE.Vector3().fromBufferAttribute(P, I ? I[k + j] : k + j).applyMatrix4(o.matrixWorld)); v.multiplyScalar(1 / 3);
      let c = list.find((q) => Math.hypot(q.x - v.x, q.z - v.z) < 6); if (!c) list.push(c = { x: 0, z: 0, n: 0, sx: 0, sz: 0 }); c.sx += v.x; c.sz += v.z; c.n++; c.x = c.sx / c.n; c.z = c.sz / c.n; } };
  const old = [];
  root.traverse((o) => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const n = o.material.name;
    if (n === 'Head_Light') grab(o, heads); else if (n === 'Tail_Light') grab(o, tails);
    else if (/^Car_\d/.test(n)) { const g = o.geometry, P = g.attributes.position; for (let i = 0; i < P.count; i += 6) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); colours.push([v.x, v.z, o.material.color]); } }
    else return; old.push(o); });
  const cars = [];
  for (const hd of heads) { let best = null, bd = 1e9; for (const t of tails) { const d = Math.hypot(t.x - hd.x, t.z - hd.z); if (d < bd && d < 45) { bd = d; best = t; } } if (!best) continue;
    const cx = (hd.x + best.x) / 2, cz = (hd.z + best.z) / 2; let col = null, cd = 1e9; for (const [x, z, c] of colours) { const d = Math.hypot(x - cx, z - cz); if (d < cd) { cd = d; col = c; } }
    cars.push({ x: cx, z: cz, yaw: Math.atan2(-(hd.z - best.z), hd.x - best.x), L: bd + 0.3, col: col ? col.clone() : new THREE.Color(0x888888) }); }
  if (!cars.length) return 0;
  for (const o of old) { if (o.geometry.index) o.geometry.setIndex([]); else o.visible = false; }
  const W = 6.1, inv = root.matrixWorld.clone().invert(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const paint = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.55, envMapIntensity: 1.2 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x1b2633, roughness: 0.08, metalness: 0.6, envMapIntensity: 1.6 });
  const tyreM = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: 0.85 }), rimM = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: 0.3, metalness: 0.85 });
  const headM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d6, emissiveIntensity: 1.4 }), tailM = new THREE.MeshStandardMaterial({ color: 0x8a0d0d, emissive: 0xff2020, emissiveIntensity: 1.2 });
  const tyreG = new THREE.CylinderGeometry(1.3, 1.3, 0.85, isTouch ? 14 : 22); tyreG.rotateX(Math.PI / 2);
  const rimG = new THREE.CylinderGeometry(0.78, 0.78, 0.9, isTouch ? 10 : 16); rimG.rotateX(Math.PI / 2);
  const lampG = new THREE.BoxGeometry(0.2, 0.45, 1.3);
  for (const bus of [false, true]) {
    const list = cars.filter((c) => (c.L > 25) === bus); if (!list.length) continue;
    const Lr = bus ? Math.max(...list.map((c) => c.L)) : 15.6, G = carGeos(Lr, W, bus);
    const B = new THREE.InstancedMesh(G.body, paint, list.length), Gl = new THREE.InstancedMesh(G.glass, glassM, list.length);
    const T = new THREE.InstancedMesh(tyreG, tyreM, list.length * 4), R = new THREE.InstancedMesh(rimG, rimM, list.length * 4);
    const H = new THREE.InstancedMesh(lampG, headM, list.length * 2), Tl = new THREE.InstancedMesh(lampG, tailM, list.length * 2);
    const place = (im, i, lx, ly, lz, c) => { const sc = c.L / Lr; q.setFromAxisAngle(up, c.yaw); const p = new THREE.Vector3(lx * sc, ly, lz).applyQuaternion(q).add(new THREE.Vector3(c.x, 0, c.z));
      m4.compose(p, q, new THREE.Vector3(im === B || im === Gl ? sc : 1, 1, 1)).premultiply(inv); im.setMatrixAt(i, m4); };
    list.forEach((c, i) => {
      place(B, i, 0, 0, 0, c); B.setColorAt(i, c.col); place(Gl, i, 0, 0, 0, c);
      let k = 0; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { place(T, i * 4 + k, sx * G.wx, 1.3, sz * (W / 2 - 0.3), c); place(R, i * 4 + k, sx * G.wx, 1.3, sz * (W / 2 - 0.25), c); k++; }
      [-1, 1].forEach((sz, j) => { place(H, i * 2 + j, Lr / 2 + 0.12, bus ? 1.9 : 2.35, sz * 2.0, c); place(Tl, i * 2 + j, -Lr / 2 - 0.12, bus ? 1.9 : 2.45, sz * 2.0, c); });
    });
    for (const im of [B, Gl, T, R, H, Tl]) { im.computeBoundingBox(); im.computeBoundingSphere(); im.castShadow = !isTouch && (im === B); im.receiveShadow = true; root.add(im); }
  }
  return cars.length;
}
function buildGreenery(root) {
  root.updateMatrixWorld(true);
  const LITE = isTouch || LOW, inv = root.matrixWorld.clone().invert();
  const found = { Shrub: [], Tree_Dark: [] }, v = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return; const nm = ((Array.isArray(o.material) ? o.material[0] : o.material).name || '').replace(/\.\d+$/, '');
    if (!found[nm]) return;
    if (!o.geometry.index) o.geometry.setIndex([...Array(o.geometry.attributes.position.count).keys()]);
    const g = o.geometry, P = g.attributes.position, I = g.index.array, N = P.count;
    // vertices at the same spot are one point (glTF splits them along seams)
    const key = new Map(), id = new Int32Array(N);
    for (let i = 0; i < N; i++) { const k = Math.round(P.getX(i) * 200) + ',' + Math.round(P.getY(i) * 200) + ',' + Math.round(P.getZ(i) * 200); let j = key.get(k); if (j == null) { j = key.size; key.set(k, j); } id[i] = j; }
    const par = new Int32Array(key.size).map((_, i) => i); const f = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
    for (let t = 0; t < I.length; t += 3) { const a = f(id[I[t]]), b = f(id[I[t + 1]]), c = f(id[I[t + 2]]); par[b] = a; par[f(c)] = a; }
    const M = o.matrixWorld.clone().premultiply(inv), comp = new Map();
    for (let i = 0; i < N; i++) { const r = f(id[i]); let b = comp.get(r); if (!b) { b = new THREE.Box3(); comp.set(r, b); } b.expandByPoint(v.fromBufferAttribute(P, i).applyMatrix4(M)); }
    found[nm].push({ o, g, I, id, f, comp });
  });
  // a piece is a "blob" plant when it is compact; long hedges and flat beds stay as they are
  const plants = { Shrub: [], Tree_Dark: [] };
  for (const nm of ['Shrub', 'Tree_Dark']) for (const F of found[nm]) {
    const drop = new Set(); let boxes = []; const split = {};
    for (const [r, b] of F.comp) { const s = b.getSize(v); const w = Math.max(s.x, s.z), h = s.y;
      { const c = b.getCenter(new THREE.Vector3()); if (c.x < -215 || c.x > 435 || c.z < (LOW ? -75 : -125) || c.z > 400) continue; }   // the far woods stay as they are
      const ok = nm === 'Shrub' ? (w < 5 && h > 0.25 && w / Math.max(0.1, Math.min(s.x, s.z)) < 2.6) : (w < 16 && h > 1.2);
      if (!ok) {
        // joined rows and clumps: split them into single plants at the tops of the height map
        const far = nm === 'Tree_Dark' ? w > (LOW ? 60 : 260) : w > 120;   // Phase 43: low keeps the lighter set   // Phase 42: the big joined groves inside the walls split too
        if (far || h < 0.3 || b.min.y > 5) continue;
        if (nm === 'Shrub') { const c = b.getCenter(new THREE.Vector3()); if (c.x > 15 && c.x < 185 && c.z > 4.4 && c.z < 13.6 && b.max.y < 2.4) { drop.add(r); continue; } }
        (split[nm] ||= new Map()).set(r, { b: b.clone(), cells: new Map() }); drop.add(r); continue;
      }
      // Phase 27 hedges already cover the front plaza rows
      if (nm === 'Shrub') { const c = b.getCenter(new THREE.Vector3()); if (c.x > 15 && c.x < 185 && c.z > 4.4 && c.z < 13.6 && b.max.y < 2.4) { drop.add(r); continue; } }
      drop.add(r); boxes.push(b.clone()); }
    if (split[nm]) {
      const CS = nm === 'Tree_Dark' ? 1.0 : 0.3, K = nm === 'Tree_Dark' ? 3 : 2, M = F.o.matrixWorld.clone().premultiply(inv), P = F.g.attributes.position;
      for (let i = 0; i < P.count; i++) { const sp = split[nm].get(F.f(F.id[i])); if (!sp) continue; v.fromBufferAttribute(P, i).applyMatrix4(M);
        const k = Math.floor(v.x / CS) + ',' + Math.floor(v.z / CS); const c = sp.cells.get(k); if (c == null || v.y > c) sp.cells.set(k, v.y); }
      for (const { b, cells } of split[nm].values()) {
        const base = b.min.y, hh = b.max.y - base, tops = [];
        for (const [k, y] of cells) { if (y < base + 0.45 * hh) continue; const [ix, iz] = k.split(',').map(Number); let top = true;
          for (let dx = -K; dx <= K && top; dx++) for (let dz = -K; dz <= K; dz++) { if (!dx && !dz) continue; const o2 = cells.get((ix + dx) + ',' + (iz + dz)); if (o2 != null && (o2 > y || (o2 === y && (dx < 0 || (dx === 0 && dz < 0))))) { top = false; break; } }
          if (top) tops.push([(ix + 0.5) * CS, (iz + 0.5) * CS, y]); }
        const half = Math.min(b.max.x - b.min.x, b.max.z - b.min.z) / 2, rMax = nm === 'Tree_Dark' ? 6 : 1.1;
        for (const [x, z, y] of tops) { let nd = 1e9; for (const [x2, z2] of tops) { const d = Math.hypot(x - x2, z - z2); if (d > 0 && d < nd) nd = d; }
          const rr = Math.max(nm === 'Tree_Dark' ? 1.8 : 0.4, Math.min(rMax, half * 1.05, nd * 0.62));
          const bx = new THREE.Box3(new THREE.Vector3(x - rr, base, z - rr), new THREE.Vector3(x + rr, y, z + rr)); bx.split = true; boxes.push(bx); }
      }
    }
    // tree canopies made of several overlapping balls are one tree
    if (nm === 'Tree_Dark') { let merged = true; while (merged) { merged = false;
      for (let i = 0; i < boxes.length && !merged; i++) for (let j = i + 1; j < boxes.length; j++) { if (boxes[i].split || boxes[j].split) continue; const a = boxes[i].clone().expandByScalar(-0.4); if (a.intersectsBox(boxes[j]) && boxes[i].clone().union(boxes[j]).getSize(v).x < 16) { boxes[i].union(boxes[j]); boxes.splice(j, 1); merged = true; break; } } } }
    plants[nm].push(...boxes);
    if (drop.size) { const keep = []; for (let t = 0; t < F.I.length; t += 3) if (!drop.has(F.f(F.id[F.I[t]]))) keep.push(F.I[t], F.I[t + 1], F.I[t + 2]); F.g.setIndex(keep); }
  }
  const G = new THREE.Group(); G.name = 'Greenery';
  const make = (boxes, kind) => {
    if (!boxes.length) return;
    const tx = leafTex(kind), { core, leaves } = plantGeo(kind === 'tree' ? (LITE ? 120 : 240) : (LITE ? 34 : 64), kind === 'tree' && !LITE ? 2 : 1, kind === 'tree' ? 7 : 3);
    const coreM = new THREE.MeshStandardMaterial({ color: kind === 'tree' ? 0x1f4a1c : 0x23521f, roughness: 0.95 });
    foliage(coreM, { h0: 0, h1: 2, sway: kind === 'tree' ? 0.04 : 0.02, flutter: 0.01, vary: 0.14, clump: 0.35, rough: 0.95, leaf: kind === 'tree' ? 1.4 : 3.6 });
    const leafM = new THREE.MeshStandardMaterial({ map: tx, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, color: 0xffffff });
    foliage(leafM, { h0: 0, h1: 2, sway: kind === 'tree' ? 0.05 : 0.025, flutter: 0.03, vary: 0.16, rough: 0.75 });
    const cI = new THREE.InstancedMesh(core, coreM, boxes.length), lI = new THREE.InstancedMesh(leaves, leafM, boxes.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
    boxes.forEach((b, i) => { const sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
      const k = kind === 'tree' ? 1.08 : 1.12;           // leaf tips stick out a little past the old blob
      s.set(sz.x / 2 * k, sz.y / 2 * k, sz.z / 2 * k); p.set(c.x, b.min.y - (kind === 'tree' ? 0 : 0.05), c.z);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (i * 2.399) % 6.283); m4.compose(p, q, s); cI.setMatrixAt(i, m4); lI.setMatrixAt(i, m4); });
    if (kind === 'tree') { lI.userData.lod = { geo: plantGeo(LITE ? 50 : 80, 1, 7).leaves, d: 120 }; cI.userData.lod = { geo: plantGeo(0, 1, 7).core, d: 9999 }; }
    else { lI.userData.lod = { geo: null, d: 110 }; cI.userData.lod = { geo: plantGeo(0, 0, 3).core, d: 70 }; }
    cI.castShadow = !isTouch && kind === 'tree'; cI.receiveShadow = true; lI.receiveShadow = true; cI.computeBoundingSphere(); lI.computeBoundingSphere();
    G.add(cI, lI);
  };
  make(plants.Shrub, 'bush'); make(plants.Tree_Dark, 'tree');
  root.add(G);
  return { bushes: plants.Shrub.length, trees: plants.Tree_Dark.length };
}
// Phase 28: speed. The campus model is a few huge meshes that each cover the whole site, and the palms, bushes and trees
// are instanced over the whole site too, so everything was drawn every frame, even what is behind the camera. Here each
// big mesh is cut into 60 m tiles (they share the original vertex data, only the triangle lists are new) and each big
// instanced set into tiles too, so the renderer skips whatever is out of view. The originals stay, hidden, for picking.
const LODS = []; let lodTick = 0;
function updateLOD() {
  const cx = camera.position.x, cz = camera.position.z;
  for (const L of LODS) { const near = Math.hypot(L.x - cx, L.z - cz) < L.d * LODK; L.near.visible = near; if (L.far) L.far.visible = !near; }
}
function chunkify(root, CS = isTouch ? 160 : 100, MCS = isTouch ? 160 : 110) {
  root.updateMatrixWorld(true);
  const v = new THREE.Vector3(), list = [];
  root.traverse((o) => { if (o.isMesh && o.visible && !o.userData.chunked && !Array.isArray(o.material)) list.push(o); });
  let made = 0;
  for (const o of list) {
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
    if (o.isInstancedMesh) o.computeBoundingBox();
    const wb = (o.isInstancedMesh ? o.boundingBox : g.boundingBox).clone().applyMatrix4(o.matrixWorld), ws = wb.getSize(new THREE.Vector3());
    if (Math.max(ws.x, ws.z) < 2.2 * CS) continue;
    if (o.isInstancedMesh) {
      if (o.count < 24 || o.instanceMatrix.usage !== THREE.StaticDrawUsage && o.userData.dynamic) continue;
      const cells = new Map(), m4 = new THREE.Matrix4();
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); v.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld);
        const k = Math.floor(v.x / CS) + ',' + Math.floor(v.z / CS); (cells.get(k) || cells.set(k, []).get(k)).push(i); }
      if (cells.size < 2) continue;
      const inst = Object.entries(g.attributes).filter(([, a]) => a.isInstancedBufferAttribute);
      for (const ids of cells.values()) {
        let geo = g;
        if (inst.length) { geo = new THREE.BufferGeometry(); geo.index = g.index; for (const [n, a] of Object.entries(g.attributes)) geo.setAttribute(n, a);
          for (const [n, a] of inst) { const s = a.itemSize, arr = new a.array.constructor(ids.length * s); ids.forEach((id, j) => { for (let c = 0; c < s; c++) arr[j * s + c] = a.array[id * s + c]; });
            geo.setAttribute(n, new THREE.InstancedBufferAttribute(arr, s, a.normalized)); }
          geo.boundingBox = g.boundingBox; geo.boundingSphere = g.boundingSphere; }
        const im = new THREE.InstancedMesh(geo, o.material, ids.length);
        ids.forEach((id, j) => { o.getMatrixAt(id, m4); im.setMatrixAt(j, m4); if (o.instanceColor) { const c = new THREE.Color(); o.getColorAt(id, c); im.setColorAt(j, c); } });
        im.castShadow = o.castShadow; im.receiveShadow = o.receiveShadow; im.renderOrder = o.renderOrder; im.name = o.name; im.userData = { ...o.userData, chunked: true };
        im.position.copy(o.position); im.quaternion.copy(o.quaternion); im.scale.copy(o.scale); im.customDepthMaterial = o.customDepthMaterial; im.customDistanceMaterial = o.customDistanceMaterial;
        im.computeBoundingSphere(); o.parent.add(im); made++;
        const lod = o.userData.lod;
        if (lod) { let far = null; const cen = new THREE.Vector3(); ids.forEach((id) => { o.getMatrixAt(id, m4); cen.add(v.setFromMatrixPosition(m4).applyMatrix4(o.matrixWorld)); }); cen.divideScalar(ids.length);
          if (lod.geo) { far = new THREE.InstancedMesh(lod.geo, o.material, ids.length); ids.forEach((id, j) => { o.getMatrixAt(id, m4); far.setMatrixAt(j, m4); if (o.instanceColor) { const c = new THREE.Color(); o.getColorAt(id, c); far.setColorAt(j, c); } });
            far.castShadow = o.castShadow; far.receiveShadow = o.receiveShadow; far.position.copy(o.position); far.quaternion.copy(o.quaternion); far.scale.copy(o.scale); far.userData = { chunked: true };
            far.computeBoundingSphere(); far.visible = false; o.parent.add(far); }
          LODS.push({ x: cen.x, z: cen.z, d: lod.d + CS * 0.5, near: im, far }); }
      }
    } else {
      if (!g.index) continue; const I = g.index.array, P = g.attributes.position; if (I.length < 3 * 45000) continue;
      const M = o.matrixWorld, cells = new Map();
      for (let t = 0; t < I.length; t += 3) { let x = 0, z = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(P, I[t + k]).applyMatrix4(M); x += v.x; z += v.z; }
        const key = Math.floor(x / 3 / MCS) + ',' + Math.floor(z / 3 / MCS); let a = cells.get(key); if (!a) { a = []; cells.set(key, a); } a.push(I[t], I[t + 1], I[t + 2]); }
      if (cells.size < 2) continue;
      for (const tri of cells.values()) {
        const geo = new THREE.BufferGeometry(); for (const [n, a] of Object.entries(g.attributes)) geo.setAttribute(n, a);
        for (const [n, a] of Object.entries(g.morphAttributes)) geo.morphAttributes[n] = a;
        geo.setIndex(new THREE.BufferAttribute(I.length > 65535 && g.index.array instanceof Uint32Array ? new Uint32Array(tri) : new (g.index.array.constructor)(tri), 1));
        const bb = new THREE.Box3(); for (const i of tri) bb.expandByPoint(v.fromBufferAttribute(P, i)); geo.boundingBox = bb; geo.boundingSphere = bb.getBoundingSphere(new THREE.Sphere());
        const m = new THREE.Mesh(geo, o.material); m.name = o.name; m.userData = { ...o.userData, chunked: true };
        m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder;
        m.customDepthMaterial = o.customDepthMaterial; m.customDistanceMaterial = o.customDistanceMaterial; o.parent.add(m); made++;
      }
    }
    o.visible = false; o.userData.chunkedSrc = true;
  }
  return made;
}
// Phase 24d: the fountain garden. The old jets were still blue shapes; now the water moves: 16 arching jets and a tall
// centre column made of flowing, glinting streams, a few thousand droplets that fly along the same arcs (all moved on
// the graphics card, so it costs almost nothing), white foam where the jets land, and rings spreading over the pool.
const FNT = { c: [100, -30], pool: 1.44, r0: 2.55, h0: 5.75, r1: 5.45, peak: 10.2, n: 28, rim: 5.95, rimN: 12, rimH: 4.3, wall: 6.74, top: 2.02 };
function fountainArc(s) {   // s 0..1 along a jet: [radius, height]
  const { h0, pool, peak } = FNT, d = h0 - pool;
  // h(s) = h0 + A s - (A + d) s^2, with the top of the arc at `peak`
  const A = 2 * (peak - h0) + 2 * Math.sqrt((peak - h0) * (peak - h0) + (peak - h0) * d);
  return [FNT.r0 + (FNT.r1 - FNT.r0) * s, h0 + A * s - (A + d) * s * s, A];
}
function clearOldJets(root) {
  root.updateMatrixWorld(true); const v = new THREE.Vector3(), [cx, cy] = FNT.c;
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry.index) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material; if ((m.name || '') !== 'Water') return;
    const g = o.geometry, pos = g.attributes.position, idx = g.index.array, keep = [];
    const jet = (i) => { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); return Math.hypot(v.x - cx, -v.z - cy) < 9 && v.y > 2.4; };
    for (let t = 0; t < idx.length; t += 3) if (!(jet(idx[t]) || jet(idx[t + 1]) || jet(idx[t + 2]))) keep.push(idx[t], idx[t + 1], idx[t + 2]);
    if (keep.length < idx.length) g.setIndex(keep);
  });
}
const FNT_U = { uT: NAT.t, uPx: { value: 400 } };
const STREAM_VS = `
  attribute float aSeed; varying vec2 vUv; varying vec3 vN; varying float vSeed; varying vec3 vV;
  void main() {
    vUv = uv; vSeed = aSeed;
    vec3 p = position + normal * (uv.x * 0.07);                    // the stream spreads a little as it falls
    vec4 mv = modelViewMatrix * vec4(p, 1.0); vV = -mv.xyz; vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mv;
  }`;
const STREAM_FS = `
  uniform float uT; varying vec2 vUv; varying vec3 vN; varying float vSeed; varying vec3 vV;
  float h1(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    float u = vUv.x, t = uT * 1.35 + vSeed * 7.0;
    // bright streaks racing along the stream, broken up so it reads as moving water, not a pipe
    float s1 = sin(u * 46.0 - t * 9.0 + sin(vUv.y * 6.283) * 1.3);
    float s2 = sin(u * 83.0 - t * 15.0 + vUv.y * 12.566 + vSeed * 3.0);
    float st = smoothstep(0.35, 1.0, s1 * 0.6 + s2 * 0.4);
    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
    float ends = smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.86, 1.0, u));
    float a = (0.3 + fres * 0.6 + st * 0.5) * ends * (0.85 + 0.15 * sin(t * 3.0 + u * 20.0));
    vec3 col = mix(vec3(0.45, 0.68, 0.86), vec3(1.0), clamp(st * 0.85 + fres * 0.5, 0.0, 1.0));
    gl_FragColor = vec4(col, a);
  }`;
const DROP_VS = `
  uniform float uT, uPx; attribute vec4 aD;   // aD: jet angle, phase, kind, random
  varying float vA;
  const float PI = 3.14159265;
  void main() {
    float ang = aD.x, k = aD.z, rnd = aD.w;
    float life = fract(uT * (0.42 + rnd * 0.1) + aD.y);
    vec3 p; float a = 1.0, size = 0.05 + rnd * 0.05;
    if (k < 0.5) {                     // droplets riding the arching jets, drifting off them as they fall
      float s = life;
      float r = ${FNT.r0.toFixed(2)} + ${(FNT.r1 - FNT.r0).toFixed(2)} * s;
      float A = ${fountainArc(0)[2].toFixed(3)}, d = ${(FNT.h0 - FNT.pool).toFixed(3)};
      float h = ${FNT.h0.toFixed(2)} + A * s - (A + d) * s * s;
      float spread = s * s * (0.25 + rnd * 0.35);
      float aj = ang + (rnd - 0.5) * 0.09 * s;
      p = vec3(cos(aj) * (r + spread * (rnd - 0.3)), h + (fract(rnd * 17.0) - 0.5) * spread * 0.6, sin(aj) * (r + spread * (rnd - 0.3)));
      a = smoothstep(0.0, 0.08, s) * (1.0 - smoothstep(0.9, 1.0, s));
    } else if (k < 1.5) {              // the centre column: up fast, opening like an umbrella, falling back into the pool
      float s = life, up = 0.32;
      float rr = s < up ? 0.05 + rnd * 0.06 : (s - up) / (1.0 - up) * (1.2 + rnd * 2.6);
      float hh = s < up ? ${FNT.h0.toFixed(2)} + (s / up) * 7.8 : ${(FNT.h0 + 7.8).toFixed(2)} + 1.3 * sin((s - up) / (1.0 - up) * PI * 0.5) - pow((s - up) / (1.0 - up), 2.0) * ${(FNT.h0 + 9.1 - FNT.pool).toFixed(2)};
      p = vec3(cos(ang) * rr, max(hh, ${FNT.pool.toFixed(2)}), sin(ang) * rr);
      a = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.92, 1.0, s)); size *= 1.15;
    } else if (k > 2.5) {              // the small rim jets: straight up, a crown of drops falling back
      float s = life, up = 0.55;
      float hh = s < up ? ${FNT.pool.toFixed(2)} + (s / up) * ${(FNT.rimH - FNT.pool + 0.3).toFixed(2)} : ${(FNT.rimH + 0.3).toFixed(2)} - pow((s - up) / (1.0 - up), 1.6) * ${(FNT.rimH + 0.3 - FNT.pool).toFixed(2)};
      float rr = ${FNT.rim.toFixed(2)} + (s < up ? 0.0 : (s - up) / (1.0 - up) * (rnd - 0.5) * 0.9);
      float aj = ang + (s < up ? 0.0 : (fract(rnd * 31.0) - 0.5) * 0.12);
      p = vec3(cos(aj) * rr, hh, sin(aj) * rr);
      a = smoothstep(0.0, 0.05, s) * (1.0 - smoothstep(0.9, 1.0, s)); size *= 0.85;
    } else {                           // splash: short hops where the jets hit the water
      float s = fract(life * 2.3);
      float r = ${FNT.r1.toFixed(2)} + (rnd - 0.5) * 0.5 + s * (rnd - 0.4) * 0.6;
      p = vec3(cos(ang) * r, ${FNT.pool.toFixed(2)} + 4.0 * s * (1.0 - s) * (0.35 + rnd * 0.5), sin(ang) * r);
      a = (1.0 - s) * 0.9; size *= 0.8;
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(size * uPx / -mv.z, 1.0, 22.0);
    vA = a; gl_Position = projectionMatrix * mv;
  }`;
const DROP_FS = `
  varying float vA;
  void main() {
    vec2 q = gl_PointCoord - 0.5; float d = dot(q, q) * 4.0;
    float a = (1.0 - smoothstep(0.35, 1.0, d)) * vA * 0.85;
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(vec3(0.6, 0.8, 0.95), vec3(1.0), 1.0 - d), a);
  }`;
const FOAM_FS = `
  uniform float uT; varying vec2 vUv;
  float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    float ang = vUv.x * 6.2832 * 16.0, band = vUv.y;
    float jets = pow(0.5 + 0.5 * cos(ang), 3.0);                       // brightest right under each jet
    float f = n2(vec2(vUv.x * 160.0, band * 6.0 - uT * 1.7)) * 0.6 + n2(vec2(vUv.x * 340.0 + uT, band * 11.0 + uT * 2.3)) * 0.4;
    float edge = smoothstep(0.0, 0.35, band) * (1.0 - smoothstep(0.55, 1.0, band));
    float a = smoothstep(0.42, 0.9, f) * edge * (0.35 + jets * 0.65);
    gl_FragColor = vec4(vec3(0.97, 0.99, 1.0), a * 0.8);
  }`;
function buildFountain(root) {
  clearOldJets(root);
  const G = new THREE.Group(); G.name = 'FountainFX';
  const C = B(FNT.c[0], FNT.c[1], 0);
  const streamMat = new THREE.ShaderMaterial({ uniforms: FNT_U, vertexShader: STREAM_VS, fragmentShader: STREAM_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  // the arching jets and the centre column, as one geometry
  const geos = [];
  const addTube = (pts, rad, seed) => {
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, rad, 7, false);
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(seed), 1)); geos.push(g);
  };
  for (let j = 0; j < FNT.n; j++) {
    const a = j / FNT.n * Math.PI * 2, pts = [];
    for (let i = 0; i <= 24; i++) { const [r, h] = fountainArc(i / 24); pts.push(new THREE.Vector3(Math.cos(a) * r, h, Math.sin(a) * r)); }
    addTube(pts, 0.06, j * 0.37);
  }
  { const pts = []; for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(0, FNT.h0 + i / 12 * 7.6, 0)); addTube(pts, 0.11, 9.1); }
  { const pts = []; for (let i = 0; i <= 12; i++) pts.push(new THREE.Vector3(0.02, FNT.h0 + i / 12 * 6.8, -0.02)); addTube(pts, 0.17, 4.4); }
  // small straight jets standing round the edge of the pool
  for (let j = 0; j < FNT.rimN; j++) {
    const a = (j + 0.5) / FNT.rimN * Math.PI * 2, pts = [];
    for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(Math.cos(a) * FNT.rim, FNT.pool + i / 8 * (FNT.rimH - FNT.pool), Math.sin(a) * FNT.rim));
    addTube(pts, 0.05, 20 + j);
  }
  const streams = new THREE.Mesh(mergeGeos(geos), streamMat); streams.renderOrder = 3; G.add(streams);
  // droplets: everything moves in the vertex shader from the shared clock
  const N = isTouch ? 1800 : LOW ? 2400 : 4200, D = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const q = Math.random(), kind = q < 0.55 ? 0 : q < 0.75 ? 1 : q < 0.88 ? 2 : 3;
    const jet = Math.floor(Math.random() * (kind === 3 ? FNT.rimN : FNT.n));
    const ang = kind === 1 ? Math.random() * Math.PI * 2 : kind === 3 ? (jet + 0.5) / FNT.rimN * Math.PI * 2 : jet / FNT.n * Math.PI * 2 + (kind === 2 ? (Math.random() - 0.5) * 0.25 : 0);
    D.set([ang, Math.random(), kind, Math.random()], i * 4);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); pg.setAttribute('aD', new THREE.Float32BufferAttribute(D, 4));
  pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 7, 0), 12);
  const drops = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: FNT_U, vertexShader: DROP_VS, fragmentShader: DROP_FS, transparent: true, depthWrite: false }));
  drops.renderOrder = 4;
  drops.onBeforeRender = (r, s, cam) => { FNT_U.uPx.value = r.getPixelRatio() * innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360)); };
  G.add(drops);
  // foam ring where the jets land
  const ring = new THREE.Mesh(new THREE.RingGeometry(FNT.r1 - 0.75, FNT.r1 + 0.55, 128, 1),
    new THREE.ShaderMaterial({ uniforms: FNT_U, vertexShader: 'varying vec2 vUv; void main(){ vec2 q = position.xy; float r = length(q); vUv = vec2(atan(q.y, q.x) / 6.2832 + 0.5, (r - ' + (FNT.r1 - 0.75).toFixed(2) + ') / 1.3); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FOAM_FS, transparent: true, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = FNT.pool + 0.03; ring.renderOrder = 2; G.add(ring);
  // the water spilling over the basin wall all the way round (a thin falling sheet with racing streaks)
  const sheetH = FNT.top - 0.04;
  const sheet = new THREE.Mesh(new THREE.CylinderGeometry(FNT.wall + 0.05, FNT.wall + 0.16, sheetH, 160, 1, true),
    new THREE.ShaderMaterial({ uniforms: FNT_U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT; varying vec2 vUv;
        float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          float x = vUv.x * 900.0, y = vUv.y;
          float st = n2(vec2(x * 0.9, y * 3.0 + uT * 2.6)) * 0.6 + n2(vec2(x * 2.3, y * 7.0 + uT * 4.1)) * 0.4;
          float lip = smoothstep(0.9, 1.0, y), foot = 1.0 - smoothstep(0.0, 0.18, y);
          float a = 0.22 + smoothstep(0.45, 0.85, st) * 0.45 + lip * 0.35 + foot * 0.4;
          gl_FragColor = vec4(mix(vec3(0.66, 0.84, 0.95), vec3(1.0), clamp(st * 0.7 + foot + lip * 0.6, 0.0, 1.0)), a * 0.8);
        }` }));
  sheet.position.y = 0.02 + sheetH / 2; sheet.renderOrder = 2; G.add(sheet);
  const foot = new THREE.Mesh(new THREE.RingGeometry(FNT.wall + 0.1, FNT.wall + 0.75, 160, 1), ring.material);
  foot.rotation.x = -Math.PI / 2; foot.position.y = 0.05; G.add(foot);
  // the ILMA emblem on a green pointed-arch plaque at the front of the basin, facing the main path
  {
    const c = document.createElement('canvas'); c.width = 256; c.height = 384; const g = c.getContext('2d');
    const arch = () => { g.beginPath(); g.moveTo(14, 380); g.lineTo(14, 150); g.quadraticCurveTo(14, 60, 128, 8); g.quadraticCurveTo(242, 60, 242, 150); g.lineTo(242, 380); g.closePath(); };
    arch(); const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#0f6b3c'); gr.addColorStop(1, '#073d22'); g.fillStyle = gr; g.fill();
    g.lineWidth = 10; g.strokeStyle = '#e7c46a'; g.stroke(); g.lineWidth = 2; g.strokeStyle = '#fbe7a8'; g.stroke();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const im = new Image(); im.onload = () => { g.save(); arch(); g.clip(); g.drawImage(im, 38, 110, 180, 180); g.restore(); tex.needsUpdate = true; }; im.src = 'assets/emblem.png';
    const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.25), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.5, roughness: 0.35, metalness: 0.15, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.18 }));
    pm.position.set(0, 1.2, FNT.wall + 0.32); G.add(pm);
  }
  // Phase 27: inlaid bands in the plaza round the garden: dark green-grey marble with thin gold lines
  {
    const band = new THREE.MeshStandardMaterial({ color: 0x33403c, roughness: 0.14, metalness: 0, envMapIntensity: 1.4, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xe2bb6a, roughness: 0.25, metalness: 1, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
    for (const [r0, r1, m] of [[17.2, 18.6, band], [17.0, 17.15, gold], [18.65, 18.8, gold], [23.6, 24.2, band], [24.25, 24.35, gold]]) {
      const me = new THREE.Mesh(new THREE.RingGeometry(r0, r1, LOW || isTouch ? 96 : 192, 1), m); me.rotation.x = -Math.PI / 2; me.position.y = 0.09; me.receiveShadow = true; G.add(me);
    }
  }
  // Phase 26b: a clipped hedge round the garden, and beds of pink and white flowers inside it, as in the concept
  {
    const ring = (r0, r1, h, box) => {           // a mounded bed (or a clipped hedge), lumpy so it reads as plants, not a band
      const p = [], rc = (r0 + r1) / 2, rw = (r1 - r0) / 2;
      for (let i = 0; i <= 10; i++) { const t = Math.PI * i / 10, sx = Math.cos(Math.PI - t), sy = Math.sin(t);
        p.push(new THREE.Vector2(rc + rw * (box ? Math.sign(sx) * Math.pow(Math.abs(sx), 0.35) : sx), h * (box ? Math.pow(sy, 0.3) : sy))); }
      const g = new THREE.LatheGeometry(p, LOW || isTouch ? 120 : 240), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z);
        if (y < 0.02) continue;
        const k = box ? 0.05 : 0.16, n = Math.sin(a * 53 + r * 3.1) * 0.5 + Math.sin(a * 131 + y * 9.0) * 0.3 + Math.sin(a * 17 + 1.3) * 0.2;
        const f = 1 + (n * k) / Math.max(r, 1) * 3.0;
        P.setXYZ(i, x * (1 + (f - 1) * 0.2), y * (1 + n * k * 1.5), z * (1 + (f - 1) * 0.2));
      }
      g.computeVertexNormals(); return g; };
    const hedgeM = new THREE.MeshStandardMaterial({ color: 0x1f5a1d, roughness: 0.9 }); foliage(hedgeM, { h0: 0, h1: 3, sway: 0.02, flutter: 0.01, vary: 0.1, clump: 0.35, rough: 0.9, leaf: 4.2 });
    const pinkM = new THREE.MeshStandardMaterial({ color: 0xe0407c, roughness: 0.6 }); foliage(pinkM, { h0: 0, h1: 3, sway: 0.03, flutter: 0.02, vary: 0.12, rough: 0.6, leaf: 4.4, petal: true, dense: true });
    const whiteM = new THREE.MeshStandardMaterial({ color: 0xfaf4ea, roughness: 0.6 }); foliage(whiteM, { h0: 0, h1: 3, sway: 0.03, flutter: 0.02, vary: 0.08, rough: 0.6, leaf: 4.4, petal: true, dense: true });
    for (const [r0, r1, h, mat] of [[13.6, 14.55, 1.0, hedgeM], [9.95, 11.0, 0.75, pinkM], [11.1, 12.05, 0.62, whiteM], [12.4, 13.45, 0.7, pinkM]]) {
      const me = new THREE.Mesh(ring(r0, r1, h, mat === hedgeM), mat); me.position.y = 0.33; me.castShadow = !isTouch; me.receiveShadow = true; G.add(me);
    }
  }
  // a soft white churn at the foot of the centre column
  const boil = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), ring.material); boil.rotation.x = -Math.PI / 2; boil.position.y = 1.99; boil.scale.setScalar(0.9); G.add(boil);
  G.position.set(C.x, 0, C.z);
  root.updateMatrixWorld(true); G.applyMatrix4(root.matrixWorld.clone().invert());
  G.traverse((o) => { o.frustumCulled = o.isPoints ? true : o.frustumCulled; o.castShadow = false; o.receiveShadow = false; });
  root.add(G);
}
function mergeGeos(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index.count; }
  const P = new Float32Array(nv * 3), Nn = new Float32Array(nv * 3), U = new Float32Array(nv * 2), S = new Float32Array(nv), I = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of list) {
    P.set(g.attributes.position.array, ov * 3); Nn.set(g.attributes.normal.array, ov * 3); U.set(g.attributes.uv.array, ov * 2); S.set(g.attributes.aSeed.array, ov);
    const ix = g.index.array; for (let k = 0; k < ix.length; k++) I[oi + k] = ix[k] + ov;
    ov += g.attributes.position.count; oi += ix.length; g.dispose();
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); m.setAttribute('uv', new THREE.BufferAttribute(U, 2)); m.setAttribute('aSeed', new THREE.BufferAttribute(S, 1));
  m.setIndex(new THREE.BufferAttribute(I, 1)); m.computeBoundingSphere(); return m;
}
// 41: palm trunk rings
function palmTrunk(m) {
  m.map = cvTex('trunk', (g) => {
    g.fillStyle = '#8a6a48'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 16) {
      const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#5e4630'); gr.addColorStop(0.25, '#a2805a'); gr.addColorStop(0.8, '#8b6a47'); gr.addColorStop(1, '#4e3a27');
      g.fillStyle = gr; g.fillRect(0, y, 256, 16);
    }
    for (let i = 0; i < 900; i++) { const v = 70 + Math.random() * 90 | 0; g.fillStyle = `rgba(${v},${v * 0.8 | 0},${v * 0.6 | 0},0.25)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 6 + Math.random() * 8); }
  });
  m.bumpMap = m.map; m.bumpScale = 1.5; m.color.set(0xffffff); m.roughness = 0.9; worldUV(m, 0.5); m.needsUpdate = true;
}
function natureMaterial(m, n) {
  if (n === 'Palm_Leaf') { foliage(m, { h0: 8, h1: 30, sway: 0.35, flutter: 0.06, vary: 0.16, alt: 0xa7b84c, altA: 0.35, rough: 0.7 }); return true; }
  if (n === 'Palm_Trunk') { palmTrunk(m); return true; }
  if (n === 'Shrub') { foliage(m, { h0: 0, h1: 5, sway: 0.06, flutter: 0.02, vary: 0.14, clump: 0.3, rough: 0.85, leaf: 3.2 }); return true; }
  if (n === 'Tree_Dark') { foliage(m, { h0: 4, h1: 30, sway: 0.3, flutter: 0.04, vary: 0.18, clump: 0.42, rough: 0.85, leaf: 0.9 }); return true; }
  if (n === 'Flower_Pink') { foliage(m, { h0: 0, h1: 3, sway: 0.05, flutter: 0.03, vary: 0.12, alt: 0xd2386c, altA: 0.6, rough: 0.6, leaf: 3.4, petal: true }); return true; }
  if (n === 'Flower_White') { foliage(m, { h0: 0, h1: 3, sway: 0.05, flutter: 0.03, vary: 0.08, alt: 0xffe58a, altA: 0.5, rough: 0.6, leaf: 3.4, petal: true }); return true; }
  if (n === 'Water') { waterMat(m); return true; }
  return false;
}
// 42/47/48: shade trees around the campus wall, birds circling, slow moving clouds
const natureGroup = new THREE.Group(); natureGroup.visible = false; let birds = [], clouds = null, natureBuilt = false;
function buildNature() {
  if (natureBuilt) return; natureBuilt = true;
  const rnd = (() => { let a = 12345; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  // trees: trunk + a lumpy crown, instanced (fewer on phones, none on low quality)
  const NT = LOW ? 0 : isTouch ? 70 : 170;
  if (NT) {
    const b = PLACES.campus.bounds, cx = (b[0] + b[1]) / 2, spots = [];
    const side = (x0, y0, x1, y1, nx, ny) => { const L = Math.hypot(x1 - x0, y1 - y0); for (let d = 0; d < L; d += 26) {
      const f = d / L, x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f; for (const row of [0, 1]) {
        const o = 22 + row * 34 + rnd() * 14; const px = x + nx * o + (rnd() - 0.5) * 10, py = y + ny * o + (rnd() - 0.5) * 10;
        if (ny < 0 && Math.abs(px - cx) < 90) continue;                       // keep the gate road clear
        spots.push([px, py]); } } };
    side(b[0], b[2], b[1], b[2], 0, -1); side(b[0], b[3], b[1], b[3], 0, 1); side(b[0], b[2], b[0], b[3], -1, 0); side(b[1], b[2], b[1], b[3], 1, 0);
    while (spots.length > NT) spots.splice((rnd() * spots.length) | 0, 1);
    const tg = new THREE.CylinderGeometry(0.5, 1.0, 1, isTouch ? 8 : 12, 3); tg.translate(0, 0.5, 0);
    { const tp = tg.attributes.position; for (let q = 0; q < tp.count; q++) { const y = tp.getY(q); tp.setX(q, tp.getX(q) * (1 + 0.35 * Math.max(0, 0.25 - y) * 4)); tp.setZ(q, tp.getZ(q) * (1 + 0.35 * Math.max(0, 0.25 - y) * 4)); } tg.computeVertexNormals(); }   // root flare
    // Phase 40: the crown is a cluster of six smooth leaf clumps (one geometry), with normals bent outward from the crown's
    // centre and a darker underside, so it reads as soft foliage rather than three faceted balls
    const clumps = [], DET = isTouch ? 1 : 2;
    const spotsC = [[0, 0.15, 0, 0.78], [0.55, -0.05, 0.1, 0.55], [-0.5, 0, 0.25, 0.56], [0.1, 0.05, -0.55, 0.55], [-0.2, 0.5, -0.15, 0.52], [0.25, 0.42, 0.35, 0.48]];
    for (const [ox, oy, oz, rr] of spotsC) { const s1 = new THREE.IcosahedronGeometry(1, DET), q1 = s1.attributes.position, v1 = new THREE.Vector3();
      for (let q = 0; q < q1.count; q++) { v1.fromBufferAttribute(q1, q); v1.multiplyScalar(rr * (1 + 0.06 * Math.sin(v1.x * 9 + v1.y * 7) * Math.cos(v1.z * 8))); v1.y *= 0.82; v1.add(new THREE.Vector3(ox, oy, oz)); q1.setXYZ(q, v1.x, v1.y, v1.z); }
      clumps.push(s1); }
    const cg = mergeGeometries(clumps.map((g) => (g.index ? g.toNonIndexed() : g))); { const pa = cg.attributes.position, nv = new THREE.Vector3(), cv = new THREE.Vector3(), col = new Float32Array(pa.count * 3);
      cg.computeVertexNormals(); const na = cg.attributes.normal;
      for (let q = 0; q < pa.count; q++) { cv.fromBufferAttribute(pa, q); nv.fromBufferAttribute(na, q); const out = cv.clone().sub(new THREE.Vector3(0, -0.1, 0)).normalize(); nv.lerp(out, 0.65).normalize(); na.setXYZ(q, nv.x, nv.y, nv.z);
        const t = THREE.MathUtils.clamp((cv.y + 0.6) / 1.4, 0, 1), k = 0.62 + 0.45 * t; col[q * 3] = k; col[q * 3 + 1] = k; col[q * 3 + 2] = k; }
      cg.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
    const tm = new THREE.MeshStandardMaterial({ color: 0x5b4432, roughness: 0.95 });
    const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, vertexColors: true });
    foliage(cm, { h0: -8, h1: 10, sway: 0.5, flutter: 0.05, vary: 0.16, clump: 0.35, leaf: 1.6, dense: true });
    const trunks = new THREE.InstancedMesh(tg, tm, spots.length), crowns = new THREE.InstancedMesh(cg, cm, spots.length);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pp = new THREE.Vector3(), C = new THREE.Color();
    spots.forEach(([x, y], i) => {
      const h = 9 + rnd() * 7, r = 9 + rnd() * 6, w = B(x, y); Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.28);
      trunks.setMatrixAt(i, M.compose(Pp.set(w.x, 0, w.z), Q, S.set(1 + r * 0.04, h + r * 0.4, 1 + r * 0.04)));
      const sx = r * (1.15 + rnd() * 0.2), sy = r * (1.0 + rnd() * 0.25);
      crowns.setMatrixAt(i, M.compose(Pp.set(w.x, h + r * 0.55, w.z), Q, S.set(sx, sy, r * (1.15 + rnd() * 0.2))));
      crowns.setColorAt(i, C.setHSL(0.24 + rnd() * 0.07, 0.42 + rnd() * 0.15, 0.22 + rnd() * 0.08));
    });
    for (const im of [trunks, crowns]) { im.castShadow = !isTouch; im.receiveShadow = true; im.computeBoundingSphere(); natureGroup.add(im); }
  }
  // Phase 35: the land goes on to the horizon. Seen from the air the campus used to end in a hard square edge with
  // nothing beyond it; now a wide patchwork of fields, hedgerows and scattered woods runs out into the haze.
  {
    const bb = PLACES.campus.bounds, cc = B((bb[0] + bb[1]) / 2, (bb[2] + bb[3]) / 2), SZ = 9000, SEG = isTouch ? 120 : 200;
    const g = new THREE.PlaneGeometry(SZ, SZ, SEG, SEG); g.rotateX(-Math.PI / 2);
    const P = g.attributes.position, col = new Float32Array(P.count * 3), C = new THREE.Color();
    const h = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
    const FIELDS = [0x5e7f3a, 0x6f8a3e, 0x84944a, 0x55733a, 0x9a9a5a, 0x6b7f45, 0x7c8c4c, 0x4f6c35];
    const an = 0.42, ca = Math.cos(an), sa = Math.sin(an);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i), u = x * ca - z * sa, w = x * sa + z * ca;
      const fx = Math.floor(u / 140), fz = Math.floor(w / 95), k = h(fx, fz);
      C.setHex(FIELDS[(k * FIELDS.length) | 0]);
      const eu = Math.abs((u / 140) - fx - 0.5), ew = Math.abs((w / 95) - fz - 0.5);
      if (eu > 0.47 || ew > 0.46) C.multiplyScalar(0.72);                        // hedgerows between fields
      C.multiplyScalar(0.9 + 0.2 * h(Math.floor(u / 23), Math.floor(w / 19)));  // furrows / patches
      col[i * 3] = C.r; col[i * 3 + 1] = C.g; col[i * 3 + 2] = C.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const land = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    land.position.set(cc.x, -2.5, cc.z); land.receiveShadow = false; natureGroup.add(land);
    // scattered woods out to the haze (cheap: no shadows, few faces)
    const NW = VLOW ? 50 : LOW ? 120 : isTouch ? 260 : 600, wg = new THREE.IcosahedronGeometry(1, 1), wm = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const woods = new THREE.InstancedMesh(wg, wm, NW), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Pp = new THREE.Vector3(), Cl = new THREE.Color();
    let n = 0, tries = 0;
    while (n < NW && tries++ < NW * 20) {
      const a = rnd() * 6.283, r = 560 + Math.pow(rnd(), 0.7) * 2400, x = cc.x + Math.cos(a) * r, z = cc.z + Math.sin(a) * r;
      const lx = x - cc.x, lz = z - cc.z; if (Math.abs(lx) < 560 && Math.abs(lz) < 540) continue;   // Phase 40: clear of the roads and the trees beside them
      const cl = 1 + ((rnd() * 4) | 0);                                          // a small wood: a few crowns together
      for (let j = 0; j < cl && n < NW; j++) {
        const rr = 8 + rnd() * 9; Q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.28);
        woods.setMatrixAt(n, M.compose(Pp.set(x + (rnd() - 0.5) * 40, rr * 0.75, z + (rnd() - 0.5) * 40), Q, S.set(rr * 1.15, rr, rr * 1.1)));
        woods.setColorAt(n, Cl.setHSL(0.25 + rnd() * 0.06, 0.32 + rnd() * 0.12, 0.3 + rnd() * 0.08)); n++;
      }
    }
    woods.count = n; woods.computeBoundingSphere(); natureGroup.add(woods);
  }
  // birds: two small flocks gliding in wide circles, wings flapping now and then
  const bm = new THREE.MeshBasicMaterial({ color: 0x2b2420, side: THREE.DoubleSide });
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.5, 2.2, 0.25, -0.1, 0, 0, -0.6, 0, 0, -0.6, 2.2, 0.25, -0.1, 1.0, 0.1, -0.9], 3));
  const body = new THREE.ConeGeometry(0.22, 1.6, 5); body.rotateX(Math.PI / 2);
  const b = PLACES.campus.bounds, ctr = B((b[0] + b[1]) / 2, (b[2] + b[3]) / 2);
  for (let f = 0; f < 2; f++) for (let i = 0; i < (isTouch ? 5 : 8); i++) {
    const g = new THREE.Group(), L = new THREE.Mesh(wg, bm), R = new THREE.Mesh(wg, bm); R.scale.x = -1; g.add(new THREE.Mesh(body, bm), L, R); g.scale.setScalar(1.3);
    natureGroup.add(g);
    birds.push({ g, L, R, f, rad: (f ? 260 : 170) + i * 6 + rnd() * 10, h: (f ? 150 : 110) + rnd() * 14, sp: (f ? -0.05 : 0.065) * (0.95 + rnd() * 0.1), ph: i * 0.035 + rnd() * 0.02, fl: rnd() * 6, cx: ctr.x + (f ? 80 : -60), cz: ctr.z + (f ? -60 : 40) });
  }
  // clouds: a big dome of soft, warm, slowly drifting cloud layer in front of the sky photo
  const cmat = new THREE.ShaderMaterial({
    uniforms: { uT: NAT.t }, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: 'varying vec3 vDir; void main() { vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT; varying vec3 vDir;' + NOISE_GLSL + `
void main() {
  float e = vDir.y; if (e < 0.03) discard;
  vec2 uv = vDir.xz / (e + 0.12) * 1.4 + vec2(uT * 0.012, uT * 0.004);
  float n = fbm(uv) * 0.62 + fbm(uv * 3.2 + 7.0) * 0.38;
  float c = smoothstep(0.52, 0.8, n);
  float a = c * smoothstep(0.03, 0.2, e) * 0.5;
  vec3 col = mix(vec3(1.0, 0.72, 0.5), vec3(1.0, 0.92, 0.84), smoothstep(0.55, 0.9, n)) * 0.95;
  gl_FragColor = vec4(col, a);
}` });
  clouds = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 16), cmat); clouds.renderOrder = -1; clouds.frustumCulled = false; natureGroup.add(clouds);
  // Phase 35: horizon haze: a soft band in the fog's colour that fades upwards into the sky, so land and sky meet
  // the way they do in real air instead of along a hard line
  haze = new THREE.Mesh(new THREE.CylinderGeometry(2300, 2300, 9000, 64, 1, true), new THREE.ShaderMaterial({
    uniforms: { uC: { value: new THREE.Color(0xc4d6ea) } }, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false,
    vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uC; varying vec3 vP; void main() { float e = vP.y / length(vP); float a = 1.0 - smoothstep(-0.015, 0.09, e); gl_FragColor = vec4(uC, a * 0.92); }' }));
  haze.renderOrder = 1; haze.frustumCulled = false; natureGroup.add(haze);
  scene.add(natureGroup);
}
let haze = null;
function updateNature(dt) {
  NAT.t.value += dt;
  if (!natureGroup.visible) return;
  const t = NAT.t.value;
  clouds.position.copy(camera.position);
  if (haze) { haze.position.copy(camera.position); if (scene.fog) haze.material.uniforms.uC.value.copy(scene.fog.color); }
  for (const q of birds) {
    const a = q.ph * 40 + t * q.sp, r = q.rad;
    q.g.position.set(q.cx + Math.cos(a) * r, q.h + Math.sin(t * 0.4 + q.ph * 30) * 5, q.cz + Math.sin(a) * r);
    q.g.rotation.y = q.sp > 0 ? -a : Math.PI - a; q.g.rotation.z = (q.sp > 0 ? 0.18 : -0.18);
    const flap = Math.sin(t * 0.5 + q.fl) > 0.2 ? Math.sin(t * 11 + q.fl) * 0.7 : 0.12;   // flap bursts, then glide
    q.L.rotation.z = flap; q.R.rotation.z = -flap;
  }
}
// ground layers that sit a few centimetres above each other (draw order by depth offset, no flicker)
const DECAL = { Field_A: 2, Field_B: 2, Line_White: 4, Paving: 1, Paving_Light: 2, Medallion: 3, Gold_Trim: 0, Court_Blue: 2, Court_Blue2: 3, Court_Green: 2, Court_Orange: 3, Road_Yellow: 3 };
const M2U = (metres) => 1 / (metres * 4);              // texture repeat for a map that covers <metres> in real life
function INTERIOR_PBR(m, n, place) {
  const c = m.color.getHex(), env = PLACES[place].envI;
  if (n === 'Floor') { pbr(m, 'in_marble', { tint: 0xf6f1e8, scale: M2U(1.5), ns: 0.45, rough: 0.55 }); m.envMapIntensity = env * 1.15; return true; }
  if (n === 'Wall_White' || n === 'Green_Wall' || n === 'Wall_Cream' || n === 'Wall_Green') { pbr(m, 'in_wall', { tint: c, scale: M2U(3), ns: 0.55, rough: 0.92 }); return true; }
  if (n === 'Ceiling') { pbr(m, 'in_ceil', { tint: c, scale: M2U(2), ns: 0.15, rough: 0.96 }); return true; }
  if (n === 'Desk_Top' || n === 'Table_Top' || n === 'Oak') { pbr(m, 'in_oak', { tint: 0xfff6ea, scale: M2U(1.83), ns: 0.35, rough: 0.75 }); return true; }
  if (n === 'Wood' || n === 'Frame_Wood' || n === 'Wood_Slat' || n === 'Walnut') { pbr(m, 'walnut', { tint: n === 'Frame_Wood' ? 0xd9c4b4 : 0xfff0e2, scale: M2U(1.5), ns: 0.5, rough: 0.8 }); return true; }
  if (n === 'Wood_Dark') { pbr(m, 'walnut', { tint: 0x7a5f4e, scale: M2U(1.5), ns: 0.5, rough: 0.75 }); return true; }
  if (n === 'Sofa_Green' || n === 'Velvet') { pbr(m, 'in_velvet', { tint: c, scale: M2U(0.6), ns: 0.6, rough: 1 }); return true; }
  if (/^Fabric_|^Seat_Fabric|^Cushion/.test(n)) { pbr(m, 'in_fabric', { tint: c, scale: M2U(0.5), ns: 0.7, rough: 1 }); return true; }
  if (/^Leather/.test(n)) { pbr(m, 'in_leather', { tint: c, scale: M2U(0.6), ns: 0.55, rough: 0.75 }); return true; }
  if (n === 'Steel' || n === 'Steel_Brushed' || n === 'Desk_Frame' || n === 'Chrome') {
    m.roughness = Math.max(m.roughness, n === 'Chrome' ? 0.15 : 0.32); m.roughnessMap = brushed(); worldUV(m, 1.0); m.needsUpdate = true; return true;
  }
  return false;
}
// Phase 26b: the great entrance glass shows a lit lobby behind it (rows of ceiling lights, a chandelier glow,
// brighter at floor level) and mirrors the sky at a glance, instead of one flat orange sheet
function entranceGlass(m) {
  m.roughness = 0.04; m.metalness = 0; m.envMapIntensity = 1.7; m.emissive.set(0xffd6a0); m.emissiveIntensity = 1;
  if ('clearcoat' in m) { m.clearcoat = 1; m.clearcoatRoughness = 0.03; }
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGW;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        float y = vGW.y, x = vGW.x;
        float e = mix(0.16, 0.5, 1.0 - smoothstep(1.0, 22.0, y));                 // the lobby is brightest near the floor
        bool arch = abs(x - 100.0) < 23.0 && vGW.z > -4.0;                         // the big front arch (others keep the floor look)
        if (!arch) {
          float fl = fract(y / 6.6);                                              // floor slabs: a darker band, then lit ceiling
          e *= 0.55 + 0.45 * smoothstep(0.0, 0.08, fl) * (1.0 - smoothstep(0.86, 0.94, fl) * 0.6);
          vec2 c = vec2(fract(x / 2.4) - 0.5, (fl - 0.88) * 6.6);                 // ceiling lights: rows of warm dots
          e += 2.2 * exp(-dot(c, c) * 9.0) * step(1.0, y);
          e *= 0.9 + 0.2 * sin(x * 0.37 + floor(y / 6.6) * 1.7);
          totalEmissiveRadiance *= e;
        } else {
          // MB2: a two-storey atrium seen through gold-framed glass, like the reference: bright marble ground floor,
          // a lit mezzanine balcony, a softer upper floor, a glowing coffered ceiling and a large chandelier
          float dx = x - 100.0;
          e = 0.62 - 0.18 * smoothstep(0.0, 22.0, abs(dx));                       // brighter in the middle of the hall
          e *= mix(1.15, 0.55, smoothstep(2.0, 13.0, y));                         // ground floor brightest
          e += 0.32 * smoothstep(13.6, 14.4, y) * (1.0 - smoothstep(25.0, 27.0, y));  // upper gallery
          e += 0.55 * smoothstep(26.0, 33.0, y) * exp(-dx * dx / 260.0);          // glowing ceiling under the arch
          float mz = abs(y - 13.0);                                               // mezzanine: dark slab with a light strip under it
          e *= 1.0 - 0.7 * (1.0 - smoothstep(0.35, 0.6, mz));
          e += 2.4 * exp(-pow((y - 12.35) / 0.18, 2.0));
          vec2 cd = vec2(fract(dx / 3.6) - 0.5, (y - 25.4) / 0.7);                // upper ceiling downlights
          e += 1.6 * exp(-dot(cd, cd) * 10.0);
          vec2 ch = vec2(dx, (y - 20.5) * 1.1);                                   // chandelier: warm core and a ring of lights
          float r = length(ch);
          e += 1.6 * exp(-r * r / 10.0) + 0.5 * exp(-r * r / 60.0);
          float ring = exp(-pow((length(vec2(dx / 1.0, (y - 19.0) * 2.6)) - 4.2) / 0.35, 2.0));
          e += 1.8 * ring * (0.6 + 0.4 * step(0.5, fract(atan(y - 19.0, dx) * 2.55)));
          e += 0.35 * exp(-pow((abs(dx) - 14.0) / 1.2, 2.0)) * step(y, 12.0) * step(1.0, y);  // pillars of the hall, lit
          // gold glazing grid: thin bars, a thicker frame every few panes, and the door frames at the bottom
          float gx = abs(fract(dx / 2.75 + 0.5) - 0.5) * 2.75, gy = abs(fract(y / 3.0) - 0.5) * 3.0;
          float heavy = step(abs(fract(dx / 11.0 + 0.5) - 0.5) * 11.0, 0.22) + step(abs(y - 13.0), 0.3) + step(abs(y - 4.8), 0.22);
          float bar = max(1.0 - smoothstep(0.07, 0.12, min(gx, gy)), clamp(heavy, 0.0, 1.0));
          e *= 0.94 + 0.12 * sin(dx * 0.9 + y * 0.4);
          totalEmissiveRadiance *= e * (1.0 - bar * 0.82);
          totalEmissiveRadiance += bar * vec3(1.0, 0.74, 0.36) * 0.42;             // the bars catch the light: warm gold
        }
      }`);
  };
  m.customProgramCacheKey = () => 'entGlass'; m.needsUpdate = true;
}
// Phase 26b: garden lamps are bronze posts with a glowing glass lantern on top, not glowing blocks
function gardenLamp(m) {
  m.emissiveIntensity = 2.6; m.roughness = 0.35; m.metalness = 0.4;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvLW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLW;\nfloat lampTop;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      lampTop = 1.0;
      if (vLW.y < 1.3) {
        lampTop = smoothstep(0.6, 0.64, vLW.y) * (1.0 - smoothstep(0.9, 0.93, vLW.y));
        diffuseColor.rgb = mix(vec3(0.085, 0.07, 0.055), diffuseColor.rgb, lampTop);
      }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= lampTop;');
  };
  m.customProgramCacheKey = () => 'gLamp'; m.needsUpdate = true;
}
function upgradeMaterial(m, place) {
  const n = (m.name || '').replace(/\.\d+$/, '');
  if (place === 'campus' && exteriorMaterial(m, n)) return;
  if (place === 'campus' && n === 'Entrance_Glass') { entranceGlass(m); return; }
  if (place === 'campus' && n === 'Garden_Light') { gardenLamp(m); return; }
  if (place === 'campus' && n === 'Lattice') { m.emissiveIntensity = 1.25; m.roughness = 0.3; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -6; if (m.map) { m.map.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy()); m.map.needsUpdate = true; } }   // Phase 26: the gold jali reads evenly in sun and shade
  if (natureMaterial(m, n)) return;
  if (n === 'Lawn' || n === 'Shrub_Ground') pbr(m, 'grass', { tint: 0x8fd16a, scale: 0.09, ns: 0.8, blend: true, macro: 0.16, dry: 0.45 });
  else if (n === 'Field_A') pbr(m, 'grass', { tint: 0x95e35f, scale: 0.2, ns: 0.35, blend: true, macro: 0.06 });
  else if (n === 'Field_B') pbr(m, 'grass', { tint: 0x4f9e35, scale: 0.2, ns: 0.35, blend: true, macro: 0.06 });
  else if (n === 'Paving' || n === 'Paving_Light') {   // Phase 26: polished stone plaza that mirrors the sky and the lights, like the concept render
    pbr(m, 'tiles', { tint: n === 'Paving' ? 0xeadbc4 : 0xf6ead6, scale: 0.075, ns: 0.45, rough: n === 'Paving' ? 0.34 : 0.22, macro: 0.05 });
    m.envMapIntensity = 1.35;
  }
  else if (n === 'Asphalt' && place === 'campus') pbr(m, 'asphalt', { tint: 0x8c8c90, scale: 0.1, ns: 0.9, rough: 0.95, macro: 0.14 });
  else if (n === 'Road_Yellow') pbr(m, 'acrylic', { tint: 0xf2c234, scale: 0.12, ns: 0.3, rough: 0.7, wear: 0.55 });
  else if (/^Court_/.test(n)) pbr(m, 'acrylic', { tint: m.color.getHex(), scale: 0.15, ns: 0.25, rough: 0.62, macro: 0.05 });
  // Phase 21c: real surfaces indoors (Poly Haven CC0 maps, sized to real metres: 1 tour unit = 25 cm).
  // Tintable maps are neutral grey, so every room keeps its own wall / fabric colour.
  else if (place !== 'campus' && INTERIOR_PBR(m, n, place)) { /* done */ }
  else if (n === 'Marble_Light' || n === 'Marble_White' || n === 'Floor') {
    m.roughness = 0.2; m.metalness = 0; m.envMapIntensity = PLACES[place].envI * 1.1;
  }
  else if (n === 'Walnut' || n === 'Wood' || n === 'Wood_Slat' || n === 'Wood_Dark') {
    m.map = ptex('walnut_diff', true); m.normalMap = ptex('walnut_nor'); m.roughness = 0.45;
    m.color.multiplyScalar(n === 'Wood_Dark' ? 1.0 : 2.2);
  }
  else if (/^(Gold|Gold_Trim|Letter_Gold|Gold_Letter|Trophy)$/.test(n)) { m.metalness = 1; m.roughness = 0.25; m.color.set(0xe8c27a); m.envMapIntensity = Math.max(PLACES[place].envI, 0.8); }
  else if (/Glow|Light_Strip|Cove|Panel_Light|Lantern|Garden_Light|Flood_Light|Head_Light/.test(n)) { m.emissiveIntensity = Math.min(Math.max(m.emissiveIntensity, 1.2), 2.2); }
    else if (n === 'Stone_Cream' || n === 'Stone_White' || n === 'Wall_White') { m.roughness = 0.6; }
  else if (n === 'Line_White') { m.emissiveIntensity = 0.25; m.roughness = 0.8; }
  if (DECAL[n]) { m.polygonOffset = true; m.polygonOffsetFactor = -DECAL[n]; m.polygonOffsetUnits = -DECAL[n] * 2; }
  else if (n === 'Water') { m.roughness = 0.03; m.metalness = 0.2; m.envMapIntensity = 1.6; }
  else if (n === 'Dome_Green' || n === 'Islamic_Green') { m.roughness = 0.3; m.envMapIntensity = 1.2; if (n === 'Islamic_Green' && place === 'campus') m.color.set(0x15603f); }
}

function skyTexture(top, mid, bottom) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const SKY = skyTexture('#1d2d5c', '#c97c4a', '#f3c27e');
const hemi = new THREE.HemisphereLight(0xffe2b8, 0x2a3a2a, 1.1);
const sun = new THREE.DirectionalLight(0xffc48a, 1.6); sun.position.set(-300, 220, 260);
sun.shadow.mapSize.set(QSET.shadow, QSET.shadow); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.8; sun.shadow.radius = 4;
// Phase 10: one shadow map for the whole campus, drawn once per visit (not every frame). This stops the
// shadow shimmer on the building walls when walking, and saves a full scene render each frame.
sun.shadow.autoUpdate = false;
const SUNDIR = sun.position.clone().normalize();
// Phase 2 (11-12): the sun light keeps its direction (front-left of the building, low golden sun); the sky photo
// is turned so its sun sits in that same direction, and the light colour follows the low evening sun.
const SUN_AZ = Math.atan2(260, -300), SUN_EL = THREE.MathUtils.degToRad(40);
let SKYROT = 2.2;
sun.position.set(Math.cos(SUN_AZ) * Math.cos(SUN_EL), Math.sin(SUN_EL), Math.sin(SUN_AZ) * Math.cos(SUN_EL)).multiplyScalar(420);
SUNDIR.copy(sun.position).normalize();
function alignSky(t) {                             // find the sun disc in the HDR and rotate the sky so it matches the light
  const d = t.image.data, w = t.image.width, h = t.image.height; let best = -1, bi = 0;
  for (let i = 0; i < w * h; i++) { const L = d[i * 4] * 0.2126 + d[i * 4 + 1] * 0.7152 + d[i * 4 + 2] * 0.0722; if (L > best) { best = L; bi = i; } }
  const u = ((bi % w) + 0.5) / w;
  SKYROT = (u - 0.5) * Math.PI * 2 - SUN_AZ;
  if (OUTD(player.place)) { scene.backgroundRotation.set(0, SKYROT, 0); scene.environmentRotation.set(0, SKYROT, 0); }
}
scene.add(hemi, sun, sun.target);

const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);   // Blender plan -> three

// ------------------------------------------------------------------ places
// AABBs in Blender plan coordinates [x0, x1, y0, y1]; circles [x, y, r].
const PLACES = {
  campus: {   // phones / low quality: lighter model (simplified trees, palms, lettering)
    url: (isTouch || LOW) ? 'assets/tour/campus_lite.glb?v=20261222p17' : 'assets/tour/campus.glb?v=20261222p17', eye: 5.6, fog: [0xc4d6ea, 520, 1900], exposure: 0.92, envI: 0.35,
    start: { p: [100, -276], yaw: 0 },
    bounds: [-106, 334, -280, 90],
    boxes: [
      [-44.5, 244.5, -2, 58],                                  // main building (wide wings + corner blocks)
      [-105.2, -74.8, -41.2, 9.2], [-105.2, -74.8, -126.2, -78.8], [-105.2, -74.8, -211.2, -163.8],   // library, science, medical
      [276.8, 331.2, -41.2, 9.2], [276.8, 331.2, -253.2, -205.8],                                    // digital, dining
      [-8, 16, -192, -86], [184, 208, -192, -86],              // grandstands
      [-1, 9.5, -33, -15], [18.5, 29, -33, -15], [36, 80, -13.5, -4.5], [34, 76, -55, -36],          // plaza lawn beds (west)
      [191, 201, -33, -15], [171, 181.5, -33, -15], [120, 164, -13.5, -4.5], [124, 166, -55, -36],   // plaza lawn beds (east)
      [16, 90, -73.2, -70.8], [110, 184, -73.2, -70.8],        // field hedge
      [72, 85, -288, -279], [115, 128, -288, -279],            // gate towers
      [-40.8, -25.8, -9.6, -4.4], [-14.2, 0.8, -9.6, -4.4], [199.2, 214.2, -9.6, -4.4], [225.8, 240.8, -9.6, -4.4],   // wing entrance planters
      ...[-44, 196].flatMap((o) => [[o + 2, o + 46, -1, 0], [o + 8, o + 40, -3.4, 0], [o + 14, o + 34, -5, 0], [o + 20, o + 28, -6, 0]]),   // round (bow) fronts of the corner blocks
    ],
    circles: [[100, -30, 7.0]],
    labels: [['Main Building', 100, 28], ['Wing B', -20, -12], ['Wing A', 220, -12], ['Library', -90, -16], ['Science', -90, -102], ['Medical', -90, -187], ['Digital', 304, -16], ['Dining', 304, -229], ['Field', 100, -140]],
    portals: [{ at: [100, -10], r: 9, to: 'mosque', text: 'Enter the main building (mosque under the dome)', door: { c: [100, 0.2], w: 12, h: 9.35, n: [0, -1], z0: 0.16, kind: 'swing' } },
      { at: [-20, -13], r: 4.5, to: 'lobby', text: 'Enter Academic Wing – B', door: { c: [-20, -6.05], w: 6.4, h: 7.18, n: [0, -1], z0: 1.0, kind: 'swing' } },
      { at: [220, -13], r: 4.5, to: 'lobbyA', text: 'Enter Academic Wing – A', door: { c: [220, -6.05], w: 6.4, h: 7.18, n: [0, -1], z0: 1.0, kind: 'swing' } },
      { at: [-90, -46], bc: [-90, -16], r: 4.5, to: 'library', text: 'Enter the Library', door: { c: [-90, -40.05], w: 7, h: 8.4, n: [0, -1], z0: 1.2, kind: 'swing' } },
      { at: [-90, -213], bc: [-90, -187.5], r: 4.5, to: 'medical', text: 'Enter the Medical Centre', door: { c: [-90, -210.05], w: 7, h: 8.4, n: [0, -1], z0: 1.2, kind: 'swing' } },
      { at: [-90, -128], r: 4.5, to: 'science', text: 'Enter the Science Lab', door: { c: [-90, -125.05], w: 7, h: 8.4, n: [0, -1], z0: 1.2, kind: 'swing' } },
      { at: [304, -46], bc: [304, -16], r: 4.5, to: 'computer', text: 'Enter the Computer Lab (Digital Skills & AI)', door: { c: [304, -40.05], w: 7, h: 8.4, n: [0, -1], z0: 1.2, kind: 'swing' } },
      { at: [304, -258], bc: [304, -229.5], r: 4.5, to: 'dining', text: 'Enter the Dining Hall', door: { c: [304, -252.05], w: 7, h: 8.4, n: [0, -1], z0: 1.2, kind: 'swing' } }],
  },
  classroom: {
    url: 'assets/tour/classroom.glb?v=20261218p6', eye: 5.2, fog: null, exposure: 0.9, envI: 0.6,
    start: { p: [0, 5.5], yaw: 0 },
    bounds: [-19, 19, 1, 31],
    boxes: [
      [-9.8, -4, 26.4, 30.6],                                   // teacher desk + chair
      [17.6, 20, 8.4, 26.3],                                    // cabinet + bookshelf
      [-20, -17.8, 3, 5], [-20, -17.8, 26, 28], [-13, -11, 28.6, 30.6],   // plants
      ...[9, 15, 21].flatMap((y) => [-13.5, -6.5, 6.5, 13.5].map((x) => [x - 2.7, x + 2.7, y - 3.5, y + 1.3])),
    ],
    circles: [],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'lobby', text: 'Back to the Wing B corridor', back: true }],
  },
  mosque: {
    url: 'assets/tour/mosque.glb?v=20261218p7b', eye: 5.4, fog: null, exposure: 0.7, envI: 0.5,
    start: { p: [0, 5], yaw: 0 },
    bounds: [-107.2, 107.2, 0.8, 141.6],
    boxes: [
      ...[-59.4, 59.4].flatMap((x) => [14.4, 129.6].map((y) => [x - 5.3, x + 5.3, y - 5.3, y + 5.3])),  // piers
      [-79, -72.2, 142.2, 144.6], [72.2, 79, 142.2, 144.6],                                          // Qur'an shelves
      [30.3, 33.2, 121.6, 129.8],                                                                    // minbar
      [-92.7, -65.3, 0, 3.4],                                                                        // wudu area
      ...[-78.2, -73, 73, 78.2].map((x) => [x - 0.85, x + 0.85, 136.8, 139.8]),                     // rehals + floor cushions
    ],
    circles: [[-47.5, 138.2, 0.8], [47.5, 138.2, 0.8], [-93.6, 138.2, 0.8], [93.6, 138.2, 0.8]],
    labels: [],
    portals: [
      { at: [0, 2.5], r: 6, to: 'campus', text: 'Go back out to the campus', back: true, door: { c: [0, 0.0], w: 18, h: 25.8, n: [0, 1], kind: 'swing' } },
      { at: [-36, 2.5], r: 6, to: 'lobby', text: 'Go to Wing B classrooms (indoor passage)', door: { c: [-36, 0.0], w: 18, h: 25.8, n: [0, 1], kind: 'swing' } },
      { at: [36, 2.5], r: 6, to: 'lobbyA', text: 'Go to Wing A classrooms (indoor passage)', door: { c: [36, 0.0], w: 18, h: 25.8, n: [0, 1], kind: 'swing' } },
    ],
  },
  teachers: {
    url: 'assets/tour/teachers.glb?v=20261218p8', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 3.2], yaw: 0 },
    bounds: [-19.4, 19.4, 0.5, 32.2],
    boxes: [
      [-5.1, 5.1, 6, 27], [-7.8, -5.4, 7.8, 23.7], [5.4, 7.8, 7.8, 23.7],   // conference table + chairs
      [18.3, 20, 3, 11], [18.3, 20, 24, 31.5], [-9, 9, 32.2, 34],            // cabinets, credenza
    ],
    circles: [[0, 29, 1.3], [-18.6, 4, 1], [-18.6, 30, 1.1], [17.8, 32, 0.9]],
    labels: [],
    portals: [
      { at: [0, 1.6], r: 3.0, to: 'lobby', text: 'Back to the Wing B corridor', back: true },
      { at: [-14, 1.6], r: 3.0, to: 'owner', text: "Visit the Founder's Office" },
    ],
  },
  owner: {
    url: 'assets/tour/owner.glb?v=20261218p8', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 3.2], yaw: 0 },
    bounds: [-21.4, 21.4, 0.5, 28.4],
    boxes: [
      [-10, 10, 16.5, 20.6], [-1.6, 1.6, 21.2, 23.8],                       // executive desk + chair
      [-9, -5, 7, 11], [5, 9, 7, 11], [-21.8, -18.5, 4, 13],                 // armchairs, sofa
      [19, 22, 13, 27],                                                       // workstation
      [-21.6, -15.4, 0, 2.2],                                                 // filing cabinet + trophies
    ],
    circles: [[0, 9, 2.7], [17.4, 20.6, 1.2], [-19.5, 16.5, 1], [19.5, 3.5, 0.9]],
    labels: [],
    portals: [
      { at: [0, 1.6], r: 3.0, to: 'lobby', text: 'Back to the Wing B corridor', back: true },
      { at: [14, 1.6], r: 3.0, to: 'teachers', text: "Go to the Teachers' Office" },
    ],
  },
  library: {
    url: 'assets/tour/library.glb?v=20261218p8', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [-18.2, -3.6, 30.5, 32], [3.6, 18.2, 30.5, 32], [18.5, 20, 2.4, 28.2],              // wall bookcases
      [-13.4, -10.6, 12.3, 22.7],                                                          // island bookcase
      ...[-1.5, 8.5].flatMap((x) => [9, 16.5, 24].map((y) => [x - 3.7, x + 3.7, y - 3.2, y + 3.2])),   // reading tables + chairs
      [9.7, 17.3, 2.7, 7.3], [-19.6, -14, 3.6, 10.2],                                      // librarian desk, reading corner
    ],
    circles: [[-14.6, 3.6, 0.6], [-18.8, 10.6, 0.5], [18.6, 30.4, 0.8], [-18.6, 30.4, 0.8]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  common: {
    url: 'assets/tour/common.glb?v=20261221p12', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [6.3, 17.4, 4.4, 25.6], [18.1, 20, 9.4, 20.6],                                       // sofas + coffee table, TV console
      [-8.4, -2.6, 11.4, 20.6], [-17.6, -11.4, 21.4, 27.6],                                // table tennis, carrom
      [-18.2, -6.8, 30.5, 32], [6.8, 18.2, 30.5, 32], [-19.4, -13.3, 3.7, 9.5],            // games shelves, bean bags
    ],
    circles: [[18.6, 30.4, 0.8], [-18.6, 30.4, 0.8], [18.4, 2.0, 0.8], [-4.2, 1.0, 0.5]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  prayer: {
    url: 'assets/tour/prayer.glb?v=20261221p12', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [18.5, 20, 5.8, 18.2], [18.3, 20, 20.3, 27.7],                                        // Qur'an shelf, rehal table
      [-18.6, -4.9, 0, 1.6], [4.9, 18.6, 0, 1.6], [-3.7, 3.7, 31, 32],                     // shoe racks, mihrab
    ],
    circles: [[18.6, 31, 0.8], [-18.6, 31, 0.8]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  study: {
    url: 'assets/tour/study.glb?v=20261221p12', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      ...[11, 21].flatMap((c) => [[-17.7, -2.5, c - 3.6, c + 3.6], [2.5, 17.7, c - 3.6, c + 3.6]]),   // study carrels + chairs
      [18.5, 20, 3.8, 28.2], [-19.3, -14.9, 27.9, 31.3],                                   // bookcase, newspaper table
    ],
    circles: [[18.6, 30.4, 0.8], [-18.6, 30.4, 0.8], [-4.2, 1.0, 0.5]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  warden: {
    url: 'assets/tour/warden.glb?v=20261221p13', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [-5.4, 5.4, 20.6, 24.4], [18.2, 20, 13.8, 22.2], [17.8, 20, 24.8, 30.6],              // desk, CCTV console, filing cabinets
      [-19.4, -15.2, 6.3, 17.7], [-14.2, -10.4, 9.1, 14.9],                                // parents' sofa, coffee table
    ],
    circles: [[0, 26.2, 1.0], [-2.3, 18.3, 0.9], [2.3, 18.3, 0.9], [18.6, 30.6, 0.8], [-18.6, 30.6, 0.8], [18.4, 2.0, 0.8], [-4.2, 1.0, 0.5]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  laundry: {
    url: 'assets/tour/laundry.glb?v=20261221p13', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [17.4, 20, 3.4, 16.6], [17.6, 20, 17.8, 24.2],                                        // washers + dryers, sink
      [7.3, 18.2, 30.5, 32], [-18.2, -7.3, 30.5, 32], [-5.2, 5.2, 10.8, 16.2],             // shelves, folding table
      [-18.6, -9.4, 5.3, 9.2], [-18.6, -9.4, 19.3, 23.2], [3.3, 9.2, 21.4, 23.2],          // drying racks, ironing board
    ],
    circles: [[15.6, 5.2, 1.0], [15.6, 9.6, 1.0], [15.6, 14.0, 1.0], [-6.4, 13.5, 1.0], [-18.6, 28.6, 0.8], [18.4, 2.0, 0.8], [-4.2, 1.0, 0.5]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  sickbay: {
    url: 'assets/tour/sickbay.glb?v=20261221p13', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [12.2, 20, 2.6, 29.0], [-17.4, -10.1, 19.6, 23.4],                                    // beds + curtains, nurse desk
      [7.4, 15.2, 30.4, 32], [16.2, 19.4, 30.4, 32], [-17.0, -9.8, 1.4, 3.4],              // medicine cabinet, wash basin, waiting chairs
    ],
    circles: [[-13.7, 24.4, 0.9], [-18.6, 30.6, 0.8], [-18.4, 9.0, 0.7], [-4.2, 1.0, 0.5]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  admin: {
    url: 'assets/tour/admin.glb?v=20261221p14', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [-14.4, 14.4, 16.6, 19.0], ...[-9.25, 0, 9.25].map((x) => [x - 2.8, x + 2.8, 19.8, 22.8]),   // service counter, staff desks
      [-18.2, -6.8, 30.5, 32], [6.8, 18.2, 30.5, 32], [-20, -17.1, 21.8, 25.2],            // record racks, safe
      [-16.5, -7.6, 5.5, 10.9], [13.8, 16.2, 4.3, 6.2], [18.4, 20, 1.8, 3.6],              // waiting chairs, brochures, water
    ],
    circles: [[-9.25, 24.2, 0.9], [0, 24.2, 0.9], [9.25, 24.2, 0.9], [18.6, 30.6, 0.8], [-18.6, 30.6, 0.8], [-18.4, 2.0, 0.8], [-4.2, 1.0, 0.5]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  exam: {
    url: 'assets/tour/exam.glb?v=20261221p14', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [-18.8, -7.4, 30.0, 32], [-6.4, 6.4, 11.6, 18.4], [7.6, 15.4, 7.1, 10.4],             // almirahs, paper table, officer desk
      [8.8, 12.8, 28.4, 32], [13.8, 16.6, 29.2, 32],                                        // photocopier, paper reams
    ],
    circles: [[-3, 10.2, 0.9], [3, 10.2, 0.9], [-3, 19.8, 0.9], [3, 19.8, 0.9], [11.5, 11.8, 0.9], [18.6, 30.6, 0.8], [-18.4, 2.0, 0.8], [-4.2, 1.0, 0.5]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  medical: {
    url: 'assets/tour/medical.glb?v=20261221p16', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [-18.8, -8.6, 5.6, 12.4], [7.5, 16.4, 2.1, 7.3], [17.7, 20, 10, 11.8],                // reception, waiting chairs, water
      [5.9, 6.1, 21, 32], [10, 20, 15.9, 16.1], [8.6, 15.9, 24.6, 27.8], [16.4, 19.9, 17.1, 23.7], [16.4, 18.4, 29.4, 31.4],   // doctor's room
      [-18.8, -7.8, 30.6, 32], [-18.9, -7.6, 23.6, 26], [-18.8, -15.8, 13.8, 20.2],        // pharmacy shelf + counter, stretcher
    ],
    circles: [[12.2, 28.9, 0.9], [11, 23, 0.9], [13.6, 23, 0.9], [8, 30.2, 0.6], [-15, 20.2, 0.5], [3.8, 30.6, 0.8], [-6.4, 30.6, 0.8], [18.4, 13.6, 0.8], [-4.2, 1.0, 0.5]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  science: {
    url: 'assets/tour/science.glb?v=20261226sl3', eye: 5.2, fog: null, exposure: 1.0, envI: 0.7,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      [-7.7, 7.7, 10.6, 16.2], [-6.2, 6.2, 21.0, 24.8],                                   // centre islands
      [-20, -17.2, 2.1, 29.7], [17.2, 20, 2.1, 29.7],                                     // wall counters
      [-17.6, -9.5, 29.4, 32], [9.5, 17.6, 29.4, 32], [-9.7, 9.7, 31.2, 32],               // front counters, feature wall
    ],
    circles: [
      [-10.6, 27.6, 1.0], [14.4, 20, 1.3],                                                // skeleton, telescope
      [-18.6, 1.3, 0.8], [18.6, 1.3, 0.8], [-8.6, 30.8, 0.75], [8.6, 30.8, 0.75], [-18.6, 30.7, 0.7], [18.6, 30.7, 0.7],
      ...[[-4.6, 9], [-1.6, 9], [1.6, 9], [4.6, 9], [-4.6, 17.9], [4.6, 17.9], [-9.3, 13.4], [9.3, 13.4], [-3.5, 19.4], [3.5, 19.4], [-7.8, 22.9], [7.8, 22.9]].map(([x, y]) => [x, y, 0.65]),   // stools
    ],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  computer: {
    url: 'assets/tour/computer.glb?v=20261218p8', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      ...[8, 13.5, 19, 24].flatMap((y) => [[-17.6, -2.1, y - 1.25, y + 1.25], [2.1, 17.6, y - 1.25, y + 1.25]]),   // PC rows
      [-16.2, -9.8, 27, 31.2], [16.4, 19.8, 27.4, 30.8],                                   // teacher desk, network rack
    ],
    circles: [[-18.4, 1.6, 0.6], [-18.6, 30.4, 0.8]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  dining: {
    url: 'assets/tour/dining.glb?v=20261218p8', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-19.2, 19.2, 1, 31],
    boxes: [
      ...[-12, 0, 12].map((x) => [x - 3.6, x + 3.6, 6.4, 21.6]),                             // tables + benches
      [-15.3, 15.3, 23.6, 32], [15.2, 17.8, 24.6, 26.8],                                   // serving counter + kitchen, tray stand
      [17.6, 20, 2.8, 7.2], [18, 20, 9.4, 17.6],                                           // water cooler, hand-wash counter
    ],
    circles: [[19.1, 19, 0.6], [-18.4, 1.6, 0.6], [-18.6, 22.6, 0.8]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'campus', text: 'Go back out to the campus', back: true }],
  },
  dorm: {
    url: 'assets/tour/dorm.glb?v=20261220d1', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 4], yaw: 0 },
    bounds: [-10.5, 10.5, 1.0, 45.4],
    boxes: [
      [6.9, 11, 2.4, 38.2], [-11, -6.9, 2.4, 38.2],                      // bunk beds, ladders and shelves on both sides
      [3.0, 11, 0, 1.8], [-11, -3.0, 0, 1.8],                            // lockers by the door
      [-4.6, 4.6, 44.2, 46], [4.8, 11, 44.6, 46], [-11, -4.8, 44.6, 46],  // logo wall cabinet, pilasters, niches
    ],
    circles: [[-10.1, 44.6, 0.8], [10.1, 44.6, 0.8]],
    labels: [],
    portals: [{ at: [0, 1.6], r: 3.2, to: 'lobby', text: 'Back to the corridor', back: true }],
  },
  lobby: {
    url: 'assets/tour/lobby.glb?v=20261222p17', eye: 5.2, fog: null, exposure: 0.9, envI: 0.55,
    start: { p: [0, 3], yaw: 0 }, r: 0.95, sg: 1, wing: 'B', floor: 0,
    bounds: [-9.4, 99.4, 0.6, 93.4],                                              // corridor + the indoor passage to the masjid (3 classrooms on it)
    boxes: [
      [9.4, 101, 0, 48.9], [9.4, 101, 60.1, 95],                                    // right side: rooms (only the passage is open)
      ...[22, 34, 54, 74, 94].flatMap((x) => [[x - 0.5, x + 0.5, 48, 49.6], [x - 0.5, x + 0.5, 59.4, 61]]),   // passage arch piers
      [-10, -6.4, 76, 82.2], [-10, -6.4, 84, 90.2],                                // lounge sofas by the garden windows
      [5.6, 10, 1.4, 6.4], [9.1, 10, 7, 13.4], [-7.1, -4.6, 18.9, 24.1],          // reception desk, lift, waiting sofa
      [-6.62, -6.2, 3.3, 17.5], [-10, -6.2, 17.4, 17.6], [-6.3, -4.75, 15.2, 16.7],   // stair rail, landing wall, directory pillar
    ],
    circles: [[-5, 79.1, 1.15], [-5, 87.1, 1.15], [-8.1, 75.2, 0.5], [-8.1, 83.2, 0.5],
      [-8.2, 91.8, 0.8], [8.2, 91.8, 0.8], [-8.6, 91.6, 0.8], [-8.6, 17.6, 0.5],
      [-9.0, 42.9, 0.6], [-9.0, 58.9, 0.6], [-9.0, 74.9, 0.6], [9.0, 16, 0.6], [9.0, 47, 0.6], [9.0, 62.5, 0.6], [16, 49.9, 0.7], [16, 59.1, 0.7], [96, 49.9, 0.7], [96, 59.1, 0.7],
      ...[35.3, 52.7, 55.3, 72.7, 75.3, 92.7].map((x) => [x, 49.5, 0.6]),
      [53.5, 59.7, 0.55], [77.5, 59.7, 0.55], [-6.4, 93, 0.55]],                   // dustbins
    labels: [['Founder', -6.5, 35], ['Guest', -6.5, 51], ['Teachers', -6.5, 67], ['B-101', 6.5, 31.25], ['Masjid', 6.5, 54.5], ['B-102', 6.5, 77.75], ['B-103', 44, 40], ['B-104', 64, 40], ['B-105', 84, 40], ['Masjid', 97, 54.5]],
    portals: [
      { at: [0, 1.6], r: 3.0, to: 'campus', text: 'Go back out to the campus', back: true },
      { at: [-8.4, 35], r: 3.0, to: 'owner', text: "Enter the Founder & Chairman's Office", door: { c: [-9.38, 35], w: 4.6, h: 7.6, n: [1, 0], kind: 'slide' } },
      { at: [-8.4, 67], r: 3.0, to: 'teachers', text: "Enter the Teachers' Office", door: { c: [-9.38, 67], w: 4.6, h: 7.6, n: [1, 0], kind: 'slide' } },
      { at: [8.4, 31.25], r: 3.0, to: 'classroom', text: 'Enter Classroom B-101', door: { c: [9.38, 31.25], w: 4.6, h: 7.6, n: [-1, 0], kind: 'slide' } },
      { at: [8.4, 77.75], r: 3.0, to: 'classroom', text: 'Enter Classroom B-102', door: { c: [9.38, 77.75], w: 4.6, h: 7.6, n: [-1, 0], kind: 'slide' } },
      { at: [27, 50.3], r: 2.4, to: 'classroom', text: 'Enter Classroom B-101 (side door)', door: { c: [27, 48.72], w: 3.8, h: 7.6, n: [0, 1], kind: 'swing' } },
      { at: [27, 58.7], r: 2.4, to: 'classroom', text: 'Enter Classroom B-102 (side door)', door: { c: [27, 60.28], w: 3.8, h: 7.6, n: [0, -1], kind: 'swing' } },
      ...[['B-103', 44], ['B-104', 64], ['B-105', 84]].map(([c, x]) => ({ at: [x, 50.3], r: 2.8, to: 'classroom', text: 'Enter Classroom ' + c, door: { c: [x, 48.62], w: 4.6, h: 7.6, n: [0, 1], kind: 'slide' } })),
      { at: [97.4, 54.5], r: 3.4, to: 'mosque', text: 'Enter the Masjid (indoor passage)', door: { c: [99.88, 54.5], w: 7, h: 8.8, n: [-1, 0], kind: 'swing' } },
    ],
  },
};
// Phase 11: the roofs of the two academic wings (62 ft up) are real places on the campus model, so the view
// from the roof garden is the real campus. Wing A's roof is the mirror image of Wing B's (about x = 100).
const ROOF_Z = 62, RX = (W, x) => (W === 'B' ? x : 200 - x);
for (const W of ['B', 'A']) {
  const bx = ([x0, x1, y0, y1]) => { const a = RX(W, x0), b = RX(W, x1); return [Math.min(a, b), Math.max(a, b), y0, y1]; };
  PLACES['roof' + W] = {
    same: 'campus', outdoor: true, base: ROOF_Z, eye: 5.6, fog: [0xc4d6ea, 520, 1900], exposure: 0.92, envI: 0.35, roofOf: W, r: 1.1,
    start: { p: [RX(W, -25), 27.4], yaw: Math.PI },
    bounds: bx([-77.4, 45.4, 11.2, 79.8]),
    boxes: [[-79, -53, 14.5, 64], [11, 47, 14.5, 64], [7, 19, 71, 79], [43, 51, 71, 79],      // solar panel fields, roof tanks
      [-30.2, -19.8, 29.8, 40.2],                                                              // stair house
      [-52.5, 8.5, 11.2, 13.8],                                                                // front planters
      [-50.4, -35.6, 43.6, 44.4], [-50.4, -35.6, 57.6, 58.4], [-45, -41, 49.5, 52.5],          // pergola benches, table
      [-14.5, -12.5, 42, 72], [6.5, 8.5, 42, 72]].map(bx),                                     // lawn planter walls
    circles: [[-50, 44, 0.45], [-36, 44, 0.45], [-50, 58, 0.45], [-36, 58, 0.45], [-8, 48, 1.4], [2, 48, 1.4], [-8, 66, 1.4], [2, 66, 1.4],
      [-31.5, 29, 0.9], [-18.5, 29, 0.9]].map(([x, y, r]) => [RX(W, x), y, r]),
    labels: [['Stairs', RX(W, -25), 35], ['Pergola', RX(W, -43), 51], ['Garden', RX(W, -3), 57], ['Solar', RX(W, -66), 40], ['Solar', RX(W, 28), 40]],
    portals: [{ at: [RX(W, -25), 28.6], r: 2.0, to: W === 'B' ? 'lobby4' : 'lobbyA4', text: '▼ Stairs down to the 4th floor', nodoor: true, stairs: true }],
  };
}
// Academic Wing A (east) is the mirror image of Wing B: same corridor, but the indoor passage to the Masjid
// is on the LEFT. The model is the Wing B model flipped, with its own signs (A-101 ... A-105, Principal, Staff Room).
{
  const L = PLACES.lobby, mx = ([x, y, ...r]) => [-x, y, ...r];
  const ren = { 'B-101': 'A-101', 'B-102': 'A-102', 'B-103': 'A-103', 'B-104': 'A-104', 'B-105': 'A-105', Founder: 'Principal', Teachers: 'Staff Room' };
  const txt = (t) => t.replace(/B-10(\d)/g, 'A-10$1').replace('Wing B', 'Wing A').replace('Wing – B', 'Wing – A');
  PLACES.lobbyA = {
    ...L, mirror: true, sg: -1, wing: 'A',
    start: { p: [0, 3], yaw: 0 },
    bounds: [-L.bounds[1], -L.bounds[0], L.bounds[2], L.bounds[3]],
    boxes: L.boxes.map(([x0, x1, y0, y1]) => [-x1, -x0, y0, y1]),
    circles: L.circles.map(mx),
    labels: L.labels.map(([t, x, y]) => [ren[t] || t, -x, y]),
    portals: L.portals.filter((pt) => pt.to !== 'owner' && pt.to !== 'teachers').map((pt) => ({
      ...pt, at: mx(pt.at), text: txt(pt.text), door: pt.door && { ...pt.door, c: mx(pt.door.c), n: [-pt.door.n[0], pt.door.n[1]] } })),
  };
}
// Upper floors (1st and 2nd) of both wings: the same corridor, with its own room signs. You get there by the
// staircase (walk up it) or by the lift (choose a floor on its panel).
const FLOORS = { B: ['lobby', 'lobby1', 'lobby2', 'lobby3', 'lobby4'], A: ['lobbyA', 'lobbyA1', 'lobbyA2', 'lobbyA3', 'lobbyA4'] };
const TOPF = 4, UPPER = [1, 2, 3, 4], HOSTEL = (F) => F >= 3;
const ORDN = ['Ground', '1st', '2nd', '3rd', '4th'];
const FLOOR_ROOMS = [null, { owner: 'Science Lab', guest: 'Reading Room', teachers: 'Computer Lab' }, { owner: 'Admin Office', guest: 'Meeting Room', teachers: 'Exam Office' },
  { owner: 'Warden Office', guest: 'Common Room', teachers: 'Laundry Room' }, { owner: 'Prayer Room', guest: 'Study Hall', teachers: 'Sick Bay' }];
const HOSTEL_OF = { B: "Boys' Hostel", A: "Girls' Hostel" };
// side rooms that open (slot -> place); every slot opens, the frosted fronts carry their names
const SIDE_ROOM = [null, { owner: 'science', guest: 'library', teachers: 'computer' }, { owner: 'admin', guest: 'teachers', teachers: 'exam' }, { owner: 'warden', guest: 'common', teachers: 'laundry' }, { owner: 'prayer', guest: 'study', teachers: 'sickbay' }];
const SIDE_Y = { owner: 35, guest: 51, teachers: 67 };
const ROOM_INTRO = {
  medical: 'The campus clinic: reception, a waiting area, the doctor\'s room with an examination couch, a vitals monitor and an eye chart, a pharmacy, a stretcher and oxygen, with the hadith on cures (Sahih al-Bukhari 5678).',
  science: 'A bright lab with black-top benches, coloured glassware, glass reagent cabinets, a science screen, a telescope and a skeleton model.',
  library: 'A quiet reading room: reading tables with green lamps, tall bookshelves, a reading corner and the first word revealed in the Qur\'an: Iqra.',
  computer: 'The Digital Skills & AI Center: rows of PCs with coding lessons, a projector screen and a network rack.',
  common: 'The hostel common room: sofas around a TV lounge, a table-tennis table, a carrom board, shelves of board games and bean bags.',
  prayer: 'The hostel prayer room: saff lines on the carpet, a mihrab facing the qibla, Qur\'an shelves with rehals, shoe racks by the door and the verse "Establish prayer for My remembrance" (Qur\'an 20:14).',
  study: 'The silent study hall: study carrels with task lights, bookshelves and the hadith "Seeking knowledge is an obligation upon every Muslim" (Sunan Ibn Majah 224).',
  admin: 'The school office: counters for admissions, fees and enquiries, staff desks, record racks, a token display and a waiting area, with the verse on trusts (Qur\'an 4:58).',
  exam: 'The exam office: locked almirahs for question papers, sealed packets and answer sheets, the exam schedule, a results board and a photocopier, with the hadith "Whoever cheats us is not one of us" (Sahih Muslim 101).',
  warden: 'The hostel warden\'s office: the warden\'s desk with the visitor register, CCTV monitors for the corridors, a room-key board, the daily routine and hostel rules, and a sofa for visiting parents.',
  laundry: 'Washing machines and dryers, a folding table, drying racks, an ironing board and shelves for clean clothes, with the hadith "Purity is half of faith" (Sahih Muslim 223).',
  sickbay: 'Four beds with privacy curtains, a nurse\'s desk, a medicine cabinet and a first-aid box, with the dua for the sick (Sahih al-Bukhari 5743).',
  teachers: 'The meeting room of the 2nd floor: a long table for staff and parent meetings, with a screen and notice boards.',
};
const ROOMKEY = { Founder: 'owner', Principal: 'owner', Guest: 'guest', Teachers: 'teachers', 'Staff Room': 'teachers' };
for (const W of ['B', 'A']) {
  const base = FLOORS[W][0], L = PLACES[base], sg = L.sg;
  for (const F of UPPER) {
    const n = F + 1, rooms = FLOOR_ROOMS[F];
    const ren = (t) => { t = t.replace(/([AB])-1(0\d)/g, '$1-' + n + '$2'); return HOSTEL(F) ? t.replace('Classroom', 'Dormitory') : t; };
    let mz = 0;
    PLACES[FLOORS[W][F]] = {
      ...L, floorOf: base, floor: F,
      start: { p: [-sg * 8, 19.8], yaw: 0 },
      labels: L.labels.map(([t, x, y]) => [ROOMKEY[t] ? rooms[ROOMKEY[t]].split(' ')[0] : t === 'Masjid' ? (mz++ ? (HOSTEL(F) ? 'Wudu' : 'Study') : 'Passage') : ren(t), x, y]),
      boxes: L.boxes,
      portals: [...L.portals.filter((pt) => pt.to === 'classroom').map((pt) => ({ ...pt, to: HOSTEL(F) ? 'dorm' : 'classroom', text: ren(pt.text) })),
        ...Object.entries(SIDE_ROOM[F]).map(([slot, to]) => ({ at: [-sg * 8.4, SIDE_Y[slot]], r: 3.0, to, side: rooms[slot], text: 'Enter the ' + rooms[slot],
          door: { c: [-sg * 9.38, SIDE_Y[slot]], w: 4.6, h: 7.6, n: [sg, 0], kind: 'slide' } }))],
    };
  }
}
// stairs down (upper floors) and the lift (every floor) work like doors without a door leaf
for (const W of ['B', 'A']) FLOORS[W].forEach((k, F) => {
  const P = PLACES[k], sg = P.sg;
  if (F > 0) P.portals = [...P.portals, { at: [-sg * 8, 19.8], r: 2.0, to: FLOORS[W][F - 1], text: '▼ Stairs down to the ' + ORDN[F - 1] + ' floor', nodoor: true, stairs: true }];
  // Phase 23: the foot of the staircase: walk up it, or press the button and climb it on your own feet
  P.portals = [...P.portals, { at: [-sg * 7.4, 2.4], r: 2.4, climb: true, text: F < TOPF ? '▲ Walk up the stairs to the ' + ORDN[F + 1] + ' floor' : '▲ Walk up the stairs to the Roof Garden', nodoor: true }];
  P.portals = [...P.portals, { at: [sg * 7.3, 10.2], r: 2.3, lift: true, text: '🛗 Use the lift', nodoor: true }];
});
// where you arrive when you come back to a place through a door
const ARRIVE = {
  campus: { lobby: { p: [-20, -17], yaw: Math.PI }, lobbyA: { p: [220, -17], yaw: Math.PI }, mosque: { p: [100, -16], yaw: Math.PI }, any: { p: [100, -16], yaw: Math.PI },
    library: { p: [-90, -48], bc: [-90, -16], yaw: Math.PI }, science: { p: [-90, -129.5], yaw: Math.PI }, medical: { p: [-90, -214.5], bc: [-90, -187.5], yaw: Math.PI },
    computer: { p: [304, -48], bc: [304, -16], yaw: Math.PI }, dining: { p: [304, -260], bc: [304, -229.5], yaw: Math.PI } },
  mosque: { lobby: { p: [-36, 7], yaw: 0 }, lobbyA: { p: [36, 7], yaw: 0 }, classroom: { p: [36, 7], yaw: 0 } },
  lobbyA: { classroom: { p: [-6.2, 31.25], yaw: -Math.PI / 2 }, mosque: { p: [-94, 54.5], yaw: -Math.PI / 2 } },
  ...Object.fromEntries(['lobby1', 'lobby2', 'lobby3', 'lobby4'].map((k) => [k, { classroom: { p: [6.2, 31.25], yaw: Math.PI / 2 }, dorm: { p: [6.2, 31.25], yaw: Math.PI / 2 } }])),
  ...Object.fromEntries(['lobbyA1', 'lobbyA2', 'lobbyA3', 'lobbyA4'].map((k) => [k, { classroom: { p: [-6.2, 31.25], yaw: -Math.PI / 2 }, dorm: { p: [-6.2, 31.25], yaw: -Math.PI / 2 } }])),
  lobby: { owner: { p: [-6.2, 35], yaw: -Math.PI / 2 }, teachers: { p: [-6.2, 67], yaw: -Math.PI / 2 }, classroom: { p: [6.2, 31.25], yaw: Math.PI / 2 }, mosque: { p: [94, 54.5], yaw: Math.PI / 2 } },
  teachers: { owner: { p: [0, 3.5], yaw: 0 } },
  owner: { teachers: { p: [0, 3.5], yaw: 0 } },
};
const NAMES = { lobby: 'Academic Wing – B', lobbyA: 'Academic Wing – A', lobby1: 'Wing B – 1st Floor', lobby2: 'Wing B – 2nd Floor', lobbyA1: 'Wing A – 1st Floor', lobbyA2: 'Wing A – 2nd Floor',
  lobby3: "Wing B – 3rd Floor · Boys' Hostel", lobby4: "Wing B – 4th Floor · Boys' Hostel", lobbyA3: "Wing A – 3rd Floor · Girls' Hostel", lobbyA4: "Wing A – 4th Floor · Girls' Hostel",
  dorm: 'Hostel Dormitory', roofB: 'Roof Garden – Wing B', roofA: 'Roof Garden – Wing A', campus: 'Campus', mosque: 'Mosque', classroom: 'Smart Classroom', teachers: "Teachers' Office", owner: "Founder & Chairman's Office",
  library: 'Library', science: 'Science Lab', computer: 'Computer Lab', dining: 'Dining Hall', common: 'Hostel Common Room', prayer: 'Hostel Prayer Room', study: 'Hostel Study Hall', warden: 'Hostel Warden Office', laundry: 'Hostel Laundry Room', sickbay: 'Hostel Sick Bay', admin: 'Admin Office', exam: 'Exam Office', medical: 'Medical Centre' };
const INTRO = {
  ...Object.fromEntries(['B', 'A'].flatMap((W) => UPPER.map((F) => [FLOORS[W][F], [NAMES[FLOORS[W][F]],
    (HOSTEL(F) ? 'The ' + HOSTEL_OF[W] + ': dormitories ' : 'Smart classrooms ') + W + '-' + (F + 1) + '01 to ' + W + '-' + (F + 1) + '05, with the ' + Object.values(FLOOR_ROOMS[F]).join(', ').replace(/, ([^,]*)$/, ' and $1') + '. Take the stairs or the lift to another floor.']]))),
  lobbyA: ['Academic Wing – A', 'The entrance corridor of Academic Wing A, the mirror of Wing B. On the left are two large classrooms, A-101 and A-102, and between them an indoor passage to the Masjid, with doors into A-101 and A-102 and three more classrooms, A-103, A-104 and A-105. On the right are the Principal\'s Office, the Guest Room and the Staff Room.'],
  lobby: ['Academic Wing – B', 'The entrance corridor of Academic Wing B, with the reception desk on the right. On the left are the Founder & Chairman\'s Office, the Guest Room and the Teachers\' Office; on the right are two large classrooms, B-101 and B-102, and between them an indoor passage to the Masjid, with doors into B-101 and B-102 and three more classrooms, B-103, B-104 and B-105, one after another.'],
  mosque: ['Campus Mosque', 'The prayer hall under the central green dome: a gold ring chandelier, stained-glass drum windows, the mihrab and the minbar, Qur\'an stands by the qibla wall and a wudu area by the entrance. Doors behind you lead back out, to the classrooms (left) and the offices (right).'],
  classroom: ['Smart Classroom', 'Walk between the desks. The door behind you leads back to the Wing B corridor.'],
  teachers: ["Teachers' Office", 'The staff meeting room. The door behind you leads back to the corridor; the left door goes to the Founder\'s Office.'],
  owner: ["Founder & Chairman's Office", 'The office of the founder: an executive desk, a three-screen workstation, filing cabinets and concept certificates. The door behind you leads back to the corridor; the right door goes to the Teachers\' Office.'],
  library: ['Library', 'Reading tables with green lamps, tall bookshelves, a reading corner by the windows and the first word revealed in the Qur\'an: Iqra. The door behind you leads back to the campus.'],
  medical: ['Medical Centre', 'The campus clinic: reception, a waiting area, the doctor\'s room with an examination couch and an eye chart, a pharmacy, a stretcher and oxygen. The door behind you leads back to the campus.'],
  science: ['Science Lab', 'A bright lab with black-top island benches, coloured glassware, glass reagent cabinets, big windows, a science screen, a telescope and a skeleton model. The door behind you leads back to the campus.'],
  computer: ['Computer Lab', 'The Digital Skills & AI Center: rows of PCs with coding lessons, a projector screen and a network rack. The door behind you leads back to the campus.'],
  admin: ['Admin Office', 'Counters for admissions, fees and enquiries, staff desks, record racks and a waiting area. The door behind you leads back to the campus.'],
  exam: ['Exam Office', 'Locked almirahs for question papers, sealed packets, the exam schedule and a results board. The door behind you leads back to the campus.'],
  warden: ['Hostel Warden Office', 'The warden\'s desk, CCTV monitors, a room-key board, the daily routine, hostel rules and a sofa for visiting parents. The door behind you leads back to the campus.'],
  laundry: ['Hostel Laundry Room', 'Washing machines and dryers, a folding table, drying racks and an ironing board. The door behind you leads back to the campus.'],
  sickbay: ['Hostel Sick Bay', 'Beds with privacy curtains, a nurse\'s desk, a medicine cabinet and a first-aid box. The door behind you leads back to the campus.'],
  common: ['Hostel Common Room', 'Sofas around a TV lounge, a table-tennis table, a carrom board, board games and bean bags. The door behind you leads back to the campus.'],
  prayer: ['Hostel Prayer Room', 'Saff lines on the carpet, a mihrab facing the qibla, Qur\'an shelves with rehals and shoe racks by the door. The door behind you leads back to the campus.'],
  study: ['Hostel Study Hall', 'A silent study hall with study carrels, task lights and bookshelves. The door behind you leads back to the campus.'],
  dining: ['Dining Hall', 'Long tables with meal trays, a serving counter with an open kitchen, a halal menu board, drinking water and hand-wash basins. The door behind you leads back to the campus.'],
};
// the dormitory card says whose hostel it is (Wing B: boys, Wing A: girls)
for (const W of ['B', 'A']) INTRO['roof' + W] = ['ILMA Roof Garden · Wing ' + W, 'On top of Academic Wing ' + W + ', 62 feet up: a timber deck with benches, planters along the glass railing, a pergola, a small lawn with trees and garden lamps, with solar panels on both sides. Look out over the whole campus. The stair house leads back down.'];
Object.defineProperty(INTRO, 'dorm', { enumerable: true, get: () => { const W = wingFrom && PLACES[wingFrom] ? PLACES[wingFrom].wing : 'B';
  return [HOSTEL_OF[W] + ' · Dormitory', 'A calm, bright dormitory: 16 bunk beds with numbered places, green quilts and ILMA pillows, lit shelves between the beds, lockers by the door and a green runner down the middle to the ILMA logo wall. The door behind you leads back to the corridor.']; } });
for (const W of ['B', 'A']) FLOORS[W].forEach((k, F) => {
  const sg = PLACES[k].sg; ARRIVE[k] = ARRIVE[k] || {};
  if (F < TOPF) ARRIVE[k][FLOORS[W][F + 1]] = { p: [-sg * 8.05, 15.4], yaw: Math.PI };
  if (F > 0) ARRIVE[k][FLOORS[W][F - 1]] = { p: [-sg * 8, 19.8], yaw: 0 };
  if (F === TOPF) ARRIVE[k]['roof' + W] = { p: [-sg * 8, 19.8], yaw: 0 };
});
function arriveAt(to, from) { const a = ARRIVE[to]; if (!a) return {}; const v = a[from] || a.any; return v ? { at: v } : {}; }

// ------------------------------------------------------------------ guided tour scripts
const TOUR = {
  campus: [
    { p: [100, -276], look: [100, -200, 12], t: 'Main Gate', d: 'Welcome to ILMA Global Academy. The grand entrance gate opens onto the campus avenue.' },
    { p: [100, -250] },
    { p: [100, -226], look: [100, -140, 4], t: 'Sports Ground', d: 'A full football ground with shaded grandstands on both sides.' },
    { p: [-45, -226] },
    { p: [-45, -185], look: [-90, -187, 12], t: 'Medical Centre', d: 'Health care and first aid for every student: a doctor\'s room, a pharmacy and emergency care. Walk up to the door to go inside.' },
    { p: [-45, -103], look: [-90, -102, 12], t: 'Science Laboratories', d: 'Physics, chemistry and biology labs for hands-on learning.' },
    { p: [-45, -20], look: [-90, -16, 12], t: 'Library', d: 'A large library and reading halls.' },
    { p: [-30, -64] },
    { p: [100, -64], look: [100, 10, 42], t: 'Main Building', d: 'The main academic building with its central dome, the ILMA GLOBAL ACADEMY sign, and the "Knowledge · Faith · Excellence" and "Building a Better Generation" banners.' },
    { p: [100, -50] },
    { p: [100, -50], look: [100, -30, 3], t: 'Fountain Garden', d: 'The fountain courtyard: a lawn ring, a white stone mosaic, and lawn beds with palms and flowers on both sides.' },
    { p: [84, -36] },
    { p: [86, -14] },
    { p: [100, -9], look: [100, 10, 10], t: 'Grand Entrance', d: 'Let us step inside the main building. Under the central dome is the campus mosque.', go: 'mosque' },
  ],
  classroom: [
    { p: [0, 6], look: [0, 32, 6], t: 'Smart Classroom', d: 'Each classroom has a smart board, tablets on every desk, and a green feature wall with gold lattice arches.' },
    { p: [0, 14] },
    { p: [0, 22], look: [0, 32, 5.5], t: 'Teaching Wall', d: 'The interactive smart screen, the "Today\'s Class" board and a Qur\'an board.' },
    { p: [9, 24.5], look: [19, 20, 5], t: 'Reading Corner', d: 'A lit bookshelf, a world map and a globe for curious minds.' },
    { p: [-3, 24.5], look: [-20, 16, 5], t: 'Bright and Green', d: 'Large windows look out over the campus gardens.' },
    { p: [0, 6], look: [0, 32, 6], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned campus. Help us build it.', end: true },
  ],
  mosque: [
    { p: [0, 9], look: [0, 144, 49.5], t: 'Campus Mosque', d: 'The prayer hall sits right under the main building\'s green dome. Students pray here together every day.' },
    { p: [0, 40.5] },
    { p: [0, 67.5], look: [0, 72, 144], t: 'The Dome', d: 'Look up: a green and gold dome with the name of Allah at its crown, stained-glass windows around the drum, and a giant five-ring gold chandelier.' },
    { p: [0, 101.2], look: [0, 144, 31.5], t: 'Mihrab and Minbar', d: 'The mihrab shows the direction of the Qibla. The wooden minbar is used for the Friday khutbah.' },
    { p: [-49.5, 112.5], look: [-75.6, 144, 31.5], t: 'ILMA Global Academy Mosque', d: 'Qur\'an shelves line the Qibla wall, with prayer rows across the whole hall.' },
    { p: [-36, 40.5] },
    { p: [-36, 10.2], look: [-36, 0, 13.5], t: 'Next: Academic Wing – B', d: 'Through this door is the Wing B corridor with the offices and classrooms.', go: 'lobby' },
  ],
  ...Object.fromEntries(['B', 'A'].flatMap((W) => [1, 2].map((F) => {
    const sg = W === 'B' ? 1 : -1, n = F + 1;
    return [FLOORS[W][F], [
      { p: [-sg * 3, 22], look: [0, 60, 6], t: 'Wing ' + W + ' – ' + ORDN[F] + ' Floor', d: 'The ' + ORDN[F] + ' floor: smart classrooms ' + W + '-' + n + '01 to ' + W + '-' + n + '05, and the ' + Object.values(FLOOR_ROOMS[F]).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' },
      { p: [sg * 2, 31.25], look: [sg * 12, 31.25, 5], t: 'Classroom ' + W + '-' + n + '01', d: 'Large smart classrooms ' + W + '-' + n + '01 and ' + W + '-' + n + '02 behind glass fronts.' },
      { p: [sg * 2, 54.5], look: [sg * 40, 54.5, 5], t: 'Classroom passage', d: 'A lit passage with classrooms ' + W + '-' + n + '03, ' + W + '-' + n + '04 and ' + W + '-' + n + '05.' },
      { p: [sg * 3, 16], look: [sg * 10, 10.2, 5], t: 'Lift', d: 'The lift serves all five floors: Ground, 1st and 2nd (classrooms), 3rd and 4th (hostel). Walk up to it and choose a floor; or take the stairs.', end: true },
    ]];
  }))),
  ...Object.fromEntries(['B', 'A'].flatMap((W) => [3, 4].map((F) => {
    const sg = W === 'B' ? 1 : -1, n = F + 1;
    return [FLOORS[W][F], [
      { p: [-sg * 3, 22], look: [0, 60, 6], t: NAMES[FLOORS[W][F]], d: 'The ' + HOSTEL_OF[W] + ' (' + ORDN[F] + ' floor): dormitories ' + W + '-' + n + '01 to ' + W + '-' + n + '05, and the ' + Object.values(FLOOR_ROOMS[F]).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.' },
      { p: [sg * 2, 31.25], look: [sg * 12, 31.25, 5], t: 'Dormitory ' + W + '-' + n + '01', d: 'Walk up to the door of dormitory ' + W + '-' + n + '01 and press E to look inside.' },
      { p: [sg * 2, 54.5], look: [sg * 40, 54.5, 5], t: 'Dormitory passage', d: 'A lit passage with dormitories ' + W + '-' + n + '03, ' + W + '-' + n + '04 and ' + W + '-' + n + '05, and the wudu and wash room at the end.' },
      { p: [sg * 3, 16], look: [sg * 10, 10.2, 5], t: 'Lift', d: 'The lift serves all five floors. Walk up to it and choose a floor; or take the stairs.', end: true },
    ]];
  }))),
  ...Object.fromEntries(['B', 'A'].map((W) => { const X = (x) => RX(W, x); return ['roof' + W, [
    { p: [X(-25), 24], look: [X(-25), -120, 2], t: 'ILMA Roof Garden', d: 'The roof of Academic Wing ' + W + ', 62 feet up. Below are the main avenue, the sports ground and, far away, the main gate.' },
    { p: [X(-42), 22], look: [X(-42), 17, 2.5], t: 'Timber deck', d: 'A wooden deck with benches facing the view, and planters with flowers along the glass railing.' },
    { p: [X(-43), 38], look: [X(-43), 51, 6], t: 'Pergola', d: 'A shaded pergola with climbing plants: benches and a table for reading and quiet talks.' },
    { p: [X(-3), 36], look: [X(-3), 57, 4], t: 'Roof lawn', d: 'A small lawn with four trees in round planters, flower bushes and garden lamps for the evening.' },
    { p: [X(-20), 66], look: [X(W === 'B' ? -66 : -66), 40, 1], t: 'Solar power', d: 'Rows of solar panels on both sides of the garden make clean electricity for the school.' },
    { p: [X(8), 76], look: [100, 40, 30], t: 'The Masjid dome', d: 'Next to the wing rises the green central dome of the Masjid, with its gold finial.' },
    { p: [X(-25), 27.5], look: [X(-25), 40, 4], t: 'Stairs down', d: 'The stair house leads back down to the 4th floor.', end: true },
  ]]; })),
  dorm: [
    { p: [0, 5], look: [0, 46, 7], t: 'Hostel Dormitory', d: '16 bunk beds in two rows, each place numbered, with a green runner down the middle to the ILMA logo wall.' },
    { p: [-3, 14], look: [9, 18, 3], t: 'Bunk beds', d: 'White bunk beds with green quilted covers and ILMA pillows, a reading light under every upper bed, storage drawers and a ladder with green steps.' },
    { p: [3, 21.5], look: [-11, 20.6, 4], t: 'Lit shelves', d: 'Between the beds, lit shelves for books and plants, and a cupboard for each student.' },
    { p: [0, 36], look: [0, 46, 6.5], t: 'Learn · Grow · Achieve', d: '"Dream Big, Learn Well, Be Righteous" and "A Better Muslim, A Brighter Future" on the walls, ceiling fans and cove lighting overhead.' },
    { p: [0, 8], look: [0, 0, 4], t: 'Lockers', d: 'Lockers by the door for every student. The door leads back to the corridor.', end: true },
  ],
  lobbyA: [
    { p: [0, 4], look: [0, 60, 6], t: 'Academic Wing – A', d: 'The entrance lobby of Wing A, built like Wing B but mirrored: the classrooms and the way to the Masjid are on the left, the offices on the right.' },
    { p: [0, 12] },
    { p: [0, 6], look: [8, 9, 7], t: 'Stairs and lift', d: 'Walk up the staircase on the right, or use the lift on the left, to reach the 1st and 2nd floors.' },
    { p: [-2, 31.25], look: [-12, 31.25, 5], t: 'Classroom A-101', d: 'On the left, the large smart classrooms A-101 and A-102 behind glass fronts with arched green signs.' },
    { p: [-2, 54.5], look: [-40, 54.5, 5], t: 'Way to the Masjid', d: 'Between the classrooms, a lit arcade on the left leads indoors straight to the Masjid, so students walk from class to prayer without going outside.' },
    { p: [-36, 56.5], look: [-64, 42, 4], t: 'Classrooms on the passage', d: 'Along the passage are doors into A-101 and A-102, then three more classrooms one after another: A-103, A-104 and A-105, and the Masjid door at the end.' },
    { p: [2, 51], look: [14, 51, 4.5], t: 'Guest Room', d: 'On the right, a guest room for parents and visitors: sofas, a picture window onto the campus and the ILMA arch.' },
    { p: [2, 35], look: [12, 35, 4.5], t: 'Principal\'s Office', d: 'The first room on the right is the Principal\'s Office, with the Staff Room further along.' },
    { p: [-60, 54.5] },
    { p: [-94, 54.5], look: [-104, 54.5, 5], t: 'Next: the Masjid', d: 'At the end of the passage is the Masjid door.', go: 'mosque' },
  ],
  lobby: [
    { p: [0, 4], look: [0, 60, 6], t: 'Academic Wing – B', d: 'The entrance lobby: a lit staircase with green glass to the 1st floor (classrooms, library, labs, admin wing) on the left, the lift on the right, and a lounge for parents and visitors.' },
    { p: [0, 12] },
    { p: [0, 6], look: [-8, 9, 7], t: 'Stairs and lift', d: 'Walk up the staircase on the left, or use the lift on the right, to reach the 1st and 2nd floors.' },
    { p: [2, 31.25], look: [12, 31.25, 5], t: 'Classroom B-101', d: 'On the right, the large smart classrooms B-101 and B-102 behind glass fronts with arched green signs.' },
    { p: [2, 54.5], look: [40, 54.5, 5], t: 'Way to the Masjid', d: 'Between the classrooms, a lit arcade leads indoors straight to the Masjid, so students walk from class to prayer without going outside.' },
    { p: [36, 56.5], look: [64, 42, 4], t: 'Classrooms on the passage', d: 'Along the passage are doors into B-101 and B-102, then three more classrooms one after another: B-103, B-104 and B-105, and the Masjid door at the end.' },
    { p: [-2, 51], look: [-14, 51, 4.5], t: 'Guest Room', d: 'On the left, a guest room for parents and visitors: sofas, a picture window onto the campus and the ILMA arch.' },
    { p: [-2, 35], look: [-12, 35, 4.5], t: 'Founder & Chairman\'s Office', d: 'The first room on the left is the office of the Founder & Chairman.' },
    { p: [-6.2, 35], look: [-12, 35, 5], t: 'Founder & Chairman\'s Office', d: 'Let us step inside.', go: 'owner' },
  ],
  teachers: [
    { p: [0, 3.5], look: [0, 34, 6], t: 'Teachers\' Office', d: 'A meeting room for our teachers: a long conference table, the ILMA arch wall and a screen for timetables and student progress.' },
    { p: [12, 6] },
    { p: [12, 18], look: [20, 17.5, 7], t: 'Planning Screen', d: 'Meetings, timetable, academic plan, student progress and notices in one place.' },
    { p: [12, 29], look: [0, 34, 6], t: 'ILMA Arch Wall', d: 'Gold lattice, wood slats and the ILMA GLOBAL ACADEMY sign.' },
    { p: [-12, 18] },
    { p: [0, 4], look: [0, 0, 5], t: 'Next: Smart Classroom', d: 'Next door is a smart classroom.', go: 'classroom' },
  ],
  owner: [
    { p: [0, 4], look: [0, 30, 6], t: 'Founder & Chairman\'s Office', d: 'A marble executive desk, lit trophy shelves and the green marble ILMA arch.' },
    { p: [14, 14.2], look: [22, 18, 8], t: 'Workstation and World Map', d: 'A three-screen workstation for school dashboards and a gold world map, for a global academy.' },
    { p: [-12, 14.2], look: [0, 9, 2], t: 'Guest Lounge', d: 'Armchairs and a sofa for guests and parents, by windows overlooking the campus.' },
    { p: [0, 4], look: [0, 0, 5], t: 'Next: Teachers\' Office', d: 'The next room is the Teachers\' Office.', go: 'teachers' },
  ],
  library: [
    { p: [0, 4], look: [0, 32, 6], t: 'Library', d: 'Tall bookshelves, reading tables with green lamps and the word Iqra (Read), from the first verses revealed in the Qur\'an (96:1).' },
    { p: [3.4, 4.2] },
    { p: [3.4, 13] },
    { p: [3.4, 20], look: [20, 15, 5], t: 'Bookshelves', d: 'Lit shelves for every subject, with the librarian\'s desk by the door.' },
    { p: [-7.5, 20] },
    { p: [-7.5, 8], look: [-17, 6, 2], t: 'Reading Corner', d: 'Bean bags, a floor lamp and a globe by the windows for quiet reading.' },
    { p: [-7.5, 4] },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned library. Help us build it.', end: true },
  ],
  admin: [
    { p: [0, 4], look: [0, 32, 6], t: 'Admin Office', d: 'The school office, where parents come for admissions, fees and enquiries.' },
    { p: [0, 12], look: [0, 18, 4.5], t: 'Service Counter', d: 'Three counters: Admissions, Fee Counter and Enquiry, with a token display so families are served in turn.' },
    { p: [-4, 12], look: [-14, 8, 2.5], t: 'Waiting Area', d: 'Chairs for waiting parents, an admissions poster and brochures.' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned admin office. Help us build it.', end: true },
  ],
  exam: [
    { p: [0, 4], look: [0, 32, 6], t: 'Exam Office', d: 'Exams are prepared, kept safe and marked here. Honesty comes first: "Whoever cheats us is not one of us" (Sahih Muslim 101).' },
    { p: [-8, 22], look: [-13, 31, 3.5], t: 'Locked Almirahs', d: 'Question papers stay locked in steel almirahs until the exam.' },
    { p: [8, 16], look: [20, 16, 6], t: 'Schedule and Results', d: 'The term exam schedule and the results and notices board.' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned exam office. Help us build it.', end: true },
  ],
  warden: [
    { p: [0, 4], look: [0, 32, 6], t: 'Warden Office', d: 'The hostel warden looks after the residents day and night, and parents can meet the warden here.' },
    { p: [6, 12], look: [20, 18, 6], t: 'CCTV and Room Keys', d: 'CCTV monitors for the hostel corridors, stairs and entrance, and a board for the room keys.' },
    { p: [-6, 14], look: [-6, 32, 6], t: 'Routine and Rules', d: 'The daily routine around the five prayers, and the hostel rules on the front wall.' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned hostel warden office. Help us build it.', end: true },
  ],
  laundry: [
    { p: [0, 4], look: [0, 32, 6], t: 'Laundry Room', d: 'Residents wash, dry, iron and fold their clothes here.' },
    { p: [8, 9], look: [20, 10, 3], t: 'Washers and Dryers', d: 'Washing machines with dryers stacked on top, and a sink with hand wash.' },
    { p: [-3, 19], look: [-14, 20, 3.5], t: 'Drying Racks', d: 'Drying racks by the sunny windows, and the hadith "Purity is half of faith" (Sahih Muslim 223).' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned hostel laundry room. Help us build it.', end: true },
  ],
  sickbay: [
    { p: [0, 4], look: [0, 32, 6], t: 'Sick Bay', d: 'A quiet room where an unwell student can rest and be cared for until they feel better.' },
    { p: [4, 15], look: [18, 16, 2.5], t: 'Beds', d: 'Four beds with privacy curtains, reading lights and bedside tables.' },
    { p: [-4, 22], look: [-14, 22, 3], t: 'Nurse\'s Desk', d: 'The nurse\'s desk with the health register, a medicine cabinet and a first-aid box, and the dua for the sick (Sahih al-Bukhari 5743).' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned hostel sick bay. Help us build it.', end: true },
  ],
  common: [
    { p: [0, 4], look: [0, 32, 6], t: 'Common Room', d: 'The hostel common room, where residents relax, play and connect after studies.' },
    { p: [2.5, 9] },
    { p: [2.5, 15], look: [20, 15, 6], t: 'TV Lounge', d: 'Sofas around a TV for news, nasheeds and educational programmes at set times.' },
    { p: [-1, 15], look: [-6, 16, 2.5], t: 'Table Tennis and Carrom', d: 'A table-tennis table and a carrom board, with shelves of board games along the wall.' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned hostel common room. Help us build it.', end: true },
  ],
  prayer: [
    { p: [0, 4], look: [0, 32, 6], t: 'Prayer Room', d: 'The hostel musalla, so residents can pray on time on their own floor.' },
    { p: [0, 15] },
    { p: [0, 22], look: [0, 32, 5], t: 'Mihrab', d: 'The mihrab faces the qibla, with the verse "Establish prayer for My remembrance" (Qur\'an 20:14).' },
    { p: [12, 22], look: [20, 20, 3.5], t: 'Qur\'an Shelf', d: 'Mushafs on the shelves and rehals (Qur\'an stands) for recitation after salah.' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned hostel prayer room. Help us build it.', end: true },
  ],
  study: [
    { p: [0, 4], look: [0, 32, 6], t: 'Study Hall', d: 'A silent study hall for homework and revision in the evening study hours.' },
    { p: [0, 16], look: [-10, 21, 3], t: 'Study Carrels', d: 'Each place has a divider and a task light, so every student can focus.' },
    { p: [0, 26], look: [-12, 32, 6], t: 'Seeking Knowledge', d: '"Seeking knowledge is an obligation upon every Muslim." (Sunan Ibn Majah 224)' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned hostel study hall. Help us build it.', end: true },
  ],
  medical: [
    { p: [0, 4], look: [0, 32, 6], t: 'Medical Centre', d: 'The campus clinic, so every student is cared for. "Allah has not sent down any disease except that He has also sent down its cure" (Sahih al-Bukhari 5678).' },
    { p: [3, 12], look: [16, 24, 4], t: 'Doctor\'s Room', d: 'The doctor\'s desk, an examination couch with a curtain, a vitals monitor, an eye chart and a height and weight scale.' },
    { p: [-4, 20], look: [-14, 28, 4], t: 'Pharmacy', d: 'A pharmacy counter with medicine shelves, and a stretcher and oxygen ready for emergencies.' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned medical centre. Help us build it.', end: true },
  ],
  science: [
    { p: [0, 4], look: [0, 24, 4.4], t: 'Science Lab', d: 'A bright, modern lab: white benches with black tops, big windows on both sides and the ILMA feature wall ahead.' },
    { p: [0, 8.4], look: [0, 13, 3], t: 'Central Island', d: 'Coloured flasks and beakers, a sink with a gooseneck tap, a microscope and a DNA model for group experiments.' },
    { p: [11, 8.4] },
    { p: [11, 19], look: [17, 20, 4.5], t: 'Telescope and Windows', d: 'A telescope by the big windows, and wall counters with sinks and microscopes on both sides.' },
    { p: [11, 27] },
    { p: [0, 27], look: [0, 32, 7], t: 'Feature Wall', d: 'The ILMA emblem, a science screen and STEM posters, with lit open shelves of reagents on both sides.' },
    { p: [-11, 27] },
    { p: [-11, 12], look: [-20, 6, 7], t: 'Glass Cabinets', d: 'Glass-door cabinets of coloured reagents, with the SCIENCE LAB lettering above the windows.' },
    { p: [-11, 8.4] },
    { p: [0, 6], look: [-11, 0, 6.5], t: 'Safety Corner', d: 'The periodic table, lab safety rules, a first-aid box, a fire extinguisher and the clock by the door.' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned science lab. Help us build it.', end: true },
  ],
  computer: [
    { p: [0, 4], look: [0, 32, 6], t: 'Computer Lab', d: 'The Digital Skills & AI Center: rows of PCs with tidy cable trays, keyboards and mice.' },
    { p: [0, 16.2] },
    { p: [0, 16.2], look: [-10, 13.5, 3.6], t: 'Coding Lessons', d: 'Students learn block coding first, then Python.' },
    { p: [0, 26.5], look: [0, 32, 6.5], t: 'Projector Screen', d: 'Lesson 1: What is Artificial Intelligence? Technology with good manners (adab).' },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned computer lab. Help us build it.', end: true },
  ],
  dining: [
    { p: [0, 4], look: [0, 32, 5], t: 'Dining Hall', d: 'Long tables and benches, meal trays and a serving counter with an open kitchen.' },
    { p: [6, 4] },
    { p: [6, 22.6] },
    { p: [6, 22.6], look: [0, 32, 7.5], t: 'Halal Menu', d: 'A halal menu board with the sunnah of eating: say Bismillah, eat with your right hand and eat from what is nearer to you (Sahih al-Bukhari 5376).' },
    { p: [17, 22.6] },
    { p: [17, 12], look: [20, 13.5, 4], t: 'Water and Hand-wash', d: 'Drinking water and hand-wash basins before and after meals.' },
    { p: [17, 4] },
    { p: [0, 4], look: [0, 0, 5], t: 'Thank you for visiting', d: 'This is a concept visualisation of our planned dining hall. Help us build it.', end: true },
  ],
};

// ------------------------------------------------------------------ bigger campus: the main building is wider (a wide extra wing,
// 84 ft, each side) and deeper (56 -> 84 ft), the football ground is 1.44 x 1.35 bigger. Same map as build.py (CMX / CMY);
// the numbers above stay in the old layout and are mapped here once.
const DXW = 84, DK = 1.5, FSX = 1 + DXW / 84, FSY = 1.7, ROAD_Y0 = -470;
const CMY = (y) => (y < -205 ? y - 130 * (FSY - 1) : y < -75 ? -75 + (y + 75) * FSY : y <= 0 ? y : y < 56 ? y * DK : y + 56 * (DK - 1));
const CMX = (x, y) => {
  if (y < -230) { if (x >= 72 && x <= 128) return x; if (x >= 16 && x < 72) return 16 - DXW + (x - 16) * (56 + DXW) / 56; if (x > 128 && x <= 184) return 184 + DXW - (184 - x) * (56 + DXW) / 56; }
  return x < 16 ? x - DXW : x > 184 ? x + DXW : 100 + (x - 100) * FSX;
};
const CM = (p) => [CMX(p[0], p[1]), CMY(p[1]), ...p.slice(2)];
const CMB = (b) => {
  if (b[1] < -70 || b[0] > 270) {                  // side buildings move whole, they do not stretch
    const cx = (b[0] + b[1]) / 2, cy = (b[2] + b[3]) / 2, [nx, ny] = CM([cx, cy]);
    return [b[0] + nx - cx, b[1] + nx - cx, b[2] + ny - cy, b[3] + ny - cy];
  }
  const [x0, y0] = CM([b[0], b[2]]), [x1, y1] = CM([b[1], b[3]]); return [x0, x1, y0, y1];
};
{
  const C = PLACES.campus;
  C.start.p = CM(C.start.p); C.bounds = CMB(C.bounds); C.boxes = C.boxes.map(CMB); C.circles = C.circles.map(CM);
  // walk out of the main gate onto the road: the boundary wall blocks everywhere except the gate opening
  C.bounds[2] = ROAD_Y0; C.boxes.push([C.bounds[0] - 5, 72.6, -377.4, -372.6], [127.4, C.bounds[1] + 5, -377.4, -372.6]);
  C.labels = C.labels.map(([n, x, y]) => [n, ...CM([x, y])]);
  const SH = (p, bc) => { if (!bc) return CM(p); const [nx, ny] = CM(bc); return [p[0] + nx - bc[0], p[1] + ny - bc[1], ...p.slice(2)]; };
  for (const pt of C.portals) { pt.at = SH(pt.at, pt.bc); if (pt.door) pt.door.c = SH(pt.door.c, pt.bc); }
  for (const k in ARRIVE.campus) ARRIVE.campus[k].p = SH(ARRIVE.campus[k].p, ARRIVE.campus[k].bc);
  for (const st of TOUR.campus) { if (st.p) st.p = CM(st.p); if (st.look) st.look = CM(st.look); }
  // Phase 15 (real coordinates): kids' play zone and cricket nets on the lawns inside the main gate
  C.boxes.push([-108, -87.5, -340.5, -329.5], [-86, -62, -340, -334], [-62, -48, -337.4, -334.6], [-31.4, -27.6, -341.2, -328.8],
    [-22.4, -9.6, -344.4, -337], [-22.6, -9.4, -327.8, -326], [128.8, 183.4, -345.3, -344.7], [128.8, 183.4, -335.3, -334.7], [128.8, 183.4, -325.3, -324.7], [182.7, 183.4, -345.3, -324.7], [184.4, 188.6, -333.6, -328.4]);
  C.circles.push([-40, -335, 3.9]);
  C.labels.push(['Play Zone', -58, -335], ['Cricket', 156, -335]);
  const iSG = TOUR.campus.findIndex((st) => st.t === 'Sports Ground');
  TOUR.campus.splice(iSG + 1, 0,
    { p: [156, -317], look: [156, -336, 3], t: 'Cricket Nets', d: 'Two cricket practice nets with turf pitches and stumps, for batting and bowling practice.' },
    { p: [100, -317] },
    { p: [-58, -317], look: [-58, -336, 2], t: "Kids' Play Zone", d: 'A safe play zone for our youngest students on a soft rubber floor: swings, a slide tower, a see-saw, a merry-go-round, spring riders and a sandpit, with benches for parents.' });
}

// ------------------------------------------------------------------ Phase 9: people + sound
const life = createLife({ scene, CM, LOW, isTouch });
const sfx = createSound();
life.onEvent = (n) => sfx.event(n);
const chat = createChat({ getPlace: () => player.place, onSound: () => sfx.event('click'), isTouch });
document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? sfx.suspend() : sfx.resume()));
addEventListener('pointerdown', () => sfx.resume(), { passive: true });
function setupPanel() {          // settings panel: sound, head-bob, day / evening
  const btn = $('#bSnd'), pop = $('#sndPop'), vol = $('#vol'), out = $('#volOut'), mute = $('#bMute');
  const show = () => {
    const v = Math.round(sfx.volume * 100), off = sfx.muted || v === 0;
    vol.value = v; out.textContent = off ? 'Off' : v + '%'; mute.textContent = sfx.muted ? 'Unmute' : 'Mute';
    pop.querySelectorAll('[data-bob]').forEach((b) => b.classList.toggle('on', (b.dataset.bob === '1') === OPT.bob));
    pop.querySelectorAll('[data-eve]').forEach((b) => b.classList.toggle('on', +b.dataset.eve === (OPT.eve ? 1 : OPT.dusk ? 2 : 0)));
  };
  panelShow = show;
  pop.querySelectorAll('[data-bob]').forEach((b) => { b.onclick = () => setOpt('bob', b.dataset.bob === '1'); });
  pop.querySelectorAll('[data-eve]').forEach((b) => { b.onclick = () => setSky(+b.dataset.eve); });
  btn.onclick = (e) => { e.stopPropagation(); pop.hidden = !pop.hidden; sfx.start(); };
  vol.oninput = () => { sfx.setVolume(vol.value / 100); show(); };
  mute.onclick = () => { sfx.setMuted(!sfx.muted); show(); };
  addEventListener('pointerdown', (e) => { if (!pop.hidden && !pop.contains(e.target) && e.target !== btn) pop.hidden = true; });
  show();
}

// Phase 10 (91, 98): options remembered on this device
let panelShow = () => {};
const OPT = { bob: true, eve: false, dusk: false };
try { OPT.bob = localStorage.getItem('ilmaTourBob') !== '0'; OPT.eve = localStorage.getItem('ilmaTourEve') === '1'; OPT.dusk = !OPT.eve && localStorage.getItem('ilmaTourDusk') === '1'; } catch (e) {}
function setOpt(k, v) {
  OPT[k] = v; try { localStorage.setItem(k === 'bob' ? 'ilmaTourBob' : 'ilmaTourEve', v ? '1' : '0'); } catch (e) {}
  if (k === 'eve' && v) { OPT.dusk = false; try { localStorage.setItem('ilmaTourDusk', '0'); } catch (e) {} }
  if (k === 'eve' && player.place) { applyLight(); say(v ? 'Evening' : 'Day', v ? 'The sun has set: the campus lights glow in the blue evening.' : 'Warm late-afternoon sunlight.', 3500); }
  panelShow();
}
// Phase 30: three skies: 0 day, 2 sunset (as in the aerial concept render: low warm sun, every lamp lit), 1 evening
function setSky(k) {
  OPT.dusk = k === 2; try { localStorage.setItem('ilmaTourDusk', OPT.dusk ? '1' : '0'); } catch (e) {}
  if (k === 2) { OPT.eve = false; try { localStorage.setItem('ilmaTourEve', '0'); } catch (e) {} if (player.place) { applyLight(); say('Sunset', 'Low golden sun, and every lamp on the campus is lit.', 3500); } panelShow(); }
  else setOpt('eve', k === 1);
}
const HEMI_DUSK = [new THREE.Color(0xffd6b0), new THREE.Color(0x2e241a)], SUN_DUSK = new THREE.Color(0xffa060);
// lights for the current place: LB holds the base values set in go(); evening dims the sun and sky,
// cools the colours and lets the lamps glow
const LB = { exp: 1, hemi: 1, sun: 1, bs: 0.2, bt: 1, fog: null };
const HEMI_DAY = [new THREE.Color(0xdfeaff), new THREE.Color(0x3a3a30)], HEMI_EVE = [new THREE.Color(0x8296d2), new THREE.Color(0x161d2c)];
const SUN_DAY = new THREE.Color(0xfff1de), SUN_EVE = new THREE.Color(0xff8a5c);
const OUTD = (p) => p === 'campus' || !!(PLACES[p] && PLACES[p].outdoor);
function applyLight() {
  const eve = OPT.eve, camp = OUTD(player.place);
  if (OPT.dusk && !eve && camp) {               // sunset: between day and evening, warm and glowing
    renderer.toneMappingExposure = LB.exp * 1.02;
    hemi.intensity = LB.hemi * 0.82; sun.intensity = LB.sun * 0.7;
    hemi.color.copy(HEMI_DUSK[0]); hemi.groundColor.copy(HEMI_DUSK[1]); sun.color.copy(SUN_DUSK);
    scene.backgroundIntensity = camp ? 0.62 : 1; scene.environmentIntensity = camp ? 0.72 : 0.85;
    if (!camp) scene.background = new THREE.Color(0xe8cdb0);
    if (scene.fog && LB.fog != null) scene.fog.color.set(0xd9b08e);
    bloom.strength = Math.max(0.3, LB.bs * 1.35); bloom.threshold = Math.min(0.92, LB.bt * 0.92);
    const U = grade.uniforms; U.uWarm.value = 0.05; U.uSat.value = 1.2; U.uCon.value = 1.1; U.uVig.value = 0.3;
    return;
  }
  renderer.toneMappingExposure = LB.exp * (eve ? (camp ? 0.82 : 0.84) : 1);
  hemi.intensity = LB.hemi * (eve ? (camp ? 0.5 : 0.6) : 1); sun.intensity = LB.sun * (eve ? (camp ? 0.22 : 0.35) : 1);
  hemi.color.copy(eve ? HEMI_EVE[0] : HEMI_DAY[0]); hemi.groundColor.copy(eve ? HEMI_EVE[1] : HEMI_DAY[1]); sun.color.copy(eve ? SUN_EVE : SUN_DAY);
  scene.backgroundIntensity = camp ? (eve ? 0.26 : 1) : 1; scene.environmentIntensity = eve ? (camp ? 0.42 : 0.7) : 1;
  if (!camp) scene.background = new THREE.Color(eve ? 0x1c2440 : 0xe9e4da);
  if (scene.fog && LB.fog != null) scene.fog.color.set(eve ? 0x2a3050 : LB.fog);
  bloom.strength = eve ? Math.max(0.5, LB.bs * 2.2) : LB.bs; bloom.threshold = eve ? Math.min(0.8, LB.bt * 0.75) : LB.bt;
  const root = models[player.place];                 // window views outside: dusk blue in the evening
  if (root && !camp) root.traverse((o) => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
    if (!/^(Outside|Class_View|Owner_View|Teachers_View)/.test(m.name || '')) continue;
    if (!m.userData.day) m.userData.day = { c: m.color.clone(), e: m.emissiveIntensity };
    m.color.copy(m.userData.day.c); if (eve) m.color.multiply(new THREE.Color(0.32, 0.36, 0.55)); m.emissiveIntensity = m.userData.day.e * (eve ? 0.3 : 1);
  } });
  const U = grade.uniforms; U.uWarm.value = eve ? -0.015 : 0.015; U.uSat.value = eve ? 1.04 : 1.2; U.uCon.value = eve ? 1.08 : 1.1; U.uVig.value = eve ? 0.42 : 0.22;
}
// Phase 21: real shadows indoors. A soft overhead light casts shadows from desks, chairs, shelves and people-sized
// furniture onto the floor and walls. The shadow map is drawn once when you enter (and once more after the doors
// settle), not every frame, so it costs almost nothing while you walk.
const INSHADOW = true;
const NOCAST = /Glass|Outside|_View|Panel_Light|Ceiling|Cove|Glow|Light_Strip|Lantern|Curtain|Water|Sky/i;
function fitRoomShadow(place, root) {
  const bb = new THREE.Box3().setFromObject(root), top = bb.max.y;
  if (!root.userData.castSet) {
    root.traverse((o) => {
      if (!o.isMesh) return;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      const gb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
      // nothing up at the ceiling casts (it would shade the whole room); nothing see-through casts
      // things hanging high up (ceiling medallions, chandeliers, fans, lamps) don't cast either: one overhead light
      // would turn them into big dark blobs on the floor
      o.castShadow = gb.min.y < bb.min.y + (top - bb.min.y) * 0.6 && !ms.some((m) => m.transparent || m.opacity < 0.99 || NOCAST.test(m.name || ''));
    });
    root.userData.castSet = true;
  }
  const c = bb.getCenter(new THREE.Vector3()), sz = bb.getSize(new THREE.Vector3());
  const hw = Math.max(sz.x, sz.z) / 2 + 2;
  const dir = new THREE.Vector3(0.22, 1, 0.3).normalize();
  Object.assign(sun.shadow.camera, { left: -hw, right: hw, top: hw, bottom: -hw, near: 1, far: sz.y + 400 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.target.position.copy(c); sun.position.copy(c).addScaledVector(dir, 200); sun.target.updateMatrixWorld();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 6;
  sun.shadow.needsUpdate = true; setTimeout(() => { sun.shadow.needsUpdate = true; }, 1500);
}
function fitShadow() {                                 // one shadow box over the whole campus
  const [x0, x1, y0, y1] = PLACES.campus.bounds; const C = B((x0 + x1) / 2, (y0 + y1) / 2);
  const hw = Math.max(x1 - x0, y1 - y0) / 2 + 30;
  Object.assign(sun.shadow.camera, { left: -hw, right: hw, top: hw, bottom: -hw, near: 50, far: 1500 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.8; sun.shadow.radius = 4;
  sun.shadow.camera.updateProjectionMatrix();
  sun.target.position.copy(C); sun.position.copy(C).addScaledVector(SUNDIR, 700); sun.target.updateMatrixWorld();
  sun.shadow.needsUpdate = true;
}

// ------------------------------------------------------------------ loading
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const models = {}; const loading = {}; const loadPct = {};
const FL_SIGNS = { 'Arch_B-101w': 'a01w', 'Arch_B-102w': 'a02w', 'Arch_B-103': 'a03', 'Arch_B-104': 'a04', 'Arch_B-105': 'a05', 'Plaque_B-101': 'p01', 'Plaque_B-102': 'p02',
  Arch_owner: 'owner', Arch_guest: 'guest', Arch_teachers: 'teachers', Sign_owner: 'rs_owner', Sign_guest: 'rs_guest', Sign_teachers: 'rs_teachers',
  Arch_masjid: 'masjid', Arch_masjid_door: 'masjid_door', Plaque_MASJID: 'p_masjid', Wing_Sign: 'wing' };
function floorClone(base, place) {
  const P = PLACES[place], root = base.clone(true), swapped = new Map();
  root.userData = { shared: true, dressed: base.userData.dressed };
  root.traverse((o) => {
    if (!o.isMesh) return;
    const one = (m) => {
      const k = FL_SIGNS[m.name]; if (!k) return m;
      if (swapped.has(m)) return swapped.get(m);
      const c = m.clone(), t = texL.load('assets/tour/tex/fl/' + P.wing + P.floor + '_' + k + '.webp');
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      if (m.map) { t.wrapS = m.map.wrapS; t.wrapT = m.map.wrapT; }
      if (P.mirror) { t.repeat.x = -1; t.offset.x = 1; }
      c.map = t; if (m.emissiveMap === m.map) c.emissiveMap = t; swapped.set(m, c); return c;
    };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  });
  return root;
}
function load(place, onProgress) {
  if (models[place]) return Promise.resolve(models[place]);
  if (loading[place]) return loading[place];
  if (PLACES[place].floorOf) {
    loading[place] = load(PLACES[place].floorOf, onProgress).then((base) => (models[place] = floorClone(base, place)));
    return loading[place];
  }
  if (PLACES[place].same) { loading[place] = load(PLACES[place].same, onProgress).then((r) => (models[place] = r)); return loading[place]; }
  loading[place] = new Promise((res, rej) => {
    loader.load(PLACES[place].url, (g) => {
      const root = g.scene;
      root.traverse((o) => {
        if (!o.isMesh) return;
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of ms) {
          if (m.transmission) m.transmission = 0;
          if (m.emissiveIntensity > 3) m.emissiveIntensity = 3;
          m.envMapIntensity = PLACES[place].envI;
          upgradeMaterial(m, place);
        }
        o.frustumCulled = true;
        if (place === 'campus') { o.castShadow = !(isTouch && NOSHADOW.test(ms[0].name || '')); o.receiveShadow = true; } else o.receiveShadow = true;
      });
      // Phase 21: baked ambient occlusion (soft contact shadows baked in Blender) on the second UV set
      if (PLACES[place].ao) {
        const at = texL.load(PLACES[place].ao); at.flipY = false; at.channel = 1; at.colorSpace = THREE.NoColorSpace;
        root.traverse((o) => {
          if (!o.isMesh || !o.geometry.attributes.uv1) return;
          for (const m of (Array.isArray(o.material) ? o.material : [o.material])) { m.aoMap = at; m.aoMapIntensity = PLACES[place].aoI ?? 1; m.needsUpdate = true; }
        });
      }
      if (PLACES[place].wing) clearStairFoot(root);
      if (place === 'campus') { buildFountain(root); buildPalms(root); buildHedges(root); buildPathLights(root); buildPlazaDecor(root); buildTowerSigns(root); buildCanopies(root); buildMasts(root); buildSolar(root); for (const f of [buildSeats, buildStandWalls, buildCars, buildMainSign, buildBoundaryWalls]) { try { f(root); } catch (e) { console.warn(f.name, e); } } const gr = new URLSearchParams(location.search).has('nogreen') ? {} : buildGreenery(root); if (new URLSearchParams(location.search).has('debug')) { console.log('greenery', JSON.stringify(gr)); window.__dbgR = () => renderer.info.render; window.__drone = drone; } }
      if (PLACES[place].mirror) mirrorWing(root);
      if (PLACES[place].wing) liftCutout(root, PLACES[place].sg);
      if (place === 'campus' && !new URLSearchParams(location.search).has('nochunk')) { const n = chunkify(root); if (new URLSearchParams(location.search).has('debug')) console.log('greenery chunks', n); }
      models[place] = root; res(root);
    }, (e) => { if (e.total) { loadPct[place] = e.loaded / e.total; onProgress && onProgress(loadPct[place]); } }, rej);
  });
  return loading[place];
}

// Phase 23: the potted plant at the foot of the staircase stood right on the way up. It is taken out of the model
// here (its leaves and pot only), so the first step is free to walk onto. Runs before Wing A is mirrored.
function clearStairFoot(root) {
  root.updateMatrixWorld(true); const v = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry.index) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    const nm = m.name || '', leaf = /^Leaf/.test(nm), pot = /^Pot_White/.test(nm), gold = /^Gold$/.test(nm);
    if (!leaf && !pot && !gold) return;
    const R = leaf ? 2.6 : pot ? 1.7 : 1.1, H = gold ? 0.5 : 7;          // gold: only the pot's base ring on the floor
    const g = o.geometry, pos = g.attributes.position, idx = g.index.array, keep = [];
    const near = (i) => { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); return Math.hypot(v.x + 5.3, -v.z - 2.0) < R && v.y < H; };
    for (let t = 0; t < idx.length; t += 3) {
      const n = near(idx[t]) + near(idx[t + 1]) + near(idx[t + 2]);
      if (leaf ? n === 0 : n < 3) keep.push(idx[t], idx[t + 1], idx[t + 2]);   // a leaf goes when any corner of it is in the pot's reach
    }
    if (keep.length < idx.length) g.setIndex(keep);
  });
}
// Wing A: flip the Wing B model left-right, keep every picture and sign readable, and put up the Wing A signs
const WA_SIGNS = { 'Arch_B-101w': 'archsign_A-101w', 'Arch_B-102w': 'archsign_A-102w', 'Arch_B-103': 'archsign_A-103', 'Arch_B-104': 'archsign_A-104',
  'Arch_B-105': 'archsign_A-105', 'Plaque_B-101': 'plaque_A-101', 'Plaque_B-102': 'plaque_A-102', Wing_Sign: 'wingsign_A',
  Arch_owner: 'archsign_principal', Sign_owner: 'roomsign_principal', Arch_teachers: 'archsign_staff', Sign_teachers: 'roomsign_staff' };
function mirrorWing(root) {
  root.scale.x = -1; root.updateMatrixWorld(true);
  const flipped = new Set();
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      const nk = WA_SIGNS[m.name];
      if (nk && !m.userData.wa) {
        m.userData.wa = true; const old = m.map;
        const t = texL.load('assets/tour/tex/wa/' + nk + '.webp'); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        if (old) { t.wrapS = old.wrapS; t.wrapT = old.wrapT; }
        m.map = t; if (m.emissiveMap === old) m.emissiveMap = t; m.needsUpdate = true;
      }
      for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'bumpMap']) {
        const t = m[k]; if (!t || flipped.has(t)) continue; flipped.add(t);
        t.repeat.x = -t.repeat.x; t.offset.x = 1 - t.offset.x; t.updateMatrix();
      }
    }
  });
}

// ------------------------------------------------------------------ player, avatar
const player = { place: null, pos: new THREE.Vector3(), yaw: 0, pitch: -0.05, third: false, moving: 0 };   // first-person only: the walking character was removed
// The ILMA mascot: cute chibi student in a black hoodie with the academy logo on the chest,
// gold hood ring and drawstrings, black trousers, white trainers with a gold stripe.
const avatar = new THREE.Group();
function faceTexture(closed = false) {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#f7d6b8'; g.fillRect(0, 0, W, H);
  const cx = W * 0.25, cy = H * 0.5;                       // +z (front) of a SphereGeometry is u = 0.25
  // hair cap with a wavy fringe
  g.fillStyle = '#2e1a10'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 0.34);
  for (let x = W; x >= 0; x -= 16) g.lineTo(x, H * 0.34 + Math.sin(x / 16 * Math.PI) * 9 + (Math.abs(x - cx) < 170 ? 0 : 0));
  g.closePath(); g.fill();
  // eyebrows
  g.strokeStyle = '#4a2a17'; g.lineWidth = 9; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 56, cy - 34, 32, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  // big eyes
  for (const s of [-1, 1]) {
    const ex = cx + s * 56, ey = cy + 14;
    if (closed) { g.strokeStyle = '#1b0f08'; g.lineWidth = 8; g.beginPath(); g.arc(ex, ey - 6, 30, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); continue; }
    // lashes
    g.strokeStyle = '#140c08'; g.lineWidth = 5; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(ex + s * 24 * (k > 0 ? 1 : 0.2), ey - 30 + (k > 0 ? 6 : 0)); g.lineTo(ex + s * (k > 0 ? 38 : 12), ey - (k > 0 ? 34 : 44)); g.stroke(); }
    g.fillStyle = '#140c08'; g.beginPath(); g.ellipse(ex, ey, 31, 38, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5a3418'; g.beginPath(); g.ellipse(ex, ey + 2, 26, 32, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1b0f08'; g.beginPath(); g.ellipse(ex + 2, ey + 4, 12, 15, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 9, ey - 10, 9, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(ex + 10, ey + 12, 4.5, 0, Math.PI * 2); g.fill();
  }
  // blush, nose, smile
  g.fillStyle = 'rgba(255,140,150,.55)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 92, cy + 56, 26, 14, 0, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = '#c98a68'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy + 44, 7, 0.2, Math.PI - 0.2); g.stroke();
  g.strokeStyle = '#1b0f08'; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy + 52, 24, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
{
  // ---- jointed rig: root -> hips -> (thighs -> knees -> ankles), torso -> (shoulders -> elbows), neck -> head
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.75, ...o });
  const black = M({ color: 0x1c1d22, roughness: 0.85 }), black2 = M({ color: 0x2a2c33, roughness: 0.8 }), pants = M({ color: 0x2b2f38, roughness: 0.8 });
  const skin = M({ color: 0xf7d6b8, roughness: 0.55 }), gold = M({ color: 0xe8c27a, roughness: 0.25, metalness: 0.9 });
  const white = M({ color: 0xf6f6f2, roughness: 0.45 }), sole = M({ color: 0xd9d4c8, roughness: 0.9 });
  const logoTex = new THREE.TextureLoader().load('assets/tour/tex/chest_emblem.png'); logoTex.colorSpace = THREE.SRGBColorSpace; logoTex.anisotropy = 8;
  const logo = new THREE.MeshStandardMaterial({ map: logoTex, roughness: 0.45, metalness: 0.15, transparent: true, alphaTest: 0.35, emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.18, polygonOffset: true, polygonOffsetFactor: -2 });
  const G = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const add = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  const HIP = 1.27, TH = 0.5, SH = 0.5;
  const hips = G(avatar, 0, HIP, 0);
  add(new THREE.CylinderGeometry(0.62, 0.66, 0.3, 24), pants, 0, -0.02, 0, hips).scale.set(1, 1, 0.8);
  const legs = [], stripes = [];
  for (const s of [-1, 1]) {
    const thigh = G(hips, s * 0.3, -0.06, 0);
    add(new THREE.CapsuleGeometry(0.23, TH - 0.12, 4, 12), pants, 0, -TH / 2, 0, thigh);
    const knee = G(thigh, 0, -TH, 0);
    add(new THREE.CapsuleGeometry(0.2, SH - 0.14, 4, 12), pants, 0, -SH / 2, 0, knee);
    const ankle = G(knee, 0, -SH, 0);
    const shoe = add(new THREE.CapsuleGeometry(0.2, 0.3, 4, 14), white, 0, -0.07, 0.1, ankle); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.12, 1, 0.72);
    const so = add(new THREE.BoxGeometry(0.42, 0.06, 0.74), sole, 0, -0.17, 0.1, ankle); so.geometry.translate(0, 0, 0);
    const st = add(new THREE.TorusGeometry(0.232, 0.032, 6, 22), gold, 0, -0.07, 0.1, ankle); st.rotation.x = Math.PI / 2; st.scale.set(1, 1.55, 1); stripes.push(st);
    legs.push({ thigh, knee, ankle, s });
  }
  const torso = G(hips, 0, 0.08, 0);
  const body = add(new THREE.CapsuleGeometry(0.62, 0.7, 8, 22), black, 0, 0.6, 0, torso); body.scale.set(1.08, 1, 0.82);
  add(new THREE.CylinderGeometry(0.69, 0.69, 0.18, 26), black2, 0, 0.02, 0, torso).scale.set(1, 1, 0.82);
  const pocket = add(new THREE.BoxGeometry(0.72, 0.28, 0.06), black2, 0, 0.3, 0.5, torso); pocket.rotation.x = -0.12;
  const hoodOnly = [pocket], uniOnly = [];
  // chest emblem: the real ILMA crest (dome + crescent + globe + open book) at its true 512x352 proportion, bent to follow the hoodie
  const bg = new THREE.PlaneGeometry(0.78, 0.78 * 352 / 512, 16, 1); { const pa = bg.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i); pa.setZ(i, -x * x * 0.6); } bg.computeVertexNormals(); }
  const badge = add(bg, logo, 0, 0.78, 0.528, torso); badge.rotation.x = -0.1; badge.castShadow = false;
  // P9-81 school uniform parts: collar, bottle-green tie with a gold clip
  { const tieM = M({ color: 0xa8232d, roughness: 0.55 }), wM = M({ color: 0xf6f4ee, roughness: 0.7 });
    const col = add(new THREE.TorusGeometry(0.4, 0.075, 8, 28), wM, 0, 1.36, 0.02, torso); col.rotation.x = Math.PI / 2; col.scale.set(1, 0.85, 1);
    const knot = add(new THREE.BoxGeometry(0.2, 0.17, 0.1), tieM, 0, 1.3, 0.43, torso); knot.rotation.x = -0.6;
    const blade = add(new THREE.BoxGeometry(0.2, 0.66, 0.04), tieM, 0, 0.95, 0.535, torso); blade.rotation.x = -0.28;
    const clip = add(new THREE.BoxGeometry(0.22, 0.04, 0.04), gold, 0, 0.9, 0.56, torso); clip.rotation.x = -0.28;
    uniOnly.push(col, knot, blade, clip); }
  const cords = [];
  for (const s of [-1, 1]) {
    const c = G(torso, s * 0.13, 1.42, 0.5); cords.push(c); hoodOnly.push(c);
    add(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 6), gold, 0, -0.18, 0, c);
    add(new THREE.CapsuleGeometry(0.045, 0.06, 3, 6), gold, 0, -0.38, 0, c);
  }
  { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#e5b65a'; g.font = 'bold 70px Georgia,serif'; g.textAlign = 'center'; g.fillText('ILMA', 128, 78);
    g.font = 'bold 22px Arial,sans-serif'; g.fillText('GLOBAL ACADEMY', 128, 112);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const pr = add(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.5 }), 0, 0.82, -0.53, torso); pr.rotation.y = Math.PI; pr.castShadow = false; hoodOnly.push(pr); }
  const arms = [];
  for (const s of [-1, 1]) {
    const shoulder = G(torso, s * 0.7, 1.12, 0);
    add(new THREE.SphereGeometry(0.21, 14, 10), black, 0, 0, 0, shoulder);
    add(new THREE.CapsuleGeometry(0.19, 0.22, 4, 10), black, 0, -0.2, 0, shoulder);
    const elbow = G(shoulder, 0, -0.42, 0);
    add(new THREE.CapsuleGeometry(0.175, 0.2, 4, 10), black, 0, -0.17, 0, elbow);
    add(new THREE.TorusGeometry(0.15, 0.045, 6, 16), black2, 0, -0.34, 0, elbow).rotation.x = Math.PI / 2;
    const hand = add(new THREE.SphereGeometry(0.17, 14, 10), skin, 0, -0.47, 0.02, elbow); hand.scale.set(0.9, 1.05, 0.85);
    arms.push({ shoulder, elbow, s });
  }
  const neck = G(torso, 0, 1.4, 0);
  const head = G(neck, 0, 0.82, 0);
  const hood = add(new THREE.SphereGeometry(1.08, 36, 24), black, 0, 0, -0.08, head); hood.scale.set(1, 1.02, 0.95);
  const rim = add(new THREE.TorusGeometry(0.86, 0.13, 12, 48), black2, 0, -0.04, 0.74, head);
  const ring = add(new THREE.TorusGeometry(0.93, 0.028, 6, 64), gold, 0, -0.04, 0.82, head);
  const faceOpen = faceTexture(), faceShut = faceTexture(true);
  const face = add(new THREE.SphereGeometry(0.8, 44, 28), new THREE.MeshStandardMaterial({ map: faceOpen, roughness: 0.6 }), 0, -0.04, 0.42, head);
  face.scale.set(1, 0.96, 0.92);
  const seam = add(new THREE.TorusGeometry(1.085, 0.018, 6, 48, Math.PI / 2), black2, 0, 0, -0.08, head); seam.rotation.y = Math.PI / 2;
  hoodOnly.push(hood, rim, ring, seam);
  // uniform: hair (crown + back of the head) and a white topi with a gold band
  { const hairM = M({ color: 0x2e1a10, roughness: 0.85 }), capM = M({ color: 0xf7f5ef, roughness: 0.9 });
    const hb = add(new THREE.SphereGeometry(0.825, 32, 14, Math.PI, Math.PI, 0, 0.66 * Math.PI), hairM, 0, -0.04, 0.42, head); hb.scale.copy(face.scale);
    const ht = add(new THREE.SphereGeometry(0.83, 32, 8, 0, Math.PI * 2, 0, 0.36 * Math.PI), hairM, 0, -0.03, 0.42, head); ht.scale.copy(face.scale);
    const topi = add(new THREE.CylinderGeometry(0.62, 0.68, 0.34, 36), capM, 0, 0.6, 0.36, head); topi.rotation.x = -0.16;
    const band = add(new THREE.TorusGeometry(0.675, 0.03, 6, 48), gold, 0, 0.45, 0.385, head); band.rotation.x = Math.PI / 2 - 0.16;
    topi.visible = band.visible = false; uniOnly.push(hb, ht); }   // uniform is worn without a topi
  // soft contact shadow under the feet (indoors there is no sun shadow)
  const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sg = sc.getContext('2d');
  const gr = sg.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03; blob.renderOrder = 1; avatar.add(blob);
  avatar.userData = { hips, torso, neck, head, legs, arms, cords, blob, HIP, TH, SH, face, faceOpen, faceShut };
  // P9-81 outfit: the ILMA hoodie (mascot) or the school uniform (white shirt, red tie, black trousers)
  const COL = { hoodie: [[black, 0x1c1d22, 0.85], [black2, 0x2a2c33, 0.8], [pants, 0x2b2f38, 0.8], [white, 0xf6f6f2, 0.45], [sole, 0xd9d4c8, 0.9]],
    uniform: [[black, 0xfbfbf8, 0.72], [black2, 0x1c1c20, 0.6], [pants, 0x1c1c20, 0.78], [white, 0x18181b, 0.32], [sole, 0x2a2a2c, 0.8]] };
  avatar.userData.setOutfit = (o) => {
    const u = o === 'uniform';
    for (const [m, c, r] of COL[u ? 'uniform' : 'hoodie']) { m.color.set(c); m.roughness = r; }
    for (const x of hoodOnly) x.visible = !u; for (const x of uniOnly) x.visible = u; for (const x of stripes) x.visible = !u;
    if (u) { badge.position.set(0.3, 0.98, 0.47); badge.scale.setScalar(0.42); badge.rotation.set(-0.25, 0.4, 0); }
    else { badge.position.set(0, 0.78, 0.528); badge.scale.setScalar(1); badge.rotation.set(-0.1, 0, 0); }
  };
  avatar.userData.setOutfit('hoodie');
  avatar.scale.setScalar(1.05);
  avatar.visible = false;
}
setupPanel();
// ---- procedural locomotion: phase-locked walk / run cycles blended with a breathing idle, by real ground speed
const anim = { phase: 0, move: 0, run: 0, face: 0, lastPos: new THREE.Vector3(), speed: 0, wave: 0, lean: 0, blink: 3, step: 0, look: 0, lookT: 5 };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function animateAvatar(dt, t, waving) {
  const U = avatar.userData;
  const v = Math.hypot(player.pos.x - anim.lastPos.x, player.pos.z - anim.lastPos.z) / Math.max(dt, 1e-4);
  const dirx = player.pos.x - anim.lastPos.x, dirz = player.pos.z - anim.lastPos.z; anim.lastPos.copy(player.pos);
  anim.speed += (Math.min(v, 40) - anim.speed) * Math.min(1, dt * (v > anim.speed ? 7 : 9));
  const sc = avatar.scale.x, sp = anim.speed / sc;                     // speed in the rig's own units
  const walkV = player.place === 'campus' ? 9 : 4.5, runV = walkV * 2;
  // continuous blends (no on/off switching): start and stop ease in, the walk melts into the run
  anim.move += (smooth(0.15, walkV * 0.45, sp) - anim.move) * Math.min(1, dt * 7);
  anim.run += (smooth(walkV * 1.2, walkV * 1.75, sp) - anim.run) * Math.min(1, dt * 3.5);
  // stride length grows with speed so the feet do not slide
  const stride = 2.1 + 1.6 * anim.run + sp * 0.05;
  anim.phase += (sp / stride) * Math.PI * dt * 1.0 + (anim.move < 0.05 ? 0 : 0);
  // when the walk fades out, finish the step instead of freezing mid-stride
  if (anim.move < 0.25 && sp < 0.3) { const tgt = Math.round(anim.phase / Math.PI) * Math.PI; anim.phase += (tgt - anim.phase) * Math.min(1, dt * 4); }
  const p = anim.phase, m = anim.move, r = anim.run, w = 1 - r;
  // footsteps: a foot lands each half cycle (thigh most forward)
  const stp = Math.floor((p - Math.PI / 2) / Math.PI);
  if (stp !== anim.step) { if (anim.move > 0.35 && sp > 0.5) sfx.step(floorAt(), anim.run > 0.5); anim.step = stp; }
  // blinking, and an idle glance around now and then
  anim.blink -= dt; U.face.material.map = anim.blink < 0.12 ? U.faceShut : U.faceOpen; if (anim.blink < 0) anim.blink = 2.2 + Math.random() * 3.5;
  anim.lookT -= dt; if (anim.lookT < 0) { anim.look = m < 0.2 && Math.random() < 0.7 ? (Math.random() - 0.5) * 1.1 : 0; anim.lookT = 2 + Math.random() * 4; }
  // body faces the direction of travel (smooth turn); when standing it faces the camera direction
  const target = v > 0.3 ? Math.atan2(dirx, dirz) : (player.third ? anim.face : player.yaw + Math.PI);
  anim.face = angLerp(anim.face, target, dt * (v > 0.3 ? 9 : 2));
  avatar.position.set(player.pos.x, 0, player.pos.z); avatar.rotation.y = anim.face;
    // ---- hips: double-bob per cycle, side sway, slight twist
  const bob = (w * 0.07 + r * 0.16) * m;
  U.hips.position.y = U.HIP + bob * Math.cos(2 * p) - (0.05 * w + 0.14 * r) * m + (1 - m) * Math.sin(t * 2.1) * 0.006;
  U.hips.position.x = (w * 0.05) * m * Math.sin(p) + (1 - m) * Math.sin(t * 0.7) * 0.03;
  U.hips.rotation.y = (0.14 * w + 0.2 * r) * m * Math.sin(p);
  U.hips.rotation.z = (0.05 * w) * m * Math.cos(p) + (1 - m) * Math.sin(t * 0.7) * 0.02;
  // ---- torso: counter-twist, forward lean when running, breathing when idle
  anim.lean += ((0.06 * w + 0.28 * r) * m - anim.lean) * Math.min(1, dt * 5);
  U.torso.rotation.y = -U.hips.rotation.y * 1.4;
  U.torso.rotation.x = anim.lean + (1 - m) * Math.sin(t * 2.1) * 0.015;
  U.torso.scale.set(1, 1 + (1 - m) * Math.sin(t * 2.1) * 0.012, 1);
  U.neck.rotation.y += (-U.torso.rotation.y * 0.6 + (1 - m) * (Math.sin(t * 0.45) * 0.12 + anim.look) - U.neck.rotation.y) * Math.min(1, dt * 3);
  U.neck.rotation.x = -anim.lean * 0.7 + bob * Math.cos(2 * p) * 0.3;
  U.head.rotation.z = (1 - m) * Math.sin(t * 0.9) * 0.04 + m * Math.sin(p) * 0.03;
  // ---- legs
  for (const L of U.legs) {
    const q = p + (L.s > 0 ? Math.PI : 0);
    const hipA = (0.5 * w + 0.85 * r) * m;                // thigh swing amplitude
    const swing = Math.cos(q);                            // >0: leg is moving forward (swing phase)
    const thigh = -hipA * Math.sin(q) - (0.15 * r) * m;
    const kneeB = (0.95 * w + 1.75 * r) * m;
    const knee = 0.06 * m + kneeB * Math.pow(Math.max(0, swing), 1.5) * (0.6 + 0.4 * Math.max(0, Math.sin(q + 0.6))) + 0.15 * r * m * Math.max(0, -swing);
    L.thigh.rotation.x = thigh + (1 - m) * 0.0;
    L.knee.rotation.x = knee + (1 - m) * (L.s > 0 ? 0.05 + Math.max(0, Math.sin(t * 0.7)) * 0.05 : 0.03);
    // ankle keeps the sole flat in stance, heel strike in front, toe-off behind
    const flat = -(thigh + knee);
    const roll = -m * (0.3 * Math.sin(q) * (Math.sin(q) > 0 ? 1 : 0.7));
    L.ankle.rotation.x = flat * (0.85 + 0.15 * w) + roll;
    L.thigh.rotation.z = L.s * (0.03 + 0.03 * r * m);
  }
  // ---- arms swing opposite to the legs, elbows bend more when running
  for (const A of U.arms) {
    const q = p + (A.s > 0 ? 0 : Math.PI);
    const amp = (0.45 * w + 0.9 * r) * m;
    let sx = -amp * Math.sin(q) + (1 - m) * Math.sin(t * 2.1 + A.s) * 0.03;
    let sz = A.s * (0.16 + 0.06 * r * m) + (1 - m) * A.s * 0.03;
    let el = -(0.25 + 0.95 * r * m + 0.25 * m * Math.max(0, -Math.sin(q)));
    if (waving && A.s < 0) { sx = -0.2; sz = -2.55 + Math.sin(t * 7) * 0.25; el = -0.5; }
    if (reach > 0 && A.s > 0) { sx = sx * (1 - reach) - 1.35 * reach; sz = sz * (1 - reach) + 0.05 * reach; el = el * (1 - reach) - 0.25 * reach; }
    A.shoulder.rotation.x += (sx - A.shoulder.rotation.x) * Math.min(1, dt * 14);
    A.shoulder.rotation.z += (sz - A.shoulder.rotation.z) * Math.min(1, dt * 10);
    A.elbow.rotation.x += (el - A.elbow.rotation.x) * Math.min(1, dt * 12);
  }
  for (const c of U.cords) c.rotation.x = -anim.lean * 0.8 + m * Math.sin(2 * p) * (0.12 + 0.2 * r);
  U.blob.scale.setScalar(1 - 0.12 * Math.abs(Math.cos(2 * p)) * r * m);
}
// ------------------------------------------------------------------ P9-88: what the player is walking on
let lawnAt = null;
const FLOOR = { lobby: 'tile', lobbyA: 'tile', lobby1: 'tile', lobby2: 'tile', lobbyA1: 'tile', lobbyA2: 'tile', lobby3: 'tile', lobby4: 'tile', lobbyA3: 'tile', lobbyA4: 'tile', dorm: 'tile', classroom: 'tile', science: 'tile', computer: 'tile', dining: 'tile', common: 'tile', prayer: 'carpet', study: 'tile', warden: 'wood', laundry: 'tile', sickbay: 'tile', admin: 'wood', exam: 'tile', medical: 'tile', library: 'carpet', teachers: 'wood', owner: 'wood' };
function floorAt() {
  const pl = player.place;
  if (pl === 'campus') return lawnAt && lawnAt(player.pos.x, player.pos.z) ? 'grass' : 'stone';
  if (pl === 'mosque') return -player.pos.z < 12 ? 'marble' : 'carpet';
  if (PLACES[pl] && PLACES[pl].roofOf) return 'stone';
  if (stairH() > 0.2) return 'marble';
  return FLOOR[pl] || 'tile';
}
// height of the floor under the player: the staircase rises 11 ft over 16 steps (y 2.5 -> 15), then the landing
function stairH(px = player.pos.x, py = -player.pos.z) {
  const P = PLACES[player.place]; if (P && P.base) return P.base; if (!P || !P.wing) return 0;
  const x = px * P.sg; if (x > -6.3 || x < -10.2 || py < 2.5 || py > 17.6) return 0;
  return Math.min(1, (py - 2.5) / 12.48) * 11;
}
let stairBusy = false;
// ------------------------------------------------------------------ collisions
function collide(p) {
  const P = PLACES[player.place]; let r = P.r || 1.3;
  let x = p.x, y = -p.z;
  if (P.wing && x * P.sg < -4.4 && y < 18.2) r = Math.min(r, 0.4);   // Phase 23: the stair corner and the staircase itself
  const [bx0, bx1, by0, by1] = P.bounds;
  x = Math.min(Math.max(x, bx0 + r), bx1 - r); y = Math.min(Math.max(y, by0 + r), by1 - r);
  for (const [x0, x1, y0, y1] of P.boxes) {
    if (x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r) {
      const dl = x - (x0 - r), dr = (x1 + r) - x, db = y - (y0 - r), dt = (y1 + r) - y;
      const m = Math.min(dl, dr, db, dt);
      if (m === dl) x = x0 - r; else if (m === dr) x = x1 + r; else if (m === db) y = y0 - r; else y = y1 + r;
    }
  }
  for (const [cx, cy, cr] of P.circles) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), R = cr + r;
    if (d < R && d > 1e-4) { x = cx + dx / d * R; y = cy + dy / d * R; }
  }
  p.x = x; p.z = -y;
}

// ------------------------------------------------------------------ memory: free places that are far away
function disposeModel(place) {
  const root = models[place]; if (!root) return;
  if (root.userData.shared || PLACES[place].same) { delete models[place]; delete loading[place]; return; }   // a floor shares its wing's geometry
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.geometry.dispose();
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      for (const k in m) { const v = m[k]; if (v && v.isTexture && !Object.values(texCache).includes(v)) v.dispose(); }
      m.dispose();
    }
  });
  delete models[place]; delete loading[place];
}
function trimMemory(place) {
  if (!LOW) return;
  const keep = new Set([place, ...PLACES[place].portals.map((pt) => pt.to).filter(Boolean)]);
  const W = PLACES[place].wing; if (W) for (const k of FLOORS[W]) keep.add(k);
  for (const k of [...keep]) if (PLACES[k] && (PLACES[k].floorOf || PLACES[k].same)) keep.add(PLACES[k].floorOf || PLACES[k].same);
  for (const k of Object.keys(models)) if (!keep.has(k)) disposeModel(k);
}


// ------------------------------------------------------------------ Phase 3 (23): real 3D grass tufts around the player
// Points are scattered once over every lawn surface; each time you move a few feet the nearest ones get a tuft
// (three crossed blade cards, swaying in the wind). Dense near you, none far away. Off on Low quality.
const TUFT_N = LOW ? 0 : isTouch ? 2600 : HIGH ? 9000 : 5500, TUFT_R = isTouch ? 40 : HIGH ? 75 : 58, TUFT_CELL = 16;
let tufts = null;
function bladeTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const g = c.getContext('2d');
  for (let i = 0; i < 16; i++) {
    const x = 10 + Math.random() * 108, h = 70 + Math.random() * 56, lean = (Math.random() - 0.5) * 34, w = 3 + Math.random() * 4;
    const gr = g.createLinearGradient(0, 128, 0, 128 - h); gr.addColorStop(0, '#2f5a1c'); gr.addColorStop(0.6, '#5e9a35'); gr.addColorStop(1, '#a6cf6a');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, 128); g.quadraticCurveTo(x + lean * 0.3, 128 - h * 0.6, x + lean, 128 - h); g.quadraticCurveTo(x + lean * 0.3 + 1, 128 - h * 0.55, x + w, 128); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function tuftGeometry() {
  const P = [], U = [], I = [];
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI / 3, cx = Math.cos(a) * 0.75, cz = Math.sin(a) * 0.75, o = P.length / 3;
    P.push(-cx, 0, -cz, cx, 0, cz, cx, 1, cz, -cx, 1, -cz); U.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals(); const nm = g.attributes.normal; for (let i = 0; i < nm.count; i++) nm.setXYZ(i, 0, 1, 0);   // lit like the ground
  return g;
}
function setupTufts(root) {
  if (!TUFT_N || tufts) return;
  root.updateMatrixWorld(true);
  const tris = []; let area = 0; const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  root.traverse((o) => {
    if (!o.isMesh || !/^Lawn/.test(o.material.name || '')) return;
    const p = o.geometry.attributes.position, idx = o.geometry.index, n = idx ? idx.count : p.count;
    for (let i = 0; i < n; i += 3) {
      const ia = idx ? idx.getX(i) : i, ib = idx ? idx.getX(i + 1) : i + 1, ic = idx ? idx.getX(i + 2) : i + 2;
      va.fromBufferAttribute(p, ia).applyMatrix4(o.matrixWorld); vb.fromBufferAttribute(p, ib).applyMatrix4(o.matrixWorld); vc.fromBufferAttribute(p, ic).applyMatrix4(o.matrixWorld);
      e1.subVectors(vb, va); e2.subVectors(vc, va); const cr = e1.clone().cross(e2); const A = cr.length() / 2;
      if (A < 1e-3 || Math.abs(cr.y) / (2 * A) < 0.85) continue;
      area += A; tris.push(area, va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
    }
  });
  if (!tris.length) return;
  // top-down mask: render the whole campus from straight above, lawn red and everything else white, so a point only
  // gets grass where lawn is the top surface (not under the paving, the field, roofs or tree crowns)
  const bb = new THREE.Box3();
  root.traverse((o) => { if (o.isMesh && /^Lawn/.test(o.material.name || '')) bb.expandByObject(o); });
  const MS = 2048, rt = new THREE.WebGLRenderTarget(MS, MS), red = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.DoubleSide }), white = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const ms = new THREE.Scene(), cam = new THREE.OrthographicCamera(bb.min.x, bb.max.x, -bb.min.z, -bb.max.z, 1, 2000);
  cam.position.set(0, 1000, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const mm = new THREE.Mesh(o.geometry, /^Lawn/.test(o.material.name || '') ? red : white); mm.matrixAutoUpdate = false; mm.matrix.copy(o.matrixWorld); ms.add(mm);
  });
  const px = new Uint8Array(MS * MS * 4), oldRT = renderer.getRenderTarget(), oldClear = renderer.getClearColor(new THREE.Color());
  renderer.setRenderTarget(rt); renderer.setClearColor(0xffffff); renderer.clear(); renderer.render(ms, cam);
  renderer.readRenderTargetPixels(rt, 0, 0, MS, MS, px); renderer.setRenderTarget(oldRT); renderer.setClearColor(oldClear); rt.dispose(); red.dispose(); white.dispose();
  const onLawn = (x, z) => {
    const u = Math.floor((x - bb.min.x) / (bb.max.x - bb.min.x) * MS), v = Math.floor((bb.max.z - z) / (bb.max.z - bb.min.z) * MS);
    if (u < 0 || v < 0 || u >= MS || v >= MS) return false; const i = (v * MS + u) * 4; return px[i] > 128 && px[i + 1] < 100;
  };
  lawnAt = onLawn;
  const M = Math.min(160000, Math.round(area * 0.55)), cells = new Map();
  for (let k = 0; k < M; k++) {
    const r = Math.random() * area; let lo = 0, hi = tris.length / 10 - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (tris[mid * 10] < r) lo = mid + 1; else hi = mid; }
    const t = lo * 10; let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const x = tris[t + 1] + u * (tris[t + 4] - tris[t + 1]) + v * (tris[t + 7] - tris[t + 1]);
    const y = tris[t + 2] + u * (tris[t + 5] - tris[t + 2]) + v * (tris[t + 8] - tris[t + 2]);
    const z = tris[t + 3] + u * (tris[t + 6] - tris[t + 3]) + v * (tris[t + 9] - tris[t + 3]);
    if (!onLawn(x, z) || [PLAY, NETS].some((r) => x > r.x0 - 1 && x < r.x1 + 1 && -z > r.y0 - 1 && -z < r.y1 + 1)) continue;
    const key = Math.floor(x / TUFT_CELL) + ',' + Math.floor(z / TUFT_CELL);
    let c = cells.get(key); if (!c) cells.set(key, (c = [])); c.push(x, y, z);
  }
  const mat = new THREE.MeshStandardMaterial({ map: bladeTexture(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95, color: 0xffffff });
  const uT = { value: 0 };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = uT; sh.uniforms.uR = { value: TUFT_R };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; uniform float uR;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vec3 ip = vec3(instanceMatrix[3][0], 0.0, instanceMatrix[3][2]);
  float edge = smoothstep(uR * 0.98, uR * 0.62, distance(ip.xz, cameraPosition.xz)); transformed *= edge;
  float sw = sin(uT * 1.6 + ip.x * 0.21 + ip.z * 0.17) * 0.5 + sin(uT * 2.9 + ip.x * 0.5) * 0.2;
  transformed.x += sw * 0.22 * uv.y * uv.y; transformed.z += sw * 0.1 * uv.y * uv.y;`);
  };
  const mesh = new THREE.InstancedMesh(tuftGeometry(), mat, TUFT_N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.castShadow = false;
  const col = new THREE.Color();
  for (let i = 0; i < TUFT_N; i++) mesh.setColorAt(i, col.setHSL(0.24 + Math.random() * 0.05, 0.45 + Math.random() * 0.2, 0.42 + Math.random() * 0.16));
  root.add(mesh);
  tufts = { mesh, cells, uT, col: new THREE.Color(), last: new THREE.Vector3(1e9, 0, 0), m4: new THREE.Matrix4(), q: new THREE.Quaternion(), s: new THREE.Vector3(), p: new THREE.Vector3(), e: new THREE.Euler() };
}
function updateTufts(dt) {
  if (!tufts) return;
  tufts.uT.value += dt;
  if (player.place !== 'campus' || tufts.last.distanceToSquared(player.pos) < 36) return;
  tufts.last.copy(player.pos);
  const { mesh, cells, m4, q, s: sc, p, e } = tufts, px = player.pos.x, pz = player.pos.z, R2 = TUFT_R * TUFT_R;
  const c0x = Math.floor((px - TUFT_R) / TUFT_CELL), c1x = Math.floor((px + TUFT_R) / TUFT_CELL), c0z = Math.floor((pz - TUFT_R) / TUFT_CELL), c1z = Math.floor((pz + TUFT_R) / TUFT_CELL);
  // nearest cells first, and an even thinning (same for every tuft) when there are more tufts than the budget,
  // so the budget never cuts off one side of the circle
  const list = [];
  for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) { const c = cells.get(cx + ',' + cz); if (c) list.push([((cx + 0.5) * TUFT_CELL - px) ** 2 + ((cz + 0.5) * TUFT_CELL - pz) ** 2, c]); }
  list.sort((u, v) => u[0] - v[0]);
  let cand = 0; for (const [, c] of list) for (let i = 0; i < c.length; i += 3) { const dx = c[i] - px, dz = c[i + 2] - pz; if (dx * dx + dz * dz <= R2) cand++; }
  const keep = Math.min(1, TUFT_N / Math.max(1, cand) * 0.97);
  let k = 0;
  for (const [, c] of list) {
    if (k >= TUFT_N) break;
    for (let i = 0; i < c.length && k < TUFT_N; i += 3) {
      const dx = c[i] - px, dz = c[i + 2] - pz, d2 = dx * dx + dz * dz; if (d2 > R2) continue;
      const hsh = Math.sin(c[i] * 12.9898 + c[i + 2] * 78.233) * 43758.5453, f = hsh - Math.floor(hsh);
      const g = ((f * 9.137) % 1); if (g > keep) continue;
      // Phase 21: every tuft keeps its own height and colour (from its position), so nothing jumps or changes
      // colour when the set is refreshed; the edge fades smoothly in the shader by distance to the camera
      const hgt = (0.75 + f * 0.7) * Math.min(1, (keep - g) / 0.08 + 0.15);   // tufts close to the thinning line stay small
      q.setFromEuler(e.set(0, f * 6.283, 0)); sc.set(1 + f * 0.4, hgt, 1 + f * 0.4); p.set(c[i], c[i + 1] - 0.02, c[i + 2]);
      mesh.setColorAt(k, tufts.col.setHSL(0.24 + f * 0.05, 0.45 + ((f * 7.31) % 1) * 0.2, 0.42 + ((f * 3.77) % 1) * 0.16));
      mesh.setMatrixAt(k++, m4.compose(p, q, sc));
    }
  }
  mesh.count = k; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

// ------------------------------------------------------------------ switching places
const fade = $('#fade'); const fadeMsg = $('#fadeMsg');
let wingFrom = 'lobby';
let roomBack = null;      // { to, at, label }: set when a room is entered from an upper-floor corridor
const portalText = (pt) => (pt.back && roomBack ? 'Back to the ' + NAMES[roomBack.to] + ' corridor' :pt.to === 'lobby' && !pt.stairs && wingFrom !== 'lobby' ? 'Back to the ' + NAMES[wingFrom] + ' corridor' : pt.text);
// Phase 31: like a game, a place opens only when it is fully ready: every texture downloaded and on the GPU, every
// shader (the far, light versions too) compiled, and a few frames drawn all round, so nothing pops in or stutters
// on the first steps.
async function prepareView(place) {
  const t0 = performance.now();
  const pt = document.getElementById('ptext'); if (pt && document.getElementById('load')) pt.textContent = 'Preparing high-quality graphics…';
  while (texPending > 0 && performance.now() - t0 < 30000) await wait(100);
  const P = PLACES[place];
  camera.position.set(player.pos.x, P.eye + (P.base || 0), player.pos.z); camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ'); camera.updateMatrixWorld();
  const seen = new Set();
  scene.traverse((o) => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'bumpMap', 'aoMap', 'alphaMap']) {
    const t = m[k]; if (t && t.image && !seen.has(t)) { seen.add(t); try { renderer.initTexture(t); } catch (e) {} } } });
  // leaf cards and fronds: with multisampling their cut-out edges are smoothed too (alpha to coverage)
  scene.traverse((o) => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m.alphaTest > 0 && !m.alphaToCoverage) { m.alphaToCoverage = true; m.needsUpdate = true; } });
  const shown = []; for (const L of LODS) for (const o of [L.near, L.far]) if (o && !o.visible) { o.visible = true; shown.push(o); }
  try { if (renderer.compileAsync) await Promise.race([renderer.compileAsync(scene, camera), wait(25000)]); else renderer.compile(scene, camera); } catch (e) {}
  for (const o of shown) o.visible = false; if (LODS.length && place === 'campus') updateLOD();
  const ry = player.yaw;
  for (let i = 0; i < 4; i++) {
    camera.rotation.set(player.pitch, ry + i * Math.PI / 2, 0, 'YXZ'); camera.updateMatrixWorld();
    try { if (LOW) renderer.render(scene, camera); else composer.render(0.016); } catch (e) {}
    await new Promise((r) => requestAnimationFrame(r));
  }
  camera.rotation.set(player.pitch, ry, 0, 'YXZ');
}
async function go(place, opts = {}) {
  if (drone.on) setDrone(false);
  const CL = OUTD(place);
  fade.style.opacity = 1; await wait(player.place ? 650 : 0);
  if (player.place && models[player.place]) scene.remove(models[player.place]);
  // Phase 17: a model that is not ready yet shows "Loading … %" over the fade (phones on slow data)
  let fadeTimer = 0;
  const showPct = (f) => { if (fadeMsg.style.opacity === '1') fadeMsg.lastChild.textContent = Math.round(f * 100) + '%'; };
  if (!models[place] && player.place) fadeTimer = setTimeout(() => { fadeMsg.firstChild.textContent = 'Loading ' + (NAMES[place] || 'the next place') + '…'; fadeMsg.lastChild.textContent = ''; fadeMsg.style.opacity = '1'; }, 400);
  const srcKey = (k) => (PLACES[k].floorOf || PLACES[k].same ? srcKey(PLACES[k].floorOf || PLACES[k].same) : k);
  const pctTimer = setInterval(() => { const f = loadPct[srcKey(place)]; if (f != null) showPct(f); }, 250);
  const root = await load(place, opts.progress);
  clearTimeout(fadeTimer); clearInterval(pctTimer); fadeMsg.style.opacity = '0';
  if (!CL) { roomEnv(place, root); dressRoom(place, root); } else { setupTufts(root); buildNature(); }
  scene.add(root); scene.add(avatar);
  const P = PLACES[place]; player.place = place; if (place.startsWith('lobby')) wingFrom = place;
  const s = opts.at || P.start; player.pos.copy(B(s.p[0], s.p[1])); player.yaw = s.yaw ?? 0; player.pitch = -0.05;
  anim.lastPos.copy(player.pos); anim.face = player.yaw + Math.PI; anim.speed = 0;
  scene.background = CL ? SKYPHOTO : new THREE.Color(0xe9e4da);
  scene.backgroundIntensity = 1; scene.backgroundRotation.set(0, SKYROT, 0); scene.environmentRotation.set(0, SKYROT, 0);
  scene.environment = CL ? (skyEnv || envTex) : (ROOMENV[place] || envTex);
  sun.castShadow = (CL || INSHADOW) && !VLOW; natureGroup.visible = CL;
  camera.near = place === 'campus' ? 1.5 : CL ? 0.5 : 0.3; camera.far = CL ? 3000 : 600; camera.updateProjectionMatrix();
  bloom.strength = CL ? 0.28 : 0.14; bloom.threshold = CL ? 0.92 : 1.15; bloom.radius = 0.5;
  scene.fog = P.fog ? new THREE.Fog(P.fog[0], P.fog[1], P.fog[2]) : null;
  LB.exp = P.exposure; LB.hemi = CL ? 1.0 : INSHADOW ? 0.36 : 0.45; LB.sun = CL ? 1.15 : INSHADOW ? 0.7 : 0.25;
  LB.bs = bloom.strength; LB.bt = bloom.threshold; LB.fog = P.fog ? P.fog[0] : null;
  applyLight();
  if (CL) fitShadow(); else if (INSHADOW) fitRoomShadow(place, root);
  $('#bPlace').value = place;
  buildDoors(place); buildHotspots(place); buildLift(place); buildRoof(place); buildPlay(place); stairBusy = false; climb = null; drawMapBase(); camSnap = true; closeInfo(); await prepareView(place); fade.style.opacity = 0; trimMemory(place);
  if (CL) { sun.shadow.needsUpdate = true; setTimeout(() => { sun.shadow.needsUpdate = true; }, 1500); }
  life.enter(place); sfx.setPlace(CL ? 'campus' : place);
  if (roomBack && ROOM_INTRO[place] && !opts.silent) say(roomBack.label + ' · ' + ORDN[PLACES[roomBack.to].floor] + ' Floor', ROOM_INTRO[place] + ' The door behind you leads back to the corridor.', 8000);
  else if (INTRO[place] && !opts.silent) say(...INTRO[place], 8000);
  setDonate(); passVisit(); giveArrive(); perf.hold = performance.now() + 4000;
  if (place === 'campus') load('mosque').catch(() => {});
  if (!LOW) for (const pt of P.portals) if (pt.to && pt.to !== 'campus') load(pt.to).catch(() => {});
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ------------------------------------------------------------------ captions
const cap = $('#caption'); let capTimer;
// Phase 34: keep the 'E · …' prompt above the card even when the card grows after it is shown (donate button, wrapping)
function capLift() { if (cap.classList.contains('show')) document.body.style.setProperty('--capTop', (innerHeight - cap.getBoundingClientRect().top + 10) + 'px'); }
try { new ResizeObserver(capLift).observe(cap); } catch (e) {}
// Phase 34: the help card sits under the top bar however many rows the bar wraps to, fades away after 15 s, H shows/hides it
const helpEl = $('#help'), topEl = document.querySelector('.top');
function helpPlace() {
  if (!topEl) return; const tb = topEl.getBoundingClientRect().bottom, fund = document.getElementById('fund');
  // when the top bar wraps to two rows, the donation strip moves down under it instead of covering its buttons
  if (fund) fund.style.top = tb > 70 && innerWidth > 720 ? Math.round(tb + 6) + 'px' : '';
  const fb = fund && fund.offsetParent ? fund.getBoundingClientRect() : null;
  const under = fb && fb.right > innerWidth - 270 ? fb.bottom : tb;   // the strip only matters if it reaches the help card's side
  if (helpEl) helpEl.style.top = Math.round(Math.max(tb, under) + 10) + 'px';
}
addEventListener('resize', helpPlace); setTimeout(helpPlace, 0); try { new ResizeObserver(helpPlace).observe(topEl); } catch (e) {}
addEventListener('keydown', (e) => { if (e.code === 'KeyH' && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) { helpPlace(); document.body.classList.toggle('helpoff'); } });
function say(t, d, ms = 6500) {
  cap.querySelector('h3').textContent = t; cap.querySelector('p').textContent = d; cap.classList.add('show');
  // Phase 20: lift the 'E · …' door prompt above the card so it no longer covers the title
  capLift(); document.body.classList.add('capon'); requestAnimationFrame(capLift);
  clearTimeout(capTimer); capTimer = setTimeout(() => { cap.classList.remove('show'); capTimer = setTimeout(() => document.body.classList.remove('capon'), 550); }, ms);   // the prompt comes down only once the card has faded
}

// ------------------------------------------------------------------ input
const keys = {}; let auto = null;
addEventListener('keydown', (e) => {
  if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.target.tagName)) return;
  keys[e.code] = true;
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { stopAuto(); e.preventDefault(); }
  if (e.code === 'KeyT' && !drone.on) startAuto();
  if (e.code === 'KeyF') { showFps = !showFps; fpsEl.hidden = !showFps; }
  if (e.code === 'KeyE' && nearPortal) usePortal(nearPortal);
  if (e.code === 'KeyC' || e.code === 'Enter') { e.preventDefault(); chat.toggle(); }
  if (e.code === 'KeyP') setPhoto(!photo.on);
  if (e.code === 'KeyN') setSky(OPT.eve ? 0 : OPT.dusk ? 1 : 2);   // day → sunset → evening
  if (e.code === 'KeyB') setOpt('bob', !OPT.bob);
  if (e.code === 'KeyI') { if (!infoEl.hidden) closeInfo(); else openInfo(aimH || nearestHot()); }
  if (e.code === 'Escape') { closeInfo(); closeLift(); closeGv(); if (photo.on) setPhoto(false); }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
let drag = null, touchLookAt = 0;
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') return;
  if (document.pointerLockElement === canvas && aimH) { openInfo(aimH); return; }
  if (document.pointerLockElement === canvas && pickHot(innerWidth / 2, innerHeight / 2)) return;
  drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (document.pointerLockElement === canvas) { look(e.movementX, e.movementY); return; }
  if (!drag || e.pointerType === 'touch') return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  look(dx, dy);
});
canvas.addEventListener('pointerup', (e) => {
  if (drag && drag.moved < 4 && e.pointerType === 'mouse' && pickHot(e.clientX, e.clientY)) { drag = null; return; }
  if (drag && drag.moved < 4 && e.pointerType === 'mouse' && !photo.on && canvas.requestPointerLock) canvas.requestPointerLock();
  drag = null;
});
function look(dx, dy) {
  if (drone.on) { if (drone.orbit) droneOrbit(false); drone.yaw -= dx * 0.0032; drone.pitch = Math.max(-1.45, Math.min(0.6, drone.pitch - dy * 0.0028)); return; }
  if (auto) stopAuto();
  player.yaw -= dx * 0.0032; player.pitch = Math.max(-1.2, Math.min(1.0, player.pitch - dy * 0.0028));
}
// touch (Phase 10, 96): a floating joystick appears where the left thumb lands; the right side of the screen
// looks around; a quick tap on a gold marker opens its info card.
const joy = $('#joy'), knob = joy.querySelector('i'); const stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 }; let lookTouch = null;
// Phase 24b: a swipe to look may start anywhere that is not a control: on the 3D view, but also on a caption, the
// live chat feed, the crosshair or the info text over it (those used to swallow the swipe, so turning "sometimes
// did not work"). A finger whose end the browser never reported no longer blocks the next swipe.
const NOLOOK = 'button,a,input,select,textarea,label,[role=dialog],#map,#sndPop,#photoBar,#shotView,#load,#rotate,#liftHud';
const canLook = (el) => el === canvas || (el instanceof Element && !el.closest(NOLOOK));
const alive = (list, id) => { for (const t of list) if (t.identifier === id) return true; return false; };
addEventListener('touchstart', (e) => {
  if (lookTouch && !alive(e.touches, lookTouch.id)) lookTouch = null;
  if (stick.id !== null && !alive(e.touches, stick.id)) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; joy.classList.remove('act', 'run'); }
  for (const t of e.changedTouches) {
    const onJoy = e.target === joy || joy.contains(e.target);
    if (!onJoy && !canLook(e.target)) continue;
    if (stick.id === null && t.clientX < innerWidth * 0.42) {
      stick.id = t.identifier; stick.cx = t.clientX; stick.cy = t.clientY; stopAuto();
      joy.style.left = (t.clientX - joy.offsetWidth / 2) + 'px'; joy.style.top = (t.clientY - joy.offsetHeight / 2) + 'px'; joy.style.bottom = 'auto';
      joy.classList.add('act');
    } else if (lookTouch === null && !onJoy) { lookTouch = { id: t.identifier, x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, t0: performance.now() }; touchLookAt = performance.now(); }
  }
}, { passive: true });
addEventListener('touchmove', (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === stick.id) {
      const R = joy.offsetWidth / 2;
      let dx = t.clientX - stick.cx, dy = t.clientY - stick.cy; const d = Math.hypot(dx, dy);
      if (d > R) { dx *= R / d; dy *= R / d; }
      const m = Math.min(1, d / R), dz = 0.12, k = m < dz ? 0 : (m - dz) / (1 - dz) / (m || 1);
      stick.x = dx / R * k; stick.y = dy / R * k; knob.style.transform = `translate(${dx}px,${dy}px)`;
      joy.classList.toggle('run', m > 0.92);
    } else if (lookTouch && t.identifier === lookTouch.id) {
      // game-style response: steady at slow drags, a little extra for quick flicks, nothing lost between frames
      const dx = t.clientX - lookTouch.x, dy = t.clientY - lookTouch.y, now = performance.now(), dtm = Math.max(8, now - (lookTouch.tm || now - 16));
      const v = Math.hypot(dx, dy) / dtm, acc = 1 + Math.min(0.6, Math.max(0, v - 0.6) * 0.5);
      const sens = 1.55 * acc * Math.max(0.8, Math.min(1.3, 900 / innerWidth));
      look(dx * sens, dy * sens * 0.85); lookTouch.x = t.clientX; lookTouch.y = t.clientY; lookTouch.tm = now; touchLookAt = now;
    }
  }
}, { passive: true });
addEventListener('touchend', (e) => {
  for (const t of e.changedTouches) {
    if (t.identifier === stick.id) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; joy.classList.remove('act', 'run'); joy.style.left = joy.style.top = joy.style.bottom = ''; }
    if (lookTouch && t.identifier === lookTouch.id) {
      if (Math.hypot(t.clientX - lookTouch.sx, t.clientY - lookTouch.sy) < 10 && performance.now() - lookTouch.t0 < 350 && (e.target === canvas || canLook(e.target))) pickHot(t.clientX, t.clientY);
      lookTouch = null;
    }
  }
});
addEventListener('touchcancel', () => { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; joy.classList.remove('act', 'run'); joy.style.left = joy.style.top = joy.style.bottom = ''; lookTouch = null; });

// ------------------------------------------------------------------ Phase 10 (93, 97): photo mode
const photo = { on: false, focus: 20, tick: 0 };
const pbar = $('#photoBar');
function setPhoto(on) {
  photo.on = on; document.body.classList.toggle('photo', on); pbar.hidden = !on; bokeh.enabled = on && $('#pDof').checked;
  if (on) { stopAuto(); closeInfo(); if (document.pointerLockElement) document.exitPointerLock(); photo.tick = 0; }
}
function photoFocus(dt) {
  if (bokeh.enabled && (photo.tick++ % 10) === 0) {
    ndc.set(0, 0); ray.setFromCamera(ndc, camera); ray.far = OUTD(player.place) ? 900 : 200;
    const root = models[player.place]; const hit = root && ray.intersectObject(root, true)[0];
    photo.target = hit ? Math.max(2, hit.distance) : (OUTD(player.place) ? 200 : 30);
  }
  if (photo.target) photo.focus += (photo.target - photo.focus) * Math.min(1, dt * 6);
  const k = $('#pBlur').value / 100;
  bokeh.uniforms.focus.value = photo.focus; bokeh.uniforms.aperture.value = 0.014 * k / Math.max(photo.focus, 3);
  bokeh.uniforms.maxblur.value = 0.004 + 0.012 * k;
}
let shotURL = null;
function takePhoto() {
  composer.render(0);                                  // fresh frame, read back in the same task
  const W = canvas.width, H = canvas.height, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.drawImage(canvas, 0, 0);
  const bh = Math.round(H * 0.075), fs = Math.round(bh * 0.36);
  const gr = g.createLinearGradient(0, H - bh * 1.6, 0, H); gr.addColorStop(0, 'rgba(4,12,34,0)'); gr.addColorStop(1, 'rgba(4,12,34,.85)');
  g.fillStyle = gr; g.fillRect(0, H - bh * 1.6, W, bh * 1.6);
  g.textBaseline = 'middle'; g.font = `700 ${fs}px Georgia,serif`; g.fillStyle = '#f8dd98'; g.textAlign = 'left';
  g.fillText('ILMA Global Academy', bh * 0.5, H - bh * 0.55);
  g.font = `600 ${Math.round(fs * 0.72)}px Inter,sans-serif`; g.fillStyle = '#e9eefb'; g.textAlign = 'right';
  g.fillText('Concept visualisation of the planned campus · academy.ilmah.in', W - bh * 0.5, H - bh * 0.55);
  const fl = $('#flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); sfx.event('click');
  c.toBlob((blob) => {
    if (!blob) return; if (shotURL) URL.revokeObjectURL(shotURL); shotURL = URL.createObjectURL(blob); photo.blob = blob;
    const sv = $('#shotView'); sv.querySelector('img').src = shotURL; $('#svSave').href = shotURL; sv.hidden = false;
    const f = new File([blob], 'ilma-campus.jpg', { type: 'image/jpeg' });
    $('#svShare').hidden = !(navigator.canShare && navigator.canShare({ files: [f] })) && !navigator.share;
  }, 'image/jpeg', 0.92);
}
$('#bPhoto').onclick = (e) => { e.currentTarget.blur(); setPhoto(!photo.on); };
$('#pClose').onclick = () => setPhoto(false);
$('#pShot').onclick = takePhoto;
$('#pDof').onchange = () => { bokeh.enabled = photo.on && $('#pDof').checked; };
$('#svClose').onclick = () => { $('#shotView').hidden = true; };
$('#svShare').onclick = async () => {
  const text = 'My view of the ' + (player.place === 'campus' ? 'planned ILMA Global Academy campus' : roomName() + ' at the planned ILMA Global Academy') + ' (a concept visualisation). Walk inside in 3D: ' + shareURL() + ' · Help build it: https://academy.ilmah.in/donate.html';
  try {
    const f = new File([photo.blob], 'ilma-campus.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'ILMA Global Academy', text });
    else await navigator.share({ title: 'ILMA Global Academy', text, url: shareURL() });
  } catch (err) {}
};

$('#bAuto').onclick = () => (auto ? stopAuto() : startAuto());
$('#bPlace').onchange = (e) => { stopAuto(); const to = e.target.value; if (to !== player.place) { roomBack = null; } if (to !== player.place) go(to, to === 'campus' && player.place !== 'campus' ? arriveAt('campus') : {}); e.target.blur(); };

// ------------------------------------------------------------------ portals + animated doors
let nearPortal = null; const act = $('#act');
// Phase 17: load the room behind a door while you walk up to it, so the door opens straight into it.
// (Medium/High already fetch every room of a place on arrival; on Low only the rooms you go near are fetched.)
let prefT = 0;
function prefetchNear(dt) {
  if ((prefT -= dt) > 0) return; prefT = 0.6;
  for (const pt of PLACES[player.place].portals) {
    const to = pt.to === 'lobby' && wingFrom !== 'lobby' ? wingFrom : pt.to;
    if (!to || models[to] || loading[to] || !PLACES[to]) continue;
    if (Math.hypot(player.pos.x - pt.at[0], -player.pos.z - pt.at[1]) < Math.max(30, pt.r * 6)) { load(to).catch(() => { delete loading[to]; }); break; }
  }
}
act.onclick = () => nearPortal && usePortal(nearPortal);
// Doors are built at runtime over each doorway: glass leaves in gold/bronze frames with long pull handles.
// Walk up -> the character reaches for the handle -> the leaves swing (or slide) open -> warm light spills
// out of the doorway -> the character walks through and the next place loads.
const DOORMAT = {
  glass: new THREE.MeshPhysicalMaterial({ color: 0xcfe3e6, roughness: 0.04, metalness: 0, transmission: 0.0, transparent: true, opacity: 0.32, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false }),
  frame: new THREE.MeshStandardMaterial({ color: 0x2b2420, roughness: 0.35, metalness: 0.8 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xe0b45e, roughness: 0.22, metalness: 1.0 }),
  frost: new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: 0.6, transparent: true, opacity: 0.85 }),
  glow: new THREE.MeshBasicMaterial({ color: 0xffe2b0, transparent: true, opacity: 0, depthWrite: false, fog: false }),
};
let doors = [];
function buildDoors(place) {
  for (const d of doors) scene.remove(d.root);
  doors = [];
  const P = PLACES[place];
  for (const pt of P.portals) {
    if (pt.nodoor) continue;
    const sp = pt.door || (place !== 'campus' ? { c: [pt.at[0], P.bounds[2] - 0.08], w: 5.2, h: 7.6, n: [0, 1], kind: 'swing' } : null);
    if (!sp) continue;
    const root = new THREE.Group(); const z0 = sp.z0 ?? 0;
    root.position.copy(B(sp.c[0], sp.c[1])); root.position.y = z0;
    root.rotation.y = Math.atan2(sp.n[0], -sp.n[1]);          // local +z points out towards the player
    const nl = sp.w >= 9 ? 4 : 2, lw = sp.w / nl, leaves = [];
    for (let i = 0; i < nl; i++) {
      const left = i < nl / 2, hingeX = -sp.w / 2 + (left ? i : i + 1) * lw;
      const pivot = new THREE.Group(); pivot.position.set(hingeX, 0, 0.06); root.add(pivot);
      const sgn = left ? 1 : -1;                               // leaf extends from the hinge towards the centre
      const leaf = new THREE.Group(); pivot.add(leaf);
      const fr = 0.16, mk = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); leaf.add(o); return o; };
      const cx = sgn * lw / 2;
      mk(new THREE.BoxGeometry(lw - 0.04, sp.h - 0.04, 0.05), DOORMAT.glass, cx, sp.h / 2, 0);
      mk(new THREE.BoxGeometry(fr, sp.h, 0.14), DOORMAT.frame, sgn * fr / 2, sp.h / 2, 0);
      mk(new THREE.BoxGeometry(fr, sp.h, 0.14), DOORMAT.frame, sgn * (lw - fr / 2), sp.h / 2, 0);
      mk(new THREE.BoxGeometry(lw, fr, 0.14), DOORMAT.frame, cx, fr / 2, 0);
      mk(new THREE.BoxGeometry(lw, fr, 0.14), DOORMAT.frame, cx, sp.h - fr / 2, 0);
      mk(new THREE.BoxGeometry(lw - 0.3, sp.h * 0.07, 0.06), DOORMAT.frost, cx, sp.h * 0.47, 0.01);   // frosted privacy band
      // long gold pull handle near the meeting edge (both faces)
      const hx = sgn * (lw - 0.42);
      for (const zz of [0.2, -0.2]) {
        mk(new THREE.CylinderGeometry(0.05, 0.05, sp.h * 0.42, 10), DOORMAT.gold, hx, sp.h * 0.5, zz);
        for (const yy of [sp.h * 0.31, sp.h * 0.69]) mk(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), DOORMAT.gold, hx, yy, zz / 2).rotation.x = Math.PI / 2;
      }
      leaves.push({ pivot, left, sgn, lw, base: hingeX });
    }
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.h), DOORMAT.glow.clone()); glow.position.set(0, sp.h / 2, -0.12); root.add(glow);
    const light = new THREE.PointLight(0xffd29a, 0, 14, 2); light.position.set(0, sp.h * 0.6, 1.2); root.add(light);
    scene.add(root);
    doors.push({ pt, sp, root, leaves, glow, light, open: 0, target: 0, pull: place === 'campus' });
  }
}
function updateDoors(dt) {
  for (const d of doors) {
    const near = Math.hypot(player.pos.x - B(d.pt.at[0], d.pt.at[1]).x, player.pos.z - B(d.pt.at[0], d.pt.at[1]).z) < d.pt.r * 0.75;
    if (!entering) d.target = 0; void near;
    const k = d.target > d.open ? 2.4 : 3.2;                  // ease towards the target
    d.open += (d.target - d.open) * Math.min(1, dt * k);
    const e = d.open;
    for (const L of d.leaves) {
      if (d.sp.kind === 'slide') { L.pivot.position.x = L.base + (L.left ? -1 : 1) * L.lw * e * 0.95; L.pivot.position.z = 0.06 + 0.12 * Math.min(1, e * 4); }
      else L.pivot.rotation.y = L.sgn * (d.pull ? -1 : 1) * e * 1.75;   // campus: pull towards you; interiors: push away
    }
    d.glow.material.opacity = d.sp.kind === 'slide' ? 0 : Math.min(1, e * 1.4) * 0.85;
    d.light.intensity = e * 6;
  }
}
let entering = null, reach = 0, climb = null;   // climb: walking up the staircase by itself (Phase 23)
function passTo(pt) {
  if (pt.back && roomBack) { const r = roomBack; roomBack = null; return go(r.to, { at: r.at }); }
  if (pt.side) { const sg = PLACES[player.place].sg || 1; roomBack = { to: player.place, label: pt.side, at: { p: [-sg * 6.2, pt.at[1]], yaw: -sg * Math.PI / 2 } }; }
  else if (!pt.back) roomBack = null;
  const to = pt.to === 'lobby' && wingFrom !== 'lobby' ? wingFrom : pt.to;
  return go(to, arriveAt(to, player.place));
}
async function usePortal(pt) {
  if (entering) return;
  if (pt.lift) { openLift(); return; }
  if (pt.stairs) { stopAuto(); sfx.step('marble'); go(pt.to, arriveAt(pt.to, player.place)); return; }
  if (pt.climb) { stopAuto(); climb = { x: -(PLACES[player.place].sg || 1) * 8.1 }; return; }
  stopAuto();
  const d = doors.find((q) => q.pt === pt);
  if (!d) { passTo(pt); return; }
  entering = pt;
  // face the door and reach for the handle
  const tgt = B(d.sp.c[0], d.sp.c[1]);
  const yaw = Math.atan2(-(tgt.x - player.pos.x), -(tgt.z - player.pos.z));
  const t0 = performance.now();
  await new Promise((res) => {
    const step = () => {
      const t = (performance.now() - t0) / 1000;
      player.yaw = angLerp(player.yaw, yaw, 0.18);
      reach = Math.min(1, t * 3) * (t < 1.0 ? 1 : Math.max(0, 1 - (t - 1.0) * 3));
      if (t > 0.35 && !d.target) { d.target = 1; sfx.door(d.sp.kind); }
      // walk through once the doors are open
      if (t > 1.05) {
        const dx = tgt.x - player.pos.x, dz = tgt.z - player.pos.z, dl = Math.hypot(dx, dz);
        if (dl > 0.3) { player.pos.x += dx / dl * 0.12; player.pos.z += dz / dl * 0.12; player.moving = 4; }
      }
      if (t > 1.9) { res(); return; }
      requestAnimationFrame(step);
    };
    step();
  });
  reach = 0;
  await passTo(pt);
  entering = null;
}

// ------------------------------------------------------------------ guided tour
function startAuto() {
  const steps = TOUR[player.place]; if (!steps) return;
  if (photo.on) setPhoto(false); closeInfo();
  auto = { steps, i: 0, pause: 0 }; $('#bAuto').textContent = '■ Stop tour';
  // start from the nearest step
  let best = 0, bd = 1e9;
  steps.forEach((s, i) => { const d = Math.hypot(s.p[0] - player.pos.x, s.p[1] + player.pos.z); if (d < bd) { bd = d; best = i; } });
  auto.i = best;
  // Phase 10 (92): the campus tour opens with a drone shot that sweeps over the campus and lands at the gate
  if (player.place === 'campus' && best <= 1) {
    const s0 = steps[0]; player.pos.copy(B(s0.p[0], s0.p[1])); auto.i = 0;
    if (s0.look) player.yaw = Math.atan2(-(s0.look[0] - s0.p[0]), s0.look[1] - s0.p[1]);
    player.pitch = -0.05; auto.drone = { t: 0, T: isTouch ? 9 : 11, fog: scene.fog && [scene.fog.near, scene.fog.far, scene.fog.color.getHex()] };
    if (scene.fog) { scene.fog.near = 260; scene.fog.far = 980; scene.fog.color.set(OPT.eve ? 0x2a3050 : 0xc4d6ea); }   // soften the far edge of the world from up high
    say('ILMA Global Academy', 'A bird\'s-eye view of the planned campus: the main building with its green dome, the sports ground, the labs, the library and the gardens.', 9500);
  }
}
function endDrone() { const D = auto && auto.drone; if (!D) return; if (D.fog && scene.fog) { scene.fog.near = D.fog[0]; scene.fog.far = D.fog[1]; scene.fog.color.setHex(D.fog[2]); } auto.drone = null; camSnap = true; }
// end of a guided tour: a thank-you and a way to help, kept on screen longer
function thankVisitor() {
  setDonate(); say('JazakAllahu khairan for visiting', 'This campus is planned, not yet built. Every brick you sponsor brings the ' + roomName().replace(/ \(.*\)$/, '') + ' one step closer, in sha Allah.', 16000);
}
function stopAuto() { if (!auto) return; endDrone(); auto = null; $('#bAuto').textContent = '▶ Guided Tour'; }
const ease = (u) => u * u * (3 - 2 * u);
function droneCam(dt, eye) {
  const D = auto.drone; D.t += dt; const u = Math.min(1, D.t / D.T), e = ease(u);
  const [x0, x1, y0, y1] = PLACES.campus.bounds; const C = B((x0 + x1) / 2, (y0 + y1) / 2 + 20);
  const E = new THREE.Vector3(player.pos.x, eye, player.pos.z);
  const rE = Math.hypot(E.x - C.x, E.z - C.z), th1 = Math.atan2(E.z - C.z, E.x - C.x), th0 = th1 + 1.9;
  const th = th0 + (th1 - th0) * e, R = 420 + (rE - 420) * e, H = 300 + (eye - 300) * Math.pow(e, 1.5);
  camera.position.set(C.x + Math.cos(th) * R, H, C.z + Math.sin(th) * R);
  const f = new THREE.Vector3(-Math.sin(player.yaw) * Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw) * Math.cos(player.pitch));
  const tgt = new THREE.Vector3(C.x, 30, C.z).lerp(E.clone().addScaledVector(f, 80), e * e);
  camera.lookAt(tgt);
  if (scene.fog && D.fog) { scene.fog.near = 260 + (D.fog[0] - 260) * e; scene.fog.far = 980 + (D.fog[1] - 980) * e; }
  if (u >= 1) endDrone();
}
// Phase 29: free-flying drone camera (campus). The visitor flies a camera drone: smooth inertia, banking on turns,
// lift-off on start, altitude and speed read-outs, a compass, REC timer, and a cinematic orbit around what it looks at.
// The walking position is kept and restored when the drone lands.
const drone = { on: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: -0.25, roll: 0, up: 0, lift: 0, orbit: null, t0: 0, fog: null, home: null, hudT: 0 };
const dHud = $('#droneHud'), dAlt = $('#dhAlt'), dSpd = $('#dhSpd'), dHdg = $('#dhHdg'), dDist = $('#dhDist'), dRec = $('#dhT'), dOrbB = $('#dOrb');
const dCmp = $('#dhCmp'), dCtx = dCmp.getContext('2d');
function droneBounds() { const [x0, x1, y0, y1] = PLACES.campus.bounds; return [x0 - 160, x1 + 160, y0 - 160, y1 + 160]; }
async function setDrone(on) {
  if (on === drone.on) return;
  if (on) {
    if (player.place !== 'campus') { await go('campus'); if (player.place !== 'campus') return; }
    stopAuto(); if (photo.on) setPhoto(false);
    drone.home = { x: player.pos.x, z: player.pos.z, yaw: player.yaw, pitch: player.pitch };
    drone.pos.copy(camera.position); drone.vel.set(0, 0, 0); drone.yaw = player.yaw; drone.pitch = -0.18; drone.roll = 0;
    drone.lift = 1; drone.orbit = null; drone.t0 = performance.now(); drone.up = 0;
    drone.fog = scene.fog ? [scene.fog.near, scene.fog.far] : null;
    drone.on = true; document.body.classList.add('drone'); dHud.hidden = false; dOrbB.classList.remove('on');
    $('#bDrone').textContent = '✕ Land'; sfx.event && sfx.event('click');
  } else {
    drone.on = false; document.body.classList.remove('drone'); dHud.hidden = true; $('#bDrone').textContent = '🚁 Drone';
    if (drone.fog && scene.fog) { scene.fog.near = drone.fog[0]; scene.fog.far = drone.fog[1]; }
    if (drone.home) { player.pos.x = drone.home.x; player.pos.z = drone.home.z; player.yaw = drone.home.yaw; player.pitch = drone.home.pitch; }
    camera.rotation.z = 0; camSnap = true; sfx.drone(false);
  }
}
function droneOrbit(on) {
  if (!on) { drone.orbit = null; dOrbB.classList.remove('on'); return; }
  // orbit the ground point the drone looks at (or the campus centre when it looks at the sky)
  const f = new THREE.Vector3(-Math.sin(drone.yaw) * Math.cos(drone.pitch), Math.sin(drone.pitch), -Math.cos(drone.yaw) * Math.cos(drone.pitch));
  let C;
  if (f.y < -0.05) { const k = Math.min(600, drone.pos.y / -f.y); C = drone.pos.clone().addScaledVector(f, k); C.y = 0; }
  else { const [x0, x1, y0, y1] = PLACES.campus.bounds; C = B((x0 + x1) / 2, (y0 + y1) / 2, 0); }
  const R = Math.max(45, Math.hypot(drone.pos.x - C.x, drone.pos.z - C.z));
  drone.orbit = { C, R, a: Math.atan2(drone.pos.z - C.z, drone.pos.x - C.x), h: Math.max(drone.pos.y, 25) };
  dOrbB.classList.add('on');
}
function droneFly(dt) {
  const D = drone;
  let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x;
  let mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - stick.y;
  let my = (keys.Space || keys.KeyR || keys.PageUp ? 1 : 0) - (keys.KeyQ || keys.KeyZ || keys.ControlLeft || keys.PageDown ? 1 : 0) + D.up;
  const len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
  if (D.orbit && (len > 0.05 || Math.abs(my) > 0.05)) droneOrbit(false);
  if (Math.abs(my) > 0.05) D.lift = 0;
  if (D.lift) { my = 1; if (D.pos.y > 42) D.lift = 0; }
  const fast = keys.ShiftLeft || keys.ShiftRight || Math.hypot(stick.x, stick.y) > 0.92;
  const sp = (20 + D.pos.y * 0.12) * (fast ? 2.4 : 1);
  const tv = new THREE.Vector3();
  if (D.orbit) {
    const O = D.orbit; O.a += dt * Math.min(0.35, 9 / O.R);
    const tx = O.C.x + Math.cos(O.a) * O.R, tz = O.C.z + Math.sin(O.a) * O.R;
    tv.set((tx - D.pos.x) * 2.5, (O.h - D.pos.y) * 1.5, (tz - D.pos.z) * 2.5);
    const lx = O.C.x - D.pos.x, lz = O.C.z - D.pos.z;
    D.yaw = angLerp(D.yaw, Math.atan2(-lx, -lz), dt * 2.5);
    D.pitch += (Math.atan2(O.C.y + 4 - D.pos.y, Math.hypot(lx, lz)) - D.pitch) * Math.min(1, dt * 2);
  } else {
    const fw = new THREE.Vector3(-Math.sin(D.yaw), 0, -Math.cos(D.yaw)), rt = new THREE.Vector3(Math.cos(D.yaw), 0, -Math.sin(D.yaw));
    tv.addScaledVector(fw, mz * sp).addScaledVector(rt, mx * sp); tv.y = my * (D.lift ? 9 : 12) * (fast ? 1.8 : 1);
  }
  // inertia: velocity eases to the stick, so starts and stops glide like a real drone
  D.vel.lerp(tv, 1 - Math.exp(-dt * (D.orbit ? 3 : 2.2)));
  D.pos.addScaledVector(D.vel, dt);
  const [x0, x1, y0, y1] = droneBounds();
  D.pos.x = Math.max(x0, Math.min(x1, D.pos.x)); D.pos.z = Math.max(-y1, Math.min(-y0, D.pos.z)); D.pos.y = Math.max(2.2, Math.min(320, D.pos.y));
  // bank into turns and tilt with speed, plus a faint hover drift
  const lat = D.vel.x * Math.cos(D.yaw) - D.vel.z * Math.sin(D.yaw);
  D.roll += (Math.max(-0.22, Math.min(0.22, -lat * 0.006)) - D.roll) * Math.min(1, dt * 3);
  const tt = clock.elapsedTime;
  camera.position.set(D.pos.x + Math.sin(tt * 0.7) * 0.06, D.pos.y + Math.sin(tt * 1.1) * 0.08, D.pos.z + Math.cos(tt * 0.6) * 0.06);
  camera.rotation.set(D.pitch + Math.sin(tt * 0.9) * 0.003, D.yaw, D.roll, 'YXZ');
  // fog opens up with height, so the whole campus is clear from the air
  if (scene.fog && D.fog) { const k = Math.max(0, Math.min(1, (D.pos.y - 8) / 160)); scene.fog.near = D.fog[0] + (260 - D.fog[0]) * k; scene.fog.far = D.fog[1] + (Math.max(D.fog[1], 1100) - D.fog[1]) * k; }
  const v = D.vel.length(); sfx.drone(true, v);
  if ((D.hudT += dt) > 0.1) {
    D.hudT = 0;
    dAlt.textContent = Math.round(D.pos.y); dSpd.textContent = Math.round(v * 3.6);
    const hd = ((-D.yaw * 180 / Math.PI) % 360 + 360) % 360; dHdg.textContent = String(Math.round(hd) % 360).padStart(3, '0') + '°';
    dDist.textContent = Math.round(Math.hypot(D.pos.x - D.home.x, D.pos.z - D.home.z)) + ' m';
    const s = Math.floor((performance.now() - D.t0) / 1000); dRec.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    drawCompass(hd);
  }
}
function drawCompass(hd) {
  const W = dCmp.width, H = dCmp.height, px = W / 120; dCtx.clearRect(0, 0, W, H);
  dCtx.font = '600 ' + Math.round(H * 0.42) + 'px Inter,sans-serif'; dCtx.textAlign = 'center';
  const L = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
  for (let d = Math.ceil((hd - 60) / 5) * 5; d <= hd + 60; d += 5) {
    const x = W / 2 + (d - hd) * px, n = ((d % 360) + 360) % 360, big = n % 45 === 0;
    dCtx.globalAlpha = 1 - Math.abs(d - hd) / 64;
    dCtx.fillStyle = n === 0 ? '#ffd27a' : '#e9f6ff'; dCtx.fillRect(x - 0.75, H * (big ? 0.55 : 0.7), 1.5, H * (big ? 0.45 : 0.3));
    if (big) dCtx.fillText(L[n], x, H * 0.45);
  }
  dCtx.globalAlpha = 1;
}
const holdBtn = (el, v) => {
  const on = (e) => { e.preventDefault(); drone.up = v; }, off = () => { if (drone.up === v) drone.up = 0; };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
};
holdBtn($('#dUp'), 1); holdBtn($('#dDn'), -1);
dOrbB.onclick = () => droneOrbit(!drone.orbit);
$('#bDrone').onclick = (e) => { e.currentTarget.blur(); setDrone(!drone.on); };   // blur: Space must lift the drone, not press the button again
addEventListener('keydown', (e) => {
  if (/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(e.target.tagName) || e.repeat) return;
  if (e.code === 'KeyV') setDrone(!drone.on);
  else if (drone.on && e.code === 'KeyO') droneOrbit(!drone.orbit);
  else if (drone.on && e.code === 'Escape') setDrone(false);
  if (drone.on && (e.code === 'Space' || e.code === 'ControlLeft')) e.preventDefault();
});
const angLerp = (a, b, t) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * Math.min(1, t); };
function runAuto(dt) {
  if (auto.drone) { player.moving = 0; return; }
  const s = auto.steps[auto.i]; const tx = s.p[0], ty = s.p[1];
  const cx = player.pos.x, cy = -player.pos.z; const dx = tx - cx, dy = ty - cy; const d = Math.hypot(dx, dy);
  if (auto.pause > 0) {
    auto.pause -= dt;
    if (s.look) {
      const lx = s.look[0] - cx, ly = s.look[1] - cy; const yaw = Math.atan2(-lx, ly);
      player.yaw = angLerp(player.yaw, yaw, dt * 2.2);
      const pitch = Math.atan2((s.look[2] ?? 5) - PLACES[player.place].eye, Math.hypot(lx, ly));
      player.pitch += (pitch - player.pitch) * Math.min(1, dt * 2);
    }
    if (auto.pause <= 0) {
      if (s.go) { const to = s.go, from = player.place; stopAuto(); go(to, { ...arriveAt(to, from), silent: true }).then(() => startAuto()); return; }
      if (s.end) { stopAuto(); thankVisitor(); return; }
      auto.i++; if (auto.i >= auto.steps.length) { stopAuto(); thankVisitor(); }
    }
    player.moving = 0; return;
  }
  const speed = player.place === 'campus' ? 16 : player.place === 'mosque' ? 20 : player.place.startsWith('lobby') ? 7 : 5;
  if (d < 0.6) {
    if (s.t) { say(s.t, s.d); auto.pause = player.place === 'campus' ? 4.2 : 4.5; }
    else { auto.i++; if (auto.i >= auto.steps.length) { stopAuto(); thankVisitor(); } }
    return;
  }
  const yaw = Math.atan2(-dx, dy); player.yaw = angLerp(player.yaw, yaw, dt * 3);
  player.pitch += (-0.05 - player.pitch) * Math.min(1, dt * 2);
  const step = Math.min(d, speed * dt);
  player.pos.x += dx / d * step; player.pos.z -= dy / d * step; player.moving = speed;
}

// ------------------------------------------------------------------ minimap
const mapC = $('#map canvas'), mg = mapC.getContext('2d'); let mapBase = null;
function m2c(x, y) {
  const [x0, x1, y0, y1] = PLACES[player.place].bounds; const pad = 14, W = mapC.width - pad * 2;
  const s = W / Math.max(x1 - x0, y1 - y0); const ox = pad + (W - (x1 - x0) * s) / 2, oy = pad + (W - (y1 - y0) * s) / 2;
  return [ox + (x - x0) * s, oy + (y1 - y) * s, s];
}
// Phase 10 (95): green and gold minimap in the site's colours, with a view cone and the info points
function drawMapBase() {
  const P = PLACES[player.place], camp = player.place === 'campus';
  const c = document.createElement('canvas'); c.width = mapC.width; c.height = mapC.height; const g = c.getContext('2d');
  const bg = g.createRadialGradient(c.width / 2, c.height / 2, 20, c.width / 2, c.height / 2, c.width * 0.75);
  bg.addColorStop(0, '#0d3322'); bg.addColorStop(1, '#04140c'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = 'rgba(229,182,90,.07)'; g.lineWidth = 1;
  for (let i = 0; i <= c.width; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, c.height); g.moveTo(0, i); g.lineTo(c.width, i); g.stroke(); }
  const [x0, x1, y0, y1] = P.bounds; let [a, b] = m2c(x0, y1); let [e, f] = m2c(x1, y0);
  g.fillStyle = camp ? '#14482d' : '#103826'; g.fillRect(a, b, e - a, f - b);
  g.setLineDash([6, 5]); g.strokeStyle = 'rgba(229,182,90,.55)'; g.lineWidth = 1.5; g.strokeRect(a, b, e - a, f - b); g.setLineDash([]);
  if (camp) {
    [a, b] = m2c(...CM([26, -85])); [e, f] = m2c(...CM([174, -195])); g.fillStyle = '#2f8a4c'; g.fillRect(a, b, e - a, f - b);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; g.strokeRect(a + 3, b + 3, e - a - 6, f - b - 6);
    g.beginPath(); g.moveTo(a + 3, (b + f) / 2); g.lineTo(e - 3, (b + f) / 2); g.stroke();
    g.beginPath(); g.arc((a + e) / 2, (b + f) / 2, Math.min(e - a, f - b) * 0.14, 0, Math.PI * 2); g.stroke();
  }
  for (const [bx0, bx1, by0, by1] of P.boxes) {
    [a, b] = m2c(bx0, by1); [e, f] = m2c(bx1, by0);
    g.fillStyle = camp ? '#f1e6c8' : '#3a8a62'; g.fillRect(a, b, e - a, f - b);
    g.strokeStyle = camp ? '#c9973f' : 'rgba(229,182,90,.6)'; g.lineWidth = 1.4; g.strokeRect(a + 0.5, b + 0.5, e - a - 1, f - b - 1);
  }
  if (player.place === 'classroom') { [a, b] = m2c(-14.5, 32); [e, f] = m2c(14.5, 31); g.fillStyle = '#e5b65a'; g.fillRect(a, b - 3, e - a, 6); }
  for (const h of hotspots) {
    [a, b] = m2c(h.mp[0], h.mp[1]); g.fillStyle = 'rgba(229,182,90,.25)'; g.beginPath(); g.arc(a, b, 7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#f8dd98'; g.lineWidth = 2; g.beginPath(); g.arc(a, b, 4.5, 0, Math.PI * 2); g.stroke();
  }
  g.font = '700 14px Inter,sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round';
  for (const [t, x, y] of P.labels) { [a, b] = m2c(x, y); g.strokeStyle = 'rgba(4,20,12,.85)'; g.lineWidth = 4; g.strokeText(t, a, b); g.fillStyle = '#f8dd98'; g.fillText(t, a, b); }
  // compass
  g.fillStyle = 'rgba(4,20,12,.8)'; g.beginPath(); g.arc(c.width - 24, 24, 15, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#e5b65a'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#f8dd98'; g.font = '800 14px Inter,sans-serif'; g.fillText('N', c.width - 24, 29);
  mapBase = c; const nm = $('#mapName'); if (nm) nm.textContent = PLACE_NAME[player.place] || '';
}
const PLACE_NAME = { campus: 'Campus', mosque: 'Masjid', lobby: 'Wing B · G', lobbyA: 'Wing A · G', lobby1: 'Wing B · 1F', lobby2: 'Wing B · 2F', lobbyA1: 'Wing A · 1F', lobbyA2: 'Wing A · 2F', roofB: 'Roof · Wing B', roofA: 'Roof · Wing A', lobby3: 'Wing B · 3F', lobby4: 'Wing B · 4F', lobbyA3: 'Wing A · 3F', lobbyA4: 'Wing A · 4F', dorm: 'Dormitory', classroom: 'Classroom', teachers: 'Teachers', owner: 'Founder\'s Office', library: 'Library', science: 'Science Lab', computer: 'Computer Lab', dining: 'Dining Hall', common: 'Common Room', prayer: 'Prayer Room', study: 'Study Hall', warden: 'Warden Office', laundry: 'Laundry Room', sickbay: 'Sick Bay', admin: 'Admin Office', exam: 'Exam Office', medical: 'Medical Centre' };
let mapTick = 0;
function drawMap() {
  if (!mapBase) return; mg.drawImage(mapBase, 0, 0);
  const [x, y] = m2c(player.pos.x, -player.pos.z);
  mg.save(); mg.translate(x, y); mg.rotate(-player.yaw);
  const cone = mg.createRadialGradient(0, 0, 2, 0, 0, 70); cone.addColorStop(0, 'rgba(248,221,152,.55)'); cone.addColorStop(1, 'rgba(248,221,152,0)');
  mg.fillStyle = cone; mg.beginPath(); mg.moveTo(0, 0); mg.arc(0, 0, 70, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); mg.closePath(); mg.fill();
  mg.fillStyle = '#04140c'; mg.beginPath(); mg.arc(0, 0, 11, 0, Math.PI * 2); mg.fill();
  mg.fillStyle = '#f8dd98'; mg.strokeStyle = '#04140c'; mg.lineWidth = 2;
  mg.beginPath(); mg.moveTo(0, -12); mg.lineTo(8, 8); mg.lineTo(0, 3); mg.lineTo(-8, 8); mg.closePath(); mg.fill(); mg.stroke();
  mg.restore();
}

// ------------------------------------------------------------------ the lift (every floor of both wings)
// The opening in the wall is cut with clipping planes (the wall and the static door picture are hidden there);
// behind it is a lift car: gold steel walls, a mirror with the ILMA emblem, a lit ceiling, a handrail and a
// floor display. Two door leaves slide apart. Choose a floor on the panel: the doors open, you step in and turn,
// the doors close, the display counts the floors, and the doors open on the new floor.
function liftCutout(root, sg) {
  const x0 = sg > 0 ? 8.95 : -10.6, x1 = sg > 0 ? 10.6 : -8.95;
  const planes = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -x1), new THREE.Plane(new THREE.Vector3(-1, 0, 0), x0),
    new THREE.Plane(new THREE.Vector3(0, 1, 0), -7.68), new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.02),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), 8.45), new THREE.Plane(new THREE.Vector3(0, 0, -1), -11.95)];
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!/^(Marble_Green|Lift_Door|Wall_White|Gold_Lattice|Gold_Glow)$/.test(m.name)) continue;
      m.clippingPlanes = planes; m.clipIntersection = true; m.needsUpdate = true;
      if (m.name === 'Lift_Door' && !LIFTMAT.door) { LIFTMAT.door = m.clone(); LIFTMAT.door.clippingPlanes = null; LIFTMAT.door.side = THREE.DoubleSide; }
    }
  });
}
const LIFTMAT = {
  wall: new THREE.MeshStandardMaterial({ color: 0xc9ae78, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide }),
  mirror: new THREE.MeshStandardMaterial({ color: 0xe6e2d8, metalness: 1, roughness: 0.06, side: THREE.DoubleSide }),
  floor: new THREE.MeshStandardMaterial({ color: 0x0f3a28, metalness: 0.15, roughness: 0.22, side: THREE.DoubleSide }),
  ceil: new THREE.MeshStandardMaterial({ color: 0xfff6e6, emissive: 0xfff1d8, emissiveIntensity: 1.5, side: THREE.DoubleSide }),
  gold: new THREE.MeshStandardMaterial({ color: 0xe0b45e, metalness: 1, roughness: 0.22 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0xd8b468, metalness: 0.95, roughness: 0.25, side: THREE.DoubleSide }),
  door: null,
};
const lift = { group: null, leaves: [], open: 0, target: 0, ride: false, disp: null, floor: 0, arrow: '' };
function liftDisplay() {
  const d = lift.disp; if (!d) return; const g = d.g;
  g.fillStyle = '#050b07'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#e5b65a'; g.lineWidth = 4; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = '#ffcf5a'; g.font = '800 76px ui-monospace,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText((lift.arrow || ' ') + ' ' + (lift.floor ? String(lift.floor) : 'G'), 128, 68); d.t.needsUpdate = true;
}
function buildLift(place) {
  if (lift.group) { scene.remove(lift.group); lift.group = null; }
  const P = PLACES[place]; if (!P.wing) return;
  const g = new THREE.Group(); g.scale.x = P.sg; lift.leaves = [];
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.copy(B(x, y, z)); m.rotation.y = ry; g.add(m); return m; };
  const X0 = 9.0, X1 = 14.6, Y0 = 8.35, Y1 = 12.05, H = 8.4;
  add(new THREE.PlaneGeometry(X1 - X0, Y1 - Y0), LIFTMAT.floor, (X0 + X1) / 2, (Y0 + Y1) / 2, 0.015).rotation.x = -Math.PI / 2;
  add(new THREE.PlaneGeometry(X1 - X0, Y1 - Y0), LIFTMAT.ceil, (X0 + X1) / 2, (Y0 + Y1) / 2, H).rotation.x = Math.PI / 2;
  add(new THREE.PlaneGeometry(X1 - X0, H), LIFTMAT.wall, (X0 + X1) / 2, Y0, H / 2);
  add(new THREE.PlaneGeometry(X1 - X0, H), LIFTMAT.wall, (X0 + X1) / 2, Y1, H / 2);
  add(new THREE.PlaneGeometry(Y1 - Y0, H), LIFTMAT.mirror, X1, (Y0 + Y1) / 2, H / 2, Math.PI / 2);
  add(new THREE.PlaneGeometry(Y1 - Y0, H - 7.68), LIFTMAT.wall, X0 + 0.04, (Y0 + Y1) / 2, (H + 7.68) / 2, Math.PI / 2);
  const em = new THREE.MeshStandardMaterial({ map: new THREE.TextureLoader().load('assets/emblem.png'), transparent: true, roughness: 0.4, metalness: 0.3 });
  em.map.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(1.5, 1.5), em, X1 - 0.03, (Y0 + Y1) / 2, 5.4, -Math.PI / 2);
  const rail = new THREE.CylinderGeometry(0.06, 0.06, Y1 - Y0 - 0.4, 12); rail.rotateX(Math.PI / 2);
  add(rail, LIFTMAT.gold, X1 - 0.25, (Y0 + Y1) / 2, 3.1);
  for (const yy of [Y0 + 0.25, Y1 - 0.25]) { const r2 = new THREE.CylinderGeometry(0.05, 0.05, X1 - X0 - 1.4, 12); r2.rotateZ(Math.PI / 2); add(r2, LIFTMAT.gold, (X0 + X1) / 2 + 0.6, yy, 3.1); }
  // floor display above the door (inside) and a button panel
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  lift.disp = { g: c.getContext('2d'), t }; lift.floor = P.floor; lift.arrow = ''; liftDisplay();
  add(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), X0 + 0.08, (Y0 + Y1) / 2, 8.03, Math.PI / 2);
  const bp = document.createElement('canvas'); bp.width = 128; bp.height = 320; const bg = bp.getContext('2d');
  bg.fillStyle = '#0b0f0c'; bg.fillRect(0, 0, 128, 320); bg.strokeStyle = '#e5b65a'; bg.lineWidth = 6; bg.strokeRect(3, 3, 122, 314);
  [['4', 38, 58], ['3', 90, 58], ['2', 38, 138], ['1', 90, 138], ['G', 64, 218]].forEach(([f, cx, cy]) => { bg.beginPath(); bg.arc(cx, cy, 22, 0, Math.PI * 2); bg.fillStyle = '#1d2a22'; bg.fill(); bg.strokeStyle = '#ffd27a'; bg.lineWidth = 4; bg.stroke(); bg.fillStyle = '#ffe3a0'; bg.font = '800 26px Inter,sans-serif'; bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.fillText(f, cx, cy + 2); });
  bg.fillStyle = '#e5b65a'; bg.font = '700 15px Inter,sans-serif'; bg.textAlign = 'center'; bg.fillText('3·4 HOSTEL', 64, 282);
  const bt = new THREE.CanvasTexture(bp); bt.colorSpace = THREE.SRGBColorSpace;
  add(new THREE.PlaneGeometry(0.55, 1.4), new THREE.MeshStandardMaterial({ map: bt, emissive: 0xffffff, emissiveMap: bt, emissiveIntensity: 0.6, roughness: 0.3 }), X0 + 0.9, Y1 - 0.03, 4.4, 0);
  // door leaves: the static door picture is split in two halves
  const mat = LIFTMAT.door || LIFTMAT.leaf;
  for (const [yc, u0] of [[11.075, 0], [9.325, 0.5]]) {
    const geo = new THREE.PlaneGeometry(1.75, 7.66); const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * 0.5, 1 - uv.getY(i));   // glTF textures are not flipped
    const m = add(geo, mat, X0 - 0.02, yc, 7.66 / 2, -Math.PI / 2); m.userData.y0 = yc; lift.leaves.push(m);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 7.66), LIFTMAT.wall);   // plain brushed metal on the car side
    back.rotation.y = Math.PI; back.position.z = -0.04; m.add(back);
  }
  if (P.floor === TOPF) {                             // the stairs up lead to the roof garden
    for (const xx of [-9.75, -6.65]) add(new THREE.CylinderGeometry(0.07, 0.09, 3.4, 12), LIFTMAT.gold, xx, 2.3, 1.7);
    const sc = document.createElement('canvas'); sc.width = 384; sc.height = 120; const sx = sc.getContext('2d');
    sx.fillStyle = '#0e4826'; sx.fillRect(0, 0, 384, 120); sx.strokeStyle = '#e5b65a'; sx.lineWidth = 6; sx.strokeRect(3, 3, 378, 114);
    sx.fillStyle = '#fbf0d6'; sx.font = '700 40px Georgia,serif'; sx.textAlign = 'center'; sx.fillText('▲ Roof Garden', 192, 54);
    sx.font = '600 22px Inter,sans-serif'; sx.fillStyle = '#f8dd98'; sx.fillText('walk up the stairs', 192, 92);
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; if (P.sg < 0) { st.wrapS = THREE.RepeatWrapping; st.repeat.x = -1; st.offset.x = 1; }
    add(new THREE.PlaneGeometry(2.6, 0.82), new THREE.MeshStandardMaterial({ map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.5, side: THREE.DoubleSide, roughness: 0.5 }), -8.2, 2.3, 3.75);
  }
  // hostel floors: the glass fronts of the two big rooms are frosted, for the residents' privacy
  if (HOSTEL(P.floor)) {
    const c2 = document.createElement('canvas'); c2.width = 1024; c2.height = 300; const x2 = c2.getContext('2d');
    const gr = x2.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, '#e9e6df'); gr.addColorStop(0.5, '#f6f4ef'); gr.addColorStop(1, '#e4e1d9');
    x2.fillStyle = gr; x2.fillRect(0, 0, 1024, 300);
    for (let i = 0; i < 1024; i += 6) { x2.fillStyle = i % 12 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.025)'; x2.fillRect(i, 0, 3, 300); }
    x2.fillStyle = '#0f5a32'; x2.fillRect(0, 108, 1024, 34); x2.fillStyle = '#d9b263'; x2.fillRect(0, 104, 1024, 4); x2.fillRect(0, 142, 1024, 4);
    x2.fillStyle = '#f6edd2'; x2.font = '700 17px Inter,sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) x2.fillText(HOSTEL_OF[P.wing].toUpperCase() + '  ·  RESIDENTS ONLY', 171 + i * 341, 126);
    const ft = new THREE.CanvasTexture(c2); ft.colorSpace = THREE.SRGBColorSpace; if (P.sg < 0) { ft.repeat.x = -1; ft.offset.x = 1; ft.wrapS = THREE.RepeatWrapping; }
    const fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.85, transparent: true, opacity: 0.96, side: THREE.DoubleSide });
    for (const [y0, y1] of [[17.5, 45.0], [64.0, 91.5]]) add(new THREE.PlaneGeometry(y1 - y0 - 0.3, 7.9), fm, 9.86, (y0 + y1) / 2, 4.1, -Math.PI / 2);
  }
  if (P.floor > 0) {
    const rooms = FLOOR_ROOMS[P.floor];
    for (const [slot, yc] of Object.entries(SIDE_Y)) {
      const c3 = document.createElement('canvas'); c3.width = 512; c3.height = 340; const x3 = c3.getContext('2d');
      const g3 = x3.createLinearGradient(0, 0, 0, 340); g3.addColorStop(0, '#e6e3dc'); g3.addColorStop(0.5, '#f5f3ee'); g3.addColorStop(1, '#e1ded6');
      x3.fillStyle = g3; x3.fillRect(0, 0, 512, 340);
      for (let i = 0; i < 512; i += 6) { x3.fillStyle = i % 12 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.025)'; x3.fillRect(i, 0, 3, 340); }
      x3.fillStyle = '#0f5a32'; x3.fillRect(0, 128, 512, 40); x3.fillStyle = '#d9b263'; x3.fillRect(0, 124, 512, 4); x3.fillRect(0, 168, 512, 4);
      x3.fillStyle = '#f6edd2'; x3.font = '700 22px Inter,sans-serif'; x3.textAlign = 'center'; x3.textBaseline = 'middle';
      x3.fillText(rooms[slot].toUpperCase(), 128, 148); x3.fillText(rooms[slot].toUpperCase(), 384, 148);
      const t3 = new THREE.CanvasTexture(c3); t3.colorSpace = THREE.SRGBColorSpace; if (P.sg < 0) { t3.repeat.x = -1; t3.offset.x = 1; t3.wrapS = THREE.RepeatWrapping; }
      const m3 = new THREE.MeshStandardMaterial({ map: t3, roughness: 0.85, transparent: true, opacity: 0.96, side: THREE.DoubleSide });
      add(new THREE.PlaneGeometry(11.7, 7.9), m3, -9.86, yc, 4.1, Math.PI / 2);
    }
  }
  // upper floors: a lit "stairs down" sign on the stairwell wall
  if (P.floor > 0) {
    const sc = document.createElement('canvas'); sc.width = 320; sc.height = 110; const sx = sc.getContext('2d');
    sx.fillStyle = '#0e4826'; sx.fillRect(0, 0, 320, 110); sx.strokeStyle = '#e5b65a'; sx.lineWidth = 6; sx.strokeRect(3, 3, 314, 104);
    sx.fillStyle = '#fbf0d6'; sx.font = '700 34px Georgia,serif'; sx.textAlign = 'center'; sx.fillText('▼ Stairs down', 160, 50);
    sx.font = '600 20px Inter,sans-serif'; sx.fillStyle = '#f8dd98'; sx.fillText('to the ' + ORDN[P.floor - 1] + ' floor', 160, 84);
    const st = new THREE.CanvasTexture(sc); st.colorSpace = THREE.SRGBColorSpace; if (P.sg < 0) { st.wrapS = THREE.RepeatWrapping; st.repeat.x = -1; st.offset.x = 1; }
    const sm = new THREE.MeshStandardMaterial({ map: st, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.5, side: THREE.DoubleSide, roughness: 0.5 });
    add(new THREE.PlaneGeometry(2.6, 0.9), sm, -8.2, 17.66, 6.6, Math.PI);
  }
  lift.open = lift.target = 0; scene.add(g); lift.group = g;
}

// ------------------------------------------------------------------ Phase 15: kids' play zone + cricket nets
// Built in the browser on the two lawns inside the main gate (real campus coordinates, after the CM mapping):
// the west lawn gets a play zone for the little ones (swings, slide tower, see-saw, merry-go-round, spring riders,
// sandpit, benches for parents) on a soft rubber floor; the east lawn gets two cricket practice nets.
const PLAY = { x0: -112, x1: -6, y0: -345, y1: -325 }, NETS = { x0: 129, x1: 183, y0: -345, y1: -325 };
let playGroup = null;
function playMats() {
  const M = roofMats();
  if (M.rubber) return M;
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const rubber = cv(512, 128, (g, w, h) => {
    g.fillStyle = '#2f8a4a'; g.fillRect(0, 0, w, h);
    const blob = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2); g.fill(); };
    blob(70, 64, 40, '#2c6fb0'); blob(205, 70, 34, '#e08a2a'); blob(330, 58, 44, '#2c6fb0'); blob(450, 66, 32, '#e0c23a');
    for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });
  const net = cv(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(20,20,20,.85)'; g.lineWidth = 2;
    for (let i = 0; i <= w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
  net.wrapS = net.wrapT = THREE.RepeatWrapping;
  const turf = cv(256, 256, (g, w, h) => { g.fillStyle = '#2b6e33'; g.fillRect(0, 0, w, h); for (let k = 0; k < 6000; k++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(20,60,20,.4)' : 'rgba(90,150,70,.35)'; g.fillRect(Math.random() * w, Math.random() * h, 1, 3); } });
  turf.wrapS = turf.wrapT = THREE.RepeatWrapping;
  Object.assign(M, {
    rubber: new THREE.MeshStandardMaterial({ map: rubber, roughness: 0.95 }),
    turf: new THREE.MeshStandardMaterial({ map: turf, roughness: 0.95 }),
    net: new THREE.MeshStandardMaterial({ map: net, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xe2c98f, roughness: 1 }),
    red: new THREE.MeshStandardMaterial({ color: 0xd8432f, roughness: 0.4 }),
    yellow: new THREE.MeshStandardMaterial({ color: 0xf0c23a, roughness: 0.4 }),
    blue: new THREE.MeshStandardMaterial({ color: 0x2f74c0, roughness: 0.4 }),
    orange: new THREE.MeshStandardMaterial({ color: 0xe8862a, roughness: 0.4 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: 0.3, metalness: 0.9 }),
    chalk: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
  });
  return M;
}
function buildPlay(place) {
  if (playGroup) { scene.remove(playGroup); playGroup.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); playGroup = null; }
  if (place !== 'campus') return;
  const M = playMats(), g = new THREE.Group(); playGroup = g; const Z = 0.05;
  const box = (mat, x0, x1, y0, y1, z0, z1, sh = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), mat);
    m.position.copy(B((x0 + x1) / 2, (y0 + y1) / 2, Z + (z0 + z1) / 2)); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };
  const cyl = (mat, x, y, z0, z1, r0, r1 = r0, n = 14) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1 - z0, n), mat);
    m.position.copy(B(x, y, Z + (z0 + z1) / 2)); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const rod = (mat, a, b, r = 0.12) => {               // a, b = [x, y, z] plan points
    const A = B(a[0], a[1], Z + a[2]), C = B(b[0], b[1], Z + b[2]), d = C.clone().sub(A);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat); m.position.copy(A).add(C).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; g.add(m); return m; };
  const flat = (mat, x0, x1, y0, y1, z, rx = 1, ry = 1) => { const geo = new THREE.PlaneGeometry(x1 - x0, y1 - y0); const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
    const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.copy(B((x0 + x1) / 2, (y0 + y1) / 2, Z + z)); m.receiveShadow = true; g.add(m); return m; };
  const sign = (title, sub, x, y, face) => {           // face +1: readable from +y (the field side)
    for (const dx of [-3.4, 3.4]) cyl(M.green, x + dx, y, 0, 6.4, 0.18);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.6), roofSign(title, sub)); s.position.copy(B(x, y + face * 0.12, Z + 5.0)); s.rotation.y = face > 0 ? Math.PI : 0; g.add(s);
    box(M.green, x - 3.95, x + 3.95, y - 0.1, y + 0.1, 3.55, 6.45); };

  // ---------------- kids' play zone
  const { x0, x1, y0, y1 } = PLAY;
  flat(M.rubber, x0, x1, y0, y1, 0.14, 1, 1);
  for (const [a, b, c, d] of [[x0 - 0.4, x1 + 0.4, y0 - 0.4, y0], [x0 - 0.4, x1 + 0.4, y1, y1 + 0.4], [x0 - 0.4, x0, y0, y1], [x1, x1 + 0.4, y0, y1]]) box(M.white, a, b, c, d, 0, 0.45);
  sign("Kids' Play Zone", 'Play  ·  Laugh  ·  Grow', -58, y1 + 1.2, 1);
  // swings: two A-frames and a top bar, three swings
  const sw = [-107, -89], syc = -335;
  for (const x of sw) { rod(M.blue, [x, syc - 4.5, 0], [x, syc, 9.2], 0.22); rod(M.blue, [x, syc + 4.5, 0], [x, syc, 9.2], 0.22); }
  rod(M.yellow, [sw[0], syc, 9.2], [sw[1], syc, 9.2], 0.25);
  for (const [k, x] of [-103, -98, -93].entries()) {
    for (const dx of [-0.8, 0.8]) rod(M.steel, [x + dx, syc, 9.1], [x + dx, syc, 2.0], 0.05);
    box([M.red, M.orange, M.green][k], x - 1.0, x + 1.0, syc - 0.6, syc + 0.6, 1.8, 2.05);
  }
  // slide tower: platform, roof, ladder and a slide down to +x
  const tx = -79, ty = -337;
  for (const [dx, dy] of [[-2.5, -2.5], [2.5, -2.5], [-2.5, 2.5], [2.5, 2.5]]) cyl(M.yellow, tx + dx, ty + dy, 0, 10, 0.22);
  box(M.wood, tx - 2.7, tx + 2.7, ty - 2.7, ty + 2.7, 5.0, 5.35);
  for (const s of [-1, 1]) box(M.green, tx - 2.7, tx + 2.7, ty + s * 2.6 - 0.08, ty + s * 2.6 + 0.08, 5.35, 7.4);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.2, 3.2, 4), M.red); roof.position.copy(B(tx, ty, Z + 11.6)); roof.rotation.y = Math.PI / 4; roof.castShadow = true; g.add(roof);
  for (const s of [-1, 1]) rod(M.blue, [tx - 6.2, ty + s * 1.1, 0], [tx - 2.7, ty + s * 1.1, 5.2], 0.14);       // ladder rails
  for (let k = 1; k <= 6; k++) { const t = k / 7; rod(M.blue, [tx - 6.2 + 3.5 * t, ty - 1.1, 5.2 * t], [tx - 6.2 + 3.5 * t, ty + 1.1, 5.2 * t], 0.09); }
  {
    const L = 12.5, H = 4.9, ang = Math.atan2(H, L - 1.5);
    const sl = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(L - 1.5, H), 0.25, 2.4), M.orange);
    sl.position.copy(B(tx + 2.7 + (L - 1.5) / 2, ty, Z + 0.4 + H / 2)); sl.rotation.z = -ang; sl.castShadow = true; g.add(sl);
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(L - 1.5, H), 0.9, 0.2), M.orange); w.position.copy(B(tx + 2.7 + (L - 1.5) / 2, ty + s * 1.25, Z + 0.85 + H / 2)); w.rotation.z = -ang; w.castShadow = true; g.add(w); }
    box(M.orange, tx + 2.7 + L - 1.5, tx + 2.7 + L, ty - 1.2, ty + 1.2, 0, 0.45);
  }
  // see-saw
  const qx = -55, qy = -336;
  box(M.blue, qx - 0.6, qx + 0.6, qy - 0.8, qy + 0.8, 0, 1.6);
  { const pl = new THREE.Mesh(new THREE.BoxGeometry(12, 0.3, 1.1), M.yellow); pl.position.copy(B(qx, qy, Z + 1.75)); pl.rotation.z = 0.12; pl.castShadow = true; g.add(pl);
    for (const s of [-1, 1]) { const hx = qx + s * 4.6, hz = 1.75 - s * 0.12 * 4.6; rod(M.red, [hx, qy - 0.45, hz], [hx, qy - 0.45, hz + 1.6], 0.08); rod(M.red, [hx, qy + 0.45, hz], [hx, qy + 0.45, hz + 1.6], 0.08); rod(M.red, [hx, qy - 0.45, hz + 1.6], [hx, qy + 0.45, hz + 1.6], 0.08); } }
  // merry-go-round
  const mx = -40, my = -335;
  cyl(M.steel, mx, my, 0, 0.8, 0.5); cyl(M.blue, mx, my, 0.8, 1.15, 3.6, 3.6, 28);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; rod(M.yellow, [mx + 0.3 * Math.cos(a), my + 0.3 * Math.sin(a), 1.15], [mx + 3.1 * Math.cos(a), my + 3.1 * Math.sin(a), 3.0], 0.09);
    rod(M.yellow, [mx + 3.1 * Math.cos(a), my + 3.1 * Math.sin(a), 1.15], [mx + 3.1 * Math.cos(a), my + 3.1 * Math.sin(a), 3.0], 0.09); }
  cyl(M.red, mx, my, 1.15, 3.4, 0.25);
  // spring riders
  for (const [x, y, mat] of [[-29, -330, M.red], [-29, -340, M.green]]) { cyl(M.steel, x, y, 0, 1.4, 0.25, 0.25, 10);
    const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), mat); b.scale.set(1.3, 0.8, 0.7); b.position.copy(B(x, y, Z + 2.1)); b.castShadow = true; g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat); h.position.copy(B(x + 1.2, y, Z + 3.0)); g.add(h); rod(M.yellow, [x + 0.9, y - 0.6, 2.8], [x + 0.9, y + 0.6, 2.8], 0.07); }
  // sandpit with a kerb
  box(M.white, -22.4, -9.6, -344.4, -343.8, 0, 0.9); box(M.white, -22.4, -9.6, -337.6, -337.0, 0, 0.9); box(M.white, -22.4, -21.8, -344.4, -337.0, 0, 0.9); box(M.white, -10.2, -9.6, -344.4, -337.0, 0, 0.9);
  box(M.sand, -21.8, -10.2, -343.8, -337.6, 0, 0.6);
  for (const [x, y, mat] of [[-18, -341, M.red], [-13.5, -339.5, M.blue]]) cyl(mat, x, y, 0.6, 1.3, 0.45, 0.6, 12);
  // benches for parents, facing the play zone
  for (const x of [-20, -12]) { box(M.wood, x - 2.4, x + 2.4, -327.6, -326.2, 1.4, 1.6); box(M.wood, x - 2.4, x + 2.4, -326.3, -326.1, 1.6, 3.2);
    for (const dx of [-2.0, 2.0]) box(M.planter, x + dx - 0.12, x + dx + 0.12, -327.5, -326.3, 0, 1.4); }

  // ---------------- cricket practice nets: two lanes, batting end at +x
  const N = NETS, lanes = [-330, -340];
  for (const ly of lanes) {
    flat(M.turf, N.x0, N.x1, ly - 4.2, ly + 4.2, 0.12, 8, 1);
    for (const cx of [N.x0 + 8, N.x1 - 6]) { box(M.chalk, cx - 0.12, cx + 0.12, ly - 3.0, ly + 3.0, 0.12, 0.16, false);
      for (const dy of [-0.35, 0, 0.35]) cyl(M.chalk, cx + (cx > 160 ? 1.2 : -1.2), ly + dy, 0, 2.35, 0.06, 0.06, 8);
      box(M.wood, cx + (cx > 160 ? 1.1 : -1.3), cx + (cx > 160 ? 1.3 : -1.1), ly - 0.45, ly + 0.45, 2.35, 2.45); }
  }
  for (const y of [N.y0, (N.y0 + N.y1) / 2, N.y1]) for (let x = N.x0; x <= N.x1 + 0.1; x += 13.5) cyl(M.steel, x, y, 0, 12, 0.14);
  for (let x = N.x0; x <= N.x1 + 0.1; x += 13.5) rod(M.steel, [x, N.y0, 12], [x, N.y1, 12], 0.1);
  const netWall = (xa, xb, ya, yb) => { const len = Math.hypot(xb - xa, yb - ya), m = new THREE.Mesh(new THREE.PlaneGeometry(len, 12), M.net);
    const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 4, uv.getY(i) * 3);
    m.position.copy(B((xa + xb) / 2, (ya + yb) / 2, Z + 6)); m.rotation.y = Math.atan2(-(yb - ya), xb - xa); g.add(m); };
  for (const y of [N.y0, (N.y0 + N.y1) / 2, N.y1]) netWall(N.x0, N.x1, y, y);
  netWall(N.x1, N.x1, N.y0, N.y1);
  { const r = new THREE.Mesh(new THREE.PlaneGeometry(N.x1 - N.x0, N.y1 - N.y0), M.net); const uv = r.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (N.x1 - N.x0) / 4, uv.getY(i) * (N.y1 - N.y0) / 4);
    r.rotation.x = -Math.PI / 2; r.position.copy(B((N.x0 + N.x1) / 2, (N.y0 + N.y1) / 2, Z + 12)); g.add(r); }
  sign('Cricket Nets', 'Practice  ·  Teamwork', (N.x0 + N.x1) / 2, N.y1 + 1.2, 1);
  // a kit box by the batting end
  box(M.blue, N.x1 + 1.6, N.x1 + 5.2, -333.2, -328.8, 0, 1.6); box(M.wood, N.x1 + 1.4, N.x1 + 5.4, -333.4, -328.6, 1.6, 1.75);
  scene.add(g);
}

// ------------------------------------------------------------------ Phase 11: roof garden on top of each wing
// Built in the browser on top of the campus model's roof (62 ft): glass railings, a stair house, a timber deck with
// benches, planters, a pergola, a lawn with trees and garden lamps. Wing A's garden is Wing B's mirrored.
let roofGroup = null;
const ROOFMAT = {};
function roofMats() {
  if (ROOFMAT.white) return ROOFMAT;
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const rnd = (() => { let a = 777; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  const deck = cv(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { const v = 120 + rnd() * 30; g.fillStyle = `rgb(${v + 40},${v - 5},${v - 50})`; g.fillRect(0, i * 32, w, 30); g.fillStyle = 'rgba(40,20,5,.55)'; g.fillRect(0, i * 32 + 30, w, 2);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(60,30,10,${0.05 + rnd() * 0.08})`; g.fillRect(rnd() * w, i * 32 + rnd() * 28, 20 + rnd() * 60, 1); } } });
  const grass = cv(256, 256, (g, w, h) => { g.fillStyle = '#3d7d2c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 9000; k++) { const v = rnd(); g.fillStyle = v < 0.5 ? 'rgba(30,80,20,.5)' : v < 0.85 ? 'rgba(90,150,55,.45)' : 'rgba(150,190,80,.35)'; g.fillRect(rnd() * w, rnd() * h, 1.2, 3); } });
  const tile = cv(256, 256, (g, w, h) => { g.fillStyle = '#cfc6b6'; g.fillRect(0, 0, w, h); for (let k = 0; k < 2000; k++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '90,80,60'},.06)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.strokeStyle = 'rgba(120,110,95,.6)'; g.lineWidth = 2; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
  Object.assign(ROOFMAT, {
    white: new THREE.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.6 }),
    green: new THREE.MeshStandardMaterial({ color: 0x0f5a32, roughness: 0.45 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe5b65a, roughness: 0.3, metalness: 1 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xcfe9e2, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }),
    wood: new THREE.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.55 }),
    deck: new THREE.MeshStandardMaterial({ map: deck, roughness: 0.7 }),
    grass: new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95 }),
    tile: new THREE.MeshStandardMaterial({ map: tile, roughness: 0.8 }),
    planter: new THREE.MeshStandardMaterial({ color: 0x2b2f2c, roughness: 0.5, metalness: 0.2 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x2f7a2a, roughness: 0.8 }),
    leaf2: new THREE.MeshStandardMaterial({ color: 0x4f9a35, roughness: 0.8 }),
    bloom: new THREE.MeshStandardMaterial({ color: 0xf2c94c, roughness: 0.7 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.9 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffd58a, emissiveIntensity: 2.2 }),
    cushion: new THREE.MeshStandardMaterial({ color: 0x1d6b3f, roughness: 0.9 }),
  });
  return ROOFMAT;
}
function roofSign(title, sub) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 220; const g = c.getContext('2d');
  g.fillStyle = '#0e4826'; g.fillRect(0, 0, 640, 220); g.strokeStyle = '#e5b65a'; g.lineWidth = 10; g.strokeRect(5, 5, 630, 210);
  g.fillStyle = '#fbf0d6'; g.font = '700 64px Georgia,serif'; g.textAlign = 'center'; g.fillText(title, 320, 100);
  g.fillStyle = '#f2d38c'; g.font = '600 30px Inter,sans-serif'; g.fillText(sub, 320, 160);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.5 });
}
function buildRoof(place) {
  if (roofGroup) { scene.remove(roofGroup); roofGroup.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); roofGroup = null; }
  const P = PLACES[place]; if (!P || !P.roofOf) return;
  const W = P.roofOf, Z = ROOF_Z, M = roofMats(), X = (x) => RX(W, x);
  const g = new THREE.Group(); roofGroup = g;
  const box = (mat, x0, x1, y0, y1, z0, z1, sh = true) => {      // plan box (x, y, height) in Wing B coordinates
    const a = X(x0), b = X(x1), m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(b - a), z1 - z0, y1 - y0), mat);
    m.position.copy(B((a + b) / 2, (y0 + y1) / 2, Z + (z0 + z1) / 2)); m.castShadow = sh; m.receiveShadow = true; g.add(m); return m; };
  const cyl = (mat, x, y, z0, z1, r0, r1 = r0, n = 14) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1 - z0, n), mat); m.position.copy(B(X(x), y, Z + (z0 + z1) / 2)); m.castShadow = true; g.add(m); return m; };
  const floorQuad = (mat, x0, x1, y0, y1, z, rep) => { const a = Math.min(X(x0), X(x1)), b = Math.max(X(x0), X(x1));
    const geo = new THREE.PlaneGeometry(b - a, y1 - y0); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (b - a) / rep, uv.getY(i) * (y1 - y0) / rep);
    const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.copy(B((a + b) / 2, (y0 + y1) / 2, Z + z)); m.receiveShadow = true; g.add(m); return m; };
  const leaves = []; const bush = (x, y, z, r, alt) => leaves.push([X(x), y, Z + z, r, alt]);
  // paving of the garden zone, the timber deck and the lawn
  floorQuad(M.tile, -53, 11, 11.2, 79.8, 0.06, 6);
  floorQuad(M.deck, -52, -32, 14.5, 28.5, 0.1, 4); box(M.wood, -52, -32, 14.4, 14.6, 0, 0.12); box(M.wood, -52, -32, 28.4, 28.6, 0, 0.12);
  floorQuad(M.grass, -12.5, 6.5, 42, 72, 0.14, 5);
  for (const [x0, x1, y0, y1] of [[-14.5, -12.5, 42, 72], [6.5, 8.5, 42, 72], [-14.5, 8.5, 40.6, 42], [-14.5, 8.5, 72, 73.4]]) box(M.white, x0, x1, y0, y1, 0, 0.9);
  // glass railings with a gold handrail on the roof edges
  const rail = (x0, x1, y0, y1) => { box(M.glass, x0, x1, y0, y1, 0.3, 3.4, false); box(M.gold, x0, x1, y0 - 0.06, y1 + 0.06, 3.4, 3.55); box(M.white, x0, x1, y0 - 0.15, y1 + 0.15, 0, 0.3); };
  rail(-78, 46, 10.9, 11.05); rail(-78, 46, 80.0, 80.15); rail(45.7, 45.85, 11, 80);
  for (let x = -78; x <= 46; x += 6) { box(M.white, x - 0.1, x + 0.1, 10.85, 11.1, 0, 3.4); box(M.white, x - 0.1, x + 0.1, 79.95, 80.2, 0, 3.4); }
  // the stair house you come up through
  box(M.white, -30, -20, 30, 40, 0, 9.6); box(M.green, -30.4, -19.6, 29.6, 40.4, 9.6, 10.3); box(M.gold, -30.45, -19.55, 29.55, 40.45, 10.3, 10.42);
  box(M.green, -27.1, -22.9, 29.9, 30.0, 0, 7.6); box(M.gold, -27.3, -22.7, 29.85, 29.95, 7.6, 7.85); box(M.gold, -25.15, -24.85, 29.8, 29.9, 2.4, 4.6);
  const sm = roofSign('ILMA Roof Garden', W === 'B' ? 'Academic Wing B  ·  62 ft' : 'Academic Wing A  ·  62 ft');
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.2), sm); sp.position.copy(B(X(-25), 29.85, Z + 8.7)); g.add(sp);
  for (const x of [-31.5, -18.5]) { cyl(M.planter, x, 29, 0, 2.2, 0.75, 0.9, 18); bush(x, 29, 3.4, 1.2); bush(x, 29, 4.6, 0.8, 1); }
  // front planters along the parapet (the best view: the sports ground and the main gate)
  for (let x = -52; x < 8; x += 6.2) { box(M.planter, x, x + 5.6, 11.4, 13.6, 0, 2.0); box(M.soil, x + 0.15, x + 5.45, 11.55, 13.45, 1.9, 1.95, false);
    for (let k = 0; k < 4; k++) bush(x + 0.8 + k * 1.35, 12.5, 2.3, 0.75 + (k % 2) * 0.15, k % 3 === 0); }
  // deck benches facing the view
  for (const x of [-49, -42, -35]) { box(M.wood, x - 2.2, x + 2.2, 17.2, 18.8, 1.4, 1.6); box(M.cushion, x - 2.1, x + 2.1, 17.3, 18.7, 1.6, 1.8);
    box(M.wood, x - 2.2, x + 2.2, 18.6, 18.8, 1.6, 3.2); for (const dx of [-1.9, 1.9]) box(M.planter, x + dx - 0.12, x + dx + 0.12, 17.3, 18.7, 0, 1.4); }
  // pergola with benches and a table
  for (const [x, y] of [[-50, 44], [-36, 44], [-50, 58], [-36, 58]]) box(M.wood, x - 0.35, x + 0.35, y - 0.35, y + 0.35, 0, 9);
  for (const y of [44, 58]) box(M.wood, -51, -35, y - 0.25, y + 0.25, 9, 9.6);
  for (let x = -50.5; x <= -35.5; x += 1.5) box(M.wood, x - 0.12, x + 0.12, 43, 59, 9.6, 10.0);
  for (const y of [44, 58]) { box(M.wood, -49.4, -36.6, y - 0.5 + (y > 50 ? 0 : 0), y + 0.5, 1.4, 1.6); box(M.cushion, -49.3, -36.7, y - 0.45, y + 0.45, 1.6, 1.8); }
  box(M.wood, -45, -41, 49.5, 52.5, 2.4, 2.6); box(M.planter, -43.2, -42.8, 50.8, 51.2, 0, 2.4);
  for (const [x, y] of [[-50, 44], [-36, 58]]) for (let k = 0; k < 5; k++) bush(x + (k % 2 ? 0.6 : -0.4), y, 1.5 + k * 1.6, 0.6, true);  // creeper on the posts
  // lawn: four small trees in round planters, flower bushes along the edge
  for (const [x, y] of [[-8, 48], [2, 48], [-8, 66], [2, 66]]) {
    cyl(M.white, x, y, 0, 1.6, 1.4, 1.5, 22); cyl(M.soil, x, y, 1.55, 1.62, 1.3, 1.3, 22); cyl(M.trunk, x, y, 1.6, 6.5, 0.22, 0.16, 8);
    bush(x, y, 7.4, 1.8); bush(x + 0.9, y + 0.4, 8.2, 1.3); bush(x - 0.8, y - 0.5, 8.4, 1.2, true); bush(x, y, 9.2, 1.0);
  }
  for (let y = 43; y < 72; y += 2.4) { bush(-11.6, y, 0.9, 0.55, y % 4.8 < 2.4); bush(5.6, y, 0.9, 0.55, y % 4.8 >= 2.4); }
  const sg2 = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.6), roofSign('Roof Garden', 'Plant  ·  Grow  ·  Give thanks'));
  sg2.position.copy(B(X(-3), 40.4, Z + 2.2)); g.add(sg2); box(M.white, -5.4, -0.6, 40.45, 40.6, 0, 1.4);
  // garden lamps
  for (const [x, y] of [[-53, 30], [-53, 62], [-16, 30], [-16, 76], [10, 30], [10, 76], [-34, 76]]) {
    cyl(M.planter, x, y, 0, 7.5, 0.12, 0.09, 10); const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), M.lamp); l.position.copy(B(X(x), y, Z + 7.9)); g.add(l);
  }
  // all the leaves: one instanced mesh per colour
  const geo = new THREE.IcosahedronGeometry(1, 1);
  for (const [mat, alt] of [[M.leaf, false], [M.leaf2, true]]) {
    const list = leaves.filter((q) => !!q[4] === alt); if (!list.length) continue;
    const im = new THREE.InstancedMesh(geo, mat, list.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    list.forEach(([x, y, z, r], i) => { sc.set(r, r * 0.8, r); q.setFromEuler(new THREE.Euler(0, (x * 7 + y * 3) % 6.28, 0)); m4.compose(B(x, y, z), q, sc); im.setMatrixAt(i, m4); });
    im.castShadow = true; im.receiveShadow = true; g.add(im);
  }
  // a few yellow flowers in the front planters
  const fl = leaves.filter((q) => q[1] < 14).slice(0, 40);
  const fim = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 6), M.bloom, fl.length); const m5 = new THREE.Matrix4();
  fl.forEach(([x, y, z, r], i) => { m5.makeTranslation(...B(x + 0.3, y - 0.4, z + r * 0.6).toArray()); fim.setMatrixAt(i, m5); }); g.add(fim);
  scene.add(g);
}
function updateLift(dt) {
  if (!lift.group) return;
  lift.open += Math.sign(lift.target - lift.open) * Math.min(Math.abs(lift.target - lift.open), dt / 1.1);
  const e = lift.open * lift.open * (3 - 2 * lift.open);
  lift.leaves.forEach((m, i) => { m.position.z = -(m.userData.y0 + (i ? -1 : 1) * e * 1.66); });
}
const liftUI = $('#liftUI');
function openLift() {
  const P = PLACES[player.place]; if (!P.wing || lift.ride) return;
  stopAuto(); if (document.pointerLockElement) document.exitPointerLock();
  liftUI.querySelector('h3').textContent = 'Lift · Wing ' + P.wing;
  liftUI.querySelector('output').textContent = P.floor ? P.floor : 'G';
  liftUI.querySelectorAll('[data-fl]').forEach((b) => { const f = +b.dataset.fl; b.disabled = f === P.floor; b.classList.toggle('here', f === P.floor); });
  liftUI.hidden = false; sfx.event('click');
}
function closeLift() { liftUI.hidden = true; }
liftUI.querySelectorAll('[data-fl]').forEach((b) => { b.onclick = () => rideLift(+b.dataset.fl); });
$('#liftX').onclick = closeLift;
const tween = (ms, fn) => new Promise((res) => { const t0 = performance.now(); const st = () => { const u = Math.min(1, (performance.now() - t0) / ms); fn(u); if (u < 1) requestAnimationFrame(st); else res(); }; st(); });
async function walkTo(px, py, yaw, ms) {
  const sx = player.pos.x, sz = player.pos.z, tx = px, tz = -py, y0 = player.yaw;
  await tween(ms, (u) => { const e = u * u * (3 - 2 * u); player.pos.x = sx + (tx - sx) * e; player.pos.z = sz + (tz - sz) * e; player.yaw = angLerp(y0, yaw, Math.min(1, u * 2.2)); player.moving = u < 0.95 ? 4 : 0; });
  player.moving = 0;
}
async function rideLift(F) {
  const P = PLACES[player.place]; if (!P.wing || lift.ride || F === P.floor) return;
  closeLift(); stopAuto(); lift.ride = true; entering = { lift: true }; const sg = P.sg, from = P.floor, W = P.wing;
  const hud = $('#liftHud'), out = hud.querySelector('b');
  sfx.event('ding'); await wait(450); lift.target = 1; sfx.door('slide'); await wait(1000);
  await walkTo(sg * 12.2, 10.2, -sg * Math.PI / 2, 1500);          // step in
  await walkTo(sg * 12.2, 10.2, sg * Math.PI / 2, 700);            // turn to face the doors
  lift.target = 0; sfx.door('slide'); await wait(1150);
  lift.arrow = F > from ? '▲' : '▼'; liftDisplay(); hud.hidden = false; sfx.event('lift');
  const show = (f) => { lift.floor = f; liftDisplay(); out.textContent = lift.arrow + ' ' + (f ? f : 'G'); };
  show(from);
  for (let f = from; f !== F;) { await wait(1300); f += F > from ? 1 : -1; show(f); }
  await go(FLOORS[W][F], { at: { p: [sg * 12.2, 10.2], yaw: sg * Math.PI / 2 }, silent: true });
  lift.arrow = ''; show(F); await wait(350); sfx.event('ding'); await wait(500);
  hud.hidden = true; lift.target = 1; sfx.door('slide'); await wait(1050);
  await walkTo(sg * 6.6, 10.2, sg * Math.PI / 2, 1500);            // step out
  lift.ride = false; entering = null; await wait(600); lift.target = 0;
  say(NAMES[FLOORS[W][F]], INTRO[FLOORS[W][F]] ? INTRO[FLOORS[W][F]][1] : '', 5000);
}

// ------------------------------------------------------------------ Phase 10 (94): info points
// A gold "i" marker stands at each sight of the guided tour; click or tap it for a card about that place.
const hotGroup = new THREE.Group(); scene.add(hotGroup); let hotspots = [];
const HOTTEX = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.fillStyle = 'rgba(4,20,12,.55)'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
  const gr = g.createLinearGradient(0, 10, 0, 118); gr.addColorStop(0, '#fbe3a3'); gr.addColorStop(0.5, '#e5b65a'); gr.addColorStop(1, '#b98a2f');
  g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 50, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff6dc'; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#1b1404'; g.font = '800 64px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('i', 64, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const HOTMAT = new THREE.SpriteMaterial({ map: HOTTEX, sizeAttenuation: false, depthWrite: false, transparent: true });
// Phase 23: every ⓘ object (the bunk beds, the mihrab, the football ground …) can be sponsored on its own. A slowly
// turning hologram ring marks it; once it has verified gifts a floating label shows what it has raised.
const RINGTEX = glowTex((g) => {
  g.translate(64, 64); g.strokeStyle = 'rgba(120,230,255,0.95)'; g.lineWidth = 3.2; g.shadowColor = '#6fe3ff'; g.shadowBlur = 8;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(0, 0, 52, i * Math.PI / 3 + 0.12, (i + 1) * Math.PI / 3 - 0.12); g.stroke(); }
  g.strokeStyle = 'rgba(253,226,150,0.9)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 60, 0, Math.PI * 2); g.stroke();
});
const RINGMAT = new THREE.SpriteMaterial({ map: RINGTEX, sizeAttenuation: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, opacity: 0.85 });
const objKey = (t) => String(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
function objLabel(h, it) {
  if (h.lab) { hotGroup.remove(h.lab); h.lab.material.map.dispose(); h.lab.material.dispose(); h.lab = null; }
  if (!it) return;
  const c = document.createElement('canvas'); c.width = 320; c.height = 84; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 320, 0); gr.addColorStop(0, 'rgba(10,40,70,0.88)'); gr.addColorStop(1, 'rgba(12,50,36,0.88)');
  g.fillStyle = gr; g.beginPath(); g.roundRect(4, 4, 312, 76, 38); g.fill();
  g.strokeStyle = 'rgba(120,230,255,0.9)'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#fde296'; g.font = '700 30px Inter, sans-serif'; g.textAlign = 'center';
  g.fillText('🧱 ₹' + Math.round(it.total).toLocaleString('en-IN'), 160, 40);
  g.fillStyle = '#bff3ff'; g.font = '500 20px Inter, sans-serif'; g.fillText(it.gifts + (it.gifts === 1 ? ' donor' : ' donors'), 160, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, sizeAttenuation: false, depthWrite: false, transparent: true }));
  sp.center.set(0.5, -0.75); sp.position.copy(h.sp.position); sp.renderOrder = 6; hotGroup.add(sp); h.lab = sp;
}
function objLabels(g) { for (const h of hotspots) objLabel(h, g && g.items ? g.items[h.key] : null); }
function buildHotspots(place) {
  for (const h of hotspots) { hotGroup.remove(h.sp); hotGroup.remove(h.ring); objLabel(h, null); } hotspots = [];
  const camp = place === 'campus', seen = new Set();
  for (const st of TOUR[place] || []) {
    if (!st.t || !st.look || st.go || st.end || seen.has(st.t)) continue; seen.add(st.t);
    const L = B(st.look[0], st.look[1], st.look[2] ?? 5), Pp = B(st.p[0], st.p[1], st.look[2] ?? 5);
    const dir = Pp.clone().sub(L); const len = dir.length(); const pull = Math.min(len * 0.5, camp ? 10 : 2);
    if (len > 0.01) L.addScaledVector(dir.normalize(), pull);
    if (!camp && !PLACES[place].base) L.y = Math.min(L.y, 7.5);
    L.y += PLACES[place].base || 0;
    const sp = new THREE.Sprite(HOTMAT); sp.position.copy(L); sp.scale.set(0.045, 0.045, 1); sp.renderOrder = 5;
    const ring = new THREE.Sprite(RINGMAT); ring.position.copy(L); ring.renderOrder = 4;
    hotGroup.add(sp, ring); hotspots.push({ sp, ring, t: st.t, d: st.d, key: objKey(st.t), mp: [L.x, -L.z] });
  }
}
function updateHotspots(t) {
  const camp = player.place === 'campus', R = camp ? 260 : player.place === 'mosque' ? 140 : 45;
  const show = !photo.on && !(auto && auto.drone) && !drone.on;
  for (let i = 0; i < hotspots.length; i++) {
    const h = hotspots[i]; const d = Math.hypot(h.sp.position.x - player.pos.x, h.sp.position.z - player.pos.z);
    h.sp.visible = show && d < R && d > (camp ? 6 : 1.2);
    const k = (isTouch ? 0.06 : 0.042) * (1 + Math.sin(t * 2.4 + i) * 0.07); h.sp.scale.set(k, k, 1);
    h.ring.visible = h.sp.visible; const rk = k * (1.75 + Math.sin(t * 1.3 + i) * 0.08); h.ring.scale.set(rk, rk, 1);
    if (h.lab) { h.lab.visible = h.sp.visible && d < (camp ? 120 : 30); const lk = isTouch ? 0.13 : 0.1; h.lab.scale.set(lk, lk * 84 / 320, 1); }
  }
  RINGMAT.rotation = t * 0.35;
}
const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
function pickHot(cx, cy) {
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const vis = hotspots.filter((h) => h.sp.visible).map((h) => h.sp); if (!vis.length) return false;
  const hit = ray.intersectObjects(vis, false)[0]; if (!hit) return false;
  openInfo(hotspots.find((h) => h.sp === hit.object)); return true;
}
const infoEl = $('#info');
// Phase 18: every place in the tour links to the donate page with its own name ("help build the Library")
const roomName = () => { const k = player.place; return k === 'campus' ? 'ILMA Global Academy' : NAMES[k] || PLACE_NAME[k] || 'ILMA Global Academy'; };
const donateURL = () => 'donate.html?for=brick&room=' + encodeURIComponent(roomName()) + '&src=tour';
// Phase 19: share the place you are in. Places with a share page (visit/<place>.html) get a WhatsApp/Facebook
// preview with their own picture; the link opens the tour right there.
const SHARE_PAGES = new Set(["admin", "campus", "classroom", "common", "computer", "dining", "dorm", "exam", "laundry", "library", "lobby", "lobby3", "lobbyA", "lobbyA3", "medical", "mosque", "owner", "prayer", "roofB", "science", "sickbay", "study", "teachers", "warden"]);
const SITE = 'https://academy.ilmah.in/';
const shareKey = () => (SHARE_PAGES.has(player.place) ? player.place : PLACES[player.place] && SHARE_PAGES.has(PLACES[player.place].floorOf) ? PLACES[player.place].floorOf : null);
const shareURL = () => (shareKey() ? SITE + 'visit/' + shareKey() + '.html' : SITE + 'tour.html?place=' + encodeURIComponent(player.place));
async function shareRoom() {
  const n = roomName(), url = shareURL();
  const text = (player.place === 'campus' ? 'Walk the planned ILMA Global Academy campus in 3D' : 'Walk inside the ' + n + ' of the planned ILMA Global Academy in 3D') + ' (a concept visualisation).';
  try { if (navigator.share) { await navigator.share({ title: n + ' · ILMA Global Academy', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  let copied = false; try { await navigator.clipboard.writeText(text + ' ' + url); copied = true; } catch (e) {}
  window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
  say(copied ? 'Link copied' : 'Share this place', url, 6000);
}
// ------------------------------------------------------------------ Phase 20: Explorer Passport
// Counts the places you have been inside (kept on this device only). All of them -> a certificate to save or share.
const PASS_KEY = 'ilmaPassport1';
const passEl = $('#pass'), passPanel = $('#passPanel');
let passSeen = new Set(); try { passSeen = new Set(JSON.parse(localStorage.getItem(PASS_KEY) || '[]')); } catch (e) {}
const PASS_LIST = [...document.querySelectorAll('#bPlace option')].filter((o) => SHARE_PAGES.has(o.value)).map((o) => ({ k: o.value, label: o.textContent }));
const passTotal = PASS_LIST.length;
const passCount = () => PASS_LIST.filter((p) => passSeen.has(p.k)).length;
function placePass() {
  const r = $('#map').getBoundingClientRect(); if (!r.width) return;
  passEl.style.right = Math.max(8, innerWidth - r.right) + 'px'; passEl.style.bottom = (innerHeight - r.top + 8) + 'px';
}
function drawPass(pop) {
  const n = passCount();
  passEl.innerHTML = '🧭 <b>' + n + '</b>/' + passTotal; passEl.title = 'Explorer Passport: ' + n + ' of ' + passTotal + ' places explored';
  passEl.classList.toggle('done', n >= passTotal);
  if (pop) { passEl.classList.remove('pop'); void passEl.offsetWidth; passEl.classList.add('pop'); }
  placePass();
}
function passVisit() {
  const k = shareKey(); if (!k || passSeen.has(k)) { drawPass(false); return; }
  passSeen.add(k); try { localStorage.setItem(PASS_KEY, JSON.stringify([...passSeen])); } catch (e) {}
  drawPass(true);
  const n = passCount();
  if (n >= passTotal) setTimeout(() => openPass(true), 2500);
  else if (n === Math.ceil(passTotal / 2)) setTimeout(() => say('Halfway there!', 'You have explored ' + n + ' of ' + passTotal + ' places. Explore them all to earn your ILMA Explorer certificate.', 7000), 9000);
}
function openPass(finished) {
  if (document.pointerLockElement) document.exitPointerLock();
  const n = passCount(), all = n >= passTotal;
  passPanel.querySelector('h3').textContent = all ? 'MashaAllah, you explored them all!' : 'Explorer Passport';
  passPanel.querySelector('.pp-sub').textContent = all ? 'All ' + passTotal + ' places of the planned campus. Your certificate is ready.' : n + ' of ' + passTotal + ' places explored. Tap a place to go there.';
  const ul = passPanel.querySelector('ul'); ul.innerHTML = '';
  for (const p of PASS_LIST) {
    const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button';
    b.textContent = p.label; b.className = passSeen.has(p.k) ? 'seen' : '';
    b.onclick = () => { closePass(); stopAuto(); roomBack = null; if (p.k !== player.place) go(p.k, p.k === 'campus' && player.place !== 'campus' ? arriveAt('campus') : {}); };
    li.appendChild(b); ul.appendChild(li);
  }
  passPanel.querySelector('.pp-cert').hidden = !all;
  passPanel.querySelector('.pp-bar i').style.width = (n / passTotal * 100).toFixed(1) + '%';
  passPanel.hidden = false; requestAnimationFrame(() => passPanel.classList.add('show'));
  if (finished) sfx.event('click');
}
function closePass() { passPanel.classList.remove('show'); passPanel.hidden = true; }
passEl.onclick = () => openPass(false);
$('#ppX').onclick = closePass;
addEventListener('resize', placePass);
// certificate: drawn here in the browser; the name never leaves this device
async function certBlob() {
  const nm = ($('#ppName').value || '').replace(/[<>]/g, '').trim().slice(0, 40) || 'A Friend of ILMA';
  const W = 1600, H = 1130, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  try { await Promise.all(['700 80px "Playfair Display"', '600 30px Inter', '400 30px Inter'].map((f) => document.fonts.load(f))); } catch (e) {}
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fbf6e9'); bg.addColorStop(1, '#f1e6c8'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#0e482c'; g.lineWidth = 26; g.strokeRect(13, 13, W - 26, H - 26);
  g.strokeStyle = '#c99a3c'; g.lineWidth = 4; g.strokeRect(46, 46, W - 92, H - 92); g.lineWidth = 1.5; g.strokeRect(58, 58, W - 116, H - 116);
  const emb = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'assets/emblem.png'; });
  if (emb) g.drawImage(emb, W / 2 - 80, 92, 160, 160 * emb.height / emb.width);
  g.textAlign = 'center'; g.fillStyle = '#0e482c';
  g.font = '600 30px Inter, sans-serif'; g.fillText('ILMA GLOBAL ACADEMY  ·  3D VIRTUAL TOUR', W / 2, 300);
  g.font = '700 84px "Playfair Display", serif'; g.fillStyle = '#0b3a24'; g.fillText('Certificate of Exploration', W / 2, 400);
  g.fillStyle = '#c99a3c'; g.fillRect(W / 2 - 160, 432, 320, 4);
  g.font = '400 32px Inter, sans-serif'; g.fillStyle = '#3d3a30'; g.fillText('This is to certify that', W / 2, 510);
  let fs = 78; g.font = '700 ' + fs + 'px "Playfair Display", serif'; while (g.measureText(nm).width > W - 300 && fs > 40) { fs -= 4; g.font = '700 ' + fs + 'px "Playfair Display", serif'; }
  g.fillStyle = '#8a6418'; g.fillText(nm, W / 2, 610);
  g.font = '400 32px Inter, sans-serif'; g.fillStyle = '#3d3a30';
  g.fillText('explored all ' + passTotal + ' places of the planned ILMA Global Academy campus:', W / 2, 690);
  g.fillText('the masjid, classrooms, labs, library, hostels and offices.', W / 2, 736);
  const d = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  g.font = '600 28px Inter, sans-serif'; g.fillStyle = '#0e482c'; g.fillText(d, W / 2, 830);
  g.font = 'italic 400 30px "Playfair Display", serif'; g.fillStyle = '#5b5444'; g.fillText('“Seeking knowledge is an obligation upon every Muslim.” (Sunan Ibn Majah 224)', W / 2, 920);
  g.font = '400 22px Inter, sans-serif'; g.fillStyle = '#6d6656';
  g.fillText('Concept visualisation of a planned campus, not yet built  ·  academy.ilmah.in', W / 2, 1030);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}
$('#ppSave').onclick = async () => { const b = await certBlob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ILMA-Explorer-Certificate.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
$('#ppShare').onclick = async () => {
  const b = await certBlob(); const f = new File([b], 'ILMA-Explorer-Certificate.png', { type: 'image/png' });
  const text = 'I explored all ' + passTotal + ' places of the planned ILMA Global Academy campus in 3D (a concept visualisation). Walk it yourself: https://academy.ilmah.in/tour.html · Help build it: https://academy.ilmah.in/donate.html';
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text }); return; } if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  $('#ppSave').click(); window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
};
drawPass(false);
for (const b of document.querySelectorAll('[data-share]')) b.addEventListener('click', (e) => { e.preventDefault(); shareRoom(); });
function setDonate() {
  try { const q = new URLSearchParams(location.search); q.set('place', player.place); q.delete('at'); q.delete('src'); history.replaceState(null, '', location.pathname + '?' + q.toString()); } catch (e) {}
  const n = roomName(), short = n.replace(/^Academic /, '').replace(/ \(.*\)$/, '');
  for (const a of document.querySelectorAll('[data-donate]')) { a.href = donateURL(); if (a.dataset.donate === 'room') a.textContent = '🧱 Help build ' + (player.place === 'campus' ? 'ILMA' : short.length > 26 ? 'this' : 'the ' + short); }
}

// ------------------------------------------------------------------ Phase 22: give from inside the tour
// Every place has its own fund: a donor can give for the Library, the Masjid, a classroom … right here, with a UPI
// QR made in the browser. The gift goes to the admin as "pending" with the place; once the team confirms the payment
// it shows on that place's donor wall, which everyone can see (anonymous gifts show as "Anonymous supporter").
const escH = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inr = (n) => '₹' + Math.round(n || 0).toLocaleString('en-IN');
const giveKey = () => shareKey() || 'campus';
const giveFull = (k = giveKey()) => (k === 'campus' ? 'ILMA Global Academy' : NAMES[k] || PLACE_NAME[k] || 'ILMA Global Academy');
const giveShort = (k = giveKey()) => (k === 'campus' ? 'ILMA' : (NAMES[k] || PLACE_NAME[k] || 'ILMA').replace(/^Academic /, '').replace(/^Hostel /, '').replace(/ ·.*$/, ''));
let ROOMS = null, roomsAt = 0, gaveNow = false;
async function loadRooms(force) {
  if (!force && ROOMS && Date.now() - roomsAt < 60000) return ROOMS;
  try { const r = await fetch('api/rooms', { cache: 'no-store' }); if (r.ok) { ROOMS = (await r.json()).rooms || {}; roomsAt = Date.now(); } } catch (e) {}
  return ROOMS || {};
}
const fundEl = $('#fund');
async function drawFund(pop) {
  const k = giveKey(), R = await loadRooms(); if (k !== giveKey()) return;
  const g = R[k]; objLabels(g);
  fundEl.innerHTML = '🧱 <b>' + inr(g ? g.total : 0) + '</b><span>' + escH(giveShort(k)) + ' · ' + (g ? g.gifts + (g.gifts === 1 ? ' donor' : ' donors') : 'be the first donor') + '</span><i>Donate</i>';
  fundEl.title = 'Donors of the ' + giveFull(k);
  fundEl.hidden = false;
  if (pop) { fundEl.classList.remove('pop'); void fundEl.offsetWidth; fundEl.classList.add('pop'); }
}
fundEl.onclick = (e) => { if (e.target.closest('i')) openGive(); else openWall('here', null); };
const loadJs = (src) => new Promise((ok, bad) => { if (document.querySelector('script[src="' + src + '"]')) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); });
const giveLibs = () => Promise.all([window.ILMA ? 0 : loadJs('assets/config.js'), window.qrcode ? 0 : loadJs('assets/vendor/qrcode.js')]);
const giveEl = $('#give'), wallEl = $('#wall');
const gv = { amount: 0, k: 'campus', name: '', pub: true };
function showGv(el) { if (document.pointerLockElement) document.exitPointerLock(); stopAuto(); hideNudge(); for (const o of [giveEl, wallEl]) if (o !== el) { o.classList.remove('show'); o.hidden = true; } el.hidden = false; requestAnimationFrame(() => el.classList.add('show')); }
function closeGv() { for (const o of [giveEl, wallEl]) { o.classList.remove('show'); o.hidden = true; } }
for (const b of document.querySelectorAll('.gv [data-x]')) b.onclick = closeGv;
function gvStep(n) {
  for (const s of giveEl.querySelectorAll('.gv-s')) s.hidden = +s.dataset.s !== n;
  giveEl.querySelector('.gv-bar').hidden = n > 3; giveEl.querySelector('.gv-trust').hidden = n > 3;
  giveEl.querySelectorAll('.gv-bar li').forEach((i, j) => { i.classList.toggle('on', j === n - 1); i.classList.toggle('done', j < n - 1); });
  const sum = '<span>' + inr(gv.amount) + '</span> for the ' + (gv.obj ? escH(gv.obj.name) : escH(giveFull(gv.k)).replace(/^ILMA Global Academy$/, 'whole campus'));
  giveEl.querySelectorAll('.gv-sum b').forEach((b) => (b.innerHTML = sum));
  giveEl.scrollTop = 0;
  const f = n === 1 ? null : n === 2 ? $('#gvName') : null; if (f && !isTouch) setTimeout(() => f.focus(), 60);
}
giveEl.querySelectorAll('[data-back]').forEach((b) => (b.onclick = () => gvStep(+b.dataset.back)));
function setAmt(v, fromInput) {
  gv.amount = Math.round(+v) || 0;
  giveEl.querySelectorAll('.gv-amts button').forEach((b) => b.classList.toggle('on', !fromInput && +b.dataset.v === gv.amount));
  if (!fromInput) $('#gvAmt').value = '';
  $('#gvNext').textContent = gv.amount >= 10 ? 'Continue with ' + inr(gv.amount) : 'Continue';
}
giveEl.querySelectorAll('.gv-amts button').forEach((b) => (b.onclick = () => { setAmt(b.dataset.v); $('#gvErr').textContent = ''; }));
$('#gvAmt').oninput = (e) => setAmt(e.target.value, true);
function openGive(o) {
  gv.k = giveKey(); gv.obj = o && o.key ? o : null;
  giveEl.querySelector('h3').textContent = gv.obj ? 'Sponsor the ' + gv.obj.name : gv.k === 'campus' ? 'Help build ILMA Global Academy' : 'Help build the ' + giveShort(gv.k);
  giveEl.querySelector('small.k').textContent = gv.obj ? '◈ Sponsor an object · ' + giveFull(gv.k) : 'Sponsor a brick · 3D tour';
  try { $('#gvName').value = $('#gvName').value || localStorage.getItem('ilmaGiveName') || ''; } catch (e) {}
  if (!gv.amount) setAmt(101);
  $('#gvErr').textContent = ''; gvStep(1); showGv(giveEl);
  giveLibs().catch(() => {}); sfx.event('click');
}
const upiURL = (amt, note) => {
  const C = window.ILMA || {}, p = [['pa', C.upiId || ''], ['pn', C.payeeName || 'ILMA Global Academy'], ['am', Number(amt).toFixed(2)], ['cu', 'INR'], ['tn', note]];
  return 'upi://pay?' + p.map(([k, v]) => k + '=' + encodeURIComponent(v).replace(/%40/g, '@')).join('&');
};
// step 1: amount
$('#gvNext').onclick = () => {
  if (!(gv.amount >= 10 && gv.amount <= 1e7)) { $('#gvErr').textContent = 'Please choose an amount (₹10 or more).'; return; }
  $('#gvErr1').textContent = ''; gvStep(2);
};
// step 2: name (mobile and the donor-wall choice stay folded away under "More options")
$('#gvMore').onclick = () => { const o = $('#gvOpt'), open = o.hidden; o.hidden = !open; $('#gvMore').setAttribute('aria-expanded', String(open)); };
$('#gvName').onkeydown = (e) => { if (e.key === 'Enter') $('#gvNext2').click(); };
$('#gvNext2').onclick = async () => {
  const err = $('#gvErr1'); gv.name = $('#gvName').value.replace(/[<>]/g, '').trim().slice(0, 60); gv.pub = $('#gvPub').checked;
  if (!gv.name) { err.textContent = 'Please write your name. (To stay anonymous on the wall, open More options.)'; $('#gvName').focus(); return; }
  try { localStorage.setItem('ilmaGiveName', gv.name); } catch (e) {}
  try { await giveLibs(); } catch (e) { err.textContent = 'Could not load the QR maker. Check your internet and try again.'; return; }
  const q = qrcode(0, 'M'); q.addData(upiURL(gv.amount, ('ILMA ' + giveShort(gv.k)).slice(0, 40))); q.make();
  $('#gvQr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
  $('#gvUpi').textContent = (window.ILMA || {}).upiId || '';
  $('#gvErr2').textContent = ''; $('#gvUtr').value = ''; gvStep(3);
};
$('#gvCopy').onclick = () => { const u = (window.ILMA || {}).upiId || ''; try { navigator.clipboard.writeText(u).then(() => { $('#gvCopy').textContent = 'Copied ✓'; setTimeout(() => ($('#gvCopy').textContent = 'Copy'), 1800); }); } catch (e) { say('UPI ID', u, 5000); } };
$('#gvSave').onclick = () => {
  const svg = $('#gvQr svg'); if (!svg) return;
  const img = new Image(), W = 900, P = 60;
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = W; c.height = W + 170; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, P, P, W - P * 2, W - P * 2);
    g.fillStyle = '#0d4626'; g.textAlign = 'center'; g.font = 'bold 44px sans-serif'; g.fillText('ILMA Global Academy', W / 2, W + 30);
    g.font = '36px sans-serif'; g.fillText(inr(gv.amount) + ' · ' + giveShort(gv.k) + ' · UPI', W / 2, W + 90);
    c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'ILMA-' + gv.k + '-QR.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); say('QR saved', 'Open your UPI app, tap Scan, then pick this QR from your gallery.', 6000); }, 'image/png');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
};
// step 3: pay, then the UTR / transaction id, then "I have paid" sends the request to the admin
$('#gvUtr').onkeydown = (e) => { if (e.key === 'Enter') $('#gvPaid').click(); };
$('#gvPaid').onclick = async () => {
  const btn = $('#gvPaid'), err = $('#gvErr2'), utr = $('#gvUtr').value.replace(/[^A-Za-z0-9]/g, '').slice(0, 22);
  if (utr.length < 6) { err.textContent = 'Please enter the UTR / Transaction ID from your UPI app (it is on the payment receipt).'; $('#gvUtr').focus(); return; }
  btn.disabled = true; err.textContent = '';
  const body = { name: gv.name, contact: $('#gvPh').value.trim().slice(0, 20), amount: gv.amount, purpose: 'Sponsor a brick', room: giveFull(gv.k).slice(0, 50), place: gv.k, item: gv.obj ? gv.obj.key : '', itemName: gv.obj ? gv.obj.name.slice(0, 50) : '', utr, public: gv.pub, src: 'tour' };
  let ok = false; try { const r = await fetch('api/donations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); ok = r.ok; if (!ok) { const j = await r.json().catch(() => ({})); err.textContent = j.error || 'Could not send. Please try again.'; } } catch (e) { err.textContent = 'No internet. Keep your payment screenshot and try again.'; }
  btn.disabled = false; if (!ok) return;
  gaveNow = true;
  giveEl.querySelector('.gv-ty').innerHTML = '<b style="color:#f6d98a">JazakAllah khair, ' + escH(gv.name) + '!</b><br>Your gift of <b>' + inr(gv.amount) + '</b> for the <b>' + escH(gv.obj ? gv.obj.name + ' · ' + giveShort(gv.k) : giveFull(gv.k)) + '</b> has reached the ILMA team (UTR ' + escH(utr) + '). Once they confirm the payment, ' + (gv.pub ? 'your name' : '"Anonymous supporter"') + ' will appear on ' + (gv.obj ? 'its' : 'this place\'s') + ' donor wall, in sha Allah.';
  gvStep(4); sfx.event('click');
};
$('#gvWall').onclick = () => openWall(gv.obj ? 'obj' : 'here', gv.obj);
let wallObj = null;
function openWall(tab, obj) {
  if (obj !== undefined) wallObj = obj && obj.key ? obj : null;
  if (tab === 'obj' && !wallObj) tab = 'here';
  const k = giveKey(); wallEl.querySelector('h3').textContent = 'Donors · ' + (tab === 'obj' ? wallObj.name : giveFull(k));
  const ot = wallEl.querySelector('[data-w="obj"]'); ot.hidden = !wallObj; if (wallObj) ot.textContent = wallObj.name.length > 18 ? 'This object' : wallObj.name;
  $('#wlGive').textContent = tab === 'obj' ? '🧱 Sponsor the ' + wallObj.name : '🧱 Donate for this place';
  $('#wlGive').onclick = () => openGive(tab === 'obj' ? wallObj : null);
  wallEl.querySelectorAll('.wl-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.w === tab));
  wallEl.querySelector('.wl-body').innerHTML = '<p class="wl-empty">Loading…</p>'; showGv(wallEl);
  loadRooms(true).then((R) => {
    drawFund(false);
    const body = wallEl.querySelector('.wl-body');
    if (tab === 'obj') {
      const it = R[k] && R[k].items ? R[k].items[wallObj.key] : null;
      body.innerHTML = '<div class="wl-sum"><div><b>' + inr(it ? it.total : 0) + '</b><span>given for the ' + escH(wallObj.name) + '</span></div><div><b>' + (it ? it.gifts : 0) + '</b><span>verified gifts</span></div></div>' +
        (it && it.donors.length ? '<ul class="wl-list">' + it.donors.map((d, i) => '<li><em>' + (i + 1) + '</em><span>' + escH(d.name) + '<small>' + escH([d.country, new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })].filter(Boolean).join(' · ')) + '</small></span><b>' + inr(d.amount) + '</b></li>').join('') + '</ul>'
          : '<p class="wl-empty">No one has sponsored the ' + escH(wallObj.name) + ' yet.<br>Be the first name on it. 🤍</p>');
    } else if (tab === 'here') {
      const g = R[k];
      body.innerHTML = '<div class="wl-sum"><div><b>' + inr(g ? g.total : 0) + '</b><span>given for this place</span></div><div><b>' + (g ? g.gifts : 0) + '</b><span>verified gifts</span></div></div>' +
        (g && g.donors.length ? '<ul class="wl-list">' + g.donors.map((d, i) => '<li><em>' + (i + 1) + '</em><span>' + escH(d.name) + '<small>' + escH([d.country, new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })].filter(Boolean).join(' · ')) + (d.item ? ' · ' + escH(d.item) : '') + '</small></span><b>' + inr(d.amount) + '</b></li>').join('') + '</ul>'
          : '<p class="wl-empty">No verified gifts for this place yet.<br>Be the first name on this wall. 🤍</p>');
    } else {
      const list = PASS_LIST.map((p) => ({ ...p, g: R[p.k] })).sort((a, b) => (b.g ? b.g.total : 0) - (a.g ? a.g.total : 0));
      const tot = list.reduce((s, p) => s + (p.g ? p.g.total : 0), 0);
      body.innerHTML = '<div class="wl-sum"><div><b>' + inr(tot) + '</b><span>given through the 3D tour</span></div><div><b>' + list.filter((p) => p.g).length + '/' + list.length + '</b><span>places with donors</span></div></div><ul class="wl-list">' +
        list.map((p) => '<li class="rm" data-k="' + p.k + '"><span>' + escH(p.label) + '<small>' + (p.g ? p.g.gifts + ' gift' + (p.g.gifts === 1 ? '' : 's') : 'no gifts yet') + '</small></span><b>' + inr(p.g ? p.g.total : 0) + '</b></li>').join('') + '</ul>';
      body.querySelectorAll('li.rm').forEach((li) => (li.onclick = () => { const t = li.dataset.k; closeGv(); roomBack = null; if (t !== player.place) go(t, t === 'campus' && player.place !== 'campus' ? arriveAt('campus') : {}); }));
    }
  });
}
wallEl.querySelectorAll('.wl-tabs button').forEach((b) => (b.onclick = () => openWall(b.dataset.w)));
$('#bGive').onclick = () => openGive();
for (const a of document.querySelectorAll('[data-donate]')) a.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); closeInfo(); closePass(); openGive(); });
// the info card of an object: what it has raised, who gave, and "Sponsor this"
let curObj = null;
async function drawObj(h) {
  const el = $('#infoOb'); curObj = h && h.key ? { key: h.key, name: h.t } : null; if (!el) return;
  if (!curObj) { el.hidden = true; return; }
  el.hidden = false; el.innerHTML = '<div class="ob-hd"><span>◈ SPONSOR THIS OBJECT</span><i>' + escH(giveShort()) + '</i></div><p class="ob-first">Loading…</p>';
  const R = await loadRooms(), it = R[giveKey()] && R[giveKey()].items ? R[giveKey()].items[curObj.key] : null;
  if (!curObj || curObj.key !== h.key) return;
  el.innerHTML = '<div class="ob-hd"><span>◈ SPONSOR THIS OBJECT</span><i>' + escH(giveShort()) + '</i></div>' + (it
    ? '<div class="ob-row"><div><b>' + inr(it.total) + '</b><small>raised for it</small></div><div><b>' + it.gifts + '</b><small>' + (it.gifts === 1 ? 'donor' : 'donors') + '</small></div><div class="ob-av">' + it.donors.slice(0, 4).map((d) => '<span title="' + escH(d.name) + '">' + escH((d.name.match(/\b\w/g) || ['?']).slice(0, 2).join('').toUpperCase()) + '</span>').join('') + '</div></div><button class="ob-see" type="button">View all donors →</button>'
    : '<p class="ob-first">No one has sponsored the ' + escH(curObj.name) + ' yet. Your name can be the first on it.</p>');
  const see = el.querySelector('.ob-see'); if (see) see.onclick = () => { const o = curObj; closeInfo(); openWall('obj', o); };
}
$('#infoGive').onclick = () => { const o = curObj; closeInfo(); openGive(o); };
// a gentle suggestion a little while after you walk into a place (once per place, at most 3 times a visit)
const nudgeEl = $('#nudge'), nudged = new Set(); let nudgeT = 0, giveReady = false;   // giveReady: the visitor has pressed Start
function hideNudge() { clearTimeout(nudgeT); nudgeEl.classList.remove('show'); setTimeout(() => { if (!nudgeEl.classList.contains('show')) nudgeEl.hidden = true; }, 400); }
function giveArrive() {
  drawFund(true); hideNudge();
  if (!giveReady) return;
  const k = giveKey();
  if (gaveNow || nudged.has(k) || nudged.size >= 3 || k === 'campus' && !nudged.size && performance.now() < 60000) return;
  nudgeT = setTimeout(async () => {
    if (giveKey() !== k || auto || !giveEl.hidden || !wallEl.hidden || photo.on) return;
    const R = await loadRooms(), g = R[k]; nudged.add(k);
    nudgeEl.querySelector('b').textContent = k === 'campus' ? 'Would you like to help build ILMA?' : 'Would you like to help build the ' + giveShort(k) + '?';
    nudgeEl.querySelector('p').textContent = 'This place is still a 3D design. Your brick can make it real, in sha Allah. ' + (g ? g.gifts + (g.gifts === 1 ? ' person has' : ' people have') + ' given here so far.' : 'Be the first donor of this place.');
    nudgeEl.hidden = false; requestAnimationFrame(() => nudgeEl.classList.add('show'));
    setTimeout(hideNudge, 14000);
  }, 18000);
}
$('#ndX').onclick = hideNudge; $('#ndGive').onclick = () => openGive(); $('#ndWall').onclick = () => openWall('here', null);
function openInfo(h) {
  setDonate();
  if (!h || !infoEl) return; if (document.pointerLockElement) document.exitPointerLock();
  infoEl.querySelector('h3').textContent = h.t; infoEl.querySelector('p').textContent = h.d; infoEl.hidden = false;
  $('#infoGive').textContent = '🧱 Sponsor the ' + (h.t.length > 22 ? 'object' : h.t); drawObj(h);
  requestAnimationFrame(() => infoEl.classList.add('show')); sfx.event('click');
}
function closeInfo() { if (!infoEl) return; infoEl.classList.remove('show'); infoEl.hidden = true; }
if (infoEl) $('#infoX').onclick = closeInfo;
// Phase 23c: when the centre dot rests on an object's marker, the dot locks on and a small card offers to sponsor it
const aimEl = $('#aim'), aimV = new THREE.Vector3(); let aimH = null, aimTick = 0;
function aimCard(h) {
  if (h === aimH) return; aimH = h;
  crossEl.classList.toggle('lock', !!h);
  if (!h) { aimEl.classList.remove('show'); setTimeout(() => { if (!aimH) aimEl.hidden = true; }, 220); return; }
  aimEl.hidden = false; requestAnimationFrame(() => aimEl.classList.add('show'));
  aimEl.querySelector('.am-pl').textContent = giveShort().toUpperCase();
  aimEl.querySelector('.am-t').textContent = h.t;
  const g = ROOMS && ROOMS[giveKey()], it = g && g.items ? g.items[h.key] : null;
  aimEl.querySelector('.am-st').innerHTML = it ? '<b>' + inr(it.total) + '</b> raised · ' + it.gifts + (it.gifts === 1 ? ' donor' : ' donors') : 'No sponsor yet · be the first';
  aimEl.querySelector('.am-bar i').style.width = it ? Math.min(100, 8 + Math.log10(it.total + 1) * 16) + '%' : '0%';
  aimEl.querySelector('.am-go').innerHTML = '🧱 Sponsor' + (isTouch ? '' : '<kbd>G</kbd>');
  aimEl.querySelector('.am-in').innerHTML = 'ⓘ' + (isTouch ? '' : '<kbd>I</kbd>');
}
function updateAim() {
  if ((++aimTick & 3) !== 0) return;
  let best = null;
  const busy = photo.on || drone.on || auto || entering || climb || !giveEl.hidden || !wallEl.hidden || (infoEl && !infoEl.hidden) || !giveReady;
  if (!busy) {
    const R2 = Math.pow(Math.max(46, Math.min(innerWidth, innerHeight) * 0.09), 2);
    let bd = 1e9;
    for (const h of hotspots) {
      if (!h.sp.visible) continue;
      const dist = h.sp.position.distanceTo(camera.position);
      aimV.copy(h.sp.position).project(camera); if (aimV.z > 1) continue;
      const dx = aimV.x * innerWidth / 2, dy = aimV.y * innerHeight / 2, d2 = dx * dx + dy * dy;
      if (d2 < R2 && d2 + dist * 20 < bd) { bd = d2 + dist * 20; best = h; }
    }
  }
  aimCard(best);
}
const aimObj = () => aimH && { key: aimH.key, name: aimH.t };
aimEl.querySelector('.am-go').onclick = () => { const o = aimObj(); if (o) openGive(o); };
aimEl.querySelector('.am-dn').onclick = () => { const o = aimObj(); if (o) openWall('obj', o); };
aimEl.querySelector('.am-in').onclick = () => { const h = aimH; if (h) openInfo(h); };
addEventListener('keydown', (e) => { if (e.code === 'KeyG' && aimH && !e.repeat && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) { e.preventDefault(); openGive(aimObj()); } });
function nearestHot() {
  let best = null, bd = 1e9;
  for (const h of hotspots) { if (!h.sp.visible) continue; const d = h.sp.position.distanceTo(camera.position); if (d < bd) { bd = d; best = h; } }
  return best;
}

// ------------------------------------------------------------------ main loop
const FRONTCAM = new URLSearchParams(location.search).has('front');
if (new URLSearchParams(location.search).has('debug')) window.__dbg = { scene, camera, THREE };
const clock = new THREE.Clock(); const fwd = new THREE.Vector3(), right = new THREE.Vector3(); let walkT = 0;
const camS = { x: 0, z: 0, yaw: 0, pitch: 0 }; let camSnap = true, bobAmp = 0; const crossEl = $('#cross');
const hint = $('#hint'); const perf = { n: 0, t: 0, step: 0, fn: 0, ft: 0, hold: 0, slow: 0 };
const fpsEl = $('#fps'); let showFps = new URLSearchParams(location.search).has('fps');
if (showFps) fpsEl.hidden = false;
let lastFrameT = 0;
function frame() {
  // Phase 32: phones with 120 Hz screens draw at 60: steady, and the phone does not heat up and slow down later
  const capMs = perf.cap30 ? 30 : isTouch ? 10 : 0;   // Phase 43: a device that cannot hold 50 even at the lowest step runs at a steady 30
  if (capMs) { const now = performance.now(); if (now - lastFrameT < capMs) { requestAnimationFrame(frame); return; } lastFrameT = now; }
  if (gamePaused()) { clock.getDelta(); requestAnimationFrame(frame); return; }
  const dt = Math.min(clock.getDelta(), 0.05);
  updateTufts(dt); updateNature(dt); life.update(dt, clock.elapsedTime); sfx.tick(dt);
  { const tt = performance.now() / 1000; for (const w of TWINKLE) w.m.opacity = 0.15 + 0.75 * Math.pow(Math.max(0, Math.sin(tt * w.sp + w.ph)), 3); }
  for (const f of SPIN) if (f.parent && f.parent.parent && f.parent.parent.visible !== false) f.rotation.y += dt * f.userData.spd;
  if (player.place) {
    if (drone.on) { droneFly(dt); player.moving = 0; }
    else if (auto) runAuto(dt);
    else if (entering) { /* scripted walk through the door */ }
    else if (climb) {                                 // line up with the middle of the stairs, face up them and walk to the landing
      const y = -player.pos.z, ty = y < 2.6 ? 2.6 : 17;
      player.pos.x += (climb.x - player.pos.x) * Math.min(1, dt * 5);
      if (Math.abs(climb.x - player.pos.x) < 0.6 || y > 2.6) player.pos.z = -Math.min(ty, y + 4.6 * dt);
      else player.pos.z = -Math.min(2.6, y + 1.5 * dt);
      let dy = -player.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); player.yaw += dy * Math.min(1, dt * 4);
      player.moving = 4.6;
      if (keys.KeyS || keys.ArrowDown || stick.y > 0.5) climb = null;   // pull back to stop
    }
    else {
      let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + stick.x;
      let mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - stick.y;
      const len = Math.hypot(mx, mz);
      const base = player.place === 'campus' ? 11 : player.place === 'mosque' ? 9 : 5; const speed = base * (keys.ShiftLeft || keys.ShiftRight || Math.hypot(stick.x, stick.y) > 0.92 ? 2.2 : 1);
      if (len > 0.05) {
        if (len > 1) { mx /= len; mz /= len; }
        fwd.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)); right.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
        player.pos.addScaledVector(fwd, mz * speed * dt).addScaledVector(right, mx * speed * dt); player.moving = speed;
      } else player.moving = 0;
    }
    if (!lift.ride) collide(player.pos);
    // walking up the stairs: at the top landing the next floor loads
    const sh = stairH();
    if (!stairBusy && !entering && sh > 10.9 && -player.pos.z > 15.95 && PLACES[player.place].wing) {
      const W = PLACES[player.place].wing, F = PLACES[player.place].floor;
      if (F < TOPF) { stairBusy = true; stopAuto(); go(FLOORS[W][F + 1], arriveAt(FLOORS[W][F + 1], player.place)); }
      else { stairBusy = true; stopAuto(); go('roof' + W); }
    }
    updateLift(dt);
    // portals
    prefetchNear(dt);
    nearPortal = null;
    for (const pt of PLACES[player.place].portals) if (Math.hypot(player.pos.x - pt.at[0], -player.pos.z - pt.at[1]) < pt.r) nearPortal = pt;
    updateDoors(dt);
    if (entering || drone.on) { nearPortal = null; }
    if (nearPortal && !auto && !lift.ride) { act.style.display = 'inline-flex'; act.textContent = (isTouch ? '' : 'E · ') + portalText(nearPortal); } else act.style.display = 'none';
    // avatar + camera
    const eye = PLACES[player.place].eye; walkT += dt * (player.moving ? Math.min(player.moving, 14) * 0.9 : 0);
    bobAmp += ((OPT.bob && player.moving && !auto ? 1 : 0) - bobAmp) * Math.min(1, dt * 6);
    animateAvatar(dt, clock.elapsedTime, !player.moving && auto && auto.pause > 0);
    avatar.visible = false; crossEl.style.display = (auto && auto.drone) || drone.on ? 'none' : '';
    if (drone.on) { /* droneFly placed the camera */ }
    else if (auto && auto.drone) droneCam(dt, eye);
    else if (player.third) {
      const dist = player.place === 'campus' ? 13 : 8, h = player.place === 'campus' ? 7 : 5.5;
      const back = new THREE.Vector3(Math.sin(player.yaw), 0, Math.cos(player.yaw));
      if (FRONTCAM) back.multiplyScalar(-0.55);
      let d = dist;
      if (player.place !== 'campus') {             // shorten the follow distance so the camera stays inside the room
        const [bx0, bx1, by0, by1] = PLACES[player.place].bounds; const m = 0.4;
        const lim = (p, v, lo, hi) => (v > 1e-6 ? (hi - p) / v : v < -1e-6 ? (lo - p) / v : 1e9);
        d = Math.max(1.5, Math.min(dist, lim(player.pos.x, back.x, bx0 - 1 + m, bx1 + 1 - m), lim(-player.pos.z, -back.z, by0 - 0.5 + m, by1 + 1 - m)));
      }
      const hh = h - (dist - d) * 0.25; if (d < 3) avatar.visible = false;
      camera.position.set(player.pos.x + back.x * d, hh - player.pitch * 6 + (PLACES[player.place].base || 0), player.pos.z + back.z * d);
      const ahead = (dist - d) * 0.6;
      camera.lookAt(player.pos.x - back.x * ahead, 3.4 + player.pitch * 6 + (PLACES[player.place].base || 0), player.pos.z - back.z * ahead);
    } else {
      // Phase 10 (91): smooth camera. Look and position ease towards the target (no jitter from touch or
      // collisions); the optional head-bob is a soft step rhythm with a little sway.
      const kl = camSnap ? 1 : 1 - Math.exp(-dt * (performance.now() - touchLookAt < 120 ? 42 : 24)), kp = camSnap ? 1 : 1 - Math.exp(-dt * 16);
      if (camSnap) camS.h = sh;
      camS.yaw = angLerp(camS.yaw, player.yaw, kl); camS.pitch += (player.pitch - camS.pitch) * kl;
      camS.x += (player.pos.x - camS.x) * kp; camS.z += (player.pos.z - camS.z) * kp; camSnap = false;
      const by = Math.sin(walkT) * 0.075 * bobAmp, bx = Math.cos(walkT * 0.5) * 0.05 * bobAmp;
      camS.h = camSnap || camS.h === undefined ? sh : camS.h + (sh - camS.h) * Math.min(1, dt * 12);
      camera.position.set(camS.x + Math.cos(camS.yaw) * bx, eye + camS.h + by, camS.z - Math.sin(camS.yaw) * bx);
      camera.rotation.set(camS.pitch, camS.yaw, Math.sin(walkT * 0.5) * 0.005 * bobAmp, 'YXZ');
    }
    if ((++mapTick & 1) === 0) drawMap();
    updateHotspots(clock.elapsedTime); updateAim();
    if (photo.on) photoFocus(dt);
  }
  if (LODS.length && player.place === 'campus' && (++lodTick & 7) === 1) updateLOD();
  renderer.info.reset();
  // Phase 24c: quality changes are applied here, just before drawing. Changing the resolution clears the canvas, and
  // doing it after the draw (as before) showed one black frame. The ambient occlusion fades out over ~1.5 s instead
  // of switching off at once (the whole picture used to jump brighter).
  if (perf.pendPR) { renderer.setPixelRatio(perf.pendPR); composer.setPixelRatio(perf.pendPR); perf.pendPR = 0; }
  if (gtao && gtao.enabled && perf.aoOff) { gtao.blendIntensity = Math.max(0, gtao.blendIntensity - dt * 0.6); if (gtao.blendIntensity <= 0.001) { gtao.enabled = false; perf.aoOff = false; } }
  if (LOW && !photo.on) renderer.render(scene, camera);   // low: straight to the screen, no post chain
  else composer.render(dt);
  // adaptive quality: if the device cannot keep ~35 fps, drop the ambient occlusion and render resolution
  perf.n++; perf.t += dt;
  // adaptive quality, one step at a time: AO off, then lower resolution, then bloom off
  // Phase 10: aim for a steady 55+ fps; keep stepping down (AO, resolution, bloom, then below 1x) until it holds
  // Phase 21: never switch bloom or edge smoothing off in the middle of a walk (the whole picture changed colour);
  // skip the first seconds after arriving somewhere (loading and shader warm-up are not the device's real speed);
  // and only step down after two slow checks in a row.
  if (performance.now() < perf.hold) { perf.n = 0; perf.t = 0; }
  if (perf.n === 120) {
    const slow = perf.t / perf.n > (perf.cap30 ? 1 / 26 : 1 / 50) && !photo.on, fast = perf.t / perf.n < 1 / 58;
    perf.slow = slow ? (perf.slow || 0) + 1 : 0;
    // Phase 23e: a device that has room to spare gets its sharpness back, slowly (never above the quality's own cap)
    perf.fast = fast ? (perf.fast || 0) + 1 : 0;
    if (perf.fast >= 4) {
      perf.fast = 0; const pr = renderer.getPixelRatio(), cap = Math.min(devicePixelRatio, QSET.pr);
      if (pr < cap - 0.01 && pr + 0.1 < (perf.badPR || 9)) perf.pendPR = Math.min(cap, pr + 0.1);   // never back up to a level that was too slow
    }
    if (perf.slow >= 2) {
      perf.slow = 0;
      const pr = renderer.getPixelRatio(); const setPR = (v) => { perf.badPR = pr; perf.pendPR = v; };
      if (gtao && gtao.enabled) { if (!perf.aoOff) perf.aoOff = true; }
      else if (pr > 1) setPR(Math.max(1, pr - 0.25));
      // Phase 43: at 1x and still slow: draw full leafy trees only nearer, then hold a steady 30 fps
      else if (LODK > 0.45) LODK = Math.max(0.4, LODK * 0.7);
      else if (!perf.cap30) { perf.cap30 = true; perf.hold = performance.now() + 2000; }
      // Phase 31: never below 1x: under it the picture breaks up into blocks
    }
    perf.n = 0; perf.t = 0;
  }
  perf.fn++; perf.ft += dt;
  if (showFps && perf.ft >= 0.5) {
    const i = renderer.info.render;
    fpsEl.textContent = `${Math.round(perf.fn / perf.ft)} FPS · ${Q}${VLOW ? '-lite' : ''}${QPICK === 'auto' ? ' (auto)' : ''}${perf.cap30 ? ' · 30cap' : ''} · ${i.calls} draws · ${(i.triangles / 1000).toFixed(0)}k tris · ${renderer.info.memory.textures} tex`;
    perf.fn = 0; perf.ft = 0;
  }
  if (!showFps && perf.ft > 5) { perf.fn = 0; perf.ft = 0; }
  requestAnimationFrame(frame);
}
function fitView() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); }
addEventListener('orientationchange', () => { setTimeout(fitView, 250); setTimeout(fitView, 700); });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); });


// ------------------------------------------------------------------ Phase 2: indoor light
// 15: each room gets its own reflection/ambient probe, captured from the room itself (walls, ceiling lights, windows)
const ROOMENV = {};
function roomEnv(place, root) {
  if (ROOMENV[place]) return;
  const fo = PLACES[place].floorOf; if (fo && ROOMENV[fo]) { ROOMENV[place] = ROOMENV[fo]; return; }
  const P = PLACES[place], b = P.bounds, c = B((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, place === 'mosque' ? 31 : 6);
  const tmp = new THREE.Scene(); tmp.background = new THREE.Color(0xd8d2c6);
  tmp.add(new THREE.HemisphereLight(0xfff3e4, 0x8d8476, 1.4));
  const old = root.position.clone(); root.position.sub(c); tmp.add(root);    // fromScene captures from the origin
  ROOMENV[place] = pmrem.fromScene(tmp, 0.03, 0.3, 600).texture;
  tmp.remove(root); root.position.copy(old);
}
function warmLights(root, place) {                  // 17: colour temperature of the ceiling panels / coves / lanterns
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      const n = (m.name || '').replace(/\.\d+$/, '');
      if (n === 'Panel_Light') m.emissive.set(0xfff4e8);            // ~4500 K neutral-warm white
      else if (n === 'Cove') m.emissive.set(0xffd6a0);              // ~3000 K warm cove strip
      else if (n === 'Lantern_Glow') { m.emissive.set(0xffbf6e); m.emissiveIntensity = Math.max(m.emissiveIntensity, 1.6); }
      else if (place === 'mosque' && (n === 'Dome_Inner' || n === 'Stained_Glass')) m.emissiveIntensity = Math.max(m.emissiveIntensity, 1.3);
    }
  });
}
function glowTex(draw) { const c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const TWINKLE = [];                                  // P7-65: crystal drops that sparkle
function chandelierSparkle(root) {
  const S = 3.6, CY = 20, RINGS = [[6.2, 21.0], [4.9, 17.4], [3.7, 14.6], [2.5, 12.4], [1.4, 11.0]];
  const tex = glowTex((g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,236,190,0.9)'); r.addColorStop(1, 'rgba(255,210,140,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(255,250,235,0.9)'; g.fillRect(62, 4, 4, 120); g.fillRect(4, 62, 120, 4); });
  const groups = [[], [], [], []];
  RINGS.forEach(([rr, z], i) => {
    const hb = 0.95 - i * 0.1, nd = Math.floor(rr * 9);
    for (let k = 0; k < nd; k++) {
      const a = 2 * Math.PI * (k + 0.5 * (i % 2)) / nd, lo = (k % 3) * 0.22;
      groups[(k * 7 + i) % 4].push((rr - 0.05) * Math.cos(a) * S, (z - hb / 2 - 0.42 - lo) * S, -(CY + (rr - 0.05) * Math.sin(a)) * S);
    }
  });
  groups.forEach((arr, j) => {
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    const m = new THREE.PointsMaterial({ map: tex, size: 2.4, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    root.add(new THREE.Points(geo, m)); TWINKLE.push({ m, ph: j * 1.7, sp: 2.1 + j * 0.45 });
  });
}
const SPIN = [];                                     // P6-56: ceiling fans that turn
function ceilingFans(root, spots) {
  const bladeM = new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.45 });
  const metalM = new THREE.MeshStandardMaterial({ color: 0xd9b46a, roughness: 0.3, metalness: 0.9 });
  const whiteM = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.35 });
  const bladeG = new THREE.BoxGeometry(2.1, 0.04, 0.5); bladeG.translate(1.35, 0, 0);
  for (const [bx, by] of spots) {
    const g = new THREE.Group(); g.name = 'CeilingFan'; g.position.set(bx, 0, -by);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.22, 20), metalM); canopy.position.y = 11.88; g.add(canopy);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 10), metalM); rod.position.y = 11.25; g.add(rod);
    const rot = new THREE.Group(); rot.position.y = 10.62; rot.userData.spd = 4.2 + Math.random() * 0.8;
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.34, 24), whiteM); rot.add(motor);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 32), metalM); rim.rotation.x = Math.PI / 2; rim.position.y = -0.1; rot.add(rim);
    for (let k = 0; k < 3; k++) {
      const arm = new THREE.Group(); arm.rotation.y = k * Math.PI * 2 / 3;
      const b = new THREE.Mesh(bladeG, bladeM); b.rotation.x = 0.16; b.position.y = -0.05; arm.add(b); rot.add(arm);
    }
    g.add(rot); root.add(g); SPIN.push(rot);
  }
}
function dressRoom(place, root) {
  if (root.userData.dressed) return; root.userData.dressed = true;
  warmLights(root, place);
  if (place === 'science') {                        // white lab: a soft fill from above and below (white floor bounce), so the ceiling and cabinets read white, not grey
    const fill = new THREE.HemisphereLight(0xfffaf2, 0xdcd8d0, 1.25); fill.name = 'LabFill'; root.add(fill);
    // polished white marble tiles (large format, faint grey veins, thin grout) instead of the warm lobby marble
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#f3f3f1'; g.fillRect(0, 0, 512, 512);
    let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 9; k++) {
      g.strokeStyle = `rgba(150,150,155,${0.05 + rnd() * 0.08})`; g.lineWidth = 0.6 + rnd() * 1.6; g.beginPath();
      let x = rnd() * 512, y = rnd() * 512; g.moveTo(x, y);
      for (let j = 0; j < 7; j++) { x += (rnd() - 0.3) * 120; y += (rnd() - 0.5) * 90; g.lineTo(x, y); }
      g.stroke();
    }
    g.fillStyle = 'rgba(160,160,160,0.55)'; g.fillRect(0, 0, 512, 2); g.fillRect(0, 0, 2, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    root.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        const mn = (m.name || '').replace(/\.\d+$/, '');
        if (mn === 'Lab_Glass' || mn === 'Glass_Cab') {             // clear glass: thin, glossy, sky-and-light reflections
          m.transparent = true; m.opacity = mn === 'Glass_Cab' ? 0.14 : 0.24; m.roughness = 0.04; m.metalness = 0; m.envMapIntensity = 1.6; m.depthWrite = false; m.needsUpdate = true; continue;
        }
        if (/^Liquid_/.test(mn)) { m.emissive.copy(m.color); m.emissiveIntensity = 0.28; m.roughness = 0.08; m.envMapIntensity = 1.2; continue; }
        if (mn !== 'Floor') continue;
        m.map = t; m.normalMap = null; m.roughnessMap = null; m.aoMap = null; m.color.set(0xffffff);
        m.roughness = 0.14; m.metalness = 0; m.envMapIntensity = 1.1; worldUV(m, 1 / 9); m.needsUpdate = true;
      }
    });
  }
  if (place === 'classroom') {                      // 16: afternoon sun through the west windows: light shafts + sun patches
    const beamT = glowTex((g) => { const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(255,214,150,0.9)'); gr.addColorStop(1, 'rgba(255,214,150,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const e = g.createLinearGradient(0, 0, 0, 128); e.addColorStop(0, 'rgba(0,0,0,1)'); e.addColorStop(0.25, 'rgba(0,0,0,0)'); e.addColorStop(0.75, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = e; g.fillRect(0, 0, 128, 128); });
    const patchT = glowTex((g) => { g.filter = 'blur(6px)'; g.fillStyle = 'rgba(255,220,160,1)'; g.fillRect(16, 16, 96, 96); });
    const beamM = new THREE.MeshBasicMaterial({ map: beamT, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const patchM = new THREE.MeshBasicMaterial({ map: patchT, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const g = new THREE.Group(); g.name = 'SunShafts';
    const dir = new THREE.Vector3(1, -0.62, 0.18).normalize(), L = 15;
    for (const zc of [-5.5, -12.5, -19.5, -26.5]) {
      for (const yy of [4.2, 7.0, 9.8]) {                         // a soft sheet of light from each pane, three layers high
        const geo = new THREE.PlaneGeometry(L, 4.6); geo.translate(L / 2, 0, 0);
        const m = new THREE.Mesh(geo, beamM); m.position.set(-19.4, yy, zc);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir); m.rotateX(Math.PI / 2); m.renderOrder = 5; g.add(m);
      }
      const t = (0 - 7.0) / dir.y, hit = new THREE.Vector3(-19.4, 7.0, zc).addScaledVector(dir, t);   // where the middle ray meets the floor
      const pg = new THREE.PlaneGeometry(8.5, 4.6); pg.rotateX(-Math.PI / 2);
      const pm = new THREE.Mesh(pg, patchM); pm.position.set(Math.min(hit.x, -4), 0.04, hit.z); pm.renderOrder = 4; g.add(pm);
    }
    root.add(g);
    ceilingFans(root, [[-6, 7], [6, 7], [-6, 27], [6, 27]]);
  }
  if (place === 'mosque') {
    chandelierSparkle(root);                         // 18: warm glow from the existing gold-ring chandelier under the dome
    const L1 = new THREE.PointLight(0xffd29a, 10000, 270, 1.6); L1.position.set(0, 75, -72); root.add(L1);
  }
}

// ------------------------------------------------------------------ phone game mode: fullscreen + landscape
const NOSHADOW = /^(Letter|Flower|Shrub|Gold_Trim|Mullion|Steel_Grey|Garden_Light|Light_Strip|Tree_Dark)/;
const portraitMQ = matchMedia('(orientation: portrait)');
function gamePaused() { return isTouch && portraitMQ.matches && document.body.classList.contains('playing'); }
async function gameMode() {
  const el = document.documentElement;
  try {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
      else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    }
  } catch (e) {}
  try { await screen.orientation.lock('landscape'); } catch (e) {}   // Android Chrome; iPhone shows the rotate screen instead
  setTimeout(fitView, 300);
}
$('#rotate').addEventListener('click', gameMode);

// ------------------------------------------------------------------ live viewers: "12 watching live"
// Each open tour tab sends an anonymous heartbeat (a random tab id, nothing else) about every 20 s.
{
  const el = $('#live'), span = el.querySelector('span');
  const sid = ((crypto.randomUUID && crypto.randomUUID()) || (Math.random().toString(36).slice(2) + Date.now().toString(36))).replace(/-/g, '').slice(0, 24);
  let timer = null;
  const show = (n) => {
    if (!(n >= 1)) return; el.hidden = false;
    span.innerHTML = '<b>' + n.toLocaleString('en-IN') + '</b> watching live';
  };
  const ping = (bye) => {
    const body = JSON.stringify({ sid, bye: bye ? 1 : 0 });
    if (bye) { if (navigator.sendBeacon) navigator.sendBeacon('api/tour/ping', new Blob([body], { type: 'text/plain' })); return; }
    fetch('api/tour/ping', { method: 'POST', body, headers: { 'Content-Type': 'text/plain' } }).then((r) => (r.ok ? r.json() : null)).then((j) => j && show(j.watching)).catch(() => {});
  };
  const start = () => { if (timer) return; ping(); timer = setInterval(ping, 20000); };
  const stop = () => { clearInterval(timer); timer = null; ping(true); };
  document.addEventListener('visibilitychange', () => (document.visibilityState === 'hidden' ? stop() : start()));
  addEventListener('pagehide', () => ping(true));
  if (location.protocol !== 'file:') start();
}

// ------------------------------------------------------------------ quality menu
{
  const sel = $('#bQ'); sel.value = QPICK;
  sel.options[0].textContent = '⚙ Quality: Auto (' + autoQuality() + ')';
  sel.addEventListener('change', () => {
    try { if (sel.value === 'auto') localStorage.removeItem('ilmaTourQ'); else localStorage.setItem('ilmaTourQ', sel.value); } catch (e) {}
    const u = new URL(location.href); u.searchParams.delete('q');
    if (player.place) u.searchParams.set('place', player.place);
    location.href = u.toString();
  });
}

// ------------------------------------------------------------------ boot
(async () => {
  // Phase 31: register the storage worker first, so this very first download is already kept on the device
  try { if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}); } catch (e) {}
  const pbar = $('#pbar'), ptext = $('#ptext'), ppct = $('#ppct'), ptip = $('#ptip');
  const TIPS = [(isTouch ? 'Tip: tap Guided Tour for an automatic walk-through.' : 'Tip: press T or click Guided Tour for an automatic walk-through.'), 'Tip: walk up to a door and it opens by itself.', 'Tip: hold Shift to run.',
    'Tip: on a phone, drag the gold joystick to walk and swipe to look around.', 'Tip: the Quality menu makes the tour smoother on older phones.', 'Tip: press F to show the frame rate.'];
  // Phase 35: only tips that fit the device (no keyboard tips on a phone)
  for (let i = TIPS.length - 1; i >= 0; i--) if (isTouch ? /press|Shift/.test(TIPS[i]) : /on a phone/.test(TIPS[i])) TIPS.splice(i, 1);
  let ti = Math.floor(Math.random() * TIPS.length); ptip.textContent = TIPS[ti];
  const tipT = setInterval(() => { ti = (ti + 1) % TIPS.length; ptip.textContent = TIPS[ti]; }, 3500);
  try {
    const want = PLACES[new URLSearchParams(location.search).get('place')] ? new URLSearchParams(location.search).get('place') : 'campus';
    const at = new URLSearchParams(location.search).get('at');
    const atOpt = at ? { at: { p: at.split(',').slice(0, 2).map(Number), yaw: (+at.split(',')[2] || 0) * Math.PI / 180 } } : {};
    // Phase 29: the HD pack and the 3D campus download together. Each HD file has a time limit, and the HD wait is
    // capped (and can be skipped), so a slow or stalled connection can never hold the tour on the loading screen; any
    // HD map not in yet still loads on its own once the tour is open.
    let hdF = HDTEX ? 0 : 1, gF = 0, hdDone = !HDTEX, mb = 0; const TOTAL = 8.2;
    const show = () => { const v = HDTEX ? hdF * 0.35 + gF * 0.65 : gF; pbar.style.width = (v * 100).toFixed(0) + '%'; ppct.textContent = Math.round(v * 100) + '%';
      ptext.textContent = !hdDone ? 'HD graphics pack · ' + mb.toFixed(1) + ' / ' + TOTAL + ' MB · building the 3D campus…' : 'Building the 3D campus…'; };
    let hdWait = Promise.resolve();
    if (HDTEX) {
      const files = [...HDSET]; let got = 0;
      const one = async (n) => {
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 20000);
        try { const r = await fetch('assets/tour/tex/hd/' + n + '.webp', { signal: ac.signal }); const b = await r.blob(); mb += b.size / 1048576; } catch (e) {}
        clearTimeout(tm); got++; hdF = got / files.length; show();
      };
      const q = files.slice(); const all = Promise.all([0, 1, 2, 3].map(async () => { while (q.length && !hdDone) await one(q.shift()); }));
      const skip = $('#hdSkip'); let skipT = setTimeout(() => { if (!hdDone) skip.hidden = false; }, 4000);
      hdWait = Promise.race([all, new Promise((r) => { setTimeout(r, 15000); skip.onclick = r; })]).then(() => { hdDone = true; hdF = 1; clearTimeout(skipT); skip.hidden = true; show(); });
    }
    show();
    await Promise.all([go(want, { ...atOpt, progress: (f) => { gF = f; show(); }, silent: true }), hdWait]);
    clearInterval(tipT); { const sk = document.getElementById('hdSkip'); if (sk) sk.hidden = true; }
    ptip.textContent = isTouch ? 'Best in landscape · headphones on for the sound' : 'Best full screen · headphones on for the sound';
    pbar.style.width = '100%'; ppct.textContent = '100%'; ptext.textContent = 'Concept visualisation of the planned campus · not yet built';
    // Phase 31: after the first visit every file stays on the device (service worker), and the other places download
    // quietly in the background on Wi-Fi / 4G, so going inside any building later opens from storage
    setTimeout(async () => {
      const cn = navigator.connection || {}; if (VLOW || cn.saveData || /2g|3g/.test(cn.effectiveType || '')) return;   // Phase 44: weak phones fetch each place only when walking up to it
      const urls = [...new Set(Object.values(PLACES).map((p) => p.url).filter(Boolean))];
      for (const u of urls) { try { await fetch(u, { priority: 'low' }); } catch (e) {} await wait(300); }
    }, 8000);
    const st = $('#start'); st.style.display = 'inline-flex';
    st.onclick = () => {
      sfx.start(); chat.start();
      helpPlace(); setTimeout(() => document.body.classList.add('helpoff'), 15000);   // Phase 34: help shows for the first 15 s of the tour
      if (isTouch) { document.body.classList.add('playing'); gameMode(); }
      $('#load').style.opacity = 0; setTimeout(() => $('#load').remove(), 650); canvas.focus();
      giveReady = true; giveArrive();
      if (player.place === 'campus') { say('Welcome to ILMA Global Academy', 'Use Guided Tour, or walk around yourself. Walk to the main entrance to go inside: the mosque, a smart classroom and the offices.'); if (!at) setTimeout(startAuto, 1800); }
      else say(...INTRO[player.place], 8000);
    };
  } catch (err) {
    console.error(err); ptext.textContent = 'Sorry, the 3D tour could not load on this device. Please try a newer browser.';
  }
  requestAnimationFrame(frame);
})();
