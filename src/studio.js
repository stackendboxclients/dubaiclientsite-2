// Shared photoreal studio: model loading, automotive materials, softbox lighting,
// the recovery rig, and the scan that turns a hologram into the real vehicle.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map();
export const loadModel = (name, onProgress) => {
  if (!cache.has(name)) cache.set(name, loader.loadAsync(`/models/${name}.glb`, onProgress).then((g) => g.scene).catch((error) => { cache.delete(name); throw error; }));
  return cache.get(name).then((s) => s.clone(true));
};

// One uniform set drives the scan on every material that is patched.
export const createScan = () => ({
  uScan: { value: 20 },      // everything behind this plane (world z') is real
  uBand: { value: -40 },     // a thin light band that keeps passing over the vehicle
  uAxis: { value: new THREE.Vector3(0, 0, 1) },
  uTime: { value: 0 },
  uDent: { value: 0 },                        // crumple strength for accident scenes
  uDentAt: { value: new THREE.Vector3() },    // world position of the damaged corner
});

// Glowing feature lines that exist only on the not-yet-materialised side of the scan.
export function hologramEdges(root, scan, exclude = null, prepared = null) {
  const mat = new THREE.LineBasicMaterial({ color: '#9fe9ff', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, scan);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vScanW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvScanW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vScanW; uniform float uScan; uniform float uTime; uniform vec3 uAxis;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        if (dot(vScanW, uAxis) <= uScan) discard;
        gl_FragColor.a *= 0.75 + 0.25 * sin(vScanW.y * 11.0 - uTime * 5.0);`);
  };
  mat.customProgramCacheKey = () => 'holo-edges';
  const meshes = [], lines = [], shared = new Map();
  const excluded = new Set();
  exclude?.traverse((o) => excluded.add(o));
  root.traverse((o) => { if (o.isMesh && !excluded.has(o)) meshes.push(o); });
  for (const m of meshes) {
    if (!shared.has(m.geometry)) shared.set(m.geometry, prepared?.get(m.geometry) || new THREE.EdgesGeometry(m.geometry, 44));
    const l = new THREE.LineSegments(shared.get(m.geometry), mat);
    l.renderOrder = 2; l.raycast = () => {}; m.add(l); lines.push(l);
  }
  return { show: (v) => lines.forEach((l) => { l.visible = v; }), dispose: () => { shared.forEach((g) => g.dispose()); mat.dispose(); } };
}

let edgeWorker = null, workerId = 0;
const edgeJobs = new Map();
function workerEdges(geometry) {
  if (!edgeWorker) {
    edgeWorker = new Worker(new URL('./edge-worker.js', import.meta.url), { type: 'module' });
    edgeWorker.onmessage = ({ data }) => {
      const job = edgeJobs.get(data.id);
      if (!job) return;
      edgeJobs.delete(data.id);
      if (data.error) job.reject(new Error(data.error));
      else {
        const edges = new THREE.BufferGeometry();
        edges.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
        job.resolve(edges);
      }
    };
    edgeWorker.onerror = (event) => {
      event.preventDefault();
      edgeJobs.forEach((job) => job.reject(new Error('Outline worker unavailable.')));
      edgeJobs.clear(); edgeWorker.terminate(); edgeWorker = null;
    };
  }
  // Accessors handle quantized and interleaved glTF positions correctly.
  const attribute = geometry.attributes.position, positions = new Float32Array(attribute.count * 3);
  for (let i = 0; i < attribute.count; i++) { positions[i * 3] = attribute.getX(i); positions[i * 3 + 1] = attribute.getY(i); positions[i * 3 + 2] = attribute.getZ(i); }
  const indices = geometry.index?.array.slice(), id = ++workerId;
  return new Promise((resolve, reject) => {
    edgeJobs.set(id, { resolve, reject });
    try { edgeWorker.postMessage({ id, positions, indices }, [positions.buffer, ...(indices ? [indices.buffer] : [])]); }
    catch (error) { edgeJobs.delete(id); reject(error); }
  });
}

export async function prepareHologramEdges(root, scan, exclude = null) {
  if (typeof Worker === 'undefined') return hologramEdges(root, scan, exclude);
  const geometries = new Set(), prepared = new Map();
  const excluded = new Set(); exclude?.traverse((mesh) => excluded.add(mesh));
  root.traverse((mesh) => { if (mesh.isMesh && !excluded.has(mesh)) geometries.add(mesh.geometry); });
  try {
    for (const geometry of geometries) prepared.set(geometry, await workerEdges(geometry));
    return hologramEdges(root, scan, exclude, prepared);
  } catch {
    prepared.forEach((geometry) => geometry.dispose());
    return hologramEdges(root, scan, exclude);
  }
}

function patch(mat, scan) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, scan);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vScanW; varying float vHurt; uniform float uDent; uniform vec3 uDentAt;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 sw = modelMatrix * vec4(transformed, 1.0);
        vHurt = uDent * smoothstep(1.75, 0.15, distance(sw.xyz, uDentAt));
        if (vHurt > 0.001) {
          vec3 q = sw.xyz * 7.0;
          vec3 n = vec3(sin(q.y * 1.7 + q.z), sin(q.z * 2.3 + q.x * 1.3), sin(q.x * 1.9 + q.y * 2.1));
          sw.xyz += n * vHurt * 0.13 + (uDentAt - sw.xyz) * vHurt * 0.34 - vec3(0.0, vHurt * 0.12, 0.0);
          mvPosition = viewMatrix * sw;
          gl_Position = projectionMatrix * mvPosition;
        }
        vScanW = sw.xyz;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vScanW; varying float vHurt; uniform float uScan; uniform float uBand; uniform float uTime; uniform vec3 uAxis;')
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float s = dot(vScanW, uAxis);
        vec3 ice = vec3(0.50, 0.86, 1.0);
        if (s > uScan) {
          float rim = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.0);
          vec3 g3 = abs(fract(vScanW * 9.0) - 0.5);
          float grid = max(max(smoothstep(0.455, 0.5, g3.y), smoothstep(0.47, 0.5, g3.z) * 0.6), smoothstep(0.47, 0.5, g3.x) * 0.4);
          float lines = 0.5 + 0.5 * step(0.45, fract(vScanW.y * 17.0 - uTime * 1.4));
          float sweep = pow(0.5 + 0.5 * sin(vScanW.y * 2.4 - uTime * 2.6), 14.0);
          vec3 holo = vec3(0.012, 0.15, 0.27) * lines + vec3(0.30, 0.82, 1.0) * (rim * 1.25 + grid * 0.55 + sweep * 0.45);
          gl_FragColor = vec4(holo, 1.0);
        }
        if (vHurt > 0.001) {
          float scrape = step(0.55, fract(sin(dot(floor(vScanW * 23.0), vec3(12.9, 78.2, 37.7))) * 43758.5));
          gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.035, 0.03, 0.028) + scrape * vec3(0.16, 0.15, 0.14), clamp(vHurt * 1.5, 0.0, 0.85));
        }
        float edge = exp(-abs(s - uScan) * 22.0) + exp(-abs(s - uBand) * 16.0) * 0.35;
        gl_FragColor.rgb += ice * edge;`);
  };
  mat.customProgramCacheKey = () => 'scan';
}

