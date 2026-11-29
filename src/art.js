// Line icons and the tow hook, drawn here. Vehicle graphics are rendered live.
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
  bed: 'M6 22h14l32 24h6M6 22v14M20 46a5 5 0 1 0 10 0 5 5 0 1 0-10 0M44 54h16',
  pin: 'M32 58C20 44 14 34 14 25a18 18 0 0 1 36 0c0 9-6 19-18 33zM25 25a7 7 0 1 0 14 0 7 7 0 1 0-14 0',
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


export const hookSvg = `<svg viewBox="0 0 34 56" aria-hidden="true"><defs><linearGradient id="steel" x1="0" x2="1"><stop offset="0" stop-color="#5a5f66"/><stop offset=".45" stop-color="#f4f6f8"/><stop offset=".7" stop-color="#9aa1aa"/><stop offset="1" stop-color="#3d4147"/></linearGradient></defs><rect x="11" y="0" width="12" height="13" rx="3" fill="url(#steel)"/><circle cx="17" cy="16" r="4.5" fill="none" stroke="url(#steel)" stroke-width="3.5"/><path d="M17 21v9c13 3 15 22-1 22-9 0-14-8-11-15l7 4" fill="none" stroke="url(#steel)" stroke-width="6" stroke-linecap="round"/></svg>`;

// Brand mark: a tow hook inside a hexagonal wheel nut.
export const logo = `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3b0"/><stop offset="1" stop-color="#c58f3f"/></linearGradient></defs><path d="M32 2 58 17v30L32 62 6 47V17z" fill="#071426" stroke="url(#lg)" stroke-width="3.5" stroke-linejoin="round"/><path d="M12 46q20-9 40 0" fill="none" stroke="#8fdcff" stroke-width="2" opacity=".8"/><path d="M32 12v16M26 28h12v6c10 3 11 19-5 19-9 0-14-7-11-14l8 4" fill="none" stroke="url(#lg)" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
