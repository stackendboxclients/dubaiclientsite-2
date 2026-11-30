import '@fontsource-variable/archivo/standard.css';
import '@fontsource-variable/manrope/index.css';
import './style.css';
import { BRAND, CONTACT, HERO, SERVICES, SEQUENCE, CARRY, REASONS, STEPS, FAQS, AREAS } from './content.js';
import { icon, hookSvg, logo } from './art.js';
import { sceneIndexAt } from './scroll-state.js';
import { galleryMarkup, initGallery } from './gallery.js';
import { reviewsMarkup, initReviews } from './reviews.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const words = (t) => t.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ');
const actions = (extra = '') => `<div class="actions ${extra}">
  <button class="btn btn-call" data-contact="phone">${icon('phone')}<span>Call now</span></button>
  <button class="btn btn-wa" data-contact="whatsapp">${icon('chat')}<span>WhatsApp</span></button>
</div>`;

const NAV = [['Services', 'services'], ['The recovery', 'recovery'], ['Areas', 'areas'], ['Why us', 'why'], ['Questions', 'faq'], ['Request pickup', 'request']];
const SF = 'https://sketchfab.com/3d-models/none-';
const CREDITS = [
  ['Mercedes-Benz Actros MP4 2016', 'szymonpasterczyk', '314722c6a2f9471c99289d4ae55ef232'],
  ['Realistic Tow Truck Flatbed', 'Sefa ŞAHİN', '64d06a6acd8e4b07a2f415bef5fb3885'],
  ['Pagani Huayra', 'Black Snow', 'c2d61a9f53a54a229547bb76e4b71e25'],
  ['Porsche 911 GT3', 'ChevroletSS', '78d5c47ab2554c2592b7e499179a0792'],
  ['Ferrari F40', 'Black Snow', '52a66c41cfcd4f999fb1b1c49bf24d70'],
  ['Rolls Royce Ghost', 'kurojishi', '1f614e803fc24946b83bdc2dd9926d62'],
  ['Kawasaki Ninja H2 2020', 'DR1KING100K', '0ed1b0cc65de4225a7eac76f02d6bc30'],
  ['2019 Mercedes-Benz Sprinter', 'tonielpro520', '5788a290ddb5483fbbd5831aeef829a1'],
];
const names = SERVICES.map((s) => s.name);
const ticker = (hidden) => `<ul${hidden ? ' aria-hidden="true"' : ''}>${names.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`;
const CARRY_CARS = ['pagani', 'ghost', 'ninja', 'sprinter'];
const credit = `<a class="seb" href="https://www.stackendbox.com/" target="_blank" rel="noopener">
  <img src="/stackendbox.png" width="192" height="192" alt="" loading="lazy"><span><small>Developed by</small><strong>StackendBox</strong></span></a>`;

