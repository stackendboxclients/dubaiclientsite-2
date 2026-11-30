// Select a scene from cached document positions without measuring layout on scroll.
export function sceneIndexAt(starts, position) {
  if (!starts.length) return -1;
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (starts[mid] <= position) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export function damping(dt, rate) { return 1 - Math.exp(-Math.max(0, dt) * rate); }

export function loadingCycle(seconds) {
  const phase = ((seconds % 7.5) + 7.5) % 7.5 / 7.5;
  const progress = phase < .1 ? 0 : phase < .55 ? (phase - .1) / .45 : phase < .65 ? 1 : (1 - phase) / .35;
  const eased = progress * progress * (3 - 2 * progress);
  return .38 + .62 * eased;
}

export function renderRatio(width, height, density, lowEnd) {
  const budget = lowEnd ? 750000 : 1600000;
  return Math.max(.7, Math.min(lowEnd ? 1 : 1.25, density || 1, Math.sqrt(budget / Math.max(1, width * height))));
}
