import Image from 'next/image';
import { BRAND_ASSETS } from '@/config/brand';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * 헤더·푸터 등에서 공통으로 사용하는 브랜드 심볼 마크.
 * 브라우저 탭 파비콘(`BRAND_ASSETS.iconSvg`)과 동일한 원본 에셋을 공유합니다.
 */
export default function BrandMark({ size = 36, className = '' }: BrandMarkProps) {
  return (
    <Image
      src={BRAND_ASSETS.iconSvg}
      width={size}
      height={size}
      alt=""
      priority
      className={className ? `shrink-0 ${className}` : 'shrink-0'}
    />
  );
}
