import { example } from './example.js';
import { raster } from './raster.js';
import { run } from './run.js';
import { register, oriented } from './capture-registration.js';
import { proposals } from './donor-evidence.js';
import { applyReviews } from './patch-approval.js';
import { insist, range } from './validate.js';

export function restoreGlaze(input) {
  insist(input?.reference, '缺少修复底图');
  const base = raster(input.reference);
  const tolerance = range(input.tolerance ?? 15, 0, 100, '补拍容差');
  const minimum = range(input.minimum ?? 2, 1, 5, '最少独立证据来源', true);
  const { order } = run(input.reference);
  const captures = register(base, input.captures, tolerance);
  const repairs = proposals(base, captures, order, minimum, tolerance);
  const patch = applyReviews(base, repairs, input.approve ?? []);
  return { size: base.size, order, captures: captures.map(({ pixels, ...summary }) => summary),
    proposals: repairs, ...patch };
}

export function restorationSample() {
  const reference = example();
  const source = [...reference.rgb];
  const size = reference.size;
  const captures = [1, 3].map(turns => {
    const rgb = source.slice();
    for (let pixel = 0; pixel < size ** 2; pixel++) {
      rgb.splice(oriented(pixel, size, turns) * 3, 3, ...source.slice(pixel * 3, pixel * 3 + 3));
    }
    return { id: `scan-${turns}`, turns, image: { size, rgb } };
  });
  return { reference, captures, tolerance: 15, minimum: 2, approve: [] };
}
