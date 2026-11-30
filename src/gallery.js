import { SERVICES } from './content.js';

const scenes = ['car-towing', 'breakdown', 'flatbed', 'roadside', 'accident', 'battery', 'luxury', 'tyre', 'desert', 'motorcycle', 'commercial', 'inspection', 'low-bed', 'enclosed', 'vehicle-recovery', 'car-recovery', 'night-recovery', 'basement'];
export const galleryMarkup = `<div class="service-gallery" aria-label="Recovery service illustrations">
  <div class="gallery-intro"><p class="kicker">Care in every recovery</p><h3>Your vehicle. Our careful approach.</h3><p>24/7 recovery across Dubai. A 15-minute response target, subject to your location, traffic and availability.</p></div>
  <div class="gallery-track" tabindex="0" aria-label="Service gallery. Swipe or use the left and right keys to explore.">${[0, 1, 2].map((copy) => SERVICES.map((service, index) => `<article class="gallery-card"${copy ? ' aria-hidden="true"' : ''}><img src="/service-${scenes[index]}.webp" alt="${copy ? '' : service.name + ' illustration'}" width="1080" height="720" loading="lazy" decoding="async"><div><h4>${service.name}</h4><p>${service.detail}</p></div></article>`).join('')).join('')}</div>
  <p class="gallery-caption">Original service illustrations. Swipe to explore.</p>
</div>`;

export function initGallery() {
  const track = document.querySelector('.gallery-track');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0, previous = 0, visible = false, pauseUntil = 0, dragging = false, startX = 0, startScroll = 0, cycle = 0;
  const pause = () => { pauseUntil = performance.now() + 2200; };
  function wrap() {
    if (!cycle) return;
    if (track.scrollLeft < cycle * .5) { track.scrollLeft += cycle; if (dragging) startScroll += cycle; }
    else if (track.scrollLeft >= cycle * 1.5) { track.scrollLeft -= cycle; if (dragging) startScroll -= cycle; }
  }
  function measure() {
    const next = track.children[18].offsetLeft - track.children[0].offsetLeft;
    if (!cycle) track.scrollLeft = next;
    cycle = next;
    wrap();
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || reduced) return;
    const dt = previous ? Math.min(now - previous, 40) : 0;
    previous = now;
    if (!dragging && now > pauseUntil && !(matchMedia('(hover: hover)').matches && track.matches(':hover'))) {
      track.scrollLeft -= dt * .045;
      wrap();
    }
    frame = requestAnimationFrame(tick);
  }
  function resume() { previous = 0; if (!frame && visible && !document.hidden && !reduced) frame = requestAnimationFrame(tick); }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) resume(); else { cancelAnimationFrame(frame); frame = 0; }
  }, { rootMargin: '100px' }).observe(track);
  new ResizeObserver(measure).observe(track);
  track.addEventListener('scroll', wrap, { passive: true });
  track.addEventListener('wheel', pause, { passive: true });
  track.addEventListener('touchstart', pause, { passive: true });
  track.addEventListener('touchend', pause, { passive: true });
  track.addEventListener('keydown', pause);
  track.addEventListener('pointerdown', (event) => {
    pause();
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragging = true; startX = event.clientX; startScroll = track.scrollLeft;
    track.setPointerCapture(event.pointerId);
  });
  track.addEventListener('pointermove', (event) => {
    if (dragging) track.scrollLeft = startScroll - (event.clientX - startX);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => track.addEventListener(name, () => { dragging = false; pause(); }));
  track.addEventListener('dragstart', (event) => event.preventDefault());
  document.addEventListener('visibilitychange', resume);
  measure();
}
