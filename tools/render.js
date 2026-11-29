// Renders the site's still photography from the real 3D models. Dev only: open /_render.html.
import * as THREE from 'three';
import { buildRig, loadCar, studioEnvironment, glowTexture, flat, contactShadow } from '../src/studio.js';

const W = 1920, H = 1200;
const canvas = document.querySelector('canvas');
const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: true });
r.setPixelRatio(1); r.setSize(W, H, false);
r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;

let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const V = (...a) => new THREE.Vector3(...a);

function backdrop(top, mid, low) {
  const c = document.createElement('canvas'); c.width = 16; c.height = 512;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, top); g.addColorStop(0.52, mid); g.addColorStop(1, low); x.fillStyle = g; x.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function noise(size, base, spread, repeat) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), d = x.createImageData(size, size);
  for (let i = 0; i < d.data.length; i += 4) { const v = base + (rnd() - 0.5) * spread; d.data.set([v, v, v, 255], i); }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); return t;
}
function bokeh(scene, n, colors, { r0 = 34, r1 = 80, y0 = 0.3, y1 = 9, size = 1.2, opacity = 0.8 }) {
  const maps = colors.map((c) => glowTexture(c));
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = r0 + rnd() * (r1 - r0), s = size * (0.25 + rnd() * rnd() * 1.6);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[i % maps.length], transparent: true, opacity: opacity * (0.35 + rnd() * 0.65), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sp.position.set(Math.cos(a) * d, y0 + rnd() * (y1 - y0), Math.sin(a) * d); sp.scale.setScalar(s); scene.add(sp);
  }
}
const box = (scene, w, h, d, mat, pos) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...pos); m.receiveShadow = true; scene.add(m); return m; };
const glowBar = (color, power) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) });

function ground(scene, { color, rough, metal, map, mirrorOf, mirror = 0 }) {
  const m = flat(300, 300, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, roughnessMap: map || null, transparent: mirror > 0, opacity: 1 - mirror }), 0);
  m.receiveShadow = true; scene.add(m);
  if (mirror && mirrorOf) { const copy = mirrorOf.clone(true); copy.scale.y *= -1; scene.add(copy); }
}

