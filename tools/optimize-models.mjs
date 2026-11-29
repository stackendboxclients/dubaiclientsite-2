// Turns the downloaded source models into small web files and strips badge/logo parts.
// Usage: node tools/optimize-models.mjs   (reads ../dubai-models, writes public/models)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, textureCompress, meshopt, metalRough, flatten, join, getBounds } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
mkdirSync('public/models', { recursive: true });

const BADGE = /badg|logo|sticker|license_plate|decals_flat_alfa_logo/i;
for (const name of ['actros', 'deck', 'pagani', 'porsche', 'ferrari', 'ghost', 'ninja', 'sprinter']) {
  const doc = await io.read(`../dubai-models/${name}.glb`);
  let removed = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      if (BADGE.test(prim.getMaterial()?.getName() || '')) { prim.dispose(); removed++; }
    }
  }
  // Full geometry is kept so panel lines and edges stay crisp; only duplicate data is removed.
  const side = ['actros', 'ninja', 'sprinter', 'ghost'].includes(name) ? 2048 : 1024;
  if (name === 'actros') {
    // Drop the stray helper pieces that sit far outside the truck, before meshes are merged.
    for (const node of doc.getRoot().listNodes()) {
      const mesh = node.getMesh(); if (!mesh) continue;
      const b = getBounds(node), stray = b.max[1] > 5 || b.min[0] < -2.5 || mesh.listPrimitives().some((p) => /semi_frame/.test(p.getMaterial()?.getName() || ''));
      if (stray) node.setMesh(null);
    }
  }
  await doc.transform(
    metalRough(), dedup(), flatten(), join({ keepNamed: false }), weld(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [side, side], quality: 90 }),
    prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 15, quantizeNormal: 12, quantizeTexcoord: 14 }),
  );
  await io.write(`public/models/${name}.glb`, doc);
  console.log(name, 'removed badge parts:', removed, 'size MB:', (statSync(`public/models/${name}.glb`).size / 1e6).toFixed(2));
}
