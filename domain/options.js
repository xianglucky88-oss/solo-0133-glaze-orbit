import { insist, range } from './validate.js';

export function options(raw) {
  insist(raw && typeof raw === 'object', '缺少核验设置');
  return {
    tolerance: range(raw.tolerance, 0, 128, '釉色容差'),
    support: range(raw.support, .1, 1, '最小轨道覆盖率'),
    conflictLimit: range(raw.conflictLimit, 0, .25, '冲突率上限'),
  };
}
