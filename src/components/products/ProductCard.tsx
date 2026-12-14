'use client';
import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import CategoryTag from './CategoryTag';
import type { Product } from '@/types';
import { REGION_NAMES } from '@/types/mall';
import { isSample } from '@/lib/catalog';
import { track } from '@/lib/analytics';
export default function ProductCard({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  return <article className="border rounded-xl overflow-hidden bg-background">
    <div className="relative h-48 bg-[var(--wash)]"><Image src={failed ? '/images/placeholder-product.svg' : product.image_url} alt={product.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="object-cover" onError={() => setFailed(true)} /></div>
    <div className="p-5"><p className="text-xs font-bold mb-2 text-[var(--pine)]">{REGION_NAMES[product.mall_region as keyof typeof REGION_NAMES]}</p><h3 className="font-bold text-lg">{product.name}</h3><p className="text-sm text-muted-foreground mt-1">{product.mall_name}</p>
    <div className="flex flex-wrap gap-2 my-4">{Array.from(new Set(product.categories), category => <CategoryTag key={category} category={category} />)}</div>
    <p className="text-xl font-bold tabular-nums mb-4">{product.price.toLocaleString('ko-KR')}원</p>
    {isSample ? <p className="text-sm text-muted-foreground">샘플 상품 · 구매 연결 준비 중</p> : <a href={product.product_url} target="_blank" rel="noopener noreferrer" className="text-action" onClick={() => {
      track('product_click', { product_id: product.id, mall_id: product.mall_id, region: product.mall_region });
    }}>판매처에서 보기 <ArrowUpRight size={16} aria-hidden="true" /></a>}
    </div></article>;
}
