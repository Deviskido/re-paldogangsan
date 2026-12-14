import type { DirectoryMall } from '@/lib/mall-directory';
import { REGION_NAMES } from '@/types/mall';
import { safeExternalUrl } from '@/lib/catalog';
import { track } from '@/lib/analytics';
export default function MallCard({ mall, position, compact = false }: { mall: DirectoryMall; position: number; compact?: boolean }) {
  const href = safeExternalUrl(mall.url);
  const Heading = compact ? 'h3' : 'h2';
  function trackVisit() {
    track('mall_click', {
      mall_id: mall.id, mall_name: mall.name, region: mall.region, position,
      destination: mall.app ? 'app_guide' : 'website',
    });
  }
  return <article className="rounded-2xl border bg-white dark:bg-slate-900 p-6 flex flex-col gap-4">
    <p className="text-sm text-emerald-800 dark:text-emerald-300">{REGION_NAMES[mall.region]} · {mall.municipality}</p>
    <Heading className="text-xl font-bold">{mall.name}</Heading>
    {!compact && <>
    <p className="text-sm text-gray-600 dark:text-slate-300">{mall.collection_status === 'error' ? '수집 오류 기록 있음' : '상품 미수집'}</p>
    <p className="text-sm">{mall.product_count > 0 ? '연결된 상품 ' + mall.product_count + '개' : '아직 연결된 상품 정보가 없습니다.'}</p>
    </>}
    {(mall.app || !compact) && <p className="text-sm text-gray-500 dark:text-slate-400 break-all">{mall.app ? `${mall.app} 앱에서 이용` : mall.url}</p>}
    {!compact && !mall.app && <a className="text-sm underline" href={mall.source_urls[0]} target="_blank" rel="noopener noreferrer">출처 보기 ↗</a>}
    {href && <a href={href} onClick={trackVisit} target="_blank" rel="noopener noreferrer" className="mt-auto block rounded-lg bg-emerald-900 text-white text-center p-3">{mall.app ? '이용 안내 보기' : '쇼핑몰 방문하기'} ↗</a>}
  </article>;
}
