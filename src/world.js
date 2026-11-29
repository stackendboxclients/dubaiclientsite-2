// One live hologram world behind the whole page. Each section describes a "state"
// (camera, load progress, which car, which effects) and the world eases into it.
import * as THREE from 'three';
import { buildRig, loadCar, createScan, hologramEdges, studioEnvironment, glowTexture, flat, contactShadow } from './studio.js';

const ICE = new THREE.Color('#58ccff'), GOLD = new THREE.Color('#ffc978'), RED = new THREE.Color('#ff3b47');
const clamp = (v) => Math.min(1, Math.max(0, v));
const span = (p, a, b) => clamp((p - a) / (b - a));
const smooth = (v) => v * v * (3 - 2 * v);

export const DEFAULT = { yaw: -0.95, dist: 21, h: 5.4, look: 1.5, x: 0, y: 0, holo: 0, speed: 2, load: 1, car: 'pagani', fx: [], dim: 1, loop: 0, pace: 1 };

export async function createWorld(canvas, { reduced = false, onReady, labels = [] } = {}) {
  const lowEnd = Math.min(innerWidth, innerHeight) < 700 || (navigator.hardwareConcurrency || 8) <= 4;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const small = () => innerWidth < 1024;
  // Keep antialiasing, while avoiding excess pixel work on small/high-density screens.
  const wanted = () => Math.min(lowEnd ? 1.25 : 1.5, Math.max(1, devicePixelRatio));
  let ratio = wanted(), slow = 0;
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#03060b');
  scene.fog = new THREE.Fog('#03060b', 38, 95);
  scene.environment = studioEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 220);
  const key = new THREE.DirectionalLight('#fff1df', 1.5); key.position.set(6, 9, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#6fb4ff', 2.4); rim.position.set(-8, 4, -7); scene.add(rim);
  const time = { value: 0 };
  const glow = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const lineMat = (color, opacity = 1) => new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });

  const solid = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, ...extra });

  // ---------- Ground: a holographic road that streams past ----------
  const travel = { value: 0 };
  const ground = flat(240, 240, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { travel, time },
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform float travel; uniform float time; varying vec3 w;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+1.0), f.x), f.y); }
      // a line of half-width h at distance d, smoothed over the size of one pixel
      float line(float d, float h){ float a = fwidth(d) * 1.4; return 1.0 - smoothstep(h - a, h + a, d); }
      void main(){
        vec2 p = vec2(w.x, w.z + travel); float d = length(w.xz);
        float detail = noise(p * 6.0) * 0.55 + noise(p * 1.3) * 0.45;
        float wet = smoothstep(0.35, 0.8, noise(p * 0.22));
        vec3 c = vec3(0.012, 0.022, 0.036) * (0.75 + detail * 0.5);
        c += vec3(0.05, 0.17, 0.3) * wet * exp(-d * 0.07);
        float streak = exp(-pow((abs(w.x) - 5.4) * 0.8, 2.0)) * (0.4 + 0.6 * noise(vec2(w.x * 3.0, p.y * 0.12)));
        c += mix(vec3(0.05, 0.2, 0.36), vec3(0.3, 0.18, 0.06), step(0.0, w.x)) * streak * 0.55;
        c += vec3(0.1, 0.32, 0.55) * exp(-d * d * 0.018) * 0.55;
        float dash = smoothstep(0.0, 0.06, fract(p.y / 6.0)) * (1.0 - smoothstep(0.5, 0.56, fract(p.y / 6.0)));
        float lanes = line(abs(abs(w.x) - 3.7), 0.055) + line(abs(abs(w.x) - 7.6), 0.045) * dash;
        c += vec3(1.0, 0.74, 0.38) * lanes * 0.85;
        vec2 g = abs(fract(p / 8.0 - 0.5) - 0.5) * 8.0;
        c += vec3(0.1, 0.45, 0.8) * (line(g.x, 0.012) + line(g.y, 0.012)) * 0.2 * smoothstep(40.0, 6.0, d);
        float r = mod(time * 6.0, 40.0);
        c += vec3(0.2, 0.65, 1.0) * exp(-pow((d - r) * 2.2, 2.0)) * (1.0 - r / 40.0) * 0.3;
        gl_FragColor = vec4(c, smoothstep(75.0, 20.0, d)); }`,
  }), 0);
  scene.add(ground);
  scene.add(flat(30, 30, new THREE.MeshBasicMaterial({ map: glowTexture('rgba(38,120,200,.42)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), -0.03));

  // ---------- City of light on both sides, and rising data motes ----------
  const city = new THREE.Group(); scene.add(city);
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  function windows(tint) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 256, 1024); g.addColorStop(0, '#0d2038'); g.addColorStop(1, '#040a14'); x.fillStyle = g; x.fillRect(0, 0, 256, 1024);
    for (let row = 6; row < 1020; row += 16) { x.fillStyle = 'rgba(90,150,210,.16)'; x.fillRect(0, row + 12, 256, 1); for (let col = 8; col < 248; col += 20) if (rnd() > 0.66) { x.fillStyle = rnd() > 0.8 ? '#ffd08a' : tint; x.globalAlpha = 0.25 + rnd() * 0.75; x.fillRect(col, row, 13, 7); x.globalAlpha = 1; } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  // GPU-batched Dubai-style towers. The central road remains clear on both sides.
  // The same travel uniform moves every building, avoiding per-building JS updates.
  const cityMaterial = (material) => {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.cityTravel = travel;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float cityTravel;')
        .replace('#include <project_vertex>', `#include <project_vertex>
          #ifdef USE_INSTANCING
            vec4 cityWorld = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
            float originZ = instanceMatrix[3].z;
            cityWorld.z += mod(originZ + 75.0 + cityTravel, 150.0) - 75.0 - originZ;
            mvPosition = viewMatrix * cityWorld;
            gl_Position = projectionMatrix * mvPosition;
          #endif`);
    };
    material.customProgramCacheKey = () => 'batched-dubai-city';
    return material;
  };
  const facades = ['#7fd4ff', '#bfe6ff', '#4fb2f0'].map((t) => cityMaterial(new THREE.MeshBasicMaterial({ map: windows(t), toneMapped: false })));
  const cap = cityMaterial(new THREE.MeshBasicMaterial({ color: '#0a1626' }));
  const unit = new THREE.BoxGeometry(1, 1, 1), crown = new THREE.CylinderGeometry(0.02, 0.5, 1, 4);
  const blocks = [[], [], []], rooftops = [], spires = [];
  for (let i = 0; i < 70; i++) {
    const w = 2 + rnd() * 3, height = 5 + rnd() * rnd() * 24;
    const x = (i % 2 ? 1 : -1) * (11 + rnd() * 24), z = -75 + rnd() * 150;
    // Receding setbacks and slender crowns evoke Dubai's skyline without copying a model.
    const tiers = i % 10 === 0 ? 6 : i % 4 === 0 ? 3 : 1;
    for (let tier = 0; tier < tiers; tier++) {
      const h = tiers === 1 ? height : height / tiers * (tier === 0 ? 1.25 : 1);
      const y = tiers === 1 ? h / 2 : height / tiers * tier + h / 2;
      const width = w * (1 - tier / (tiers + 1) * .7);
      blocks[i % 3].push([x, y, z, width, h, width]);
      rooftops.push([x, y + h / 2, z, width, .06, width]);
    }
    if (tiers > 1) spires.push([x, height + height * .12, z, w * .55, height * .28, w * .55]);
  }
  const instance = new THREE.Object3D();
  const batch = (geometry, material, transforms) => {
    const mesh = new THREE.InstancedMesh(geometry, material, transforms.length);
    transforms.forEach(([x, y, z, w, h, d], i) => {
      instance.position.set(x, y, z); instance.scale.set(w, h, d); instance.updateMatrix();
      mesh.setMatrixAt(i, instance.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    // Shader movement wraps the street, so its bounds cannot be inferred from static matrices.
    mesh.frustumCulled = false;
    city.add(mesh);
  };
  blocks.forEach((transforms, i) => batch(unit, facades[i], transforms));
  batch(unit, cap, rooftops); batch(crown, cap, spires);
  const N = small() ? 350 : 900, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) pos.set([(rnd() - 0.5) * 44, rnd() * 13, (rnd() - 0.5) * 60], i * 3);
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: '#8fdcff', size: 0.13, map: glowTexture('rgba(255,255,255,1)'), alphaTest: 0.02, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(motes);

  // ---------- Effects, one group each, faded in and out by weight ----------
  const stage = new THREE.Group(); scene.add(stage);       // turns with the truck
  const fx = {};
  const addFx = (name, parent = stage) => { const g = new THREE.Group(); g.visible = false; g.userData.w = 0; parent.add(g); fx[name] = g; return g; };
  const ring = (g, r, color, opacity, y = 0.03, arc = Math.PI * 2, thick = 0.03) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r, r + thick, 128, 1, 0, arc), glow(color, opacity)); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); return m;
  };
  const base = addFx('base');
  ring(base, 6.4, ICE, 0.5); ring(base, 7.2, ICE, 0.2);
  const arcA = ring(base, 6.8, GOLD, 0.9, 0.04, 1.2, 0.07), arcB = ring(base, 5.8, ICE, 0.6, 0.05, 2.1);

  const wheels = addFx('wheels');
  const wheelRings = [];
  for (const [x, z] of [[-1.05, -1.0], [1.05, -1.0], [-1.05, -3.9], [1.05, -3.9]]) {
    const g = new THREE.Group(); g.position.set(x, 1.75, z); g.rotation.y = Math.PI / 2;
    for (const [r, c] of [[0.52, GOLD], [0.7, ICE]]) g.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 64, r > 0.6 ? 4.4 : Math.PI * 2), glow(c, 0.95)));
    wheels.add(g); wheelRings.push(g);
  }
  const scanFx = addFx('scan');
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), glow(ICE, 0.13)); sheet.position.y = 2.2;
  sheet.add(new THREE.LineSegments(new THREE.EdgesGeometry(sheet.geometry), lineMat(ICE, 1))); scanFx.add(sheet);
  const beacon = addFx('beacon');
  const cones = [0, Math.PI].map((a, i) => {
    const g = new THREE.ConeGeometry(2.2, 11, 32, 1, true); g.translate(0, -5.5, 0); g.rotateZ(Math.PI / 2);
    const m = new THREE.Mesh(g, glow(i ? RED : GOLD, 0.028)); m.position.set(0, 4.45, 3.1); m.rotation.y = a; beacon.add(m); return m;
  });
  const waves = [0, 1, 2].map(() => ring(beacon, 1, RED, 0.8, 0.06, Math.PI * 2, 0.04));
  const pulse = addFx('pulse');
  const shells = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial({ color: GOLD, wireframe: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.position.set(0, 2.1, -0.7); pulse.add(m); return m; });
  const zig = []; for (let i = 0; i <= 40; i++) zig.push(new THREE.Vector3(-4 + i * 0.2, 3.6 + (i % 8 === 3 ? 0.9 : i % 8 === 4 ? -0.6 : 0), -2.4));
  const heart = new THREE.Line(new THREE.BufferGeometry().setFromPoints(zig), lineMat(GOLD, 1)); pulse.add(heart);
  const dunes = addFx('dunes', scene);
  const duneGeo = new THREE.PlaneGeometry(90, 90, 70, 70), dp = duneGeo.attributes.position;
  for (let i = 0; i < dp.count; i++) { const x = dp.getX(i), y = dp.getY(i), k = clamp((Math.hypot(x * 1.4, y) - 8) / 16); dp.setZ(i, k * (Math.sin(x * 0.2 + Math.sin(y * 0.11) * 2) * 2.4 + Math.sin(y * 0.33) * 0.9) + 0.02); }
  const duneMesh = new THREE.Mesh(duneGeo, new THREE.MeshBasicMaterial({ color: '#e09a4a', wireframe: true, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })); duneMesh.rotation.x = -Math.PI / 2; dunes.add(duneMesh);
  const ceiling = addFx('ceiling', scene);
  addFx('bed');
  const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(15, 7.4, 0.2));
  const beams = Array.from({ length: 11 }, (_, i) => { const l = new THREE.LineSegments(frameGeo, lineMat(i % 3 ? ICE : GOLD, 0.65)); l.position.set(0, 3.7, -30 + i * 6); ceiling.add(l); return l; });
  const box = addFx('box');
  const shell = new THREE.BoxGeometry(3, 2, 5.6);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', metalness: 0.1, roughness: 0.02, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 2.4 });
  const crate = new THREE.Mesh(shell, glassMat); crate.position.set(0, 2.42, -2.55); box.add(crate);
  for (const x of [-1.5, 1.5]) for (const y of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 5.6), solid('#e9eef4', { metalness: 1, roughness: 0.2 })); rail.position.set(x, y, 0); crate.add(rail); }
  for (const x of [-1.5, 1.5]) for (const z of [-2.8, -0.9, 0.9, 2.8]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2, 0.08), solid('#e9eef4', { metalness: 1, roughness: 0.2 })); post.position.set(x, 0, z); crate.add(post); }
  for (const z of [-2.8, 2.8]) for (const y of [-1, 1]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(3, 0.08, 0.08), solid('#e9eef4', { metalness: 1, roughness: 0.2 })); bar.position.set(0, y, z); crate.add(bar); }
  const stream = addFx('stream');
  const drops = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), glow(GOLD, 0.95)); stream.add(m); return m; });
  const pin = addFx('pin');
  const drop = new THREE.Group(); drop.position.set(0, 0, -9.5); pin.add(drop);
  const head = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 12, 48), glow(GOLD, 0.75)); head.position.y = 3.2; drop.add(head);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 24, 1, true), glow(GOLD, 0.22)); tail.rotation.x = Math.PI; tail.position.y = 2.2; drop.add(tail);
  const pinRings = [0, 1, 2].map(() => ring(drop, 1, GOLD, 0.9, 0.07, Math.PI * 2, 0.05));
  const routes = addFx('routes', scene);
  const COUNT = labels.length || 10;
  const arcs = Array.from({ length: COUNT }, (_, i) => {
    const a = (i / COUNT) * Math.PI * 2 + 0.31, r = 11 + (i % 2) * 5.5;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(Math.cos(a) * r * 0.5, 7 + (i % 3) * 2, Math.sin(a) * r * 0.5), new THREE.Vector3(Math.cos(a) * r, 0.1, Math.sin(a) * r));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.035, 6), glow(i % 3 ? ICE : GOLD, 0.7)); routes.add(tube);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), glow(GOLD)); routes.add(dot);
    const end = ring(routes, 0.6, GOLD, 0.9, 0.08, Math.PI * 2, 0.08); end.position.x = curve.v2.x; end.position.z = curve.v2.z;
    return { curve, dot, tube };
  });
  // Accident: broken glass and parts scattered on the road.
  const wreck = addFx('damage');
  const shard = new THREE.TetrahedronGeometry(0.12);
  for (let i = 0; i < 46; i++) { const m = new THREE.Mesh(shard, i % 3 ? solid('#9fd8ff', { metalness: 0.9, roughness: 0.15 }) : solid('#7a0d12')); m.position.set(Math.sin(i * 7.3) * 2.6, 0.06 + (i % 5) * 0.01, -11 + Math.cos(i * 3.1) * 2.2); m.rotation.set(i, i * 2, i * 3); m.scale.setScalar(0.35 + (i % 4) * 0.28); wreck.add(m); }
  // Smoke from a damaged or broken-down car.
  const smoke = addFx('smoke');
  const puffMap = glowTexture('rgba(190,200,212,.85)');
  const puffs = Array.from({ length: 22 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffMap, transparent: true, depthWrite: false })); smoke.add(s); return s; });
  // Warning triangle and cones placed behind the stopped car.
  const hazard = addFx('hazard');
  const tri = new THREE.Shape(); tri.moveTo(-0.9, 0); tri.lineTo(0.9, 0); tri.lineTo(0, 1.55); tri.closePath();
  const hole = new THREE.Path(); hole.moveTo(-0.55, 0.2); hole.lineTo(0, 1.15); hole.lineTo(0.55, 0.2); hole.closePath(); tri.holes.push(hole);
  const triangle = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.08, bevelEnabled: false }), solid('#ff2a2a', { emissive: '#c40d0d', emissiveIntensity: 1.4 })); triangle.position.set(2.6, 0.02, -13.2); hazard.add(triangle);
  for (const [x, z] of [[-2.4, -13.6], [-2.8, -11], [2.9, -10.4], [-2.2, -8.4]]) {
    const cone = new THREE.Group(); cone.position.set(x, 0, z);
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.95, 24), solid('#ff6a13', { emissive: '#7a2500' })); body.position.y = 0.52; cone.add(body);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.16, 24), solid('#ffffff', { emissive: '#777777' })); band.position.y = 0.52; cone.add(band);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.06, 0.66), solid('#16181c')); foot.position.y = 0.04; cone.add(foot); hazard.add(cone);
  }
  // Desert: real sand with dunes, a low sun and blowing grains.
  const desert = addFx('sand', scene);
  const sandGeo = new THREE.PlaneGeometry(120, 120, 120, 120), sp = sandGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i), k = clamp((Math.hypot(x * 1.2, y * 0.8) - 11) / 16); sp.setZ(i, k * (Math.sin(x * 0.16 + Math.sin(y * 0.09) * 2) * 2.8 + Math.sin(y * 0.27) * 1.2 + 1.2) + Math.sin(x * 3.1 + y * 1.4) * 0.025); }
  sandGeo.computeVertexNormals();
  const sandMesh = new THREE.Mesh(sandGeo, new THREE.MeshStandardMaterial({ color: '#8f5626', roughness: 1, metalness: 0 })); sandMesh.rotation.x = -Math.PI / 2; sandMesh.position.y = 0.01; desert.add(sandMesh);
  const sun = new THREE.DirectionalLight('#ffb060', 1.5); sun.position.set(-16, 7, -10); desert.add(sun);
  const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('rgba(255,196,120,1)'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); orb.position.set(-30, 12, -45); orb.scale.setScalar(22); desert.add(orb);
  const grainPos = new Float32Array(500 * 3); for (let i = 0; i < 500; i++) grainPos.set([(rnd() - 0.5) * 30, rnd() * 2.6, (rnd() - 0.5) * 34], i * 3);
  const grainGeo = new THREE.BufferGeometry(); grainGeo.setAttribute('position', new THREE.BufferAttribute(grainPos, 3));
  desert.add(new THREE.Points(grainGeo, new THREE.PointsMaterial({ color: '#ffd9a0', size: 0.14, map: glowTexture('rgba(255,255,255,1)'), transparent: true, opacity: 0.8, depthWrite: false })));
  // Motorcycle: ratchet straps pulled tight from the deck to the bike.
  const straps = addFx('straps');
  for (const [x, z] of [[-1.1, -1.55], [1.1, -1.55], [-1.1, -3.6], [1.1, -3.6]]) {
    const a = new THREE.Vector3(x, 1.45, z), b = new THREE.Vector3(x * 0.2, 2.2, z * 0.45 - 1.4);
    const dir = b.clone().sub(a), band = new THREE.Mesh(new THREE.BoxGeometry(0.07, dir.length(), 0.025), solid('#ffb020', { emissive: '#a96300', emissiveIntensity: 1.2 }));
    band.position.copy(a).add(dir.clone().multiplyScalar(0.5)); band.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()); straps.add(band);
  }
  // Basement: concrete pillars either side of the bay.
  const pillars = addFx('pillars', scene);
  for (let i = 0; i < 10; i++) { const x = (i % 2 ? 1 : -1) * 8.2, z = -24 + Math.floor(i / 2) * 11; const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7, 1.1), solid('#4b5058', { roughness: 0.95 })); p.position.set(x, 3.5, z); pillars.add(p); const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.7, 1.14), solid('#e0a81c', { emissive: '#5a3f00' })); stripe.position.set(x, 1.1, z); pillars.add(stripe); }

  // Ramp and winch cable used while loading.
  const ramp = new THREE.Group(); stage.add(ramp);
  const winch = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), lineMat(GOLD, 1)); stage.add(winch);

  // ---------- The truck and the cars ----------
  const scan = createScan(), carScan = createScan();
  carScan.uTime = scan.uTime; carScan.uAxis = scan.uAxis;
  const truck = await buildRig(scan, 'pagani', undefined, carScan);
  const { rig, holder, car: first, deckY, restZ, pitch } = truck.userData;
  // The bed (deck and car) hinges behind the cab so it can be lowered to the ground.
  const bed = new THREE.Group(), hinge = new THREE.Vector3(0, 1.0, 0.1); bed.position.copy(hinge); rig.add(bed);
  for (const part of [holder, first]) { part.position.sub(hinge); bed.add(part); }
  stage.add(truck);
  truck.add(contactShadow(4.6, 12, 0.02, 0.85));
  const edges = hologramEdges(truck, scan, first);
  const cars = { pagani: first };
  const carEdges = { pagani: hologramEdges(first, scan) };
  const zOff = rig.position.z;
  const rear = new THREE.Box3().setFromObject(rig).min.z - zOff;
  for (const x of [-0.95, 0.95]) {
    const a = new THREE.Vector3(x, 1.0, rear + 0.1), b = new THREE.Vector3(x, 0.03, rear - 3.4);
    const rail = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), lineMat(ICE, 1)); ramp.add(rail);
    for (let i = 1; i < 9; i++) { const p = a.clone().lerp(b, i / 9); ramp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p, new THREE.Vector3(x * 0.45, p.y, p.z)]), lineMat(ICE, 0.55))); }
  }
  ramp.position.z = zOff;
  onReady?.();
  const pending = {};
  function need(name) {
    if (cars[name] || pending[name]) return;
    pending[name] = loadCar(name, carScan).then((c) => {
      c.rotation.x = pitch; c.visible = false; bed.add(c); cars[name] = c; carEdges[name] = hologramEdges(c, carScan);
      carEdges[name].show(wasHolo ?? true);
      if (reduced) draw(0.016, 4);
    }).catch(() => { delete pending[name]; });
  }

  // ---------- State, loop ----------
  const target = { ...DEFAULT }, now = { ...DEFAULT, holo: 1, dist: 30, yaw: -2.2 };
  let loadClock = 0, shown = 'pagani', swap = 1, t0 = null, raf = 0, last = 0, drag = 0, hold = false, px = 0, py = 0, wasHolo = null, alive = true;
  const scanDirection = new THREE.Vector3(), dentPosition = new THREE.Vector3(), routePosition = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0), nightColor = new THREE.Color('#03060b'), sandColor = new THREE.Color('#241318');
  let labelWidths = [], viewWidth = 0, viewHeight = 0;
  function draw(dt, t) {
    if (t0 === null) t0 = t;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2 * (target.pace || 1));
    for (const n of ['yaw', 'dist', 'h', 'look', 'x', 'y', 'holo', 'speed', 'dim']) now[n] += (target[n] - now[n]) * k;
    // Looping scenes winch the car aboard again and again on their own.
    let wantLoad = target.load;
    if (target.loop && !reduced) { loadClock += dt; const p = (loadClock % 7.5) / 7.5; wantLoad = 0.38 + 0.62 * smooth(clamp((p - 0.1) / 0.7)); if (p < 0.03) now.load = 0.38; } else loadClock = 0;
    now.load += (wantLoad - now.load) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
    time.value = t; scan.uTime.value = t;
    travel.value += reduced ? 0 : dt * now.speed * 3;
    renderer.toneMappingExposure = 1.05 * now.dim;

    // Car swap: dissolve to nothing, change model, rebuild.
    need(target.car);
    if (target.car !== shown && cars[target.car]) { shown = target.car; swap = reduced ? 1 : 0; }
    swap = Math.min(1, swap + dt * 1.4);
    for (const [n, c] of Object.entries(cars)) c.visible = n === shown;

    // Opening: full hologram, then the real truck builds from back to front. Later states set their own share.
    const intro = reduced ? 1 : smooth(span(t - t0, 2.6, 5.4));
    const share = Math.max(hold ? 1 : 0, now.holo);
    const real = Math.min(intro, 1 - share, swap < 1 ? swap : 1);
    scanDirection.set(Math.sin(stage.rotation.y), 0, Math.cos(stage.rotation.y));
    scan.uAxis.value.copy(scanDirection);
    scan.uScan.value = real >= 0.995 ? 99 : -7.5 + 15 * real;
    scan.uBand.value = -99;
    const holo = real < 0.995;
    if (holo !== wasHolo) {
      edges.show(holo); Object.values(carEdges).forEach((e) => e.show(holo)); wasHolo = holo;
    }

    // Loading: approach on the ground, climb the ramp, slide to the securing position.
    const car = cars[shown], L = now.load;
    const foot = rear - 3.4, top = rear + 1.1;
    let z, y, rx;
    if (L < 0.34) { z = THREE.MathUtils.lerp(foot - 5.5, foot - 1.4, smooth(L / 0.34)); y = 0.02; rx = 0; }
    else if (L < 0.68) { const s = (L - 0.34) / 0.34; z = THREE.MathUtils.lerp(foot - 1.4, top, s); y = THREE.MathUtils.lerp(0.02, deckY, smooth(s)); rx = -Math.sin(s * Math.PI) * 0.22; }
    else { const s = smooth((L - 0.68) / 0.32); z = THREE.MathUtils.lerp(top, restZ, s); y = deckY; rx = pitch * s; }
    car.rotation.x = rx;
    // Lowered bed: the deck tips back until its tail reaches the road.
    const low = fx.bed.userData.w;
    bed.rotation.x = -0.115 * low;
    if (low > 0.01) y = L < 0.68 ? Math.max(0.02, y - low * 0.55) : y;
    // Sunk in sand until the winch pulls it free.
    const stuck = fx.sand.userData.w * (1 - clamp((L - 0.4) / 0.25));
    const damaged = fx.damage.userData.w;
    car.position.set(-hinge.x, y - stuck * 0.38 - (L >= 0.34 ? hinge.y : hinge.y), z - hinge.z);
    car.rotation.z = stuck * 0.16 + damaged * 0.045;
    const loading = L < 0.985;
    ramp.visible = loading; winch.visible = loading;
    if (loading) winch.geometry.setFromPoints([new THREE.Vector3(0, 1.75, -0.1 + zOff), new THREE.Vector3(0, y + 0.55, z + 2.15 + zOff)]);

    drag *= 0.94;
    stage.rotation.y = now.yaw + (reduced ? 0 : Math.sin(t * 0.21) * 0.09) + drag;


    for (const [name, g] of Object.entries(fx)) {
      const want = name === 'base' || target.fx.includes(name) ? 1 : 0;
      g.userData.w += (want - g.userData.w) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
      const w = g.userData.w; g.visible = w > 0.02;
      if (g.visible) g.scale.setScalar(0.7 + 0.3 * w);
    }
    // The damaged corner follows the car so the crumple stays on its nose.
    dentPosition.set(0.75, y + 0.65, z + 1.9 + zOff).applyAxisAngle(up, stage.rotation.y);
    carScan.uDentAt.value.copy(dentPosition); carScan.uDent.value = damaged;
    puffs.forEach((s, i) => { const p = (t * 0.28 + i / puffs.length) % 1; s.position.set(0.5 + Math.sin(i * 3 + t) * 0.35 * p, y + 0.9 + p * 3.2, z + 1.7 + zOff + Math.cos(i * 5) * 0.4); s.scale.setScalar(0.4 + p * 2.1); s.material.opacity = Math.sin(p * Math.PI) * 0.55 * smoke.userData.w; });
    wreck.children.forEach((m) => { m.position.z = -11 + (m.id % 9) * 0.16 + zOff * 0.2 + Math.cos(m.id * 3.1) * 2.2; });
    triangle.material.emissiveIntensity = 0.8 + Math.abs(Math.sin(t * 5)) * 1.8;
    const gp = grainGeo.attributes.position; if (desert.visible) { for (let i = 0; i < 500; i++) { let gx = gp.getX(i) + dt * (2 + (i % 7)); if (gx > 15) gx = -15; gp.setX(i, gx); } gp.needsUpdate = true; }
    const sandW = desert.userData.w;
    scene.background.copy(nightColor).lerp(sandColor, sandW); scene.fog.color.copy(scene.background);
    ground.visible = sandW < 0.5; city.visible = sandW < 0.4 && fx.pillars.userData.w < 0.4;
    crate.position.set(0, y + 1.02, z + zOff * 0);
    // Effects authored around the rig follow its offset.
    for (const n of ['wheels', 'scan', 'beacon', 'pulse', 'box', 'stream', 'pin', 'damage', 'hazard', 'straps']) fx[n].position.z = zOff * fx[n].scale.z;
    arcA.rotation.z = t * 0.4; arcB.rotation.z = -t * 0.25;
    wheelRings.forEach((g, i) => { g.children[0].rotation.z = t * 2 + i; g.children[1].rotation.z = -t * 1.4; g.scale.setScalar(1 + Math.sin(t * 4 + i) * 0.07); });
    sheet.position.z = -0.5 + Math.sin(t * 1.3) * 5.5 - zOff * 0.3;
    cones.forEach((c, i) => { c.rotation.y = t * 3.4 + i * Math.PI; });
    waves.forEach((m, i) => { const p = (t * 0.7 + i / 3) % 1; m.scale.setScalar(1 + p * 11); m.material.opacity = (1 - p) * 0.8; });
    shells.forEach((m, i) => { const p = (t * 0.8 + i / 3) % 1; m.scale.setScalar(0.3 + p * 2.6); m.material.opacity = (1 - p) * 0.7; m.rotation.y = t; });
    heart.geometry.setDrawRange(0, Math.floor((t * 30) % 52));
    drops.forEach((m, i) => { const p = (t * 0.45 + i / 60) % 1; m.position.set(4.6 - p * 3.4, 0.6 + Math.sin(p * Math.PI) * 2.4 + (i % 3) * 0.06, -3.9 + Math.sin(i) * 0.12); m.scale.setScalar(0.5 + Math.sin(p * Math.PI)); });
    duneMesh.position.z = Math.sin(t * 0.2) * 1.5;
    beams.forEach((b) => { b.position.z = ((b.position.z + 30 + dt * now.speed * 3) % 66) - 30; });
    head.rotation.y = t * 2; drop.children[0].position.y = drop.children[1].position.y + 1.15 + Math.sin(t * 3) * 0.12;
    pinRings.forEach((m, i) => { const p = (t * 0.8 + i / 3) % 1; m.scale.setScalar(0.3 + p * 3); m.material.opacity = (1 - p) * 0.9; });
    arcs.forEach(({ curve, dot, tube }, i) => {
      // A ball of light travels out and lands on each named area.
      const p = (t * 0.32 + i * 0.137) % 1; dot.position.copy(curve.getPoint(clamp(p * 1.15))); dot.scale.setScalar(p > 0.87 ? 1 + (p - 0.87) * 14 : 1);
      tube.geometry.setDrawRange(0, Math.floor(clamp(routes.userData.w * 1.2) * tube.geometry.index.count / 36) * 36);
    });

    const a = moteGeo.attributes.position;
    for (let i = 0; i < N; i++) { let my = a.getY(i) + dt * (0.12 + (i % 7) * 0.05); if (my > 13) my = 0; a.setY(i, my); let mz = a.getZ(i) + dt * now.speed * (i % 5) * 0.5; if (mz > 30) mz = -30; a.setZ(i, mz); }
    a.needsUpdate = true;

    // Camera, with a screen-space shift so the truck can sit beside the text.
    const w = viewWidth, h = viewHeight;
    const fit = camera.aspect < 1 ? Math.min(2.5, 1.12 / camera.aspect) : Math.max(1, 1.5 / camera.aspect);
    camera.position.set(px * 1.8, now.h * fit * 0.85 - py * 1.2, now.dist * fit);
    camera.lookAt(0, now.look, 0);
    camera.setViewOffset(w, h, -now.x * w, -now.y * h, w, h);
    renderer.render(scene, camera);
    const shownRoutes = routes.userData.w || 0;
    labels.forEach((el, i) => {
      const v = routePosition.copy(arcs[i].curve.v2).project(camera), on = shownRoutes > 0.6 && v.z < 1;
      el.style.opacity = on ? '1' : '0';
      if (!on) return;
      const x = Math.min(w - labelWidths[i] / 2 - 8, Math.max(labelWidths[i] / 2 + 8, (v.x * 0.5 + 0.5) * w));
      const sy = Math.min(h * 0.6, Math.max(96, (-v.y * 0.5 + 0.5) * h));
      el.style.transform = `translate3d(${x}px, ${sy}px, 0) translate(-50%, -100%)`;
    });
  }
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; viewWidth = w; viewHeight = h; labelWidths = labels.map((el) => el.offsetWidth); renderer.setSize(w, h, false); camera.aspect = w / h; city.scale.x = camera.aspect < 1 ? .5 : 1; camera.updateProjectionMatrix(); if (reduced) draw(0.016, 4); }
  const loop = (ms) => {
    raf = 0; const gap = last ? (ms - last) / 1000 : 0.016; last = ms;
    // If frames run slow, render fewer pixels instead of stuttering.
    slow = gap > 0.026 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - 0.15); renderer.setPixelRatio(ratio); resize(); slow = 0; }
    draw(Math.min(0.05, gap), ms / 1000); queue();
  };
  const queue = () => { if (alive && !raf && !document.hidden && !reduced) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : queue()));
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); alive = false; stop(); document.documentElement.classList.add('no-gl'); });
  resize(); queue();

  return {
    set(state) { Object.assign(target, DEFAULT, state); if (reduced) draw(0.016, 4); },
    patch(part) { Object.assign(target, part); if (reduced) draw(0.016, 4); },
    turn(dx) { drag += dx * 0.004; },
    hologram(v) { hold = v; if (reduced) draw(0.016, 4); },
  };
}
