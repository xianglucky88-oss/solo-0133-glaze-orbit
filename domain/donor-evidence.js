import { average, color, distance } from './color.js';
import { orbits } from './orbit.js';

function evidence(samples, tolerance, minimum, mode) {
  const contributors = new Set(samples.map(sample => sample.capture));
  const donors = samples.map(({ capture, source, dest }) => ({ capture, source, dest }));
  const disagrees = samples.some((a,index) => samples.slice(index + 1).some(b => distance(a.rgb,b.rgb) > tolerance));
  if (disagrees) return { state: 'conflict', mode, donors };
  if (contributors.size < minimum) return { state: 'insufficient', mode, donors };
  return { state: 'available', mode, donors, rgb: average(samples.map(sample => sample.rgb)) };
}

export function proposals(base, registered, order, minimum, tolerance) {
  const photos = registered.filter(capture => capture.state === 'registered');
  const direct = pixel => photos.flatMap(capture => capture.pixels.has(pixel) ? [capture.pixels.get(pixel)] : []);
  const groups = order ? orbits(base.size, order) : Array.from(base.valid, (_, pixel) => [pixel]);
  const result = [];
  for (const members of groups) {
    for (const pixel of members) {
      if (base.valid[pixel]) continue;
      const first = evidence(direct(pixel), tolerance, minimum, 'direct');
      if (!order || first.state !== 'insufficient') {
        result.push({ pixel, ...first });
        continue;
      }
      const other = members.filter(peer => peer !== pixel).flatMap(peer => {
        const samples = direct(peer);
        if (base.valid[peer]) samples.push({ capture: null, source: peer, dest: peer, rgb: color(base.rgb, peer) });
        return samples;
      });
      const positions = new Set(other.map(item => item.dest));
      const symmetry = positions.size >= 2 ? evidence([...direct(pixel), ...other], tolerance, minimum, 'symmetry') : first;
      result.push({ pixel, ...symmetry });
    }
  }
  return result.sort((a,b) => a.pixel - b.pixel);
}
