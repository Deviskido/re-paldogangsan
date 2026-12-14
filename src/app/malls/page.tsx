'use client';
import { Suspense, useState } from 'react';
import { useExplorerFilters } from '@/components/useExplorerFilters';
import MallCard from '@/components/malls/MallCard';
import { malls, regionCount } from '@/lib/catalog';
import { REGION_NAMES } from '@/types/mall';
import { normalize } from '@/lib/discovery';
import { useSearchAnalytics } from '@/components/useSearchAnalytics';

function MallDirectory() {
  const { region, selectRegion } = useExplorerFilters();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('name');
  const term = normalize(query);
  const filtered = malls.filter(mall => {
    if (region && mall.region !== region) return false;
    if (status !== 'all' && mall.collection_status !== status) return false;
    if (!term) return true;
    const fields = [mall.name, ...mall.aliases, mall.municipality, mall.app, mall.engname, mall.url, REGION_NAMES[mall.region]];
    return fields.some(field => field && normalize(field).includes(term));
  }).sort((a, b) => {
    if (sort === 'products' && a.product_count !== b.product_count) return b.product_count - a.product_count;
    return a.name.localeCompare(b.name, 'ko');
  });
  useSearchAnalytics('mall_search', query, filtered.length);

  function reset() {
    setQuery('');
    setStatus('all');
    setSort('name');
    selectRegion('', 'directory');
  }

  return <div className="bg-stone-50 dark:bg-slate-950 min-h-screen"><div className="max-w-6xl mx-auto px-5 py-12">
    <h1 className="text-3xl font-bold">지역 쇼핑몰 둘러보기</h1>
    <p className="mt-3 text-gray-600 dark:text-slate-300">등록된 쇼핑몰 {malls.length}개 · {regionCount}개 시·도</p>
    <p className="mt-5 rounded-xl border bg-white dark:bg-slate-900 p-4 text-sm text-gray-600 dark:text-slate-300">지자체와 공공기관이 운영하거나 지역 쇼핑몰로 소개한 곳을 모았습니다. 시·군·구 또는 이전 이름으로도 검색할 수 있습니다. 상품 수집 상태는 영업 여부와 무관합니다.</p>
    <div className="mt-6 flex flex-wrap gap-4 items-end">
      <label className="flex-1 min-w-48">쇼핑몰 검색<input className="mt-2 block w-full border rounded-lg p-3" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="이름, 지역, 주소 검색" /></label>
      <label>지역<select className="mt-2 block border rounded-lg p-3" value={region} onChange={event => selectRegion(event.target.value, 'directory')}><option value="">전국</option>{Object.entries(REGION_NAMES).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></label>
      <label>수집 상태<select className="mt-2 block border rounded-lg p-3" value={status} onChange={event => setStatus(event.target.value)}><option value="all">전체</option><option value="unscraped">상품 미수집</option><option value="error">수집 오류 기록</option></select></label>
      <label>정렬<select className="mt-2 block border rounded-lg p-3" value={sort} onChange={event => setSort(event.target.value)}><option value="name">이름순</option><option value="products">연결 상품 많은 순</option></select></label>
      <button className="underline p-3" onClick={reset}>초기화</button>
    </div>
    <p className="my-6" aria-live="polite">검색된 쇼핑몰 {filtered.length}개</p>
    {filtered.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((mall, index) => <MallCard key={mall.id} mall={mall} position={index + 1} />)}</div> : <p className="py-12 text-center">해당 조건의 쇼핑몰이 없습니다. 다른 지역이나 검색어를 선택해 주세요.</p>}
    <p className="mt-8 text-sm text-gray-500 dark:text-slate-400">자료 출처 · <a className="underline" href="https://foodnuri.go.kr/portal/main/contents.do?menuNo=300159" target="_blank" rel="noopener noreferrer">농식품정보누리 지자체 온라인몰</a> 및 각 쇼핑몰의 안내 자료</p>
  </div></div>;
}
export default function MallsPage() { return <Suspense fallback={<p className="p-12" role="status">쇼핑몰 목록을 준비하고 있습니다…</p>}><MallDirectory /></Suspense>; }
