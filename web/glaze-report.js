import { element, evidenceTable } from './elements.js';
import { download } from './download.js';

const labels = { verified: '支持', conflicting: '冲突过多', insufficient: '覆盖不足' };
const coord = (pixel, size) => `${pixel % size}, ${Math.floor(pixel / size)}`;

export function renderReport(parent, result, canvas) {
  evidenceTable(parent, ['阶次', '裁决', '可比较轨道', '冲突轨道'], result.evidence.map(item => [
    item.order, labels[item.status], `${item.comparable} / ${item.total}`, item.conflicting,
  ]));
  element('p', `原缺口 ${result.missing} 像素，仍待补 ${result.unresolved} 像素。`, parent);
  const save = element('button', '下载预览 PNG', parent);
  save.addEventListener('click', () => canvas.toBlob(blob => { if (blob) download('glaze-preview.png', blob); }));
  if (!result.repairs.length) return;
  const details = element('details', undefined, parent);
  element('summary', `查看补缺来源（${result.repairs.length}）`, details);
  if (result.repairs.length > 64) element('p', '这里展示前 64 项。报告包含全部来源。', details);
  evidenceTable(details, ['补缺坐标', '供样坐标', '建议 RGB'], result.repairs.slice(0, 64).map(row => [
    coord(row.pixel, result.size), row.donors.map(pixel => coord(pixel, result.size)).join(' / '), row.rgb.join(', '),
  ]));
}
