// Rotating hologram: a flatbed recovery truck carrying a luxury grand tourer.
// Every shape is built in code (no downloaded models, no logos).
import * as THREE from 'three';

const ICE = new THREE.Color('#7fe7ff');
const GOLD = new THREE.Color('#ffd593');

const VERT = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normalize(mat3(modelMatrix) * normal);
  vV = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform vec3 uColor; uniform float uTime; uniform float uBuild; uniform float uBase;
varying vec3 vN; varying vec3 vV; varying vec3 vW;
void main() {
  if (vW.y > uBuild) discard;                       // the hologram prints itself from the floor up
  float rim = pow(1.0 - abs(dot(normalize(vN), vV)), 2.2);
  float lines = 0.75 + 0.25 * step(0.5, fract(vW.y * 14.0 - uTime * 0.9));
  float sweep = smoothstep(0.12, 0.0, abs(vW.y - (mod(uTime * 0.7, 4.2) - 0.4)));
  float edge = smoothstep(0.09, 0.0, uBuild - vW.y);
  float a = (uBase + rim * 0.62) * lines + sweep * 0.35 + edge * 0.8;
  gl_FragColor = vec4(uColor * (0.85 + sweep + edge), a);
}`;

export function createHologram(canvas, { reduced = false } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const uniforms = { uTime: { value: 0 }, uBuild: { value: reduced ? 9 : -0.2 } };
  const owned = [];

  const surface = (color, base) => {
    const m = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, uColor: { value: color }, uBase: { value: base } },
      vertexShader: VERT, fragmentShader: FRAG,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });
    owned.push(m); return m;
  };
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), uniforms.uBuild.value);
  renderer.localClippingEnabled = true;
  const wire = (color, opacity) => {
    const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, clippingPlanes: [clip] });
    owned.push(m); return m;
  };
  const mats = {
    truck: surface(ICE, 0.045), truckLine: wire(ICE, 0.62),
    car: surface(GOLD, 0.07), carLine: wire(GOLD, 0.82),
  };

  const rig = new THREE.Group(); scene.add(rig);
  const wheels = [];

  function solid(parent, geo, kind = 'truck', pos = [0, 0, 0], angle = 22) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, mats[kind]));
    const edges = new THREE.EdgesGeometry(geo, angle);
    g.add(new THREE.LineSegments(edges, mats[kind + 'Line']));
    g.position.set(...pos); parent.add(g); owned.push(geo, edges);
    return g;
  }
  const box = (p, w, h, d, pos, kind) => solid(p, new THREE.BoxGeometry(w, h, d), kind, pos);

  // Side profile (x, y) extruded across the width (z).
  function profile(parent, draw, width, kind, pos, bevel = 0.08) {
    const s = new THREE.Shape(); draw(s);
    const geo = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 20 });
    geo.translate(0, 0, -width / 2);
    return solid(parent, geo, kind, pos, 18);
  }

  function wheel(parent, x, y, z, r, kind, spokes) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    const spin = new THREE.Group(); g.add(spin);
    solid(spin, new THREE.TorusGeometry(r * 0.8, r * 0.2, 8, 28), kind, [0, 0, 0], 28);
    solid(spin, new THREE.TorusGeometry(r * 0.52, r * 0.035, 6, 24), kind, [0, 0, 0], 40);
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      const bar = box(spin, r * 0.07, r * 0.5, r * 0.06, [Math.sin(a) * r * 0.27, Math.cos(a) * r * 0.27, 0], kind);
      bar.rotation.z = -a;
    }
    parent.add(g); wheels.push(spin);
  }

  // ---- Truck (faces +x) ----
  const truck = new THREE.Group(); rig.add(truck);
  box(truck, 7.0, 0.16, 0.9, [-0.35, 0.62, 0], 'truck');                // chassis
  box(truck, 5.1, 0.14, 2.1, [-1.15, 1.02, 0], 'truck');                // flatbed deck
  for (const z of [-1.08, 1.08]) {
    box(truck, 5.1, 0.12, 0.06, [-1.15, 1.17, z], 'truck');             // side rails
    box(truck, 1.0, 0.28, 0.1, [-0.35, 0.74, z * 0.82], 'truck');       // tool lockers
  }
  for (let i = 0; i < 9; i++) box(truck, 0.04, 0.05, 2.08, [-3.45 + i * 0.58, 1.11, 0], 'truck');
  profile(truck, (s) => {                                               // cab
    s.moveTo(0, 0); s.lineTo(1.95, 0); s.quadraticCurveTo(2.14, 0.04, 2.14, 0.35);
    s.lineTo(2.07, 0.98); s.quadraticCurveTo(1.82, 1.1, 1.66, 1.72);
    s.quadraticCurveTo(1.55, 1.98, 1.22, 1.98); s.lineTo(0.14, 1.98);
    s.quadraticCurveTo(0, 1.96, 0, 1.78); s.lineTo(0, 0);
  }, 1.94, 'truck', [1.55, 0.74, 0]);
  for (const z of [-1.07, 1.07]) {
    profile(truck, (s) => { s.moveTo(0.18, 1.08); s.lineTo(1.78, 1.08); s.lineTo(1.48, 1.74); s.lineTo(0.18, 1.74); s.lineTo(0.18, 1.08); }, 0.01, 'truck', [1.55, 0.74, z], 0.005);
    box(truck, 0.06, 0.42, 0.2, [3.45, 2.05, z * 1.16], 'truck');       // mirrors
    box(truck, 0.1, 0.18, 0.36, [3.76, 1.04, z * 0.62], 'truck');       // headlamps
  }
  box(truck, 0.18, 0.22, 2.16, [3.72, 0.7, 0], 'truck');                // bumper
  box(truck, 0.34, 0.14, 1.3, [2.35, 2.86, 0], 'car');                  // amber beacon bar
  box(truck, 0.2, 1.1, 1.8, [1.42, 1.65, 0], 'truck');                  // headboard
  const boom = box(truck, 1.0, 0.09, 0.12, [-3.95, 0.75, 0], 'truck'); boom.rotation.z = 0.32;
  solid(truck, new THREE.TorusGeometry(0.14, 0.035, 6, 20, Math.PI * 1.5), 'car', [-4.45, 0.45, 0]);
  for (const x of [2.7, -1.75, -2.75]) for (const z of [-1.03, 1.03]) wheel(truck, x, 0.5, z, 0.5, 'truck', 8);

  // ---- Grand tourer on the deck ----
  const car = new THREE.Group(); car.position.set(-1.15, 1.13, 0); rig.add(car);
  const arch = (s, cx) => { s.lineTo(cx + 0.46, 0.2); s.absarc(cx, 0.28, 0.47, -0.17, Math.PI + 0.17, false); };
  profile(car, (s) => {                                                 // lower body, long bonnet, high haunch
    s.moveTo(2.12, 0.2); arch(s, 1.42); arch(s, -1.42);
    s.lineTo(-2.14, 0.24); s.quadraticCurveTo(-2.3, 0.45, -2.18, 0.78);
    s.quadraticCurveTo(-1.8, 0.98, -1.2, 0.93); s.quadraticCurveTo(-0.3, 0.86, 0.55, 0.9);
    s.quadraticCurveTo(1.55, 0.88, 2.08, 0.76); s.quadraticCurveTo(2.28, 0.66, 2.24, 0.4);
    s.lineTo(2.12, 0.2);
  }, 1.56, 'car', [0, 0, 0], 0.11);
  profile(car, (s) => {                                                 // glasshouse
    s.moveTo(-1.55, 0.98); s.quadraticCurveTo(-0.85, 1.42, -0.25, 1.45);
    s.quadraticCurveTo(0.25, 1.46, 0.5, 1.32); s.lineTo(0.92, 0.98); s.lineTo(-1.55, 0.98);
  }, 1.28, 'car', [0, 0, 0], 0.06);
  for (const z of [-0.5, 0.5]) {                                        // twin round headlamps
    for (const [dz, r] of [[-0.12, 0.11], [0.15, 0.085]]) {
      const l = solid(car, new THREE.TorusGeometry(r, 0.018, 6, 24), 'car', [2.37, 0.63, z + dz]);
      l.rotation.y = Math.PI / 2;
    }
  }
  for (let i = -5; i <= 5; i++) box(car, 0.03, 0.3, 0.012, [2.37, 0.46, i * 0.055], 'car'); // grille
  for (const x of [-1.42, 1.42]) for (const z of [-0.8, 0.8]) wheel(car, x, 0.28, z, 0.4, 'car', 12);

  rig.position.x = 0.2;

  // ---- Projector floor, rising motes ----
  const floor = new THREE.Group(); scene.add(floor);
  const ringMat = (o, c = ICE) => { const m = new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }); owned.push(m); return m; };
  const ring = (r, o, from = 0, len = Math.PI * 2, c) => {
    const pts = [];
    for (let i = 0; i <= 128; i++) { const a = from + (i / 128) * len; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
    const g = new THREE.BufferGeometry().setFromPoints(pts); owned.push(g);
    const l = new THREE.Line(g, ringMat(o, c)); floor.add(l); return l;
  };
  ring(4.9, 0.55); ring(5.15, 0.2); ring(3.2, 0.18);
  const arcA = ring(5.5, 0.8, 0, 1.4, GOLD), arcB = ring(5.5, 0.5, 3.1, 0.9), arcC = ring(4.35, 0.4, 1.5, 2.2);
  const ticks = [];
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2, r2 = i % 10 ? 5.05 : 5.32;
    ticks.push(Math.cos(a) * 4.9, 0, Math.sin(a) * 4.9, Math.cos(a) * r2, 0, Math.sin(a) * r2);
  }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3)); owned.push(tg);
  const tickLines = new THREE.LineSegments(tg, ringMat(0.35)); floor.add(tickLines);

  const N = window.innerWidth < 760 ? 220 : 520;
  const p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = 1 + Math.random() * 4.6; p.set([Math.cos(a) * r, Math.random() * 3.6, Math.sin(a) * r], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pm = new THREE.PointsMaterial({ color: ICE, size: 0.032, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
  const motes = new THREE.Points(pg, pm); scene.add(motes); owned.push(pg, pm);

  // ---- Loop, input, lifecycle ----
  let yaw = -0.65, vel = 0, drag = null, tilt = 0, tiltTo = 0, raf = 0, last = 0, visible = true;
  const draw = (dt, t) => {
    uniforms.uTime.value = t;
    clip.constant = uniforms.uBuild.value;
    if (!drag) { yaw += dt * 0.26 + vel; vel *= 0.93; }
    tilt += (tiltTo - tilt) * Math.min(1, dt * 4);
    rig.rotation.y = yaw;
    for (const w of wheels) w.rotation.z -= dt * 1.4;
    arcA.rotation.y = t * 0.5; arcB.rotation.y = -t * 0.34; arcC.rotation.y = t * 0.2; tickLines.rotation.y = -t * 0.05;
    motes.rotation.y = t * 0.04;
    const a = pg.attributes.position;
    for (let i = 0; i < N; i++) { let y = a.getY(i) + dt * (0.15 + (i % 7) * 0.04); if (y > 3.6) y = 0; a.setY(i, y); }
    a.needsUpdate = true;
    camera.position.y = camBase.y + tilt;
    camera.lookAt(0, 1.15, 0);
    renderer.render(scene, camera);
  };
  const camBase = { y: 4.2 };

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the whole turntable in frame whatever the shape of the stage.
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(5.3 / (half * camera.aspect), 3.1 / half);
    camBase.y = 1.15 + dist * 0.27;
    camera.position.set(0, camBase.y, dist * 0.97);
    camera.updateProjectionMatrix();
    if (reduced) draw(0, 2);
  }

  const loop = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
    draw(dt, now / 1000);
    queue();
  };
  const queue = () => { if (!raf && visible && !document.hidden && !reduced) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? queue() : stop(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : queue()));
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag === null) return; vel = (e.clientX - drag) * 0.006; yaw += vel; drag = e.clientX; if (reduced) draw(0, 2); });
  const release = () => { drag = null; };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); yaw += e.key === 'ArrowLeft' ? -0.25 : 0.25; if (reduced) draw(0, 2);
  });
  window.addEventListener('pointermove', (e) => { tiltTo = (e.clientY / window.innerHeight - 0.5) * 1.1; }, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); canvas.closest('.stage')?.classList.add('no-gl'); });

  resize(); queue();
  return { uniforms, redraw: () => draw(0, 2) };
}