$('#app').innerHTML = `
<a class="skip" href="#services">Skip to services</a>

<div id="menu" class="menu" hidden><nav aria-label="Mobile">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>${actions()}</div>

<div class="world" aria-hidden="true"><canvas></canvas></div>
<div class="shade" aria-hidden="true"></div>
<div class="pins" aria-hidden="true">${AREAS.map((a) => `<span class="area">${icon('pin')}<b>${a}</b></span>`).join('')}</div>
<div class="tow" aria-hidden="true"><img class="tow-truck" src="/shots/top.webp" alt="" width="24" height="56"><div class="tow-rope"></div><div class="tow-hook">${hookSvg}</div></div>

<main id="top">
<section class="screen hero" data-state="hero" aria-label="Dubai car recovery, shown with a hologram of a flatbed truck carrying a car">
<header class="nav">
  <a class="logo" href="#top">${logo}<span>${BRAND}</span></a>
  <nav aria-label="Main">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
  ${actions('nav-actions')}
  <button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i></button>
</header>
  <div class="panel">
    <p class="pickup">${esc(HERO.pickup)}</p>
    <h1 aria-label="${esc(HERO.title)}"><span aria-hidden="true">${words(HERO.title)}</span></h1>
    <p class="arrival"><i></i>${esc(HERO.arrival)}</p>
    <p class="desc">${esc(HERO.description)}</p>
    ${actions()}
  </div>
</section>

<section class="screen statement" data-state="statement" aria-label="Our promise">
  <div class="panel centre"><p class="big">${words('Recovery, wherever your journey stops. We plan the loading around your vehicle, secure it properly and take it where you need it to be.')}</p></div>
  <div class="ticker" aria-label="Services"><div class="run">${ticker()}${ticker(true)}</div></div>
</section>

<section class="screen recovery" id="recovery" data-state="recovery" aria-label="How a recovery looks">
  <div class="panel"><div class="acts">${SEQUENCE.map(([t, d], i) => `<article class="act${i ? '' : ' on'}"><h2>${t}</h2><p>${d}</p></article>`).join('')}</div>
    <ol class="rec-bar" aria-hidden="true">${SEQUENCE.map(() => '<li><i></i></li>').join('')}</ol></div>
  <div class="hud" aria-hidden="true"><span class="hud-label">Arriving</span><b class="hud-num">0%</b><i></i></div>
</section>

${SERVICES.map((s, i) => `<section class="screen service${i % 2 ? ' flip' : ''}" ${i ? '' : 'id="services"'} data-service="${i}" aria-label="${esc(s.name)}">
  <div class="panel">${i ? '' : '<p class="kicker">Our Services</p>'}<span class="ico-box">${icon(s.icon)}</span><h3>${esc(s.name)}</h3><p class="line">${esc(s.line)}</p><p>${esc(s.detail)}</p>
  <button class="link" data-pick="${esc(s.name)}">Request this service</button></div>
</section>`).join('')}

<section class="screen carry" data-state="carry" aria-label="What we carry">
  <div class="panel"><h2>What goes on the deck</h2>
    <div class="loads" role="group" aria-label="Vehicle type">${CARRY.map(([t, d], i) => `<button class="load${i ? '' : ' on'}" aria-pressed="${!i}"><strong>${t}</strong><span>${d}</span><i></i></button>`).join('')}</div></div>
</section>

<section class="screen coverage" id="areas" data-state="coverage" aria-label="Areas in Dubai">
  <div class="panel centre bottom"><h2>Dubai pickup. Your next destination.</h2><p>${esc(HERO.pickup)}</p>
    <ul class="sr">${AREAS.map((a) => `<li>${a}</li>`).join('')}</ul></div>
</section>

${REASONS.map(([t, d, ic], i) => `<section class="screen reason${i % 2 ? ' flip' : ''}" ${i ? '' : 'id="why"'} data-state="why${i}" aria-label="${t}">
  <div class="panel">${i ? '' : `<p class="kicker">Why choose us? Six reasons to choose ${BRAND}.</p>`}<span class="ico-box">${icon(ic)}</span><h3>${t}</h3><p class="line">${d}</p></div>
