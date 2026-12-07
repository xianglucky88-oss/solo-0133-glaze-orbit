import { element } from './elements.js';

export function rasterCanvas(parent, size, title, rgb, valid, mask = []) {
  const figure = element('figure', undefined, parent);
  const canvas = element('canvas', undefined, figure);
  canvas.width = canvas.height = size;
  canvas.style.imageRendering = 'pixelated';
  canvas.className = 'masked-raster';
  canvas.setAttribute('aria-label', title);
  const ctx = canvas.getContext('2d');
  const data = ctx.createImageData(size, size);
  for (let i = 0; i < size ** 2; i++) {
    if (valid && !valid[i]) continue;
    const channels = mask[i] ? [225, 59, 41] : rgb.slice(i * 3, i * 3 + 3);
    data.data.set([...channels, 255], i * 4);
  }
  ctx.putImageData(data, 0, 0);
  element('figcaption', title, figure);
  return canvas;
}
