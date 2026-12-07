import { insist } from './validate.js';
import { raster } from './raster.js';
import { options } from './options.js';
import { inspectOrder } from './evidence.js';
import { confirmedOrder } from './grade.js';
import { suggestions } from './repair.js';
import { preview } from './preview.js';
import { report } from './report.js';

export function run(input) {
  insist(input && typeof input === 'object', '缺少釉片输入');
  const image = raster(input);
  const settings = options(input.options);
  const half = inspectOrder(image, settings, 2);
  const quarter = inspectOrder(image, settings, 4);
  const order = confirmedOrder(half.summary, quarter.summary);
  const repairs = order === 4 ? suggestions(image, quarter.groups, settings.tolerance) : [];
  return report(image, half.summary, quarter.summary, order, repairs, preview(image, repairs));
}
