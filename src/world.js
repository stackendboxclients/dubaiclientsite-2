// One live hologram world behind the whole page. Each section describes a "state"
// (camera, load progress, which car, which effects) and the world eases into it.
import * as THREE from 'three';
import { buildRig, loadCar, createScan, hologramEdges, studioEnvironment, glowTexture, flat, contactShadow } from './studio.js';

const ICE = new THREE.Color('#58ccff'), GOLD = new THREE.Color('#ffc978'), RED = new THREE.Color('#ff3b47');
const clamp = (v) => Math.min(1, Math.max(0, v));
const span = (p, a, b) => clamp((p - a) / (b - a));
const smooth = (v) => v * v * (3 - 2 * v);

export const DEFAULT = { yaw: -0.95, dist: 21, h: 5.4, look: 1.5, x: 0, y: 0, holo: 0, speed: 2, load: 1, car: 'pagani', fx: [], dim: 1 };

export async function createWorld(canvas, { reduced = false, onReady, onPhase } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const small = () => innerWidth < 1024;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.4 : 1.6));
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

  // ---------- Ground: a holographic road that streams past ----------
  const travel = { value: 0 };
  const ground = flat(240, 240, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { travel, time },
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `uniform float travel; uniform float time; varying vec3 w;
      float grid(vec2 p, float s){ vec2 g = abs(fract(p / s - 0.5) - 0.5) / fwidth(p / s); return 1.0 - min(min(g.x, g.y), 1.0); }
      void main(){
        vec2 p = vec2(w.x, w.z + travel); float d = length(w.xz);
        float g = grid(p, 2.0) * 0.28 + grid(p, 10.0) * 0.55;
        float lane = step(abs(abs(w.x) - 3.6), 0.05) + step(abs(w.x - 7.4), 0.04) * step(0.5, fract(p.y / 5.0)) + step(abs(w.x + 7.4), 0.04) * step(0.5, fract(p.y / 5.0));
        float ripple = smoothstep(0.35, 0.0, abs(d - mod(time * 7.0, 46.0))) * (1.0 - mod(time * 7.0, 46.0) / 46.0);
        float fade = smoothstep(62.0, 8.0, d);
        vec3 c = vec3(0.22, 0.66, 1.0) * (g + ripple * 0.8) + vec3(1.0, 0.75, 0.42) * lane * 0.85;
        gl_FragColor = vec4(c, clamp((g + lane + ripple) * fade, 0.0, 0.85)); }`,
  }), 0);
  scene.add(ground);
  scene.add(flat(30, 30, new THREE.MeshBasicMaterial({ map: glowTexture('rgba(38,120,200,.42)'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), -0.03));

  // ---------- City of light on both sides, and rising data motes ----------
  const city = new THREE.Group(); scene.add(city);
  const unit = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
  const cityMat = lineMat('#2b78b8', 0.42);
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 90; i++) {
    const b = new THREE.LineSegments(unit, cityMat), w = 1.4 + rnd() * 3, h = 2 + rnd() * rnd() * 18;
    b.scale.set(w, h, w); b.position.set((i % 2 ? 1 : -1) * (15 + rnd() * 34), h / 2, -70 + rnd() * 140); city.add(b);
  }
  const N = small() ? 350 : 900, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) pos.set([(rnd() - 0.5) * 44, rnd() * 13, (rnd() - 0.5) * 60], i * 3);
  const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: '#8fdcff', size: 0.06, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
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
    const m = new THREE.Mesh(g, glow(i ? RED : GOLD, 0.14)); m.position.set(0, 4.45, 3.1); m.rotation.y = a; beacon.add(m); return m;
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
  const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(15, 7.4, 0.2));
  const beams = Array.from({ length: 11 }, (_, i) => { const l = new THREE.LineSegments(frameGeo, lineMat(i % 3 ? ICE : GOLD, 0.65)); l.position.set(0, 3.7, -30 + i * 6); ceiling.add(l); return l; });
  const box = addFx('box');
  const shell = new THREE.BoxGeometry(3, 2, 5.6);
  const crate = new THREE.Mesh(shell, glow(ICE, 0.07)); crate.position.set(0, 2.35, -2.45); crate.add(new THREE.LineSegments(new THREE.EdgesGeometry(shell), lineMat(GOLD, 1))); box.add(crate);
  const stream = addFx('stream');
  const drops = Array.from({ length: 60 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), glow(GOLD, 0.95)); stream.add(m); return m; });
  const pin = addFx('pin');
  const drop = new THREE.Group(); drop.position.set(0, 0, -9.5); pin.add(drop);
  const head = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 12, 48), glow(GOLD, 0.75)); head.position.y = 3.2; drop.add(head);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.9, 24, 1, true), glow(GOLD, 0.22)); tail.rotation.x = Math.PI; tail.position.y = 2.2; drop.add(tail);
  const pinRings = [0, 1, 2].map(() => ring(drop, 1, GOLD, 0.9, 0.07, Math.PI * 2, 0.05));
  const routes = addFx('routes', scene);
  const arcs = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + 0.3, r = 14 + (i % 3) * 7;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(Math.cos(a) * r * 0.5, 7 + (i % 3) * 2, Math.sin(a) * r * 0.5), new THREE.Vector3(Math.cos(a) * r, 0.1, Math.sin(a) * r));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.035, 6), glow(i % 3 ? ICE : GOLD, 0.7)); routes.add(tube);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), glow(GOLD)); routes.add(dot);
    const end = ring(routes, 0.6, GOLD, 0.9, 0.08, Math.PI * 2, 0.08); end.position.x = curve.v2.x; end.position.z = curve.v2.z;
    return { curve, dot, tube };
  });
  // Ramp and winch cable used while loading.
  const ramp = new THREE.Group(); stage.add(ramp);
  const winch = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), lineMat(GOLD, 1)); stage.add(winch);

  // ---------- The truck and the cars ----------
  const scan = createScan(), carScan = createScan();
  carScan.uTime = scan.uTime; carScan.uAxis = scan.uAxis;
  const truck = await buildRig(scan, 'pagani');
  const { rig, car: first, deckY, restZ, pitch } = truck.userData;
  stage.add(truck);
  truck.add(contactShadow(4.6, 12, 0.02, 0.85));
  const edges = hologramEdges(truck, scan);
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
    pending[name] = loadCar(name, scan).then((c) => {
      c.rotation.x = pitch; c.visible = false; rig.add(c); cars[name] = c; carEdges[name] = hologramEdges(c, scan);
      if (reduced) draw(0.016, 4);
    }).catch(() => { delete pending[name]; });
  }

  // ---------- State, loop ----------
  const target = { ...DEFAULT }, now = { ...DEFAULT, holo: 1, dist: 30, yaw: -2.2 };
  let shown = 'pagani', swap = 1, t0 = null, raf = 0, last = 0, drag = 0, hold = false, px = 0, py = 0, wasHolo = null, alive = true;
  function draw(dt, t) {
    if (t0 === null) t0 = t;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
    for (const n of ['yaw', 'dist', 'h', 'look', 'x', 'y', 'holo', 'speed', 'dim']) now[n] += (target[n] - now[n]) * k;
    now.load += (target.load - now.load) * (reduced ? 1 : 1 - Math.exp(-dt * 7));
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
    const dir = new THREE.Vector3(Math.sin(stage.rotation.y), 0, Math.cos(stage.rotation.y));
    scan.uAxis.value.copy(dir);
    scan.uScan.value = real >= 0.995 ? 99 : -7.5 + 15 * real;
    scan.uBand.value = -99;
    const holo = real < 0.995;
    if (holo !== wasHolo) { wasHolo = holo; onPhase?.(holo); }
    edges.show(holo); Object.values(carEdges).forEach((e) => e.show(holo));

    // Loading: approach on the ground, climb the ramp, slide to the securing position.
    const car = cars[shown], L = now.load;
    const foot = rear - 3.4, top = rear + 1.1;
    let z, y, rx;
    if (L < 0.34) { z = THREE.MathUtils.lerp(foot - 5.5, foot - 1.4, smooth(L / 0.34)); y = 0.02; rx = 0; }
    else if (L < 0.68) { const s = (L - 0.34) / 0.34; z = THREE.MathUtils.lerp(foot - 1.4, top, s); y = THREE.MathUtils.lerp(0.02, deckY, smooth(s)); rx = -Math.sin(s * Math.PI) * 0.22; }
    else { const s = smooth((L - 0.68) / 0.32); z = THREE.MathUtils.lerp(top, restZ, s); y = deckY; rx = pitch * s; }
    car.position.set(0, y, z); car.rotation.x = rx;
    const loading = L < 0.985;
    ramp.visible = loading; winch.visible = loading;
    if (loading) winch.geometry.setFromPoints([new THREE.Vector3(0, 1.75, -0.1 + zOff), new THREE.Vector3(0, y + 0.55, z + 2.15 + zOff)]);

    drag *= 0.94;
    stage.rotation.y = now.yaw + (reduced ? 0 : Math.sin(t * 0.21) * 0.09) + drag;

    // Effect weights.
    for (const [name, g] of Object.entries(fx)) {
      const want = name === 'base' || target.fx.includes(name) ? 1 : 0;
      g.userData.w += (want - g.userData.w) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
      const w = g.userData.w; g.visible = w > 0.02;
      if (g.visible) g.scale.setScalar(0.7 + 0.3 * w);
    }
    // Effects authored around the rig follow its offset.
    for (const n of ['wheels', 'scan', 'beacon', 'pulse', 'box', 'stream', 'pin']) fx[n].position.z = zOff * fx[n].scale.z;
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
    arcs.forEach(({ curve, dot, tube }, i) => { const p = (t * 0.28 + i * 0.137) % 1; dot.position.copy(curve.getPoint(p)); tube.geometry.setDrawRange(0, Math.floor(clamp(routes.userData.w * 1.2) * tube.geometry.index.count / 36) * 36); });

    city.children.forEach((b) => { b.position.z = ((b.position.z + 70 + (reduced ? 0 : dt * now.speed * 3)) % 140) - 70; });
    const a = moteGeo.attributes.position;
    for (let i = 0; i < N; i++) { let my = a.getY(i) + dt * (0.12 + (i % 7) * 0.05); if (my > 13) my = 0; a.setY(i, my); let mz = a.getZ(i) + dt * now.speed * (i % 5) * 0.5; if (mz > 30) mz = -30; a.setZ(i, mz); }
    a.needsUpdate = true;

    // Camera, with a screen-space shift so the truck can sit beside the text.
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const fit = camera.aspect < 1 ? Math.min(2.5, 1.12 / camera.aspect) : Math.max(1, 1.5 / camera.aspect);
    camera.position.set(px * 1.8, now.h * fit * 0.85 - py * 1.2, now.dist * fit);
    camera.lookAt(0, now.look, 0);
    camera.setViewOffset(w, h, -now.x * w, -now.y * h, w, h);
    renderer.render(scene, camera);
  }
  function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (reduced) draw(0.016, 4); }
  const loop = (ms) => { raf = 0; const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0.016; last = ms; draw(dt, ms / 1000); queue(); };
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
