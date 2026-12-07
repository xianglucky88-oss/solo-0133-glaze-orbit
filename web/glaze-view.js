import { element } from './elements.js';
import { rasterCanvas } from './raster-view.js';

export function renderGlaze(parent, input, result) {
  const grid = element('div', undefined, parent);
  grid.className = 'preview-grid';
  rasterCanvas(grid, input.size, '原始釉片', input.rgb, input.valid);
  for (const proof of result.evidence) {
    rasterCanvas(grid, input.size, `${proof.order} 转反对证据`, input.rgb, input.valid, proof.mask);
  }
  return rasterCanvas(grid, input.size, '补缺预览', result.proposed.rgb, result.proposed.valid);
}