const SHOTS = {
  // name: [subject, camera, target, fov, setup]
  highway: { rig: 'pagani', cam: [13.5, 2.6, 8.5], at: [0, 1.55, 0], fov: 30, env: {}, sky: ['#02040a', '#14233c', '#05070b'], set(s, o) {
    ground(s, { color: '#0b0d11', rough: 0.34, metal: 0.55, map: noise(512, 150, 120, 40), mirrorOf: o, mirror: 0.14 });
    for (let z = -80; z < 80; z += 6) box(s, 0.16, 0.01, 3, glowBar('#cfd9e6', 0.5), [3.4, 0.012, z]);
    for (const [x, c] of [[-9, '#ff6a2b'], [-11.5, '#ffb057'], [9.5, '#8fc4ff']]) box(s, 0.05, 0.05, 180, glowBar(c, 2.4), [x, 0.9 + rnd() * 0.4, 0]);
    bokeh(s, 260, ['rgba(255,196,120,1)', 'rgba(150,200,255,1)', 'rgba(255,110,70,1)'], { y1: 7, size: 1.5 });
  } },
  city: { car: 'pagani', cam: [4.6, 1.05, 5.6], at: [0, 0.55, 0.2], fov: 30, env: { cool: '#8fbcff', warm: '#ffb36b' }, sky: ['#03050c', '#101a30', '#04060a'], set(s, o) {
    ground(s, { color: '#080a0e', rough: 0.2, metal: 0.7, map: noise(512, 110, 110, 36), mirrorOf: o, mirror: 0.28 });
    bokeh(s, 380, ['rgba(255,190,110,1)', 'rgba(130,185,255,1)', 'rgba(255,255,255,1)'], { r0: 26, r1: 70, y1: 16, size: 1.7 });
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, d = 52 + rnd() * 30, h = 6 + rnd() * 26; box(s, 3 + rnd() * 4, h, 3, new THREE.MeshBasicMaterial({ color: '#070b14' }), [Math.cos(a) * d, h / 2, Math.sin(a) * d]); }
  } },
  desert: { car: 'porsche', cam: [-6.2, 1.5, 4.8], at: [0.2, 0.6, 0], fov: 31, env: { warm: '#ff9a4a', cool: '#8a7ad8', sky: '#3a2418' }, sky: ['#0d1230', '#c9713b', '#3b2112'], set(s) {
    const g = new THREE.PlaneGeometry(220, 220, 220, 220), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.hypot(x, y); const k = Math.min(1, Math.max(0, (d - 5) / 22)); p.setZ(i, k * (Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2) * 2.2 + Math.sin(y * 0.19) * 0.8) + Math.sin(x * 2.4 + y * 0.9) * 0.018 - 0.05); }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#a86a35', roughness: 0.96, bumpMap: noise(512, 128, 255, 60), bumpScale: 2.2 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; s.add(m);
    const sun = new THREE.DirectionalLight('#ffb066', 3.4); sun.position.set(-14, 5, -9); s.add(sun);
    s.fog = new THREE.Fog('#a4592f', 28, 105);
    bokeh(s, 3, ['rgba(255,206,140,1)'], { r0: 60, r1: 70, y0: 4, y1: 7, size: 14, opacity: 0.7 });
  } },
  basement: { car: 'ferrari', cam: [5.6, 1.35, 5.2], at: [0, 0.5, 0], fov: 31, env: { cool: '#dce8ff', warm: '#ffd7a0', sky: '#0c0d0f' }, sky: ['#08090a', '#15171a', '#08090a'], set(s, o) {
    ground(s, { color: '#17181a', rough: 0.3, metal: 0.4, map: noise(512, 150, 130, 26), mirrorOf: o, mirror: 0.2 });
    const concrete = new THREE.MeshStandardMaterial({ color: '#3b3d40', roughness: 0.9, bumpMap: noise(256, 128, 200, 3), bumpScale: 1 });
    for (const x of [-12, -4.5, 3, 10.5]) { box(s, 0.9, 5, 0.9, concrete, [x, 2.5, -8]); box(s, 0.93, 0.5, 0.93, new THREE.MeshStandardMaterial({ color: '#c8921c', roughness: 0.6 }), [x, 0.75, -8]); }
    box(s, 60, 8, 0.5, concrete, [0, 4, -15]);
    for (const z of [-11, -5, 1]) for (const x of [-9, 0, 9]) box(s, 3.8, 0.05, 0.14, glowBar('#e4eeff', 3), [x, 4.4, z]);
    for (let x = -10; x <= 10; x += 3.4) box(s, 0.09, 0.01, 6, glowBar('#d9b65c', 0.55), [x, 0.012, -2]);
    s.fog = new THREE.Fog('#0b0c0e', 15, 40);
  } },
  luxury: { car: 'ghost', cam: [-6.4, 1.5, 5.8], at: [0, 0.72, 0], fov: 29, env: { cool: '#cfe0ff', warm: '#ffd79a' }, sky: ['#020203', '#17130d', '#020203'], set(s, o) {
    ground(s, { color: '#050506', rough: 0.12, metal: 0.85, mirrorOf: o, mirror: 0.32 });
    for (let i = -7; i <= 7; i++) box(s, 0.07, 9, 0.07, glowBar('#e8bd72', 0.55 + (i % 3 === 0 ? 1.4 : 0)), [i * 2.1, 4.5, -13]);
    s.add(flat(20, 20, new THREE.MeshBasicMaterial({ map: glowTexture('rgba(232,189,114,.34)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0.008));
  } },
  loaded: { rig: 'ferrari', cam: [-11.5, 4.4, -10.5], at: [0, 1.5, -0.6], fov: 31, env: { warm: '#ffc98a' }, sky: ['#030509', '#131c2b', '#050608'], set(s, o) {
    ground(s, { color: '#0a0b0e', rough: 0.28, metal: 0.65, map: noise(512, 130, 100, 30), mirrorOf: o, mirror: 0.2 });
    bokeh(s, 200, ['rgba(255,196,120,1)', 'rgba(150,200,255,1)'], { y1: 8, size: 1.6 });
  } },
  profile: { rig: 'pagani', cam: [21, 2.7, 0], at: [0, 1.75, 0], fov: 28, env: {}, sky: ['#05070b', '#0e141f', '#050608'], set(s, o) {
    ground(s, { color: '#07080b', rough: 0.18, metal: 0.8, mirrorOf: o, mirror: 0.24 });
  } },
  top: { rig: 'pagani', cam: [0, 40, 0.001], at: [0, 0, 0], fov: 18, size: [300, 720], clear: true, env: {}, set() {} },
};

export async function render(name) {
  const shot = SHOTS[name], scene = new THREE.Scene();
  const [w, h] = shot.size || [W, H]; r.setSize(w, h, false);
  scene.environment = studioEnvironment(r, shot.env);
  scene.background = shot.clear ? null : backdrop(...shot.sky);
  const subject = shot.rig ? await buildRig(null, shot.rig) : await loadCar(shot.car);
  subject.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(subject);
  const key = new THREE.DirectionalLight('#fff0dc', 2.1); key.position.set(7, 12, 6); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; scene.add(key);
  const rim = new THREE.DirectionalLight('#7fb2ff', 2.4); rim.position.set(-9, 5, -8); scene.add(rim);
  shot.set(scene, subject);
  if (!shot.clear) scene.add(contactShadow(shot.rig ? 4.4 : 3.2, shot.rig ? 11 : 6.2, 0.015, 0.8));
  const cam = new THREE.PerspectiveCamera(shot.fov, w / h, 0.3, 400);
  cam.position.copy(V(...shot.cam)); cam.lookAt(V(...shot.at));
  r.render(scene, cam);
  const url = canvas.toDataURL('image/webp', 0.88);
  await fetch(`/__save?name=${name}`, { method: 'POST', body: url });
  return url.length;
}
window.renderShot = render;
window.SHOT_NAMES = Object.keys(SHOTS);
