import { restorationSample, restoreGlaze } from './http.js';
import { exportRestoration } from './download.js';
import { element, evidenceTable } from './elements.js';

function render(result, _input, target, amend) {
  const labels = { 'insufficient-overlap':'重合不足', misregistered:'配准冲突', registered:'已配准' };
  const applied = new Set(result.applied.map(row => row.pixel));
  evidenceTable(target,['补拍图','结论','重合像素','冲突像素'],result.captures.map(row => [row.id,labels[row.state],row.overlap,row.conflicts]));
  element('p', `可补 ${result.proposals.filter(row => row.state === 'available').length} 像素 · 已批准 ${applied.size} 像素`,target);
  const canvas = element('canvas',undefined,target);
  canvas.width = canvas.height = result.size;
  canvas.style.width = 'min(16rem, 100%)';
  canvas.style.imageRendering = 'pixelated';
  const context = canvas.getContext('2d');
  const pixels = context.createImageData(result.size, result.size);
  result.valid.forEach((valid,pixel) => pixels.data.set([...result.rgb.slice(pixel * 3,pixel * 3 + 3), valid ? 255 : 0],pixel * 4));
  context.putImageData(pixels,0,0);
  const proposals = result.proposals.filter(row => row.state === 'available' && !applied.has(row.pixel));
  if (proposals.length > 40) element('p','表格显示前 40 个可批准的像素。可在 JSON 中编辑批准清单。',target);
  const shown = proposals.slice(0,40);
  const rows = evidenceTable(target,['缺损像素','证据来源','批准'],shown.map(row => [row.pixel,
    row.donors.map(donor => `${donor.capture ?? '底图'}:${donor.source}`).join('、'),'']));
  for (const [index,row] of rows.entries()) {
    const approve = element('button','批准',row.lastElementChild);
    approve.onclick = () => amend(draft => { draft.approve = [...(draft.approve ?? []), shown[index].pixel]; });
  }
  return applied.size ? canvas : null;
}

export function mountRestoration(panel) {
  const select = key => panel.querySelector(`[data-${key}]`);
  const editor = select('input');
  const status = select('status');
  const resultView = select('result');
  const load = select('example');
  const submit = select('run');
  const save = select('export');
  let report;
  let busy = false;
  async function evaluate(read) {
    if (busy) return;
    busy = true;
    load.disabled = submit.disabled = save.disabled = true;
    try {
      const input = await read();
      const result = await restoreGlaze(input);
      const rendered = document.createDocumentFragment();
      const amend = change => evaluate(() => {
        const draft = structuredClone(input);
        change(draft);
        return draft;
      });
      const next = render(result, input, rendered, amend);
      editor.value = JSON.stringify(input,null,2);
      resultView.replaceChildren(rendered);
      report = next;
      status.textContent = '多次补拍修复完成';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      busy = load.disabled = submit.disabled = false;
      save.disabled = !report;
    }
  }
  load.onclick = () => evaluate(restorationSample);
  submit.onclick = () => evaluate(() => JSON.parse(editor.value));
  save.onclick = () => { if (report) exportRestoration(report); };
}
