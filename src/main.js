import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/manrope/index.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { BRAND, CONTACT, HERO, SERVICES, SLIDES, REASONS, STEPS, FAQS } from './content.js';
import { icon, scene, miniRig, towTruck, hookSvg } from './art.js';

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

const NAV = [['Services', 'services'], ['How it works', 'journey'], ['Why us', 'why'], ['Questions', 'faq'], ['Request pickup', 'request']];
const heroList = SERVICES.map((s) => s.name);
const row = (list) => `<ul>${list.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`;
const half = Math.ceil(heroList.length / 2);

$('#app').innerHTML = `
<a class="skip" href="#services">Skip to services</a>
<div class="boot" aria-hidden="true"><div class="boot-hook">${hookSvg}</div><p>${BRAND}</p></div>
<div class="aurora" aria-hidden="true"></div>

<header class="nav">
  <a class="logo" href="#top">${icon('hook')}<span>${BRAND}</span></a>
  <nav aria-label="Main">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
  ${actions('nav-actions')}
  <button class="burger" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i></button>
</header>
<div id="menu" class="menu" hidden><nav aria-label="Mobile">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>${actions()}</div>

<div class="tow" aria-hidden="true"><div class="tow-truck">${towTruck}</div><div class="tow-rope"></div><div class="tow-hook">${hookSvg}</div></div>

<main id="top">
<section class="hero">
  <div class="horizon" aria-hidden="true">${scene('city')}</div>
  <div class="stage">
    <canvas tabindex="0" role="img" aria-label="Rotating hologram of a flatbed recovery truck carrying a luxury grand tourer. Drag, or use the arrow keys, to turn it."></canvas>
    <div class="stage-fallback">${scene('luxury')}</div>
    <div class="projector" aria-hidden="true"></div>
  </div>
  <div class="hero-copy">
    <p class="pickup">${esc(HERO.pickup)}</p>
    <h1 aria-label="${esc(HERO.title)}"><span aria-hidden="true">${words(HERO.title)}</span></h1>
    <p class="arrival"><i></i>${esc(HERO.arrival)}</p>
    <p class="desc">${esc(HERO.description)}</p>
    ${actions()}
  </div>
  <div class="ribbons" aria-label="Services">
    <div class="ribbon a"><div class="run">${row(heroList.slice(0, half))}${row(heroList.slice(0, half)).replace('<ul>', '<ul aria-hidden="true">')}</div></div>
    <div class="ribbon b"><div class="run">${row(heroList.slice(half))}${row(heroList.slice(half)).replace('<ul>', '<ul aria-hidden="true">')}</div></div>
  </div>
</section>

<section class="statement" aria-label="Our promise">
  <p>${words('Recovery, wherever your journey stops. We plan the loading around your car, secure it properly and take it where you need it to be.')}</p>
</section>

<section class="shows" aria-roledescription="carousel" aria-label="Where we recover">
  <div class="slides">${SLIDES.map((s, i) => `<article class="slide${i ? '' : ' on'}" aria-hidden="${i ? 'true' : 'false'}">
    <div class="art">${scene(s.scene)}</div><div class="cap"><h2>${s.title}</h2><p>${s.text}</p></div></article>`).join('')}</div>
  <div class="dots">${SLIDES.map((s, i) => `<button aria-label="Show ${s.title}" aria-current="${!i}"><span>${s.title}</span><i></i></button>`).join('')}</div>
  <button class="pause" aria-pressed="false">Pause</button>
</section>

<section class="services" id="services">
  <header class="head"><h2>Our Services</h2><p>Pick the situation that matches yours.</p></header>
  <div class="svc">
    <ol class="svc-list">${SERVICES.map((s, i) => `<li class="svc-item" data-i="${i}">
      <div class="svc-ico">${icon(s.icon)}</div>
      <div class="svc-body"><h3>${esc(s.name)}</h3><p class="svc-line">${esc(s.line)}</p><p>${esc(s.detail)}</p>
      <button class="link" data-pick="${esc(s.name)}">Request this service</button></div></li>`).join('')}</ol>
    <div class="svc-stage" aria-hidden="true"><div class="orb"><div class="orb-scene"></div><div class="orb-ring"></div><div class="orb-ring two"></div><div class="orb-ico"></div></div><p class="orb-name"></p></div>
  </div>
</section>

<div class="kinetic" aria-hidden="true"><p class="k1">Flatbed. Desert. Basement. Highway.</p><p class="k2">Day and night across Dubai.</p></div>

<section class="journey" id="journey">
  <div class="journey-pin">
    <header class="head"><h2>From map pin to handover</h2></header>
    <div class="route"><svg viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
      <path class="route-bg" d="M0 180C120 180 130 60 250 60S380 180 500 180 630 60 750 60 880 160 1000 120"/>
      <path class="route-on" pathLength="1" d="M0 180C120 180 130 60 250 60S380 180 500 180 630 60 750 60 880 160 1000 120"/></svg>
      <div class="route-truck">${miniRig}</div></div>
    <ol class="steps">${STEPS.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="why" id="why">
  <header class="head"><h2>Why choose us?</h2><p>Six reasons to choose ${BRAND}.</p></header>
  <div class="why-grid">${REASONS.map(([t, d, ic]) => `<article class="reason"><div class="reason-in">${icon(ic)}<h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div>
