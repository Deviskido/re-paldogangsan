import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import logos from '../../../data/local-government-malls/logos.json';
import type { DirectoryMall } from '@/lib/mall-directory';
import { REGION_NAMES } from '@/types/mall';
import { track } from '@/lib/analytics';

export default function MallCard({ mall, position, compact = false }: { mall: DirectoryMall; position: number; compact?: boolean }) {
  const Heading = compact ? 'h4' : 'h2';
  const region = REGION_NAMES[mall.region];
  const location = region === mall.municipality ? region : `${region} · ${mall.municipality}`;
  const action = mall.app ? '이용 안내 보기' : '쇼핑몰 방문하기';

  function trackVisit() {
    track('mall_click', {
      mall_id: mall.id, mall_name: mall.name, region: mall.region, position,
      destination: mall.app ? 'app_guide' : 'website',
    });
  }

  return (
    <article className={compact ? 'mall-row' : 'mall-card'}>
      {compact && Object.hasOwn(logos, mall.source_id) && (
        <Image
          className="mall-logo"
          src={`/images/malls/${mall.source_id}.webp`}
          alt=""
          width={104}
          height={48}
        />
      )}
      <div>
        <p className="mall-location">{location}</p>
        <Heading>{mall.name}</Heading>
        {mall.app && <p className="mt-1 text-sm">{mall.app} 앱에서 이용</p>}
      </div>
      {!compact && (
        <div className="mall-details">
          {!mall.app && (
            <a className="break-all underline" href={mall.url} onClick={trackVisit}
              target="_blank" rel="noopener noreferrer">
              {mall.url}<span className="sr-only"> (새 탭)</span>
            </a>
          )}
          <p>
            {mall.collection_status === 'error' ? '수집 오류 기록 있음' : '상품 미수집'}
            {' · '}연결 상품 {mall.product_count}개
          </p>
        </div>
      )}
      <a href={mall.url} onClick={trackVisit} target="_blank" rel="noopener noreferrer"
        className="mall-visit" aria-label={`${mall.name} ${action} (새 탭)`}>
        <span>{action}</span><ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </article>
  );
}
