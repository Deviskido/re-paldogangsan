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
    <section className="py-12 px-4 bg-gray-50 dark:bg-slate-950">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-slate-100">{title}</h2>
        <p className="text-gray-600 dark:text-slate-300 mt-1 mb-8">
          {products.length ? `총 ${products.length.toLocaleString('ko-KR')}개 상품` : '상품이 없습니다.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.slice(start, start + pageSize).map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {totalPages > 1 && (
          <div className="mt-12">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>
    </section>
  );
}
