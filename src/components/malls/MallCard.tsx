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

  const linkProps = {
    href: mall.url, onClick: trackVisit, target: '_blank', rel: 'noopener noreferrer',
  };
  const logo = Object.hasOwn(logos, mall.source_id) && (
    <Image
      className="mall-logo"
      src={`/images/malls/${mall.source_id}.webp`}
      alt=""
      width={compact ? 104 : 224}
      height={compact ? 48 : 64}
    />
  );
  const info = (
    <div>
      <p className="mall-location">{location}</p>
      <Heading>{mall.name}</Heading>
      {mall.app && <p className="mt-1 text-sm">{mall.app} 앱에서 이용</p>}
    </div>
  );

  if (compact) {
    return (
      <article className="mall-row">
        {logo}
        {info}
        <a {...linkProps} className="mall-visit" aria-label={`${mall.name} ${action} (새 탭)`}>
          <span>{action}</span><ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </article>
    );
  }

  return (
    <a {...linkProps} className="mall-card">
      {logo}
      <div className="mall-card-info">
        {info}
        <ArrowUpRight size={20} aria-hidden="true" />
      </div>
      <span className="sr-only">{mall.app && '이용 안내'} (새 탭)</span>
    </a>
  );
}
