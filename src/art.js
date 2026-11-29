// Original vector artwork: line icons and layered night scenes, all drawn here.
const ICONS = {
  tow: 'M4 40h8m36 0h8M12 40a5 5 0 1 0 10 0 5 5 0 1 0-10 0M38 40a5 5 0 1 0 10 0 5 5 0 1 0-10 0M22 40h16M6 40V26h16l8 14M22 26l24-14 6 16c0 5-8 5-8 0',
  pulse: 'M4 34h12l5-16 9 30 8-22 5 8h17',
  deck: 'M4 38h40V24h8l8 10v4h-4M12 42a4 4 0 1 0 8 0 4 4 0 1 0-8 0M44 42a4 4 0 1 0 8 0 4 4 0 1 0-8 0M10 32l5-8h16l7 8H10z',
  wrench: 'M40 10a12 12 0 0 0-13 16L10 43a5 5 0 0 0 7 7l17-17a12 12 0 0 0 16-13l-8 8-8-2-2-8z',
  impact: 'M8 42h42l-4-14-12-2-6-9-14 9zM46 8l-5 10M56 18l-10 5M32 6v8M17 46a4 4 0 1 0 8 0M38 46a4 4 0 1 0 8 0',
  battery: 'M8 18h48v30H8zM15 18v-6h8v6M41 18v-6h8v6M16 33h10M38 33h10M43 28v10',
  crown: 'M8 46h48M10 40L7 18l14 11 11-17 11 17 14-11-3 22z',
  tyre: 'M8 32a24 24 0 1 0 48 0 24 24 0 1 0-48 0M21 32a11 11 0 1 0 22 0 11 11 0 1 0-22 0M32 8v13M32 43v13M8 32h13M43 32h13',
  fuel: 'M12 54V12h26v42M8 54h34M18 18h14v12H18zM38 24h8l6 8v14a4 4 0 0 1-8 0V36h-6',
  dune: 'M4 48c12-2 18-20 30-18s14 14 26 12M4 56c14-4 26 2 56-4M40 16a7 7 0 1 0 14 0 7 7 0 1 0-14 0',
  bike: 'M5 42a9 9 0 1 0 18 0 9 9 0 1 0-18 0M41 42a9 9 0 1 0 18 0 9 9 0 1 0-18 0M14 42l12-16h16l8 16M26 26l8 16h-20M42 26l-4-10h9',
  truck: 'M4 16h34v28H4zM38 26h12l10 10v8H38M10 48a5 5 0 1 0 10 0 5 5 0 1 0-10 0M42 48a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
  check: 'M14 8h36v48H14zM24 8V4h16v4M22 30l7 7 14-15M22 46h20',
  box: 'M6 20l26-12 26 12v26L32 58 6 46zM6 20l26 12 26-12M32 32v26',
  hook: 'M32 4v24M28 28h8v8c10 2 13 20-2 22-12 1-18-8-14-16l8 5',
  car: 'M5 44V32l9-3 9-12h20l11 12 6 3v12h-6M15 44a6 6 0 1 0 12 0 6 6 0 1 0-12 0M39 44a6 6 0 1 0 12 0 6 6 0 1 0-12 0M27 44h12',
  beacon: 'M16 46V34a16 16 0 0 1 32 0v12M10 46h44v10H10zM32 8v-5M52 16l5-5M12 16l-5-5M32 28v10',
  ramp: 'M4 10h56M4 10v46M60 10v22M4 56h14l42-24M24 40l5-9 13-6 7 5-3 6',
  wheel: 'M10 32a22 22 0 1 0 44 0 22 22 0 1 0-44 0M14 14l36 36M50 14L14 50',
  road: 'M24 8L8 56M40 8l16 48M32 10v8M32 28v9M32 46v10',
  shield: 'M32 5l22 8v18c0 15-10 24-22 28C20 55 10 46 10 31V13zM21 32l8 8 15-16',
  clock: 'M8 32a24 24 0 1 0 48 0 24 24 0 1 0-48 0M32 17v16l11 7',
  phone: 'M20 8l8 14-6 6c4 9 9 14 18 18l6-6 12 8-4 10c-24 4-52-24-46-46z',
  chat: 'M8 56l4-12a24 24 0 1 1 9 8zM23 24c0 10 8 19 18 19l4-5-8-4-3 3c-4-2-7-5-9-9l3-3-4-8z',
};
export const icon = (name, cls = '') =>
  `<svg class="ico ${cls}" viewBox="0 0 64 64" aria-hidden="true"><path pathLength="1" d="${ICONS[name] || ICONS.car}"/></svg>`;

const seeded = (n) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };

// A flatbed truck drawn as light on a night scene, facing right.
const rig = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" class="sc-rig">
 <path class="beam" d="M392 78L760 40v110L392 98z"/>
 <path class="rim" d="M0 108h300V40h52l40 38v34H0zM312 50h34l30 28h-64z"/>
 <path class="rim gold" d="M30 106V88l26-6 30-30h92l44 28 44 8v18"/>
 ${[56, 118, 340, 194, 236].map((cx, i) => `<g class="whl" style="transform-origin:${cx}px ${i < 3 ? 118 : 104}px"><circle class="tyre" cx="${cx}" cy="${i < 3 ? 118 : 104}" r="${i < 3 ? 22 : 17}"/><path class="spoke" d="M${cx - 14} ${i < 3 ? 118 : 104}h28M${cx} ${(i < 3 ? 118 : 104) - 14}v28"/></g>`).join('')}
 <rect class="lamp" x="322" y="30" width="18" height="8" rx="3"/>
