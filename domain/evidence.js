import { orbits } from './orbit.js';
import { compareOrbit } from './pairs.js';
import { conflictMask } from './conflicts.js';

export function inspectOrder(image, settings, order) {
  const groups = orbits(image.size, order).filter(members => members.length > 1).map(members => compareOrbit(members, image, order));
  const comparable = groups.filter(group => group.comparable);
  const conflicted = comparable.filter(group => group.comparisons.some(pair => pair.distance > settings.tolerance));
  const support = comparable.length / groups.length;
  const conflictRate = comparable.length ? conflicted.length / comparable.length : null;
  const status = support < settings.support ? 'insufficient' : conflictRate > settings.conflictLimit ? 'conflicting' : 'verified';
  return {
    groups,
    summary: { order, status, total: groups.length, comparable: comparable.length, conflicting: conflicted.length, support, conflictRate,
      mask: conflictMask(groups, image.size ** 2, settings.tolerance) },
  };
}
