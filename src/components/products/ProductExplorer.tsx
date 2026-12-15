'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { ArrowDown, MapPin } from 'lucide-react';
import { useExplorerFilters } from '../useExplorerFilters';
import { products, malls, mallCountsByRegion, regionCount, categories, categoryCounts, isSample, updatedAt } from '@/lib/catalog';
import RegionalMalls from '../malls/RegionalMalls';
import { discover } from '@/lib/discovery';
import { REGION_LABELS, REGION_NAMES, type Region } from '@/types/mall';
import ProductGrid from './ProductGrid';
import KoreaMap from '../maps/KoreaMap';
import { track } from '@/lib/analytics';
import { useSearchAnalytics } from '../useSearchAnalytics';
import { BRAND } from '@/config/brand';

interface ExplorerProps {
  home?: boolean;
  title?: string;
}

export default function ProductExplorer(props: ExplorerProps) {
  return (
    <Suspense fallback={<p className="p-12" role="status">목록을 준비하고 있습니다…</p>}>
      <ExplorerContent {...props} />
    </Suspense>
  );
}

function ExplorerContent({ home, title }: ExplorerProps) {
  const { params, region, selectRegion, update, reset } = useExplorerFilters();
  const mallListRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef<{ targetRegion: string; seq: number } | null>(null);
  const [scrollSeq, setScrollSeq] = useState(0);
  const query = params.get('q') || '';
  const selected = params.getAll('category');
  const mode = params.get('mode') === 'AND' ? 'AND' : 'OR';
  const sort = params.get('sort') || 'relevance';
  const results = discover(products, { q: query, region, categories: selected, mode, sort });
  useSearchAnalytics('product_search', products.length ? query : '', results.length);

  function handleRegionSelect(code: string, source: 'map' | 'chip') {
    const nextRegion = selectRegion(code, source);
    const nextSeq = scrollSeq + 1;
    pendingScrollRef.current = { targetRegion: nextRegion, seq: nextSeq };
    setScrollSeq(nextSeq);
  }

  useEffect(() => {
    const pending = pendingScrollRef.current;
    if (!pending || region !== pending.targetRegion) return;
    const rafId = window.requestAnimationFrame(() => {
      pendingScrollRef.current = null;
      const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';
      mallListRef.current?.scrollIntoView({ behavior, block: 'start' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [region, scrollSeq]);
  function toggle(category: string) {
    const adding = !selected.includes(category);
    track('category_click', { category, selected: adding });
    update('category', adding ? [...selected, category] : selected.filter(item => item !== category));
  }

  return <div className="site-width pb-16">
    {home ? (
      <header className="landscape">
        <h1>{BRAND.heroHeadline[0]}<br />{BRAND.heroHeadline[1]}</h1>
        <p>전국 {regionCount}개 시·도, 지역 쇼핑몰 {malls.length}곳을 둘러보세요.</p>
        <a href="#region-heading" className="primary-action">
          지역별 쇼핑몰 둘러보기 <ArrowDown aria-hidden="true" size={18} />
        </a>
      </header>
    ) : (
      <header className="page-intro">
        <h1>{title}</h1>
        {!products.length && <p>아직 등록된 상품이 없습니다. 지역을 선택해 각 쇼핑몰에서 상품을 확인해 주세요.</p>}
      </header>
    )}
    {products.length > 0 && <div className="mt-6">
      <p className="rounded-lg bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-4 text-sm mb-6">{isSample ? '상품과 가격은 샘플이며 실제 쇼핑몰과 연결되지 않습니다.' : '구매 전 판매처에서 최신 가격과 재고를 확인해 주세요.'} <span className="block mt-1">상품 데이터 기준: {updatedAt.slice(0, 10)}</span></p>
      <label className="block font-semibold mb-2" htmlFor="product-query">상품 검색</label>
      <input id="product-query" type="search" value={query} onChange={event => update('q', event.target.value)} placeholder="상품, 쇼핑몰, 지역, 카테고리 · 초성 검색도 가능해요" className="w-full p-4 rounded-xl border bg-white dark:bg-slate-900" />
    </div>}
    <section id="region-heading" aria-labelledby="region-title" className={home ? 'region-explorer' : 'mt-8'}>
      {home && <KoreaMap
        selectedRegion={region}
        mallCounts={mallCountsByRegion}
        onRegionClick={code => handleRegionSelect(code, 'map')}
      />}
      <div className="min-w-0">
        <h2 id="region-title" className="region-title">
          <MapPin aria-hidden="true" size={26} /> 어느 지역을 둘러볼까요?
        </h2>
        <p className="mt-2 text-muted-foreground">
          {home ? '지도나 지역 버튼에서 선택하세요. ' : ''}숫자는 소재지 기준 쇼핑몰 수입니다.
        </p>
        <div className="region-options">
          <button aria-pressed={!region} aria-label={`전국 쇼핑몰 ${malls.length}개`} onClick={() => handleRegionSelect('', 'chip')}>
            전국 <span>{malls.length}</span>
          </button>
          {(Object.keys(REGION_NAMES) as Region[]).map(code => {
            const count = mallCountsByRegion[code] || 0;
            return <button key={code} aria-pressed={region === code} onClick={() => handleRegionSelect(code, 'chip')}
              aria-label={`${REGION_NAMES[code]} 쇼핑몰 ${count}개`}>
              {REGION_LABELS[code]} <span>{count}</span>
            </button>;
          })}
        </div>
        <div ref={mallListRef} className="mt-8 scroll-mt-6">
          <RegionalMalls key={region} region={region} />
        </div>
      </div>
    </section>
      {products.length > 0 && <>
      <section className="mt-7" aria-labelledby="category-heading">
        <h2 id="category-heading" className="font-semibold mb-3">어떤 상품을 찾으세요?</h2>
        <div className="flex flex-wrap gap-2">{categories.map(category => <button key={category} className="filter-chip" aria-pressed={selected.includes(category)} onClick={() => toggle(category)}>{category} {categoryCounts[category]}</button>)}</div>
      </section>
      <div className="flex flex-wrap items-center gap-4 mt-6">
        <label>선택 카테고리 <select className="border rounded-lg p-2 bg-white dark:bg-slate-900" value={mode} onChange={event => update('mode', event.target.value)}><option value="OR">하나라도 포함</option><option value="AND">모두 포함</option></select></label>
        <label>정렬 <select className="border rounded-lg p-2 bg-white dark:bg-slate-900" value={sort} onChange={event => update('sort', event.target.value)}><option value="relevance">기본순</option><option value="price-asc">낮은 가격순</option><option value="price-desc">높은 가격순</option><option value="newest">최신순</option></select></label>
        <button className="underline text-sm" onClick={reset}>조건 초기화</button>
      </div>
      <div aria-live="polite"><ProductGrid key={params.toString()} products={results} title="찾은 상품" /></div>
      </>}
  </div>;
}
