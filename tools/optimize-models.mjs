// Turns the downloaded source models into small web files and strips badge/logo parts.
// Usage: node tools/optimize-models.mjs   (reads ../dubai-models, writes public/models)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, textureCompress, meshopt, metalRough } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
mkdirSync('public/models', { recursive: true });

const BADGE = /badg|logo|sticker|decals_flat_alfa_logo/i;
for (const name of ['actros', 'deck', 'pagani', 'porsche', 'ferrari', 'ghost']) {
  const doc = await io.read(`../dubai-models/${name}.glb`);
  let removed = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      if (BADGE.test(prim.getMaterial()?.getName() || '')) { prim.dispose(); removed++; }
    }
  }
  const heavy = !['actros', 'deck'].includes(name);
  await doc.transform(
    metalRough(), dedup(), weld(),
    ...(heavy ? [simplify({ simplifier: MeshoptSimplifier, ratio: 0.6, error: 0.0006 })] : []),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }),
    prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  await io.write(`public/models/${name}.glb`, doc);
  console.log(name, 'removed badge parts:', removed, 'size MB:', (statSync(`public/models/${name}.glb`).size / 1e6).toFixed(2));
}