const paint = (color, extra = {}) => new THREE.MeshPhysicalMaterial({
  color, metalness: 0.55, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, ...extra,
});

// Replace or tune materials by name; every material is cloned so shared models stay independent.
export function dress(root, rules = [], scan) {
  const seen = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const src = o.material;
    if (!seen.has(src)) {
      const rule = rules.find(([re]) => re.test(src.name));
      let m = rule ? rule[1](src) : src.clone();
      m.name = src.name;
      // True light transmission renders the whole scene twice every frame, so glass is simply see-through.
      if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, 0.4); m.depthWrite = false; }
      if (m.isMeshStandardMaterial) m.envMapIntensity = 1.2;
      for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap']) if (m[k]) m[k].anisotropy = 8;
      if (scan) patch(m, scan);
      seen.set(src, m);
    }
    o.material = seen.get(src);
  });
  return root;
}

const glass = () => new THREE.MeshPhysicalMaterial({ color: '#05070a', metalness: 0.9, roughness: 0.04, clearcoat: 1 });
const keepNormal = (make) => (src) => { const m = make(); if (src.normalMap) m.normalMap = src.normalMap; return m; };

export const LOOKS = {
  pagani: [[/^PAG_HUAYRA_PAINT/, keepNormal(() => paint('#8e0610'))]],
  porsche: [[/EXT_Carpaint(\.|_Plastic)/i, keepNormal(() => paint('#c9ccd1', { metalness: 0.85, roughness: 0.28 }))]],
  ferrari: [[/F40_Skin/, (s) => { const m = s.clone(); m.roughness = 0.24; m.metalness = 0.35; return m; }]],
  ghost: [[/primary_paint/, () => paint('#04060b', { metalness: 0.7, roughness: 0.22 })], [/secondary_paint/, () => paint('#a9acb0', { metalness: 1, roughness: 0.28 })]],
  actros: [
    [/^actros_body/, keepNormal(() => paint('#d9dde2', { metalness: 0.35, roughness: 0.3 }))],
    [/glass/i, glass],
    [/porno/, (s) => { const m = s.clone(); m.color = new THREE.Color('#4a4f58'); m.metalness = 0.6; m.roughness = 0.4; m.polygonOffset = true; m.polygonOffsetFactor = 2; m.polygonOffsetUnits = 4; return m; }],
  ],
  deck: [[/./, () => new THREE.MeshStandardMaterial({ color: '#2a2e34', metalness: 0.85, roughness: 0.42 })]],
};

