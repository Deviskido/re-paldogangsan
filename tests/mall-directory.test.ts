import assert from 'node:assert/strict';
import source from '../data/local-government-malls/malls.json';
import availability from '../data/local-government-malls/availability.json';
import { readAvailability, hiddenIds } from '../src/lib/mall-availability';
import { classifyPage, nextState } from '../scripts/mall-probe';
import { parseMallDirectory } from '../src/lib/mall-directory';
import { malls, mallCountsByRegion, isSample } from '../src/lib/catalog';

const directory = parseMallDirectory(source);
assert.equal(directory.length, source.length);
assert.equal(new Set(directory.map(mall => mall.id)).size, source.length);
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