</section>`).join('')}

<section class="screen journey" data-state="journey" aria-label="From map pin to handover">
  <div class="panel wide"><h2>From map pin to handover</h2>
    <ol class="steps">${STEPS.map(([t, d], i) => `<li class="${i ? '' : 'on'}"><b>${i + 1}</b><div><h4>${t}</h4><p>${d}</p></div></li>`).join('')}</ol></div>
</section>

<section class="screen faq" id="faq" data-state="quiet">
  <div class="panel wide"><h2>Before the truck sets off</h2>
    <div class="qs">${FAQS.map(([q, a], i) => `<details name="faq"${i ? '' : ' open'}><summary>${q}<i></i></summary><p>${a}</p></details>`).join('')}</div></div>
</section>

<section class="screen request" id="request" data-state="quiet">
  <div class="panel wide"><h2>Request a vehicle pickup</h2><p class="note">Nothing is sent until you send it yourself in WhatsApp.</p>
  <form novalidate>
    <label><span>Your name</span><input name="name" autocomplete="name" required></label>
    <label><span>Your phone number</span><input name="tel" type="tel" autocomplete="tel" required></label>
    <label class="full"><span>Recovery service</span><select name="service" required><option value="">Choose a service</option>${SERVICES.map((s) => `<option>${esc(s.name)}</option>`).join('')}</select></label>
    <label><span>Pickup (optional)</span><input name="pickup" placeholder="Map link or landmark"></label>
    <label><span>Drop-off (optional)</span><input name="drop" placeholder="Garage or address"></label>
    <label><span>Vehicle (optional)</span><input name="vehicle" placeholder="Make and model"></label>
    <label><span>Notes (optional)</span><input name="notes" placeholder="Anything else"></label>
    <p class="form-msg full" role="status"></p>
    <button class="btn btn-call full" type="submit">${icon('chat')}<span>Continue on WhatsApp</span></button>
  </form></div>
</section>

<section class="screen outro" data-state="away" aria-label="Contact us">
  <div class="panel centre top"><h2>Stopped somewhere? Tell us where.</h2>${actions()}</div>
  ${galleryMarkup}
  ${reviewsMarkup}
</section>
</main>

<footer class="screen" data-state="quiet">
  <div class="foot">
    <a class="foot-logo" href="#top">${logo}<span>${BRAND}</span></a>
    <p>Service area: Dubai, UAE. Delivery within Dubai or across the UAE.</p>
    <nav aria-label="Footer">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
    ${credit}
    <p class="legal">Details typed into the pickup form stay on your device until you send them. Vehicle graphics are illustrative. No vehicle maker is affiliated with or endorses this business.</p>
    <details class="credits"><summary>3D model credits</summary><p>${CREDITS.map(([t, a, u]) => `<a href="${SF}${u}" target="_blank" rel="noopener">${t}</a> by ${a}`).join('; ')}. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, modified.</p></details>
  </div>
</footer>

<div class="dock">${actions()}</div>
<div class="toast" role="status" aria-live="polite"></div>
`;

initGallery();
initReviews();

/* ---------- Contact buttons (blank until numbers are supplied) ---------- */
let toastTimer;
function toast(text) {
  const t = $('.toast'); t.textContent = text; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}
/* ---------- Form, menu, anchors ---------- */
const form = $('form'), burger = $('.burger'), menu = $('#menu'), root = document.documentElement;
const setMenu = (open) => { burger.setAttribute('aria-expanded', open); menu.hidden = !open; root.classList.toggle('menu-open', open); };
const go = (el) => el?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
burger.addEventListener('click', () => setMenu(menu.hidden));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-contact]');
  if (b) {
    const kind = b.dataset.contact, n = CONTACT[kind];
    if (n) location.href = kind === 'phone' ? `tel:+${n}` : `https://wa.me/${n}`;
    else toast(kind === 'phone' ? 'The call number will be added soon.' : 'The WhatsApp number will be added soon.');
  }
  const a = e.target.closest('a[href^="#"]');
  if (a) { e.preventDefault(); setMenu(false); go(document.getElementById(a.getAttribute('href').slice(1))); }
  const pick = e.target.closest('[data-pick]');
  if (pick) { form.service.value = pick.dataset.pick; go($('#request')); }
});
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = $('.form-msg', form), required = $$('[required]', form), bad = required.filter((f) => !f.value.trim());
  required.forEach((f) => f.setAttribute('aria-invalid', bad.includes(f)));
  if (bad.length) { msg.textContent = 'Add your name, phone number and the service you need.'; bad[0].focus(); return; }
  const d = new FormData(form);
  const labels = { name: 'Name', tel: 'Phone', service: 'Service', pickup: 'Pickup', drop: 'Drop-off', vehicle: 'Vehicle', notes: 'Notes' };
  const text = Object.entries(labels).filter(([k]) => d.get(k)).map(([k, l]) => `${l}: ${d.get(k)}`).join('\n');
  if (CONTACT.whatsapp) { window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); msg.textContent = 'Review the message in WhatsApp and tap Send.'; }
  else msg.textContent = 'Your details are ready, but our WhatsApp number is not connected yet. Nothing was sent.';
});

