import { color, distance } from './color.js';
import { rotate90 } from './rotation.js';

export function compareOrbit(members, image, order) {
  const seen = members.filter(pixel => image.valid[pixel]);
  const colors = seen.map(pixel => color(image.rgb, pixel));
  const comparisons = [];
  for (let i = 0; i < seen.length; i++) {
    for (let j = i + 1; j < seen.length; j++) {
      comparisons.push({ pixels: [seen[i], seen[j]], distance: distance(colors[i], colors[j]) });
    }
  }
  const comparable = order === 2 ? comparisons.length > 0 : seen.some(pixel => seen.includes(rotate90(pixel, image.size)));
  return { members, seen, comparisons, comparable };
}
