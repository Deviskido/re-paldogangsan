'use client';
import { useState } from 'react';
import Image from 'next/image';
import CategoryTag from './CategoryTag';
import type { Product } from '@/types';
import { REGION_NAMES } from '@/types/mall';
import { isSample } from '@/lib/catalog';
import { track } from '@/lib/analytics';
export default function ProductCard({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  return <article className="bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden shadow-sm">
    <div className="relative h-48 bg-stone-100 dark:bg-slate-800"><Image src={failed ? '/images/placeholder-product.svg' : product.image_url} alt={product.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover" onError={() => setFailed(true)} /></div>
    <div className="p-5"><p className="text-xs text-emerald-800 dark:text-emerald-300 mb-2">{REGION_NAMES[product.mall_region as keyof typeof REGION_NAMES]}</p><h3 className="font-bold text-lg">{product.name}</h3><p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{product.mall_name}</p>
    <div className="flex flex-wrap gap-2 my-4">{Array.from(new Set(product.categories), category => <CategoryTag key={category} category={category} />)}</div>
    <p className="text-xl font-bold mb-4">{product.price.toLocaleString('ko-KR')}원</p>
    {isSample ? <p className="text-sm text-gray-500 dark:text-slate-400">샘플 상품 · 구매 연결 준비 중</p> : <a href={product.product_url} target="_blank" rel="noopener noreferrer" className="text-emerald-800 dark:text-emerald-300 underline" onClick={() => {
      track('product_click', { product_id: product.id, mall_id: product.mall_id, region: product.mall_region });
    }}>판매처에서 보기 ↗</a>}
    </div></article>;
}
