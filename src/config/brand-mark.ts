/**
 * 브랜드 로고·파비콘 단일 원본 정의.
 *
 * 웹사이트 헤더 로고(BrandMark)와 브라우저 탭 파비콘(icon.svg, favicon.ico, apple-touch-icon.png)이
 * 모두 이 파일의 도형·색상 정의를 공유합니다.
 * 변경 후 `npm run brand:sync -- --skip-font` (또는 `npm run brand:sync`)를 실행하면
 * public/ 아래의 모든 아이콘 파일이 일괄 갱신되고, 캐시 무효화 버전도 자동 반영됩니다.
 */

export type PathCommand =
  | { type: 'M'; x: number; y: number }
  | { type: 'L'; x: number; y: number }
  | { type: 'Q'; cx: number; cy: number; x: number; y: number }
  | { type: 'Z' };

export const BRAND_MARK = {
  size: 64,
  radius: 16,
  borderWidth: 1.5,
  colors: {
    skyTop: '#fff7e6',
    skyBottom: '#fde4b4',
    sun: '#ee6a24',
    backMountain: '#1d7d63',
    frontMountain: '#0c5b46',
    border: '#0c5b46',
    borderOpacity: 0.12,
  },
  sun: {
    cx: 43,
    cy: 20,
    r: 9.5,
  },
  backMountain: [
    { type: 'M', x: -2, y: 50 },
    { type: 'L', x: 17, y: 25 },
    { type: 'Q', cx: 22.5, cy: 18, x: 28, y: 25 },
    { type: 'L', x: 46, y: 48 },
    { type: 'L', x: 46, y: 66 },
    { type: 'L', x: -2, y: 66 },
    { type: 'Z' },
  ] as readonly PathCommand[],
  frontMountain: [
    { type: 'M', x: -2, y: 55 },
    { type: 'Q', cx: 16, cy: 52, x: 31, y: 38 },
    { type: 'L', x: 40, y: 30 },
    { type: 'Q', cx: 45, cy: 25, x: 50, y: 30 },
    { type: 'L', x: 66, y: 48 },
    { type: 'L', x: 66, y: 66 },
    { type: 'L', x: -2, y: 66 },
    { type: 'Z' },
  ] as readonly PathCommand[],
} as const;

export function pathCommandsToSvgD(commands: readonly PathCommand[]): string {
  return commands
    .map(cmd => {
      switch (cmd.type) {
        case 'M':
          return `M${cmd.x} ${cmd.y}`;
        case 'L':
          return `L${cmd.x} ${cmd.y}`;
        case 'Q':
          return `Q${cmd.cx} ${cmd.cy} ${cmd.x} ${cmd.y}`;
        case 'Z':
          return 'Z';
      }
    })
    .join('');
}

export function renderBrandMarkSvg(): string {
  const { size, radius, borderWidth, colors, sun, backMountain, frontMountain } = BRAND_MARK;
  const inset = borderWidth / 2;
  const innerSize = size - borderWidth;
  const innerRadius = radius - inset;

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">`,
    '  <defs>',
    '    <linearGradient id="paldo-sky" x1="0" y1="0" x2="0" y2="1">',
    `      <stop offset="0%" stop-color="${colors.skyTop}"/>`,
    `      <stop offset="100%" stop-color="${colors.skyBottom}"/>`,
    '    </linearGradient>',
    '    <clipPath id="paldo-badge">',
    `      <rect width="${size}" height="${size}" rx="${radius}"/>`,
    '    </clipPath>',
    '  </defs>',
    '  <g clip-path="url(#paldo-badge)">',
    `    <rect width="${size}" height="${size}" fill="url(#paldo-sky)"/>`,
    `    <circle cx="${sun.cx}" cy="${sun.cy}" r="${sun.r}" fill="${colors.sun}"/>`,
    `    <path fill="${colors.backMountain}" d="${pathCommandsToSvgD(backMountain)}"/>`,
    `    <path fill="${colors.frontMountain}" d="${pathCommandsToSvgD(frontMountain)}"/>`,
    '  </g>',
    `  <rect x="${inset}" y="${inset}" width="${innerSize}" height="${innerSize}" rx="${innerRadius}" fill="none" stroke="${colors.border}" stroke-opacity="${colors.borderOpacity}" stroke-width="${borderWidth}"/>`,
    '</svg>',
    '',
  ].join('\n');
}

function fnv1aHex(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/** 로고·파비콘 정의가 바뀔 때 자동으로 갱신되는 캐시 무효화 해시 */
export const BRAND_MARK_VERSION = fnv1aHex(renderBrandMarkSvg());
