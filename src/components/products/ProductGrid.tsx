'use client';

import { useState } from 'react';
import type { Product } from '@/types';
import ProductCard from './ProductCard';
import Pagination from '../ui/Pagination';

const pageSize = 24;

export default function ProductGrid({ products, title }: { products: Product[]; title: string }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(products.length / pageSize);
  const start = (page - 1) * pageSize;

  return (
    <section className="py-8">
      <div className="results-bar mb-6">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="text-sm font-normal text-muted-foreground">
          {products.length ? `총 ${products.length.toLocaleString('ko-KR')}개 상품` : '등록된 상품이 없습니다.'}
        </p>
      </div>
      {products.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.slice(start, start + pageSize).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <div className="mt-12">
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
    </section>
  );
}
