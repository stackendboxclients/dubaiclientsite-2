import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/manrope/index.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { BRAND, CONTACT, HERO, SERVICES, SEQUENCE, CARRY, REASONS, STEPS, FAQS } from './content.js';
import { icon, hookSvg } from './art.js';
gsap.registerPlugin(ScrollTrigger);
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const words = (t) => t.split(' ').map((w) => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');

const actions = (extra = '') => `<div class="actions ${extra}">
  <button class="btn btn-call" data-contact="phone">${icon('phone')}<span>Call now</span></button>
  <button class="btn btn-wa" data-contact="whatsapp">${icon('chat')}<span>WhatsApp</span></button>
</div>`;

const SF = 'https://sketchfab.com/3d-models/';
const CREDITS = [
  ['Mercedes-Benz Actros MP4 2016', 'szymonpasterczyk', SF + 'none-314722c6a2f9471c99289d4ae55ef232'],
  ['Realistic Tow Truck Flatbed', 'Sefa ŞAHİN', SF + 'none-64d06a6acd8e4b07a2f415bef5fb3885'],
  ['Pagani Huayra', 'Black Snow', SF + 'none-c2d61a9f53a54a229547bb76e4b71e25'],
  ['Porsche 911 GT3', 'ChevroletSS', SF + 'none-78d5c47ab2554c2592b7e499179a0792'],
  ['Ferrari F40', 'Black Snow', SF + 'none-52a66c41cfcd4f999fb1b1c49bf24d70'],
  ['Rolls Royce Ghost', 'kurojishi', SF + 'none-1f614e803fc24946b83bdc2dd9926d62'],
];
const NAV = [['Services', 'services'], ['The recovery', 'recovery'], ['Why us', 'why'], ['Questions', 'faq'], ['Request pickup', 'request']];
const names = SERVICES.map((s) => s.name);
const ticker = (hidden) => `<ul${hidden ? ' aria-hidden="true"' : ''}>${names.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`;

$('#app').innerHTML = `
<a class="skip" href="#services">Skip to services</a>
<div class="boot" aria-hidden="true"><div class="boot-hook">${hookSvg}</div><p>${BRAND}</p></div>

<header class="nav">
  <a class="logo" href="#top">${icon('hook')}<span>${BRAND}</span></a>
  <nav aria-label="Main">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
  ${actions('nav-actions')}
  <button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i></button>
</header>
<div id="menu" class="menu" hidden><nav aria-label="Mobile">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>${actions()}</div>

<div class="world" aria-hidden="true"><canvas></canvas></div>
<div class="shade" aria-hidden="true"></div>
<div class="tow" aria-hidden="true"><img class="tow-truck" src="/shots/top.webp" alt=""><div class="tow-rope"></div><div class="tow-hook">${hookSvg}</div></div>

<main id="top">
<section class="hero" data-state="hero" aria-label="Dubai car recovery. The background shows a hologram of a flatbed truck carrying a car.">
  <div class="hero-copy">
    <p class="pickup">${esc(HERO.pickup)}</p>
    <h1 aria-label="${esc(HERO.title)}"><span aria-hidden="true">${words(HERO.title)}</span></h1>
    <div class="hero-foot">
      <div><p class="arrival"><i></i>${esc(HERO.arrival)}</p>${actions()}</div>
      <p class="desc">${esc(HERO.description)}</p>
    </div>
  </div>
  <button class="holo-toggle" type="button" aria-pressed="false"><i></i>Hologram view</button>
  <p class="loading" role="status"><span>Preparing the truck</span><i></i></p>
</section>
<div class="ticker" aria-label="Services"><div class="run">${ticker()}${ticker(true)}</div></div>

<section class="statement" data-state="statement" aria-label="Our promise">
  <p>${words('Recovery, wherever your journey stops. We plan the loading around your vehicle, secure it properly and take it where you need it to be.')}</p>
</section>

<section class="recovery" id="recovery" aria-label="How a recovery looks">
  <div class="rec-pin">
    <div class="acts">${SEQUENCE.map(([t, d], i) => `<article class="act${i ? '' : ' on'}"><h2>${t}</h2><p>${d}</p></article>`).join('')}</div>
    <div class="hud" aria-hidden="true"><span class="hud-label">Loading</span><b class="hud-num">0%</b><i></i></div>
    <ol class="rec-bar" aria-hidden="true">${SEQUENCE.map(([t]) => `<li><i></i><span>${t}</span></li>`).join('')}</ol>
  </div>
</section>

<section class="services" id="services">
  <header class="head" data-state="statement"><h2>Our Services</h2><p>Scroll through them. The scene behind changes to match each job.</p></header>
  <ol class="svc-list">${SERVICES.map((s, i) => `<li class="svc-item" data-i="${i}">
    <div class="svc-body"><span class="svc-ico">${icon(s.icon)}</span><h3>${esc(s.name)}</h3><p class="svc-line">${esc(s.line)}</p><p>${esc(s.detail)}</p>
    <button class="link" data-pick="${esc(s.name)}">Request this service</button></div></li>`).join('')}</ol>
</section>

<section class="carry" aria-label="What we carry">
  <header class="head"><h2>What goes on the deck</h2></header>
  <ol class="loads">${CARRY.filter((c) => ['hyper', 'luxury'].includes(c[2])).concat([['Sports coupes', 'Low noses and rear wings, watched all the way up the ramp.', 'coupe'], ['Classic and collector cars', 'Slow loading with every contact point checked.', 'classic']]).map(([t, d, k]) => `<li class="load" data-car="${{ hyper: 'pagani', luxury: 'ghost', coupe: 'porsche', classic: 'ferrari' }[k]}"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  <p class="also">Motorcycles and commercial vehicles are recovered too. Tell us the size and weight before booking.</p>
</section>

<section class="coverage" data-state="coverage" aria-label="Service area">
  <div class="cov-copy"><h2>Dubai pickup. Your next destination.</h2><p>${esc(HERO.pickup)}</p>
    <ul><li>Pickup in Dubai</li><li>Delivery within Dubai</li><li>Delivery across the UAE</li></ul></div>
</section>

<section class="why" id="why">
  <header class="head" data-state="why0"><h2>Why choose us?</h2><p>Six reasons to choose ${BRAND}.</p></header>
  <ol class="why-list">${REASONS.map(([t, d, ic], i) => `<li class="reason" data-state="why${i}"><div class="reason-text">${icon(ic)}<h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
</section>

<section class="journey" id="journey" data-state="journey">
  <header class="head"><h2>From map pin to handover</h2></header>
  <div class="line"><i></i><ol class="steps">${STEPS.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div>
</section>

<section class="faq" id="faq" data-state="quiet">
  <header class="head"><h2>Before the truck sets off</h2></header>
  <div class="qs">${FAQS.map(([q, a]) => `<details><summary>${q}<i></i></summary><div><p>${a}</p></div></details>`).join('')}</div>
</section>

<section class="request" id="request" data-state="quiet">
  <header class="head"><h2>Request a vehicle pickup</h2><p>Fill in what you know. The message is prepared for WhatsApp, and nothing is sent until you send it.</p></header>
  <form novalidate>
    <label><span>Your name</span><input name="name" autocomplete="name" required></label>
    <label><span>Your phone number</span><input name="tel" type="tel" autocomplete="tel" required></label>
    <label><span>Recovery service</span><select name="service" required><option value="">Choose a service</option>${SERVICES.map((s) => `<option>${esc(s.name)}</option>`).join('')}</select></label>
    <label><span>Pickup location (optional)</span><input name="pickup" placeholder="Map link, landmark or parking level"></label>
    <label><span>Vehicle (optional)</span><input name="vehicle" placeholder="Make, model and condition"></label>
    <label><span>Drop-off (optional)</span><input name="drop" placeholder="Garage or address"></label>
    <label class="wide"><span>Anything else? (optional)</span><textarea name="notes" rows="3"></textarea></label>
    <p class="form-msg wide" role="status"></p>
    <button class="btn btn-wa wide" type="submit">${icon('chat')}<span>Continue on WhatsApp</span></button>
  </form>
</section>
</main>

<footer>
  <div class="foot-scene" data-state="away"><div class="foot-cta"><h2>Stopped somewhere? Tell us where.</h2>${actions()}</div></div>
  <p class="giant" aria-hidden="true">Dubai Car Recovery</p>
  <p class="area">Service area: Dubai, UAE. Delivery within Dubai or across the UAE.</p>
  <nav aria-label="Footer">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
  <p class="legal">${BRAND}. Details typed into the pickup form stay on your device until you send them yourself. Vehicle graphics are illustrative. No vehicle maker is affiliated with or endorses this business.</p>
  <details class="credits"><summary>3D model credits</summary><div><p>${CREDITS.map(([t, a, u]) => `<a href="${u}" rel="noopener" target="_blank">${t}</a> by ${a}`).join('; ')}. Licensed <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener" target="_blank">CC BY 4.0</a>. Modified: compressed, recoloured, badges removed or covered, truck assembled with new wheels.</p></div></details>
</footer>

<div class="dock">${actions()}</div>
<div class="toast" role="status" aria-live="polite"></div>
`;

/* ---------- Contact buttons (blank until numbers are supplied) ---------- */
let toastTimer;
function toast(text) {
  const t = $('.toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-contact]');
  if (!b) return;
  const kind = b.dataset.contact, n = CONTACT[kind];
  if (n) location.href = kind === 'phone' ? `tel:+${n}` : `https://wa.me/${n}`;
  else toast(kind === 'phone' ? 'The call number will be added soon.' : 'The WhatsApp number will be added soon.');
});

/* ---------- Form ---------- */
const form = $('form');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = $('.form-msg', form);
  const bad = $$('[required]', form).filter((f) => !f.value.trim());
  $$('[required]', form).forEach((f) => f.setAttribute('aria-invalid', bad.includes(f)));
  if (bad.length) { msg.textContent = 'Add your name, phone number and the service you need.'; bad[0].focus(); return; }
  const d = new FormData(form);
  const labels = { name: 'Name', tel: 'Phone', service: 'Service', pickup: 'Pickup', vehicle: 'Vehicle', drop: 'Drop-off', notes: 'Notes' };
  const text = Object.entries(labels).filter(([k]) => d.get(k)).map(([k, l]) => `${l}: ${d.get(k)}`).join('\n');
  if (CONTACT.whatsapp) { window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); msg.textContent = 'Review the message in WhatsApp and tap Send.'; }
  else msg.textContent = 'Your details are ready, but our WhatsApp number is not connected yet. Nothing was sent.';
});