/* ---------- Every screen tells the 3D world what to show ---------- */
const wide = () => innerWidth / innerHeight > 1.1;
// Text sits beside the truck on wide screens and below it on tall ones.
const side = (right = true) => (wide() ? { x: right ? 0.23 : -0.23, y: 0.02 } : { x: 0, y: -0.2 });
const screens = $$('.screen');
let world = null, active = screens[0], carryIndex = 0;
const carryState = () => ({ ...side(), yaw: [-0.85, -1.4, -1.2, -1.15][carryIndex], dist: carryIndex === 2 ? 17 : 19, h: 4.8, car: CARRY_CARS[carryIndex], speed: 2, fx: carryIndex === 2 ? ['straps'] : [] });
const STATES = {
  hero: () => ({ ...side(), y: wide() ? 0.075 : -0.14, yaw: -0.95, dist: 21, h: 5, speed: 2, intro: 1 }),
  statement: () => ({ x: 0, y: 0.2, yaw: -1.57, dist: 28, h: 3.6, holo: 1, speed: 7, dim: 0.9 }),
  recovery: () => ({ ...side(), yaw: -2.5, dist: 26, h: 6, load: 0, speed: 8, fx: ['pin'] }),
  carry: carryState,
  coverage: () => ({ x: 0, y: wide() ? -0.06 : -0.08, yaw: -2.4, dist: wide() ? 46 : 52, h: 30, look: 0, holo: 1, speed: 1.5, fx: ['routes'] }),
  why0: () => ({ ...side(), yaw: -1.35, dist: 15, h: 4, look: 2, fx: ['wheels'], speed: 0.5 }),
  why1: () => ({ ...side(false), yaw: -1.6, dist: 30, h: 3.6, loop: 1, speed: 0, park: 1 }),
  why2: () => ({ ...side(), yaw: -0.55, dist: 21, h: 5, car: 'ghost', fx: ['scan'], holo: 0.55, speed: 1 }),
  why3: () => ({ ...side(false), yaw: -1.57, dist: 22, h: 2.6, speed: 9 }),
  why4: () => ({ ...side(), yaw: -0.9, dist: 19, h: 5, car: 'ferrari', fx: ['box'], speed: 1 }),
  why5: () => ({ ...side(false), yaw: -0.7, dist: 28, h: 10, fx: ['pin'], speed: 3 }),
  journey: () => ({ ...side(), yaw: -0.02, dist: 27, h: 18, look: 0, fx: ['pin'], speed: 6, dim: 0.85 }),
  quiet: () => ({ ...side(), yaw: -2.1, dist: 36, h: 7, holo: 1, speed: 2, dim: 0.45 }),
  away: () => ({ x: 0, y: -0.16, yaw: -3.14, dist: 27, h: 5, speed: 12 }),
};
// One scene per service, chosen by what the job actually looks like.
const SCENES = {
  tow: { yaw: -1.35, loop: 1, speed: 0, dist: 29, park: 1 },
  pulse: { yaw: -1.42, car: 'ferrari', load: 0.46, speed: 0, fx: ['smoke', 'hazard'], dist: 32, h: 6.5, park: 1 },
  deck: { yaw: -1.57, fx: ['scan'], holo: 0.6, speed: 3 },
  wrench: { yaw: -1.75, car: 'porsche', load: 0.46, speed: 0, fx: ['hazard', 'pin'], dist: 32, h: 7, park: 1 },
  impact: { yaw: -1.38, car: 'porsche', load: 0.46, speed: 0, fx: ['damage', 'smoke', 'hazard', 'beacon'], dist: 30, h: 5.5, park: 1 },
  battery: { yaw: -1.4, car: 'ghost', load: 0.46, speed: 0, fx: ['pulse'], dist: 32, h: 6, park: 1 },
  crown: { yaw: -1.0, car: 'ghost', fx: ['scan'], speed: 2 },
  tyre: { yaw: -1.45, car: 'porsche', fx: ['wheels'], dist: 15, speed: 0 },
  dune: { yaw: -1.45, car: 'porsche', loop: 1, speed: 0, fx: ['sand'], h: 6.5, dist: 31, park: 1 },
  bike: { yaw: -1.25, car: 'ninja', fx: ['straps'], speed: 6, dist: 17, h: 4.6 },
  truck: { yaw: -1.2, car: 'sprinter', speed: 4, dist: 22, h: 5 },
  check: { yaw: -1.57, fx: ['scan', 'pin'], speed: 3, dist: 25 },
  bed: { yaw: -1.5, car: 'ferrari', loop: 1, speed: 0, fx: ['bed'], dist: 31, h: 4, park: 1 },
  box: { yaw: -0.95, car: 'ghost', fx: ['box'], speed: 4, dist: 20, h: 5 },
  hook: { yaw: -1.7, loop: 1, speed: 0, dist: 31, park: 1 },
  car: { yaw: -1.2, car: 'ferrari', loop: 1, speed: 0, dist: 29, park: 1 },
  beacon: { yaw: -0.8, fx: ['beacon'], speed: 12 },
  ramp: { yaw: -2.3, car: 'ferrari', loop: 1, speed: 0, fx: ['ceiling', 'pillars'], h: 3.6, dist: 23 },
};
// "park" scenes include the car waiting behind the truck, so they are framed wider and nearer the middle.
const serviceState = (i) => { const s = { dist: 21, h: 5, ...side(!(i % 2)), ...SCENES[SERVICES[i].icon] }; if (s.park && wide()) { s.x *= 0.55; s.dist += 2; }; return s; };
const stateFor = (el) => (el.dataset.service ? serviceState(+el.dataset.service) : STATES[el.dataset.state]());
const apply = () => world?.set(stateFor(active));
function prepareNearby() {
  if (!world || navigator.connection?.saveData) return;
  const index = screens.indexOf(active);
  world.prepare(screens.slice(Math.max(0, index - 1), index + 5).map((screen) => stateFor(screen).car || 'pagani'));
}

