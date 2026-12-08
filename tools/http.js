import { restoreGlaze, restorationSample } from '../domain/restoration-desk.js';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server/app.js';
import { paths, maxBody } from '../server/config.js';
import { run } from '../domain/run.js';

const server = createApp().listen(0, '127.0.0.1');
await once(server, 'listening');
const request = (path, init) => fetch(`http://127.0.0.1:${server.address().port}${path}`, init);
const post = (body, content = 'application/json') => request(paths.run, {
  method: 'POST',
  headers: { 'Content-Type': content },
  body,
});
try {
  const root = await request('/');
  assert.equal(root.status, 200);
  assert.match(await root.text(), /type="module" src="\/app\.js"/);
  assert.match((await request('/app.js')).headers.get('content-type'), /javascript/);
  assert.equal((await request('/private.txt')).status, 404);
  assert.equal((await request(paths.run)).status, 405);
  assert.equal((await post('{}', 'text/plain')).status, 415);
  assert.equal((await post('{')).status, 400);
  assert.equal((await post('null')).status, 422);
  assert.equal((await post(' '.repeat(maxBody + 1))).status, 413);
  const sample = await (await request(paths.example)).json();
  const result = await post(JSON.stringify(sample));
  assert.equal(result.status, 200);
  assert.deepEqual(await result.json(), JSON.parse(JSON.stringify(run(sample))));
  const flowSample = await request(paths.restoration);
  assert.equal(flowSample.status, 200);
  const postFlow = body => request(paths.restoration, { method:'POST', headers:{'Content-Type':'application/json'},body });
  assert.equal((await postFlow('[]')).status,422);
  assert.equal((await postFlow('{}')).status,422);
  assert.equal((await request(paths.restoration,{ method:'PUT' })).status,405);
  const input = await flowSample.json();
  assert.deepEqual(input, restorationSample());
  const evaluated = await postFlow(JSON.stringify(input));
  assert.equal(evaluated.status,200);
  assert.deepEqual(await evaluated.json(),JSON.parse(JSON.stringify(restoreGlaze(input))));
  assert.equal((await request('/restoration-workspace.js')).status,200);
  console.log('HTTP 通过多次补拍修复样例、实算、无效输入与模块加载');
  console.log('HTTP 通过 首页、ES 模块、错误响应、样例与同源实算');
} finally {
  server.closeAllConnections();
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
