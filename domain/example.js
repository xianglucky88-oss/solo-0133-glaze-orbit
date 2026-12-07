import { orbits } from './orbit.js';

const palette = [[33, 52, 109], [48, 96, 172], [104, 149, 206], [227, 234, 243], [184, 140, 82]];

export function example() {
  const size = 36;
  const rgb = new Array(size ** 2 * 3).fill(0);
  const valid = new Array(size ** 2).fill(1);
  for (const members of orbits(size, 4)) {
    const source = members[0];
    const x = source % size - (size - 1) / 2;
    const y = Math.floor(source / size) - (size - 1) / 2;
    const radius = Math.hypot(x, y);
    const spoke = Math.abs(Math.sin(Math.atan2(y, x) * 4));
    const index = radius > 23 || (radius > 15 && radius < 17) ? 4 : radius > 19 ? 0 : spoke > .82 ? 3 : (Math.floor(radius / 2.5) % 3);
    for (const pixel of members) rgb.splice(pixel * 3, 3, ...palette[index]);
  }
  for (let y = 3; y < 8; y++) {
    for (let x = 7; x < 13; x++) valid[y * size + x] = 0;
  }
  const speck = 4 * size + 23;
  rgb.splice(speck * 3, 3, 170, 80, 52);
  return { size, rgb, valid, options: { tolerance: 15, support: .65, conflictLimit: .04 } };
}