/* ---------- Timed scenes: they play by themselves ---------- */
let frame = 0, interval = 0;
const acts = $$('.act'), bars = $$('.rec-bar i'), num = $('.hud-num'), hud = $('.hud i'), label = $('.hud-label'), steps = $$('.steps li'), loads = $$('.load');
function recovery(p) {
  const i = Math.min(3, Math.floor(p * 4));
  acts.forEach((a, k) => a.classList.toggle('on', k === i));
  bars.forEach((b, k) => { b.style.transform = `scaleX(${Math.min(1, Math.max(0, p * 4 - k))})`; });
  const load = Math.min(1, Math.max(0, (p - .25) / .25));
  const percent = `${Math.round(load * 100)}%`, phase = ['Arriving', 'Loading', 'Securing', 'On the way'][i];
  if (num.textContent !== percent) num.textContent = percent;
  hud.style.transform = `scaleX(${load})`;
  if (label.textContent !== phase) label.textContent = phase;
  const view = [
    { yaw: -2.2, dist: 31, h: 7, speed: p < 0.14 ? 9 : 0, fx: ['pin'] },
    { yaw: -1.55, dist: 30, h: 4.6, speed: 0 },
    { yaw: -1.45, dist: 16, h: 4.2, look: 2, speed: 0, fx: ['wheels'] },
    { yaw: -1.0, dist: 22, h: 5, speed: 12 },
  ][i];
  world?.set({ ...side(), ...view, load, pace: 2.6 });
}
function setCarry(i) {
  carryIndex = i; loads.forEach((l, k) => { l.classList.toggle('on', k === i); l.setAttribute('aria-pressed', k === i); });
  if (active.classList.contains('carry')) apply();
}
function play(el) {
  cancelAnimationFrame(frame); clearInterval(interval);
  if (reduced) return;
  if (el.classList.contains('recovery')) {
    const t0 = performance.now(); let last = -1;
    const tick = (now) => {
      const p = (Math.max(0, now - t0) % 5200) / 5200;
      if (Math.abs(p - last) > 0.003) { recovery(p); last = p; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  } else if (el.classList.contains('journey')) {
    let i = 0; const show = () => { steps.forEach((s, k) => s.classList.toggle('on', k <= i)); i = (i + 1) % steps.length; };
    show(); interval = setInterval(show, 1250);
  } else if (el.classList.contains('carry')) {
    setCarry(0); interval = setInterval(() => setCarry((carryIndex + 1) % loads.length), 3400);
  }
}
loads.forEach((l, i) => l.addEventListener('click', () => { clearInterval(interval); setCarry(i); }));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(frame); clearInterval(interval); }
  else play(active);
});
if (reduced) { acts.forEach((a) => a.classList.add('on')); steps.forEach((s) => s.classList.add('on')); }