export async function loadCar(name, scan) {
  const car = dress(await loadModel(name), LOOKS[name], scan);
  // Normalise: real-world length, wheels on y = 0, centred, nose towards +z.
  const box = new THREE.Box3().setFromObject(car), size = box.getSize(new THREE.Vector3());
  const target = { pagani: 4.6, porsche: 4.55, ferrari: 4.45, ghost: 5.0, ninja: 2.75, sprinter: 5.2 }[name] || 4.6;
  let probe = new THREE.Box3().setFromObject(car).getSize(new THREE.Vector3());
  if (probe.x > probe.z) { car.rotation.y = Math.PI / 2; car.updateMatrixWorld(true); }
  const k = target / Math.max(size.x, size.z);
  car.scale.multiplyScalar(k);
  box.setFromObject(car);
  const c = box.getCenter(new THREE.Vector3());
  car.position.sub(new THREE.Vector3(c.x, box.min.y, c.z));
  const g = new THREE.Group(); g.add(car); g.userData.size = box.getSize(new THREE.Vector3());
  return g;
}

const lathe = (pts, mat, seg = 48) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat); m.rotation.z = -Math.PI / 2; return m; };
function wheelMaterials(scan) {
  const rubber = new THREE.MeshStandardMaterial({ color: '#0b0c0e', roughness: 0.82, metalness: 0.05, side: THREE.DoubleSide });
  const alloy = new THREE.MeshStandardMaterial({ color: '#aeb4bd', roughness: 0.26, metalness: 1, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: '#15171a', roughness: 0.55, metalness: 0.7 });
  [rubber, alloy, dark].forEach((m) => patch(m, scan || createScan()));
  return { rubber, alloy, dark };
}
function truckWheel(width, { rubber, alloy, dark }) {
  const g = new THREE.Group(), h = width / 2;
  const tread = [[0.345, -h * 0.82], [0.42, -h], [0.5, -h * 0.9], [0.54, -h * 0.66]];
  for (let i = 0; i < 4; i++) { const a = -h * 0.62 + i * h * 0.41; tread.push([0.54, a], [0.515, a + h * 0.05], [0.54, a + h * 0.1]); }
  tread.push([0.54, h * 0.66], [0.5, h * 0.9], [0.42, h], [0.345, h * 0.82]);
  g.add(lathe(tread, rubber));
  g.add(lathe([[0.35, h * 0.84], [0.33, h * 0.92], [0.3, h * 0.7], [0.27, h * 0.34], [0.19, h * 0.3], [0.17, h * 0.62], [0.11, h * 0.68], [0.09, h * 0.98], [0, h]], alloy));
  g.add(lathe([[0.35, -h * 0.8], [0.35, h * 0.28], [0, h * 0.28]], dark));
  const hole = new THREE.CylinderGeometry(0.036, 0.036, 0.02, 14), nut = new THREE.CylinderGeometry(0.017, 0.017, 0.05, 8);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const o = new THREE.Mesh(hole, dark); o.rotation.z = Math.PI / 2; o.position.set(h * 0.5, Math.cos(a) * 0.24, Math.sin(a) * 0.24); g.add(o);
    const n = new THREE.Mesh(nut, alloy); n.rotation.z = Math.PI / 2; n.position.set(h * 0.7, Math.cos(a + 0.31) * 0.135, Math.sin(a + 0.31) * 0.135); g.add(n);
  }
  return g;
}

