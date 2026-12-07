export function conflictMask(groups, pixelCount, tolerance) {
  const mask = new Uint8Array(pixelCount);
  for (const group of groups) {
    for (const pair of group.comparisons) {
      if (pair.distance > tolerance) {
        for (const pixel of pair.pixels) mask[pixel] = 1;
      }
    }
  }
  return Array.from(mask);
}
