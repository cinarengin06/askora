import assert from 'node:assert/strict';
import { test } from 'node:test';
import fixture from '../demo.json';
import { demoService } from '../src/demo';
import { solveSelected, type AnalysisService, type Attempt } from '../src/services';

test('yalnız seçilen sorular çözülür ve denemeler karışmaz', async () => {
  const page = await demoService.detect({ example: 'multi' });
  const calls: string[] = [];
  const service: AnalysisService = { ...demoService, async solve(input) {
    calls.push(input.region.id);
    return demoService.solve(input);
  } };
  const attempts: Record<string, Attempt> = {
    m1: { status: 'Yanlış yaptı', response: '4/6' }, m3: { status: 'Boş bıraktı' },
  };
  const results = await solveSelected(service, page, fixture.page.selected, attempts, 6);
  assert.deepEqual(calls, ['m1', 'm3']);
  assert.deepEqual(results.map(entry => entry.status === 'fulfilled' && [entry.value.result.answer, entry.value.attempt.response]), [['5/4','4/6'],['2',undefined]]);
  assert.deepEqual(await solveSelected(service, page, [], {}, 6), []);
});

test('tek soru, okunaksız sayfa, ortak paragraf ve beş ders', async () => {
  const single = await demoService.detect({ example: 'single' });
  const blur = await demoService.detect({ example: 'blur' });
  const shared = await demoService.detect({ example: 'shared' });
  assert.equal(single.regions.length, 1);
  assert.equal(blur.regions[0].readable, false);
  assert.ok(shared.regions.every(region => region.sharedRegionIds.includes('paragraph')));
  const page = await demoService.detect({ example: 'subjects' });
  assert.equal(new Set(page.regions.map(region => region.subject)).size, 5);
  for (const region of page.regions) {
    const result = await demoService.solve({ region, page, grade: 6, attempt: { status: 'Boş bıraktı' } });
    assert.equal(result.answer, fixture.items.find(item => item.id === region.id)?.answer);
    assert.ok(result.explanation.length && result.check.reason.length);
  }
});

test('bir soru başarısız olduğunda diğerleri korunur', async () => {
  const page = await demoService.detect({ example: 'multi' });
  const service: AnalysisService = { ...demoService, async solve(input) {
    if (input.region.id === 'm3') throw new Error('Zaman aşımı');
    return demoService.solve(input);
  } };
  const results = await solveSelected(service, page, ['m1','m3'], { m1: { status: 'Boş bıraktı' }, m3: { status: 'Yanlış yaptı' } }, 6);
  assert.deepEqual(results.map(result => result.status), ['fulfilled','rejected']);
});
