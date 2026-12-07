import { average, color } from './color.js';

export function suggestions(image, groups, tolerance) {
  const repairs = [];
  for (const { members, seen, comparisons } of groups) {
    if (seen.length < 2 || seen.length === members.length || comparisons.some(pair => pair.distance > tolerance)) continue;
    const rgb = average(seen.map(pixel => color(image.rgb, pixel)));
    for (const pixel of members) {
      if (!image.valid[pixel]) repairs.push({ pixel, rgb, donors: seen });
    }
  }
  return repairs.sort((a, b) => a.pixel - b.pixel);
}
