import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Search } from 'lucide-react';
import { malls } from '@/lib/catalog';
import { REGION_NAMES, type Region } from '@/types/mall';
import MallCard from './MallCard';

const batchSize = 12;

export default function RegionalMalls({ region }: { region: Region | '' }) {
  const [limit, setLimit] = useState(batchSize);
  const matches = region ? malls.filter(mall => mall.region === region) : malls;
  const visible = region ? matches : matches.slice(0, limit);
  const remaining = matches.length - visible.length;

  return <section className="mt-8" aria-labelledby="mall-results-heading">
    <div className="results-bar">
      <h3 id="mall-results-heading" aria-live="polite" aria-atomic="true">
        {region ? REGION_NAMES[region] : '전국'} 쇼핑몰 <span>{matches.length}개</span>
      </h3>
      <Link href={region ? `/malls/?region=${region}` : '/malls/'} className="text-action">
        <Search size={16} aria-hidden="true" /> 쇼핑몰 검색
      </Link>
    </div>
    <div>
      {visible.map((mall, index) => (
        <MallCard key={mall.id} mall={mall} position={index + 1} compact />
      ))}
    </div>
    {!matches.length && <p className="py-6">이 지역에 등록된 쇼핑몰이 없습니다. 다른 지역을 선택해 주세요.</p>}
    {remaining > 0 && <button
      type="button"
      className="more-malls"
      onClick={() => setLimit(current => current + batchSize)}
    >쇼핑몰 {Math.min(batchSize, remaining)}개 더 보기 <ChevronDown size={18} aria-hidden="true" /></button>}
  </section>;
}
