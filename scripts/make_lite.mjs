// Mobile ("lite") campus: simplify the vegetation, 3D lettering and small trim; buildings untouched.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, simplifyPrimitive } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
await MeshoptSimplifier.ready;
const PLAN = { Palm_Leaf: [0.3, 0.02], Tree_Dark: [0.35, 0.02], Palm_Trunk: [0.5, 0.01], Shrub: [0.4, 0.02],
  'Flower_Pink.001': [0.4, 0.02], 'Flower_White.001': [0.4, 0.02], Letter_Cream: [0.55, 0.002], Steel_Grey: [0.6, 0.004], Gold_Trim: [0.7, 0.002] };
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {   // untextured plants: drop UVs so seams weld
  const mat = p.getMaterial(); if (PLAN[mat?.getName()] && !mat.getBaseColorTexture() && !mat.getNormalTexture()) p.setAttribute('TEXCOORD_0', null);
}
await doc.transform(weld({}));
let before = 0, after = 0;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const n = p.getIndices().getCount() / 3; before += n;
  const pl = PLAN[p.getMaterial()?.getName()];
  if (pl) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: pl[0], error: pl[1] });
  after += p.getIndices().getCount() / 3;
}
console.log('tris', Math.round(before), '->', Math.round(after));
await io.write(process.argv[3], doc);
