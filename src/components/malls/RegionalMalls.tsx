import { useState } from 'react';
import { malls } from '@/lib/catalog';
import { REGION_NAMES, type Region } from '@/types/mall';
import MallCard from './MallCard';

const batchSize = 12;

export default function RegionalMalls({ region }: { region: Region | '' }) {
  const [limit, setLimit] = useState(batchSize);
  const matches = region ? malls.filter(mall => mall.region === region) : malls;
  const visible = region ? matches : matches.slice(0, limit);
  const remaining = matches.length - visible.length;

  return <section className="mt-6" aria-labelledby="mall-results-heading">
    <h2 id="mall-results-heading" aria-live="polite" aria-atomic="true" className="mb-4 text-xl font-bold">
      {region ? REGION_NAMES[region] : '전국'} 쇼핑몰 {matches.length}개
    </h2>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map((mall, index) => (
        <MallCard key={mall.id} mall={mall} position={index + 1} compact />
      ))}
    </div>
    {!matches.length && <p>이 지역에 등록된 쇼핑몰이 없습니다.</p>}
    {remaining > 0 && <button
      type="button"
      className="mt-5 w-full rounded-xl border bg-white py-3 font-medium dark:bg-slate-900"
      onClick={() => setLimit(current => current + batchSize)}
    >쇼핑몰 {Math.min(batchSize, remaining)}개 더 보기</button>}
  </section>;
}