/* ---------- Menu and anchors ---------- */
const burger = $('.burger'), menu = $('#menu');
let lenis;
const setMenu = (open) => {
  burger.setAttribute('aria-expanded', open); menu.hidden = !open;
  document.documentElement.classList.toggle('menu-open', open);
  open ? lenis?.stop() : lenis?.start();
};
burger.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
matchMedia('(min-width: 1024px)').addEventListener('change', (m) => m.matches && setMenu(false));
const go = (id) => {
  const el = document.getElementById(id); if (!el) return;
  lenis ? lenis.scrollTo(el, { offset: -70 }) : el.scrollIntoView();
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (a) { e.preventDefault(); setMenu(false); go(a.getAttribute('href').slice(1)); history.replaceState(null, '', a.getAttribute('href')); }
  const pick = e.target.closest('[data-pick]');
  if (pick) { form.service.value = pick.dataset.pick; go('request'); setTimeout(() => form.elements.name.focus({ preventScroll: true }), 900); }
});

/* ---------- Smooth scroll ---------- */
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ---------- The hologram world: every section tells it what to show ---------- */
const wide = () => innerWidth >= 1024;
const side = (x, y = 0) => (wide() ? { x, y } : { x: 0, y: -0.2 });
const STATES = {
  hero: () => ({ ...side(0.2, -0.1), yaw: -0.95, dist: 20, h: 5, speed: 2 }),
  statement: () => ({ x: 0, y: wide() ? 0.16 : 0.2, yaw: -1.57, dist: 26, h: 3.6, holo: 1, speed: 7, dim: 0.9 }),
  coverage: () => ({ x: 0, y: wide() ? -0.08 : -0.12, yaw: -2.4, dist: 44, h: 20, look: 0, holo: 1, speed: 3, fx: ['routes'] }),
  why0: () => ({ ...side(0.22), yaw: -1.35, dist: 12.5, h: 4, look: 2, fx: ['wheels'], speed: 0.5 }),
  why1: () => ({ ...side(0.2), yaw: -2.55, dist: 18, h: 3.4, load: 0.6, speed: 0 }),
  why2: () => ({ ...side(0.22), yaw: -0.55, dist: 20, h: 5, car: 'ghost', fx: ['scan'], holo: 0.55, speed: 1 }),
  why3: () => ({ ...side(0.2), yaw: -1.57, dist: 22, h: 2.4, speed: 9 }),
  why4: () => ({ ...side(0.22), yaw: -0.9, dist: 17, h: 5, fx: ['box'], speed: 1 }),
  why5: () => ({ ...side(0.2), yaw: -0.7, dist: 27, h: 10, fx: ['pin'], speed: 3 }),
  journey: () => ({ ...side(-0.24), yaw: -0.02, dist: 24, h: 17, look: 0, fx: ['pin'], speed: 6, dim: 0.9 }),
  quiet: () => ({ ...side(0.3), yaw: -2.1, dist: 34, h: 7, holo: 1, speed: 2, dim: 0.5 }),
  away: () => ({ x: 0, y: wide() ? 0.2 : 0.1, yaw: -3.14, dist: 27, h: 5, speed: 12 }),
};
// One scene per service, matched by its icon name.
const SERVICE_SCENES = {
  tow: { yaw: -1.2, fx: [], speed: 6 }, pulse: { yaw: -0.5, fx: ['beacon'], speed: 0, load: 0.2 }, deck: { yaw: -1.57, fx: ['scan'], holo: 0.6, speed: 3 },
  wrench: { yaw: -2.15, fx: ['pin'], load: 0.1, speed: 0, dist: 27, h: 7 }, impact: { yaw: -2.3, fx: ['beacon'], load: 0.52, speed: 0, car: 'porsche' }, battery: { yaw: -0.7, fx: ['pulse'], holo: 1, dist: 17 },
  crown: { yaw: -1.0, fx: ['scan'], car: 'ghost', speed: 2 }, tyre: { yaw: -1.45, fx: ['wheels'], dist: 14, car: 'porsche', speed: 0 }, fuel: { yaw: -1.9, fx: ['stream'], car: 'ferrari', speed: 0 },
  dune: { yaw: -0.9, fx: ['dunes'], load: 0.42, speed: 0.4, car: 'porsche', h: 7 }, bike: { yaw: -1.1, fx: ['wheels', 'scan'], holo: 1, speed: 5 }, truck: { yaw: -0.3, fx: [], holo: 1, speed: 4, dist: 24, h: 7 },
  check: { yaw: -1.57, fx: ['scan', 'pin'], car: 'pagani', speed: 3, dist: 25 }, box: { yaw: -0.85, fx: ['box'], car: 'ferrari', speed: 3 }, hook: { yaw: -2.5, fx: [], load: 0.3, speed: 0 },
  car: { yaw: -0.6, fx: [], load: 0.74, car: 'ferrari', speed: 0 }, beacon: { yaw: -0.8, fx: ['beacon'], speed: 11 }, ramp: { yaw: -2.2, fx: ['ceiling'], load: 0.5, car: 'ferrari', speed: 1, h: 3.4 },
};
const serviceState = (i) => ({ dist: 21, h: 5, ...side(i % 2 ? -0.22 : 0.22), ...SERVICE_SCENES[SERVICES[i].icon] });

