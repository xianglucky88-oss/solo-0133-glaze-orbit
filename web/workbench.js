import { configure, fields } from './glaze-fields.js';
import { glazeImage } from './image-input.js';
import { renderGlaze } from './glaze-view.js';
import { renderReport } from './glaze-report.js';

export const filename = 'glaze-report.json';
export const setup = configure;
export const nextInput = fields;
export const importAsset = (file, input) => {
  if (file.size > 2 * 1024 * 1024) throw new Error('输入超过 2 MiB');
  return glazeImage(file, input.options);
};

export function present({ view, evidence, input, result }) {
  const canvas = renderGlaze(view, input, result);
  renderReport(evidence, result, canvas);
  return { status: result.order ? `确认 ${result.order} 转，建议补缺 ${result.repairs.length} 像素。` : '当前证据不足以确认旋转阶次。' };
}
