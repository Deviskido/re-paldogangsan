import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ProductGrid from '@/components/products/ProductGrid';
import CategoryTag from '@/components/products/CategoryTag';
import { products, categories } from '@/lib/catalog';

const CATEGORY_NAMES: Record<string, string> = {
  'agricultural': '농산물',
  'fruits': '과일',
  'seafood': '수산물',
  'processed-food': '가공식품',
  'livestock': '축산물',
  'meat': '정육',
  'vegetables': '채소',
  'traditional': '전통식품',
  'snacks': '간식',
  'beverages': '음료',
  'health': '건강식품',
  'organic': '유기농'
};

export function generateStaticParams() {
  const slugs = new Set([...Object.keys(CATEGORY_NAMES), ...categories]);
  return Array.from(slugs, slug => ({ slug }));
}

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const categoryName = Object.hasOwn(CATEGORY_NAMES, slug) ? CATEGORY_NAMES[slug] : slug;
  const categoryProducts = products.filter(product => product.categories.includes(categoryName));
  const relatedCategories = new Set(categoryProducts.flatMap(product => product.categories));
  relatedCategories.delete(categoryName);

  return (
    <div className="site-width pb-16">
      <div className="page-intro mb-8">
        <Link href="/categories" className="text-action mb-4">
          <ArrowLeft size={16} aria-hidden="true" />
          카테고리 목록으로
        </Link>

        <h1>{categoryName}</h1>
      </div>

      {relatedCategories.size > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold mb-3">관련 카테고리</h2>
          <div className="flex flex-wrap gap-2">
            {Array.from(relatedCategories).map(category => (
              <CategoryTag key={category} category={category} />
            ))}
          </div>
        </div>
      )}

      <ProductGrid key={categoryName} products={categoryProducts} title="카테고리 상품" />
    </div>
  );
}
