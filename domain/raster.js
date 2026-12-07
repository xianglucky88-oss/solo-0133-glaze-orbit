import { insist, range } from './validate.js';

export function raster(input) {
  const size = range(input.size, 4, 128, '方图边长', true);
  insist(Array.isArray(input.rgb) && input.rgb.length === size ** 2 * 3, 'RGB 长度与方图尺寸不符');
  const rgb = Uint8Array.from(input.rgb, value => range(value, 0, 255, '色值', true));
  const valid = input.valid;
  insist(valid === undefined || (Array.isArray(valid) && valid.length === size ** 2 && valid.every(v => v === 0 || v === 1)),
    '掩膜须按像素提供 0 或 1');
  return { size, rgb, valid: valid ? Uint8Array.from(valid) : new Uint8Array(size ** 2).fill(1) };
}
