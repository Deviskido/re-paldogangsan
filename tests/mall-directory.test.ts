import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import source from '../data/local-government-malls/malls.json';
import availability from '../data/local-government-malls/availability.json';
import logos from '../data/local-government-malls/logos.json';
import { readAvailability, hiddenIds } from '../src/lib/mall-availability';
import { checkBySite, classifyPage, nextState } from '../scripts/mall-probe';
import { parseMallDirectory } from '../src/lib/mall-directory';
import { malls, mallCountsByRegion, isSample } from '../src/lib/catalog';

const directory = parseMallDirectory(source);
assert.equal(directory.length, source.length);
assert.equal(new Set(directory.map(mall => mall.id)).size, source.length);
const mallIds = new Set(directory.map(mall => mall.source_id));
for (const [id, url] of Object.entries(logos)) {
  assert(mallIds.has(Number(id)), `주소록에 없는 쇼핑몰 로고 ${id}`);
  assert.equal(new URL(url).protocol, 'https:');
  const image = readFileSync(join(__dirname, '../public/images/malls', `${id}.webp`));
  assert.equal(image.toString('ascii', 8, 12), 'WEBP', `잘못된 로고 파일 ${id}`);
}
assert.equal(directory.filter(mall => mall.collection_status === 'error').length, 1);
assert.equal(directory.filter(mall => mall.collection_status === 'unscraped').length, source.length - 1);
assert.equal(directory.find(mall => mall.name === '남도장터')?.region, 'jeonnam');
assert.equal(directory.find(mall => mall.name === '남도장터')?.url, 'https://www.jnmall.kr/');
const hidden = hiddenIds(readAvailability(availability, directory));
assert.deepEqual(malls.map(m => m.source_id), directory.filter(m => !hidden.has(m.source_id)).map(m => m.source_id));
assert.equal(Object.values(mallCountsByRegion).reduce((a, b) => a + b, 0), malls.length);
for (const mall of malls) {
  assert.equal(mallCountsByRegion[mall.region], malls.filter(m => m.region === mall.region).length);
}

const shop = directory.find(m => m.source_id === 132)!;
const day = '2026-12-14';
const down = classifyPage(shop, 404, '');
const ok = classifyPage(shop, 200, '<title>서귀포인정</title>');
assert.equal(ok.kind, 'up');
const pending = nextState(shop, undefined, down, day)!;
assert.equal(pending.state, 'pending');
assert.equal(hiddenIds([pending]).size, 0);
assert.equal(nextState(shop, pending, ok, day), undefined);
const unavailable = nextState(shop, pending, down, day)!;
assert(hiddenIds([unavailable]).has(shop.source_id));
const recovering = nextState(shop, unavailable, ok, day)!;
assert(hiddenIds([recovering]).has(shop.source_id));
assert.equal(nextState(shop, recovering, ok, day), undefined);
assert.equal(nextState(shop, recovering, down, day)?.state, 'hidden');
for (const result of [classifyPage(shop, 403, ''), classifyPage(shop, 429, ''), classifyPage(shop, 200, '<title>Loading...</title>')]) {
  assert.equal(result.kind, 'unknown');
  assert.equal(nextState(shop, undefined, result, day), undefined);
  assert.equal(nextState(shop, recovering, result, day)?.state, 'hidden');
}
assert.equal(classifyPage(shop, 200, '<title>Domain for sale</title>').kind, 'down');
assert.throws(() => readAvailability([unavailable, unavailable], directory));
assert.throws(() => readAvailability([{ ...unavailable, id: -1 }], directory));
assert(malls.every(mall => !mall.url.includes('example.com')));
if (isSample) assert(malls.every(mall => mall.product_count === 0));
for (const change of [
  (list: any[]) => { list.push(list[0]); },
  (list: any[]) => { list[0].url = 'javascript:alert(1)'; },
  (list: any[]) => { list[0].region = '알수없음'; },
  (list: any[]) => { list[0].status = 'active'; },
  (list: any[]) => { list[0].url = list[1].url; },
]) { const copy = structuredClone(source); change(copy); assert.throws(() => parseMallDirectory(copy)); }
console.log(`쇼핑몰 원본 ${directory.length}개, 공개 ${malls.length}개 · 지역 매핑·숨김·복구 검증 통과`);

async function checkRequestPolicy() {
  const stores = [1, 2, 3].map(id => ({
    ...shop, source_id: id, url: `https://smartstore.naver.com/test-${id}`,
  }));
  const other = { ...shop, source_id: 4, url: 'https://another.test/' };
  for (const limit of [
    classifyPage(shop, 403, ''),
    classifyPage(shop, 429, ''),
    classifyPage(shop, 503, '', true),
    classifyPage(shop, 200, '<title>접속 제한</title>'),
  ]) {
    const calls: number[] = [];
    const results = await checkBySite([...stores, other], async store => {
      calls.push(store.source_id);
      return store === other ? ok : limit;
    }, async () => assert.fail('제한 응답 이후 대기나 재시도가 없어야 합니다'));
    assert.deepEqual(calls, [1, 4]);
    assert.equal(results.get(1)?.kind, 'unknown');
    assert.equal(results.get(4)?.kind, 'up');
    assert(!results.has(2) && !results.has(3));
  }
  const events: number[] = [];
  await checkBySite(stores, async store => {
    events.push(store.source_id);
    return ok;
  }, async ms => { events.push(ms); });
  assert.deepEqual(events, [1, 3000, 2, 3000, 3]);
  assert.equal(classifyPage(shop, 503, '').kind, 'down');
  console.log('사이트별 대기·접속 제한 시 중단·다른 사이트 독립 점검 검증 통과');
}

checkRequestPolicy().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
