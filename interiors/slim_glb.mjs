// Per-material simplify of an already-optimized tour GLB.
// usage: node slim.mjs in.glb out.glb 'Leaf=0.25:0.02,Palm_Leaf=0.4:0.01' [defaultErr]
// value = ratio:errorAbs (errorAbs in metres/units, converted to relative error per primitive)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weldPrimitive, simplifyPrimitive, meshopt, prune, dedup, normals } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const [inp, out, spec = '', defErr = ''] = process.argv.slice(2);
const rules = Object.fromEntries(spec.split(',').filter(Boolean).map((s) => { const [k, v] = s.split('='); const [r, e, sm] = v.split(':'); return [k, { r: +r, e: +e, smooth: sm === 's' }]; }));
const doc = await io.read(inp);
const tri = (p) => (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3;
let before = 0, after = 0;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const name = (p.getMaterial()?.getName() || '').replace(/\.\d+$/, '');
  const rule = rules[name] || (defErr ? { r: 0, e: +defErr } : null);
  const t0 = tri(p); before += t0;
  if (rule && rule.smooth) { p.setAttribute('NORMAL', null); p.setAttribute('TANGENT', null); }
  weldPrimitive(p, { tolerance: rule && rule.smooth ? 0.002 : 0.0001 });
  if (rule && t0 > 500) {
    const pos = p.getAttribute('POSITION'); const mn = pos.getMin([]), mx = pos.getMax([]);
    const ext = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) || 1;
    simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: rule.r, error: Math.min(1, rule.e / ext), lockBorder: false });
    const t1 = tri(p); after += t1;
    if (t0 > 3000) console.log(name.padEnd(22), Math.round(t0), '->', Math.round(t1));
  } else after += t0;
}
await doc.transform(prune(), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(out, doc);
console.log('tris', Math.round(before), '->', Math.round(after));