</section>

<section class="tunnel" aria-label="Special transport">
  <div class="tunnel-art">${scene('desert')}</div><div class="tunnel-art top">${scene('luxury')}</div>
  <div class="tunnel-copy"><h2>Sand or showroom floor</h2><p>The terrain, the clearance and the access are looked at first. Then the car moves.</p></div>
</section>

<section class="faq" id="faq">
  <header class="head"><h2>Before the truck sets off</h2></header>
  <div class="qs">${FAQS.map(([q, a]) => `<details><summary>${q}<i></i></summary><div><p>${a}</p></div></details>`).join('')}</div>
</section>

<section class="request" id="request">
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
  <div class="foot-scene" aria-hidden="true">${scene('highway')}</div>
  <p class="giant" aria-hidden="true">Dubai Car Recovery</p>
  <div class="foot-row"><p>Service area: Dubai, UAE. Delivery within Dubai or across the UAE.</p>${actions()}</div>
  <nav aria-label="Footer">${NAV.map(([t, id]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
  <p class="legal">${BRAND}. Details typed into the pickup form stay on your device until you send them yourself.</p>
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

/* ---------- Hologram (loaded after the text is on screen) ---------- */
const stage = $('.hero .stage');
import('./hologram.js').then(({ createHologram }) => {
  const h = createHologram($('canvas', stage), { reduced });
  if (!h) return stage.classList.add('no-gl');
  stage.classList.add('live');
  if (!reduced) gsap.to(h.uniforms.uBuild, { value: 4.4, duration: 2.6, delay: 0.5, ease: 'power2.inOut', onComplete: () => { h.uniforms.uBuild.value = 40; } });
}).catch(() => stage.classList.add('no-gl'));

/* ---------- Slideshow ---------- */
const slides = $$('.slide'), dots = $$('.dots button'), shows = $('.shows'), pause = $('.pause');
let cur = 0, timer, held = reduced, seen = false;
function show(i) {
  const prev = cur; cur = (i + slides.length) % slides.length;
  slides.forEach((s, k) => { s.classList.toggle('on', k === cur); s.classList.toggle('was', k === prev && prev !== cur); s.setAttribute('aria-hidden', k !== cur); });
  dots.forEach((d, k) => d.setAttribute('aria-current', k === cur));
  play();
}
function play() {
  clearTimeout(timer); const run = !held && seen;
  shows.classList.toggle('running', run);
  if (run) timer = setTimeout(() => show(cur + 1), 5500);
}
const hold = (v) => { held = v; pause.setAttribute('aria-pressed', v); pause.textContent = v ? 'Play' : 'Pause'; play(); };
dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
pause.addEventListener('click', () => hold(!held));
hold(held);
let sx = null;
shows.addEventListener('pointerdown', (e) => { sx = e.clientX; });
shows.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) show(cur + (e.clientX < sx ? 1 : -1)); sx = null; });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }, { threshold: 0.3 }).observe(shows);

/* ---------- Services stage ---------- */
let active = -1;
const orbScene = $('.orb-scene'), orbIco = $('.orb-ico'), orbName = $('.orb-name'), items = $$('.svc-item');
function activate(i) {
  if (i === active) return; active = i;
  const s = SERVICES[i];
  items.forEach((el, k) => el.classList.toggle('on', k === i));
  const layer = document.createElement('div'); layer.className = 'layer'; layer.innerHTML = scene(s.scene);
  orbScene.append(layer); while (orbScene.children.length > 2) orbScene.firstChild.remove();
  orbIco.innerHTML = icon(s.icon, 'draw'); orbName.textContent = s.name;
}
activate(0);
items.forEach((el, i) => {
  ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 55%', onToggle: (t) => t.isActive && activate(i) });
  el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && activate(i));
});

