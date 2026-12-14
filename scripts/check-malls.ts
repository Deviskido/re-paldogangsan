import { appendFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import directory from '../data/local-government-malls/malls.json';
import availability from '../data/local-government-malls/availability.json';
import { parseMallDirectory } from '../src/lib/mall-directory';
import { hiddenIds, readAvailability, type Availability } from '../src/lib/mall-availability';
import { checkBySite, nextState } from './mall-probe';

async function main() {
  const shops = parseMallDirectory(directory);
  const rows = readAvailability(availability, shops);
  const current = new Map(rows.map(row => [row.id, row]));
  const proposed: Availability[] = [];
  const day = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  const results = await checkBySite(shops);
  const deferred: string[] = [];
  let failures = 0;
  let verified = 0;

  for (const shop of shops) {
    const previous = current.get(shop.source_id);
    const result = results.get(shop.source_id);
    if (!result) {
      if (previous) proposed.push(previous);
      deferred.push(`${shop.name} (#${shop.source_id}) · 동일 사이트 제한으로 요청 생략`);
      continue;
    }
    if (result.kind === 'down') failures++;
    if (result.kind === 'up') verified++;
    if (result.kind === 'unknown') deferred.push(`${shop.name} (#${shop.source_id}) · ${result.reason}`);
    const next = nextState(shop, previous, result, day);
    if (next) proposed.push(next);
    if (result.kind === 'down' || previous) {
      console.log(shop.source_id, shop.name, result.reason, previous?.state ?? 'visible', '→', next?.state ?? 'visible');
    }
  }

  proposed.sort((a, b) => a.id - b.id);
  const summary = `전체 ${shops.length}곳, 정상 ${verified}곳, 오류 ${failures}곳, 판정 보류 ${deferred.length}곳 (요청 생략 ${shops.length - results.size}곳)`;
  const report = [summary, ...deferred.map(line => '- ' + line)].join('\n');
  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, '## 쇼핑몰 접속 점검\n\n' + report + '\n');
  }
  if (!verified || failures > shops.length * 0.2) {
    throw new Error('점검 환경에 광범위한 장애가 의심되어 기존 상태를 유지합니다.');
  }
  console.log(`숨김 ${hiddenIds(rows).size}곳 → ${hiddenIds(proposed).size}곳`);
  if (!process.argv.includes('--write')) {
    console.log('미리 보기입니다. 반영하려면 --write 옵션을 사용하세요.');
    return;
  }
  if (JSON.stringify(rows) !== JSON.stringify(proposed)) {
    writeFileSync(resolve(__dirname, '../data/local-government-malls/availability.json'), JSON.stringify(proposed, null, 2) + '\n');
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