let world = null, current = STATES.hero();
const apply = (s) => { current = s; world?.set(s); };
const root = document.documentElement, canvas = $('.world canvas');
import('./world.js').then(({ createWorld }) => createWorld(canvas, { reduced, onReady: () => root.classList.add('live') }))
  .then((w) => {
    world = w; w.set(current);
    const t = $('.holo-toggle');
    t.addEventListener('click', () => { const on = t.getAttribute('aria-pressed') !== 'true'; t.setAttribute('aria-pressed', on); w.hologram(on); });
    let last = null;
    const heroEl = $('.hero');
    heroEl.addEventListener('pointerdown', (e) => { if (!e.target.closest('button, a')) last = e.clientX; });
    addEventListener('pointermove', (e) => { if (last !== null) { w.turn(e.clientX - last); last = e.clientX; } }, { passive: true });
    ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { last = null; }));
  })
  .catch((err) => { console.error(err); root.classList.add('no-gl'); });

const watch = (el, state, extra = {}) => ScrollTrigger.create({ trigger: el, start: 'top 58%', end: 'bottom 58%', onToggle: (t) => { el.classList.toggle('on', t.isActive); if (t.isActive) apply(state()); }, ...extra });

/* ---------- Pause off-screen animation ---------- */
const artIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '10%' });
$$('.ticker').forEach((s) => artIO.observe(s));