/* ---------- Pause off-screen artwork ---------- */
const artIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('offscreen', !e.isIntersecting)), { rootMargin: '10%' });
$$('main > section, footer').forEach((s) => artIO.observe(s));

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
if (reduced) { boot.remove(); document.documentElement.classList.add('still'); }
else {
  gsap.timeline()
    .to(boot, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, delay: 0.7, ease: 'expo.inOut', onComplete: () => boot.remove() })
    .from('h1 .w > span', { yPercent: 115, rotate: 6, duration: 1.1, stagger: 0.07, ease: 'expo.out' }, '-=0.45')
    .from('h1', { fontStretch: '60%', duration: 1.6, ease: 'expo.out' }, '<')
    .from('.pickup, .arrival, .desc, .hero-copy .actions', { autoAlpha: 0, x: -34, duration: 0.8, stagger: 0.09, ease: 'power3.out' }, '<0.25')
    .from('.ribbon', { xPercent: (i) => (i ? -60 : 60), autoAlpha: 0, duration: 1.4, ease: 'expo.out' }, '<');

  const mm = gsap.matchMedia();
  gsap.to('.hero .horizon', { yPercent: 18, scale: 1.12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo('.statement .w > span', { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 75%', end: 'bottom 60%', scrub: true } });
  gsap.fromTo('.shows', { clipPath: 'inset(14% 9% round 220px)' }, { clipPath: 'inset(0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.shows', start: 'top bottom', end: 'top 12%', scrub: true } });
  gsap.fromTo('.k1', { xPercent: 4, fontStretch: '55%' }, { xPercent: -40, fontStretch: '145%', ease: 'none', scrollTrigger: { trigger: '.kinetic', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
  gsap.fromTo('.k2', { xPercent: -42 }, { xPercent: 2, ease: 'none', scrollTrigger: { trigger: '.kinetic', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });

  // Reasons swing out of depth, from alternating sides.
  $$('.reason-in').forEach((el, i) => gsap.from(el, {
    xPercent: i % 2 ? 45 : -45, z: -500, rotateY: i % 2 ? -55 : 55, autoAlpha: 0, ease: 'power2.out',
    scrollTrigger: { trigger: el.parentElement, start: 'top 96%', end: 'top 58%', scrub: 0.5 },
  }));

  gsap.fromTo('.tunnel-art.top', { clipPath: 'circle(0% at 50% 62%)' }, { clipPath: 'circle(95% at 50% 62%)', ease: 'none', scrollTrigger: { trigger: '.tunnel', start: 'top 30%', end: 'bottom bottom', scrub: true } });
  gsap.fromTo('.tunnel-copy', { scale: 0.7, y: 80 }, { scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.tunnel', start: 'top bottom', end: 'center center', scrub: true } });
  gsap.fromTo('.giant', { xPercent: 22 }, { xPercent: -22, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } });

  const routeSetup = (pinned) => {
    const path = $('.route-on'), truck = $('.route-truck'), steps = $$('.steps li'), L = path.getTotalLength();
    ScrollTrigger.create({
      trigger: '.journey', scrub: true,
      start: pinned ? 'top top' : 'top 60%', end: pinned ? '+=1800' : 'bottom 70%', pin: pinned ? '.journey-pin' : false,
      onUpdate: ({ progress }) => {
        path.style.strokeDashoffset = 1 - progress;
        const a = path.getPointAtLength(L * progress), b = path.getPointAtLength(Math.min(L, L * progress + 4)), box = path.ownerSVGElement.getBoundingClientRect();
        const ang = Math.atan2((b.y - a.y) * box.height / 240, (b.x - a.x || 0.01) * box.width / 1000);
        truck.style.transform = `translate(${a.x / 1000 * box.width}px, ${a.y / 240 * box.height}px) translate(-50%,-92%) rotate(${progress > 0.995 ? 0 : ang}rad)`;
        steps.forEach((s, i) => s.classList.toggle('on', progress >= i / steps.length - 0.01));
      },
    });
    return () => steps.forEach((s) => s.classList.remove('on'));
  };
  mm.add('(min-width: 1024px) and (min-height: 640px)', () => routeSetup(true));
  mm.add('(max-width: 1023px), (max-height: 639px)', () => {
    $$('.steps li').forEach((li) => ScrollTrigger.create({ trigger: li, start: 'top 82%', onEnter: () => li.classList.add('on') }));
    $$('.svc-item').forEach((li) => gsap.from(li, { x: 70, rotate: 2.5, scale: 0.94, transformOrigin: 'right center', scrollTrigger: { trigger: li, start: 'top 100%', end: 'top 70%', scrub: 0.4 } }));
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}

/* Pointer light on desktop */
if (matchMedia('(pointer: fine)').matches && !reduced) {
  $$('.reason-in, .svc-item, .btn').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`); el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}
