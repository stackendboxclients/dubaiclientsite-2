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