/* ---------- Tow rope: pays out as the page is scrolled, hook swings with speed ---------- */
const tow = $('.tow'), rope = $('.tow-rope'), hook = $('.tow-hook');
let swing = 0, swingV = 0, lastY = scrollY, shown = 0;
gsap.ticker.add(() => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, scrollY / max) : 0;
  const v = scrollY - lastY; lastY = scrollY;
  shown += (p - shown) * (reduced ? 1 : 0.12);
  if (!reduced) { swingV += (-swing * 0.035) + v * 0.018; swingV *= 0.93; swing = Math.max(-20, Math.min(20, swing + swingV)); }
  const track = tow.clientHeight - rope.offsetTop - hook.offsetHeight - 4;
  const len = 14 + shown * (track - 14);
  rope.style.height = `${len}px`;
  rope.style.transform = `rotate(${swing * 0.12}deg)`;
  hook.style.transform = `translate(${-Math.sin(swing * 0.12 * Math.PI / 180) * len}px, ${len}px) rotate(${swing}deg)`;
});

/* ---------- Choreography ---------- */
const boot = $('.boot');
const acts = $$('.act'), bars = $$('.rec-bar i'), num = $('.hud-num'), hud = $('.hud i'), label = $('.hud-label');
// Scroll progress through the recovery drives the actual loading of the car.
function recovery(p) {
  const i = Math.min(3, Math.floor(p * 4));
  acts.forEach((a, k) => a.classList.toggle('on', k === i));
  bars.forEach((b, k) => { b.style.transform = `scaleX(${Math.min(1, Math.max(0, p * 4 - k))})`; });
  const load = Math.min(1, Math.max(0, (p - 0.16) / 0.5));
  num.textContent = `${Math.round(load * 100)}%`; hud.style.transform = `scaleX(${load})`;
  label.textContent = p < 0.16 ? 'Arriving' : load < 1 ? 'Loading' : p < 0.78 ? 'Securing' : 'On the way';
  const stage = [
    { ...side(0.2), yaw: -2.6, dist: 26, h: 6, load: 0, speed: p < 0.12 ? 9 : 0, fx: ['pin'] },
    { ...side(0.2), yaw: -2.05, dist: 22, h: 4.6, speed: 0, fx: [] },
    { ...side(0.2), yaw: -1.45, dist: 14, h: 4.2, look: 2, speed: 0, fx: ['wheels'] },
    { ...side(0.2), yaw: -1.0, dist: 22, h: 5, speed: 12, fx: [] },
  ][i];
  apply({ ...stage, load });
}

