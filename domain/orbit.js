import { rotate90, rotate180 } from './rotation.js';

export function orbits(size, order) {
  const step = order === 4 ? rotate90 : rotate180;
  const visited = new Uint8Array(size ** 2);
  const result = [];
  for (let first = 0; first < visited.length; first++) {
    if (visited[first]) continue;
    const members = [];
    let current = first;
    do {
      members.push(current);
      visited[current] = 1;
      current = step(current, size);
    } while (current !== first);
    result.push(members);
  }
  return result;
}
