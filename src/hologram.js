// Interactive 3D stage used by the hero (the recovery rig) and the showroom (single cars).
import * as THREE from 'three';
import { buildRig, loadCar, createScan, hologramEdges, studioEnvironment, glowTexture, flat, contactShadow } from './studio.js';

export function createStage(canvas, { kind = 'rig', car = 'pagani', reduced = false, onProgress, onPhase } = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); }
  catch { return null; }
  const small = matchMedia('(max-width: 1023px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.environment = studioEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(kind === 'rig' ? 26 : 24, 1, 0.5, 200);
  const key = new THREE.DirectionalLight('#fff1df', 1.6); key.position.set(6, 9, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#7fb8ff', 2.2); rim.position.set(-8, 4, -7); scene.add(rim);

  const radius = kind === 'rig' ? 5.4 : 3.2;
  const floor = new THREE.Group(); scene.add(floor);
  floor.add(flat(radius * 3.2, radius * 3.2, new THREE.MeshBasicMaterial({ map: glowTexture('rgba(78,116,160,.36)'), transparent: true, depthWrite: false }), -0.02));
  floor.add(contactShadow(kind === 'rig' ? 4.6 : 3.4, kind === 'rig' ? 11.5 : 6.4));
  const line = (r, o, from = 0, len = Math.PI * 2, color = '#9ccfff') => {
    const m = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.014, 160, 1, from, len), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; floor.add(m); return m;
  };
  line(radius * 1.12, 0.28);
  const arcA = line(radius * 1.2, 0.8, 0, 1.1, '#e7c58a'), arcB = line(radius * 1.04, 0.45, 2.6, 1.9);

  const scan = createScan();
  const turntable = new THREE.Group(); scene.add(turntable);
  let current = null, edges = null, ready = false, hold = false, mix = 0, wasHolo = null;
  const startZ = kind === 'rig' ? -7 : -3.2, endZ = -startZ;
  let intro = reduced ? 1 : 0, introStarted = false, t0 = 0;

  async function setCar(name) {
    const model = kind === 'rig' ? await buildRig(scan, name, onProgress) : await loadCar(name, scan);
    if (current) turntable.remove(current);
    edges?.dispose();
    edges = hologramEdges(model, scan);
    current = model; turntable.add(model); ready = true;
    intro = reduced ? 1 : 0; introStarted = false; resize(); if (reduced) draw(0, 0); else queue();
  }

  let yaw = kind === 'rig' ? -0.95 : 0.75, vel = 0, drag = null, px = 0, py = 0, sx = 0, sy = 0, raf = 0, last = 0, visible = true, pull = 0;
  const base = { dist: 20, y: 4 };
  function draw(dt, t) {
    if (!ready) return;
    if (!introStarted) { introStarted = true; t0 = t; }
    // Full hologram is held long enough to be seen, then the vehicle materialises.
    const wait = kind === 'rig' ? 3.2 : 1.1;
    if (!reduced) intro = Math.min(1, Math.max(0, (t - t0 - wait) / 2.8));
    mix = reduced ? (hold ? 1 : 0) : Math.min(1, Math.max(0, mix + (hold ? dt : -dt) / 1.1));
    const e = intro * intro * (3 - 2 * intro);
    // The scan runs along the vehicle's own length whatever way the turntable faces.
    scan.uAxis.value.set(Math.sin(yaw), 0, Math.cos(yaw));
    // Every so often the hologram returns across the whole vehicle for a moment.
    const cycle = (t - t0) % 13;
    const pulse = !reduced && intro >= 1 && t - t0 > 12 && cycle > 8 ? Math.sin(Math.min(1, (cycle - 8) / 5) * Math.PI) : 0;
    const k = Math.max(mix, Math.min(1, pulse * 1.6));
    const real = e * (1 - k * k * (3 - 2 * k));
    scan.uScan.value = real >= 0.999 ? 99 : startZ + (endZ - startZ) * real;
    scan.uBand.value = -99;
    scan.uTime.value = reduced ? 1 : t;
    const holo = real < 0.999;
    if (holo !== wasHolo) { wasHolo = holo; edges.show(holo); onPhase?.(holo); }
    // The truck sways around its best three-quarter angle; single cars turn all the way round.
    if (!drag && !reduced) { yaw += dt * (kind === 'rig' ? Math.cos((t - t0) * 0.22) * 0.075 : 0.22) + vel; vel *= 0.92; }
    turntable.rotation.y = yaw;
    sx += (px - sx) * Math.min(1, dt * 3); sy += (py - sy) * Math.min(1, dt * 3);
    arcA.rotation.z = t * 0.25; arcB.rotation.z = -t * 0.16;
    const d = base.dist * (1.16 - 0.16 * e) * (1 + pull * 0.12);
    camera.position.set(sx * 1.6, base.y * (1 - sy * 0.35) + pull * 3, d);
    camera.lookAt(0, kind === 'rig' ? 1.6 : 0.55, 0);
    renderer.render(scene, camera);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const halfW = kind === 'rig' ? 4.9 : 2.75, halfH = kind === 'rig' ? 2.6 : 1.35;
    base.dist = Math.max(halfW / (half * camera.aspect), halfH / half) + (kind === 'rig' ? 1.5 : 1);
    base.y = (kind === 'rig' ? 1.6 : 0.55) + base.dist * 0.2;
    camera.updateProjectionMatrix();
    if (reduced) draw(0, 0);
  }

  const loop = (now) => { raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; draw(dt, now / 1000); queue(); };
  const queue = () => { if (!raf && visible && !document.hidden && !reduced) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; last = 0; };
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? queue() : stop(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : queue()));
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag === null) return; vel = (e.clientX - drag) * 0.005; yaw += vel; drag = e.clientX; if (reduced) draw(0, 0); });
  const release = () => { drag = null; };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); yaw += e.key === 'ArrowLeft' ? -0.25 : 0.25; if (reduced) draw(0, 0);
  });
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); canvas.parentElement.classList.add('no-gl'); });

  return { load: setCar(car), setCar, setPull: (v) => { pull = v; }, setHologram: (v) => { hold = v; if (reduced) draw(0, 0); } };
}