// The wheel assembly is static. Bake its identical materials into three draws
// instead of drawing every tread, bolt and recess separately on every frame.
function batchWheels(root) {
  root.updateMatrixWorld(true);
  const groups = new Map(), originals = new Set();
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    if (mesh.matrixWorld.determinant() < 0 && geometry.index) {
      const indices = geometry.index.array;
      for (let i = 0; i < indices.length; i += 3) [indices[i], indices[i + 2]] = [indices[i + 2], indices[i]];
    }
    if (!groups.has(mesh.material)) groups.set(mesh.material, []);
    groups.get(mesh.material).push(geometry); originals.add(mesh.geometry);
  });
  const result = new THREE.Group();
  for (const [material, geometries] of groups) {
    const merged = mergeGeometries(geometries);
    if (!merged) throw new Error('Could not prepare recovery truck wheels.');
    merged.computeBoundingSphere(); result.add(new THREE.Mesh(merged, material));
    geometries.forEach((geometry) => geometry.dispose());
  }
  originals.forEach((geometry) => geometry.dispose());
  return result;
}

// Mercedes cab and chassis + flatbed deck + a car sitting on the deck.
export async function buildRig(scan, carName = 'pagani', onProgress, carScan = scan) {
  const [cabRaw, deckRaw, car] = await Promise.all([loadModel('actros', onProgress), loadModel('deck'), loadCar(carName, carScan)]);
  const rig = new THREE.Group();
  const cab = dress(cabRaw, LOOKS.actros, scan);
  cab.updateMatrixWorld(true);
  const drop = [];
  cab.traverse((o) => {
    if (!o.isMesh) return;
    const bb = new THREE.Box3().setFromObject(o);
    if (/semi_frame/.test(o.material.name) || bb.max.y > 5 || bb.min.x < -2.5) drop.push(o);   // stray helper pieces
  });
  drop.forEach((o) => o.removeFromParent());
  cab.updateMatrixWorld(true);
  // Blank plates over the maker's emblem and lettering: the site shows no vehicle logos.
  const probe = new THREE.Raycaster();
  const cover = (x, y, w, h, mat) => {
    let z = -99;
    for (const fx of [-0.45, 0, 0.45]) for (const fy of [-0.45, 0, 0.45]) {
      probe.set(new THREE.Vector3(x + fx * w, y + fy * h, 8), new THREE.Vector3(0, 0, -1));
      const hit = probe.intersectObject(cab, true)[0]; if (hit) z = Math.max(z, hit.point.z);
    }
    const s = new THREE.Shape(), r = h / 2, a = w / 2 - r;
    s.absarc(a, 0, r, -Math.PI / 2, Math.PI / 2); s.absarc(-a, 0, r, Math.PI / 2, Math.PI * 1.5);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
    patch(mat, scan || createScan());
    const plate = new THREE.Mesh(geo, mat); plate.position.set(x, y, z - 0.012); rig.add(plate);
  };
  cover(0, 1.76, 1.04, 0.47, paint('#d9dde2', { metalness: 0.35, roughness: 0.3 }));
  cover(0.67, 1.925, 0.46, 0.13, paint('#d9dde2', { metalness: 0.35, roughness: 0.3 }));
  cover(0, 2.2, 0.14, 0.14, paint('#d9dde2', { metalness: 0.35, roughness: 0.3 }));
  // The cab model ships without wheels, so fit them at its three axles.
  const wheels = new THREE.Group(), materials = wheelMaterials(scan);
  for (const [z, w] of [[1.58, 0.42], [-0.77, 0.62], [-2.37, 0.62]]) {
    for (const side of [-1, 1]) { const wh = truckWheel(w, materials); wh.position.set(side * (1.22 - w / 2), 0.54, z); wh.scale.x = side; wheels.add(wh); }
  }
  rig.add(batchWheels(wheels));
  rig.add(cab);

  const deck = dress(deckRaw, LOOKS.deck, scan);
  const turn = new THREE.Group(); turn.add(deck); turn.rotation.y = Math.PI / 2;
  const holder = new THREE.Group(); holder.add(turn);
  let b = new THREE.Box3().setFromObject(holder);
  const s = b.getSize(new THREE.Vector3());
  holder.scale.set(2.5 / s.x, 6.9 / s.z * 0.92, 6.9 / s.z);
  b = new THREE.Box3().setFromObject(holder);
  holder.position.set(-(b.min.x + b.max.x) / 2, 0.78 - b.min.y, 0.18 - b.max.z);
  rig.add(holder); rig.updateMatrixWorld(true);

  // Find the deck surface under both axles so the car sits on it at the right angle.
  const ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
  const height = (z) => {
    const hits = [-0.75, 0.75, -0.3, 0.3].map((x) => { ray.set(new THREE.Vector3(x, 8, z), down); return ray.intersectObject(holder, true)[0]?.point.y; }).filter((y) => y !== undefined);
    return hits.length ? Math.max(...hits) : 1.4;
  };
  const mid = -2.55, front = height(mid + 1.4), back = height(mid - 1.4);
  car.position.set(0, (front + back) / 2 + 0.01, mid);
  car.rotation.x = Math.atan2(back - front, 2.8);
  rig.add(car);

  const centre = new THREE.Box3().setFromObject(cab).union(new THREE.Box3().setFromObject(holder));
  const mz = (centre.min.z + centre.max.z) / 2;
  const root = new THREE.Group(); rig.position.z = -mz; root.add(rig);
  root.userData = { rig, holder, car, deckY: car.position.y, restZ: car.position.z, pitch: car.rotation.x };
  return root;
}

