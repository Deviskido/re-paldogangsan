import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { BRAND, withTopic } from '@/config/brand';

export default function ContactPage() {
  return (
    <div className="site-width pb-16">
      <div className="max-w-3xl space-y-6">
        <header className="page-intro">
          <h1>문의 안내</h1>
          <p>{withTopic(BRAND.name)} 아직 입점 제안이나 정보 정정 요청을 받는 창구가 없습니다.</p>
        </header>
        <p className="leading-relaxed">상품, 주문, 배송 관련 문의는 구매한 쇼핑몰의 고객센터를 이용해 주세요.</p>
        <Link href="/malls" className="text-action">
          쇼핑몰 찾기 <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
