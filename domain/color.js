export function color(rgb, pixel) {
  return Array.from(rgb.subarray(pixel * 3, pixel * 3 + 3));
}

export function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

export function average(colors) {
  const totals = [0, 0, 0];
  for (const sample of colors) {
    for (const channel of [0, 1, 2]) totals[channel] += sample[channel];
  }
  return totals.map(total => Math.round(total / colors.length));
}