// A dark studio with long softboxes: this is what gives paint its premium reflections.
export function studioEnvironment(renderer, { warm = '#ffd9a8', cool = '#bcd9ff', sky = '#06080c' } = {}) {
  const room = new THREE.Scene(); room.background = new THREE.Color(sky);
  const panel = (w, h, color, power, pos) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); room.add(m);
  };
  panel(16, 5, '#ffffff', 3.2, [0, 11, 0]);
  panel(18, 1.3, cool, 5, [-10, 4, 2]);
  panel(18, 1.0, warm, 4.5, [10, 3, -3]);
  panel(8, 2.4, '#ffffff', 2.2, [2, 4, 12]);
  panel(10, 0.7, cool, 3, [-3, 1.2, -12]);
  panel(40, 40, '#11151c', 1, [0, -8, 0]);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(room, 0.025).texture; pm.dispose();
  return tex;
}

export function glowTexture(inner, outer = 'rgba(0,0,0,0)') {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const flat = (w, h, material, y) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  m.rotation.x = -Math.PI / 2; m.position.y = y; return m;
};
export const contactShadow = (w, l, y = 0.012, o = 0.9) =>
  flat(w, l, new THREE.MeshBasicMaterial({ map: glowTexture(`rgba(0,0,0,${o})`), transparent: true, depthWrite: false }), y);