if (reduced) { boot.remove(); root.classList.add('still'); }
else {
  gsap.timeline()
    .to(boot, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, delay: 0.5, ease: 'expo.inOut', onComplete: () => boot.remove() })
    .from('h1 .w > span', { yPercent: 115, duration: 1.2, stagger: 0.06, ease: 'expo.out' }, '-=0.3')
    .from('h1', { fontStretch: '62%', duration: 1.8, ease: 'expo.out' }, '<')
    .from('.pickup, .arrival, .desc, .hero-copy .actions', { autoAlpha: 0, x: -30, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, '<0.2');
}

// Pinned first, so every later trigger is measured after its spacing.
const mm = gsap.matchMedia();
mm.add(reduced ? 'not all' : '(min-height: 560px)', () => {
  ScrollTrigger.create({ trigger: '.recovery', refreshPriority: 10, start: 'top top', end: '+=3400', pin: '.rec-pin', onUpdate: (t) => recovery(t.progress), onEnter: () => recovery(0), onEnterBack: () => recovery(1) });
});

watch($('.hero'), STATES.hero);
$$('[data-state]').forEach((el) => { if (!el.classList.contains('hero')) watch(el, STATES[el.dataset.state]); });
$$('.svc-item').forEach((el, i) => watch(el, () => serviceState(i)));
$$('.load').forEach((el, i) => watch(el, () => ({ ...side(i % 2 ? -0.2 : 0.2), yaw: [-0.85, -1.4, -2.2, -0.5][i], dist: 15, h: 4.6, look: 2, car: el.dataset.car, speed: 2 })));

