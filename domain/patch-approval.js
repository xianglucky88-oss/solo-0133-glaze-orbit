import { insist } from './validate.js';

export function applyReviews(base, proposals, approvals) {
  insist(Array.isArray(approvals) && approvals.length <= 1024 && new Set(approvals).size === approvals.length,
    '批准清单须含不重复的像素编号，最多 1024 个');
  const indexed = new Map(proposals.map(proposal => [proposal.pixel, proposal]));
  const rgb = [...base.rgb];
  const valid = [...base.valid];
  const applied = [];
  for (const pixel of approvals) {
    const proposal = indexed.get(pixel);
    insist(proposal?.state === 'available', `像素 ${pixel} 当前无可批准的补缺证据`);
    rgb.splice(pixel * 3, 3, ...proposal.rgb);
    valid[pixel] = 1;
    applied.push(proposal);
  }
  return { applied, rgb, valid };
}
