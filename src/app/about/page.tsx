import Link from 'next/link';
import { products, malls, isSample } from '@/lib/catalog';

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-16 space-y-6">
      <h1 className="text-4xl font-bold">지역의 좋은 것을 잇는 팔도강산</h1>
      <p>지자체와 공공기관이 운영하거나 소개한 쇼핑몰 {malls.length}곳을 모았습니다.</p>
      <h2 className="text-2xl font-bold">이렇게 둘러보세요</h2>
      <p>홈에서 지도나 지역 버튼을 누르면 바로 아래에 쇼핑몰이 표시됩니다. 쇼핑몰 목록에서는 시·군·구나 이전 이름으로도 검색할 수 있습니다.</p>
      <p>지역은 쇼핑몰 소재지를 기준으로 합니다. {
        products.length
          ? `현재 ${isSample ? '샘플 ' : ''}상품 ${products.length}개를 상품명, 초성, 카테고리로 찾을 수 있습니다.`
          : '아직 등록된 상품이 없습니다. 상품은 각 쇼핑몰에서 확인해 주세요.'
      }</p>
      <h2 className="text-2xl font-bold">구매와 데이터 안내</h2>
      <p>가격과 재고 확인, 주문과 결제는 각 판매처에서 진행해 주세요. 목록은 데이터를 갱신하고 사이트를 다시 빌드할 때 반영됩니다.</p>
      {isSample && <p>샘플 상품과 가격은 예시이며 구매 링크를 제공하지 않습니다.</p>}
      <Link className="inline-block underline text-emerald-800 dark:text-emerald-300" href="/malls">쇼핑몰 검색하기 →</Link>
    </div>
  );
}