if (!reduced) {
  const scrub = (trigger, extra = {}) => ({ trigger, start: 'top bottom', end: 'bottom top', scrub: true, ...extra });
  gsap.fromTo('.statement .w > span', { opacity: 0.1 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 75%', end: 'bottom 70%', scrub: true } });
  gsap.fromTo('.giant', { xPercent: 18 }, { xPercent: -18, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });
  // Each block of text arrives its own way.
  $$('.svc-body').forEach((el) => gsap.from($$(':scope > *', el), { autoAlpha: 0, y: 26, skewY: 3, duration: 0.8, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 78%', toggleActions: 'play none none reverse' } }));
  $$('.svc-item h3').forEach((el) => gsap.fromTo(el, { fontStretch: '70%' }, { fontStretch: '122%', ease: 'none', scrollTrigger: scrub(el, { end: 'center 45%' }) }));
  $$('.load h3').forEach((el, i) => gsap.fromTo(el, { xPercent: i % 2 ? 22 : -22, letterSpacing: '.14em' }, { xPercent: 0, letterSpacing: '-.02em', ease: 'none', scrollTrigger: scrub(el, { end: 'center 55%' }) }));
  gsap.from('.cov-copy li', { clipPath: 'inset(0 100% 0 0)', stagger: 0.18, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.cov-copy ul', start: 'top 85%' } });
  $$('.reason-text').forEach((el) => gsap.from($$(':scope > *', el), { autoAlpha: 0, x: -60, duration: 0.9, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 75%', toggleActions: 'play none none reverse' } }));
  gsap.fromTo('.line > i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.line', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  $$('.steps li').forEach((li) => ScrollTrigger.create({ trigger: li, start: 'top 70%', onEnter: () => li.classList.add('on'), onLeaveBack: () => li.classList.remove('on') }));
}
ScrollTrigger.sort();
document.fonts.ready.then(() => ScrollTrigger.refresh());

if (matchMedia('(pointer: fine)').matches && !reduced) {
  $$('.btn').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}
