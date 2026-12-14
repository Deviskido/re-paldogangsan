import type { Availability } from '../src/lib/mall-availability';
import type { DirectoryMall } from '../src/lib/mall-directory';
import { safeExternalUrl } from '../src/lib/external-url';
import { setTimeout as delay } from 'node:timers/promises';

type Shop = Pick<DirectoryMall, 'source_id' | 'name' | 'url' | 'aliases' | 'app'>;
export type Result =
  | { kind: 'up' | 'down'; reason: string }
  | { kind: 'unknown'; reason: string; pauseSite?: boolean };

export function nextState(shop: Shop, previous: Availability | undefined, result: Result, day: string): Availability | undefined {
  if (previous?.state === 'hidden' || previous?.state === 'recovering') {
    if (result.kind !== 'up') return { ...previous, state: 'hidden' };
    if (previous.state === 'recovering') return undefined;
    return { ...previous, state: 'recovering' };
  }
  if (result.kind !== 'down') return undefined;
  return {
    id: shop.source_id, name: shop.name,
    state: previous ? 'hidden' : 'pending',
    reason: result.reason, since: day,
  };
}

// Some official pages use their platform title or a former name.
const pageTitles = new Map([
  ['ontongdaejeon.ezwel.com', '온통대전몰'],
  ['www.imsilin.kr', '임실군 쇼핑몰'],
  ['okjmall.com', '정남진 장흥몰'],
  ['www.taean.go.kr', '농특산물 비대면 직거래장터'],
]);

const redirectHosts = new Map([
  ['www2.sejong.go.kr', 'www.dsnuri.com'],
  ['yeongammall.co.kr', 'yeongam.jnmall.kr'],
  ['www.hwasunfarm.com', 'hwasunfarm.co.kr'],
  ['www.edinomall.com', 'edinomall.kr'],
]);

const compact = (value: string) => value.normalize('NFC').toLowerCase().replace(/\s+/g, '');

export function classifyPage(shop: Shop, status: number, html: string, retryAfter = false): Result {
  if (status === 403 || status === 429 || (status === 503 && retryAfter)) {
    return { kind: 'unknown', reason: `HTTP ${status} · 해당 사이트 점검 중단`, pauseSite: true };
  }
  if ([404, 410].includes(status) || status >= 500) return { kind: 'down', reason: `HTTP ${status}` };
  if (status !== 200) return { kind: 'unknown', reason: `HTTP ${status}` };
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '';
  if (/captcha|just a moment|access denied|접근 제한|접속 제한|too many requests/i.test(title)) {
    return { kind: 'unknown', reason: '접근 제한 화면 · 해당 사이트 점검 중단', pauseSite: true };
  }
  if (/domain (is )?for sale|buy this domain|도메인 판매|서비스 (종료|중지)|폐쇄된 쇼핑몰|404 not found/i.test(title)) {
    return { kind: 'down', reason: '서비스 중단 또는 도메인 판매 안내' };
  }
  const text = compact(html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ''));
  const hostname = new URL(shop.url).hostname;
  const expectedTitle = hostname.endsWith('.cyso.co.kr') ? '경상북도 통합 쇼핑몰' : pageTitles.get(hostname);
  const matches = [shop.name, ...shop.aliases, shop.app, expectedTitle].some(name => name && text.includes(compact(name)));
  if (!matches || /점검 중/i.test(title)) {
    return { kind: 'unknown', reason: '정상 쇼핑몰 화면 확인 불가' };
  }
  return { kind: 'up', reason: '쇼핑몰 확인' };
}

async function readPage(response: Response, limit: number) {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (bytes < limit) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      bytes += value.byteLength;
    }
  } finally {
    await reader.cancel();
  }
  const data = Buffer.concat(chunks);
  const encoding = response.headers.get('content-type') + data.subarray(0, 2048).toString('ascii');
  return new TextDecoder(/euc-kr|ks_c_5601|cp949/i.test(encoding) ? 'euc-kr' : 'utf-8').decode(data);
}

export async function probe(shop: Shop): Promise<Result> {
  const signal = AbortSignal.timeout(15000);
  let url = new URL(shop.url);
  const host = (value: URL) => value.hostname.replace(/^www\./, '');
  try {
    for (let hop = 0; hop <= 4; hop++) {
      const response = await fetch(url, {
        signal, redirect: 'manual',
        headers: { 'User-Agent': 'Paldogangsan-LinkCheck/1.0 (+https://github.com/Deviskido/re-paldogangsan)' },
      });
      const location = response.headers.get('location');
      if (response.status < 300 || response.status >= 400 || !location) {
        if (response.status === 200) return classifyPage(shop, 200, await readPage(response, (shop.app ? 512 : 192) * 1024));
        await response.body?.cancel();
        return classifyPage(shop, response.status, '', response.headers.has('retry-after'));
      }
      await response.body?.cancel();
      const next = new URL(location, url);
      if (/(^|\.)(hugedomains\.com|sedo\.com|afternic\.com)$/i.test(next.hostname)) {
        return { kind: 'down', reason: '도메인 판매 페이지로 이동' };
      }
      const approved = host(next) === host(url) || redirectHosts.get(url.hostname) === next.hostname;
      if (!safeExternalUrl(next.href) || next.port || !approved) {
        return { kind: 'unknown', reason: '다른 주소로 이동' };
      }
      url = next;
    }
    return { kind: 'unknown', reason: '리다이렉트 확인 필요' };
  } catch (error) {
    const code = (error as { cause?: { code?: string } }).cause?.code;
    const reason = signal.aborted ? 'TIMEOUT' : code || 'UNKNOWN';
    const down = ['ENOTFOUND', 'ECONNREFUSED', 'ERR_TLS_CERT_ALTNAME_INVALID', 'CERT_HAS_EXPIRED', 'TIMEOUT', 'UND_ERR_CONNECT_TIMEOUT'];
    return { kind: down.includes(reason) ? 'down' : 'unknown', reason };
  }
}

function siteKey(shop: Shop) {
  const hostname = new URL(shop.url).hostname;
  const host = (redirectHosts.get(hostname) ?? hostname).replace(/^www\./, '');
  return host.endsWith('.cyso.co.kr') ? 'cyso.co.kr' : host;
}

// Only different sites run concurrently. Missing results mean no request was sent.
export async function checkBySite(shops: Shop[], check = probe, wait: (ms: number) => Promise<void> = delay) {
  const sites = new Map<string, Shop[]>();
  for (const shop of shops) {
    const key = siteKey(shop);
    const group = sites.get(key);
    if (group) group.push(shop);
    else sites.set(key, [shop]);
  }

  const results = new Map<number, Result>();
  const groups = sites.values();
  async function worker() {
    for (const group of groups) {
      for (const [index, shop] of group.entries()) {
        if (index > 0) await wait(3000);
        const result = await check(shop);
        results.set(shop.source_id, result);
        if (result.kind === 'unknown' && result.pauseSite) break;
      }
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  return results;
}
