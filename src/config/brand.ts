import { BRAND_MARK_VERSION } from './brand-mark';

/**
 * 브랜드(상호명·로고·파비콘) 단일 관리 설정.
 *
 * - 상호명을 변경하려면 아래 `BRAND.name` 값을 수정하세요.
 * - 로고·파비콘 모양과 색상을 변경하려면 `src/config/brand-mark.ts`를 수정하세요.
 * - 문서(README.md, 명세.md), 파비콘/로고 파일(public/icon.svg, favicon.ico, apple-touch-icon.png),
 *   타이틀 폰트 서브셋(public/fonts/PaldoTitle.woff2)을 한 번에 동기화하려면 `npm run brand:sync`를 실행하세요.
 */
export const BRAND = {
  name: '팔도마트',
  tagline: '우리 지역의 좋은 것을 발견하는 곳',
  metaSubtitle: '지역의 좋은 것을 발견하세요',
  description: '전국 지자체와 공공기관이 운영하거나 소개한 쇼핑몰을 지도와 지역별 목록에서 찾아보세요.',
  heroHeadline: ['팔도의 좋은 것들을,', '한 곳에서 만나보세요.'] as readonly [string, string],
  /**
   * 기존 방문자의 테마·분석 동의 저장값을 유지하기 위한 브라우저 저장소 키입니다.
   * 상호명만 바꿀 때는 이 키를 변경하지 않아도 됩니다.
   */
  storageKeys: {
    theme: 'paldogangsan-theme',
    analytics: 'paldogangsan-analytics',
  },
} as const;

export const BRAND_META_TITLE = `${BRAND.name} - ${BRAND.metaSubtitle}`;

export const BRAND_ASSETS = {
  iconSvg: `/icon.svg?v=${BRAND_MARK_VERSION}`,
  faviconIco: `/favicon.ico?v=${BRAND_MARK_VERSION}`,
  appleTouchIcon: `/apple-touch-icon.png?v=${BRAND_MARK_VERSION}`,
} as const;

export const BRAND_ICONS = {
  icon: [
    { url: BRAND_ASSETS.faviconIco, sizes: '32x32', type: 'image/x-icon' },
    { url: BRAND_ASSETS.iconSvg, type: 'image/svg+xml' },
  ],
  shortcut: [{ url: BRAND_ASSETS.faviconIco, type: 'image/x-icon' }],
  apple: [{ url: BRAND_ASSETS.appleTouchIcon, sizes: '180x180', type: 'image/png' }],
};

function hasFinalConsonant(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const code = trimmed.charCodeAt(trimmed.length - 1);
  if (code < 0xac00 || code > 0xd7a3) return false;
  return (code - 0xac00) % 28 !== 0;
}

/** 한국어 받침 여부에 맞춰 '은/는' 조사를 붙입니다. */
export function withTopic(text: string): string {
  return `${text}${hasFinalConsonant(text) ? '은' : '는'}`;
}

/** 한국어 받침 여부에 맞춰 '이/가' 조사를 붙입니다. */
export function withSubject(text: string): string {
  return `${text}${hasFinalConsonant(text) ? '이' : '가'}`;
}