</g>`;

const sky = (r) => Array.from({ length: 90 }, () => `<circle class="star" cx="${(r() * 1600) | 0}" cy="${(r() * 420) | 0}" r="${(r() * 1.4 + .3).toFixed(1)}" style="animation-delay:${(r() * 4).toFixed(1)}s"/>`).join('');

function towers(r, base, minH, maxH, cls) {
  let x = -40, out = '';
  while (x < 1640) {
    const w = 34 + r() * 66, h = minH + r() * (maxH - minH), y = base - h;
    out += `<path class="${cls}" d="M${x} ${base}V${y + 14}l${w * .5} -14 ${w * .5} 14V${base}z"/>`;
    for (let wy = y + 28; wy < base - 12; wy += 17) for (let wx = x + 8; wx < x + w - 10; wx += 14) if (r() > .76) out += `<rect class="win" x="${wx | 0}" y="${wy | 0}" width="4" height="6" style="animation-delay:${(r() * 6).toFixed(1)}s"/>`;
    x += w + 6 + r() * 18;
  }
  return out;
}

export const miniRig = `<svg class="sc-rig mini" viewBox="-6 20 400 124" aria-hidden="true">${rig(0, 0)}</svg>`;

export function scene(kind) {
  const r = seeded({ city: 7, highway: 19, desert: 31, basement: 43, luxury: 59 }[kind] || 7);
  let body = '';
  if (kind === 'city' || kind === 'highway') {
    body = sky(r)
      + `<g class="p1">${towers(r, 640, 90, 270, 'far')}<path class="spire" d="M1130 640L1150 380l8-150 5-120 5 120 8 150 22 260z"/></g>`
      + `<g class="p2">${towers(r, 660, 40, kind === 'city' ? 190 : 90, 'near')}</g>`
      + `<path class="road" d="M-40 660h1680v260H-40z"/><path class="lane" d="M-40 790H1640"/>`
      + `<path class="trail" d="M-40 720H1640"/><path class="trail warm" d="M-40 846H1640"/>`
      + rig(560, 610, 1.15);
  } else if (kind === 'desert') {
    body = sky(r) + `<circle class="moon" cx="1220" cy="220" r="92"/>`
      + `<path class="p1 dune a" d="M-60 640C240 460 520 500 780 600S1320 470 1660 560v360H-60z"/>`
      + `<path class="p2 dune b" d="M-60 720C300 610 560 780 940 690s520-70 720 0v230H-60z"/>`
      + rig(480, 614, 1.1)
      + `<path class="dune c" d="M-60 800c340-90 620 40 940-10s520-40 780 10v120H-60z"/>`;
  } else if (kind === 'basement') {
    for (let i = 0; i < 9; i++) { const k = i / 9, ix = 80 + k * 640; body += `<path class="frame" style="animation-delay:${i * -.4}s" d="M${ix} ${40 + k * 330}H${1600 - ix}V${900 - k * 250}H${ix}z"/>`; }
    body += `<path class="lane" d="M800 640L420 900M800 640l380 260"/>` + rig(540, 640, 1.2)
      + `<path class="bar" d="M300 150h1000"/>`;
  } else {
    for (let i = 0; i < 26; i++) { const a = (i / 25) * Math.PI; body += `<path class="ray" style="animation-delay:${(i * -.23).toFixed(2)}s" d="M800 760L${800 - Math.cos(a) * 1100} ${760 - Math.sin(a) * 800}"/>`; }
    body += `<ellipse class="plinth" cx="800" cy="760" rx="520" ry="74"/><ellipse class="plinth" cx="800" cy="760" rx="390" ry="52"/>` + rig(530, 590, 1.35);
  }
  return `<svg class="scene s-${kind}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
}

// Tow truck seen from above-side, used as the scroll companion at the edge of the page.
export const towTruck = `<svg viewBox="0 0 74 118" aria-hidden="true">
 <g class="tt-body"><rect x="17" y="8" width="40" height="34" rx="11"/><path d="M23 18h28l-3 11H26z" class="tt-glass"/>
 <rect x="20" y="46" width="34" height="48" rx="5"/><path d="M28 94l9 18 9-18M28 58h18M28 70h18" class="tt-line"/></g>
 <g class="tt-wheels"><rect x="9" y="16" width="8" height="19" rx="3"/><rect x="57" y="16" width="8" height="19" rx="3"/><rect x="12" y="66" width="8" height="22" rx="3"/><rect x="54" y="66" width="8" height="22" rx="3"/></g>
 <rect class="tt-beacon l" x="25" y="35" width="10" height="5" rx="2"/><rect class="tt-beacon r" x="39" y="35" width="10" height="5" rx="2"/>
</svg>`;

export const hookSvg = `<svg viewBox="0 0 34 52" aria-hidden="true"><circle cx="17" cy="7" r="5"/><path d="M17 12v10c14 3 16 26-1 26-10 0-15-9-11-16l8 5"/></svg>`;