function enter(el) {
  active = el;
  root.dataset.at = el.dataset.state || 'service';
  root.dataset.scene = el.dataset.service !== undefined ? SERVICES[+el.dataset.service].icon : el.dataset.state;
  apply(); play(el); prepareNearby();
}
// Reveal incoming words before a scene becomes active, so shorter sections have no blank handoff.
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.target.classList.toggle('in', entry.isIntersecting));
}, { rootMargin: '0px 0px 10% 0px', threshold: 0 });
screens.forEach((s) => io.observe(s));
screens[0].classList.add('in');
enter(screens[0]);
let screenStarts = [], sceneQueued = false;
function updateScene() {
  sceneQueued = false;
  const index = sceneIndexAt(screenStarts, scrollY + innerHeight * (wide() ? .5 : .42));
  if (index >= 0 && screens[index] !== active) enter(screens[index]);
}
function measureScreens() {
  screenStarts = screens.map((screen) => screen.offsetTop);
  updateScene();
  if (!active.classList.contains('recovery')) apply();
}
addEventListener('scroll', () => {
  if (!sceneQueued) { sceneQueued = true; requestAnimationFrame(updateScene); }
}, { passive: true });
addEventListener('resize', measureScreens);
new ResizeObserver(measureScreens).observe(document.body);
measureScreens();

/* ---------- The 3D world loads after the words are on screen ---------- */
import('./world.js')
  .then(({ createWorld }) => createWorld($('.world canvas'), { reduced, labels: $$('.area'), onReady: () => root.classList.add('live') }))
  .then((w) => {
    world = w; apply(); prepareNearby();
    let lastX = null;
    $('.hero').addEventListener('pointerdown', (e) => { if (!e.target.closest('button, a')) lastX = e.clientX; });
    addEventListener('pointermove', (e) => { if (lastX !== null) { w.turn(e.clientX - lastX); lastX = e.clientX; } }, { passive: true });
    ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { lastX = null; }));
  })
  .catch((err) => { console.error(err); root.classList.add('no-gl'); });

/* ---------- Tow rope: pays out as the page is scrolled ---------- */
const tow = $('.tow'), rope = $('.tow-rope'), hook = $('.tow-hook');
let queued = false, scrollMax = 0, ropeRoom = 0;
function measureRig() {
  scrollMax = Math.max(0, root.scrollHeight - innerHeight);
  ropeRoom = Math.max(0, tow.clientHeight - rope.offsetTop - hook.offsetHeight - 18);
  rig();
}
function rig() {
  queued = false;
  const p = scrollMax > 0 ? Math.min(1, scrollY / scrollMax) : 0;
  const len = 14 + p * ropeRoom;
  rope.style.transform = `scaleY(${len / 14})`; hook.style.transform = `translate3d(0, ${len - 14}px, 0)`;
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(rig); } }, { passive: true });
addEventListener('resize', measureRig);
new ResizeObserver(measureRig).observe(document.body);
measureRig();
