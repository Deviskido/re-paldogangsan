import Link from 'next/link';

export default function ContactPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 py-16 space-y-6">
      <h1 className="text-4xl font-bold">문의 안내</h1>
      <p>팔도강산은 아직 입점 제안이나 정보 정정 요청을 받는 창구가 없습니다.</p>
      <p>상품, 주문, 배송 관련 문의는 구매한 쇼핑몰의 고객센터를 이용해 주세요.</p>
      <Link href="/malls" className="text-emerald-800 dark:text-emerald-300 underline">쇼핑몰 찾기 →</Link>
    </div>
  );
}
