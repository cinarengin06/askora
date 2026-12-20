import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { analysisServer } from '../server/http';
import { createProvider } from '../server/providers';
import { demoService } from '../src/demo';
import { createLiveService } from '../src/live';
import { type AnalysisRequest } from '../src/contracts';

const jpeg = 'data:image/jpeg;base64,/9j/AAAA';
const config = { provider: 'gemini' as const, apiKey: 'test', model: 'test' };
function reply(value: unknown) {
  return Response.json({ choices: [{ message: { content: JSON.stringify(value) } }] });
}
test('canlı istemci ve sunucu yalnız ilgili bölgeyi ve ortak paragrafı aktarır', async t => {
  const page = await demoService.detect({ example: 'shared' });
  const result = await demoService.solve({ page, region: page.regions[0], attempt: { status: 'Boş bıraktı' }, grade: 6 });
  const calls: string[] = [];
  const responses = [page, result, { confirmed: true, answer: result.answer },
    { evidence: [], hypothesis: 'kanıtsız', alternatives: [], check: result.opening }, result];
  const provider = createProvider(config, async (url, options) => {
    assert.match(String(url), /generativelanguage.google.com|generativelanguage.googleapis.com/);
    calls.push(String(options?.body));
    return reply(responses.shift());
  });
  const server = analysisServer(async token => token === 'valid' ? 6 : null, provider);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.close(); });
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const endpoint = 'http://127.0.0.1:' + address.port + '/analysis';
  const client = createLiveService(endpoint, async () => 'valid', async (_, region) => region ? jpeg + 'AAAA' : jpeg);
  const detected = await client.detect({ photo: 'file:///private.jpeg' });
  assert.equal(calls.length, 1);
  const solution = await client.solve({ page: detected, region: detected.regions[0], grade: 6, photo: 'file:///private.jpeg', attempt: { status: 'Boş bıraktı' } });
  assert.equal(solution.observation?.hypothesis, null);
  assert.equal(calls.length, 5);
  assert.ok(calls[1].includes(jpeg + 'AAAA'));
  assert.ok(calls[1].includes(page.shared.paragraph));
  assert.ok(!calls.join('').includes(page.regions[1].text));
  assert.ok(!calls.join('').includes('private.jpeg'));
  assert.equal((await fetch(endpoint, { method: 'POST' })).status, 401);
  assert.equal((await fetch(endpoint, { method: 'POST', headers: { Authorization: 'Bearer wrong' } })).status, 403);
});
test('kesik görsel, geçersiz yanıt ve sağlayıcı zaman aşımı örneğe düşmez', async () => {
  const page = await demoService.detect({ example: 'blur' });
  const provider = createProvider(config, async () => reply(page));
  assert.equal((await provider.detect(jpeg)).regions[0].readable, false);
  await assert.rejects(createProvider(config, async () => reply({})).detect(jpeg));
  const slow = createProvider(config, async (_, options) => {
    await new Promise(resolve => setTimeout(resolve, 12));
    options?.signal?.throwIfAborted();
    return reply(page);
  }, 2);
  await assert.rejects(slow.detect(jpeg), { name: 'TimeoutError' });
});
test('çelişkili doğrulamada rehber üretilmez', async () => {
  const page = await demoService.detect({ example: 'single' });
  const draft = await demoService.solve({page, region: page.regions[0], grade: 6, attempt: { status: 'Yanlış yaptı' }});
  const responses = [draft, { answer: '4/6', confirmed: true }];
  const provider = createProvider(config, async () => reply(responses.shift()));
  const request: Extract<AnalysisRequest, { action: 'solve' }> = {
    action: 'solve', image: jpeg, grade: 6, shared: [], region: page.regions[0], attempt: { status: 'Yanlış yaptı' },
  };
  await assert.rejects(provider.solve(request), /doğrulanamadı/);
});
