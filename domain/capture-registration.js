import { color, distance } from './color.js';
import { raster } from './raster.js';
import { rotate90 } from './rotation.js';
import { insist, range } from './validate.js';

export function oriented(index, size, turns) {
  for (let step = 0; step < turns; step++) index = rotate90(index, size);
  return index;
}

export function register(base, captures, tolerance) {
  insist(Array.isArray(captures) && captures.length >= 1 && captures.length <= 5, '修复档须提供 1 至 5 张补拍图');
  const used = new Set();
  return captures.map(raw => {
    const id = raw?.id;
    insist(typeof id === 'string' && /^[a-zA-Z0-9-]{1,20}$/.test(id) && !used.has(id), '补拍编号无效或重复');
    used.add(id);
    const image = raster(raw.image ?? {});
    insist(image.size === base.size, '补拍和底图边长须一致');
    const turns = range(raw.turns, 0, 3, '补拍相对底图的顺时针转数', true);
    const pixels = new Map();
    let overlap = 0;
    let conflicts = 0;
    for (let dest = 0; dest < base.valid.length; dest++) {
      const source = oriented(dest, base.size, turns);
      if (!image.valid[source]) continue;
      const rgb = color(image.rgb, source);
      pixels.set(dest, { capture: id, source, dest, rgb });
      if (!base.valid[dest]) continue;
      overlap++;
      if (distance(rgb, color(base.rgb, dest)) > tolerance) conflicts++;
    }
    const state = overlap < Math.max(4, Math.ceil(base.valid.length * .05)) ? 'insufficient-overlap' :
      conflicts / overlap > .08 ? 'misregistered' : 'registered';
    return { id, turns, overlap, conflicts, state, pixels };
  });
}
