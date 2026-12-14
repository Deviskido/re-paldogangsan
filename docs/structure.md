# 프로젝트 구조

## 변경할 기능별 위치

| 작업 | 파일 또는 폴더 |
| --- | --- |
| 브랜드(상호명·로고·파비콘) 단일 관리 | `src/config/brand.ts`, `src/config/brand-mark.ts` (`npm run brand:sync`로 문서·폰트·파비콘 일괄 동기화, `npm run brand:icons`로 로고·파비콘만 갱신) |
| 홈, 검색, 카테고리 화면 | `src/app/page.tsx`, `src/app/search/`, `src/app/categories/`가 `src/components/products/ProductExplorer.tsx`를 공유 |
| 지역 선택과 URL 관리 | `src/components/useExplorerFilters.ts`, `src/types/mall.ts` |
| 지도와 지역별 쇼핑몰 카드 | `src/components/maps/KoreaMap.tsx`, `src/components/malls/` |
| 쇼핑몰 상세 목록과 검색 | `src/app/malls/page.tsx` |
| 카테고리 상세와 상품 표시 | `src/app/category/[slug]/page.tsx`, `src/components/products/`, `src/components/ui/Pagination.tsx` |
| 메뉴, 테마, 하단 링크와 분석 동의 | `src/app/layout.tsx`, `src/components/layout/` |
| 분석 이벤트와 검색 입력 처리 | `src/lib/analytics.ts`, `src/components/useSearchAnalytics.ts` |
| 스타일과 정적 파일 | `src/styles/globals.css`, `public/` |

## 데이터 흐름

1. [쇼핑몰 JSON](../data/local-government-malls/malls.json)은 `src/lib/mall-directory.ts`에서 지역 코드를 변환하고 중복과 필수 항목을 검사한다.
2. [상품 JSON](../data/catalog.json)은 `src/lib/catalog-validation.ts`에서 검증한다. 두 검증기는 `src/lib/external-url.ts`를 공유한다.
3. `src/lib/catalog.ts`가 [접속 상태](../data/local-government-malls/availability.json)를 적용해 비공개 몰과 연결 상품을 제외하고 지역별 쇼핑몰 수와 카테고리별 상품 수를 계산한다. 상품 검색·필터·정렬은 `src/lib/discovery.ts`가 담당한다.
4. `scripts/check-malls.ts`와 `scripts/mall-probe.ts`는 웹사이트와 별도로 [접속 상태를 확인하고 갱신](../data/README.md#접속-상태와-공개-기준)한다.
5. `scripts/import-catalog.ts`는 상품 카탈로그를 교체한다. [수집기 개발 도구](../tools/scrapers/README.md)의 출력은 별도로 관리한다.

## 실행과 유지보수

- 앱의 `@/*`는 `src/*`를 가리킨다. Node.js에서 실행하는 CLI와 테스트는 상대 경로를 사용한다.
- `npm run typecheck`는 `tsconfig.json`으로 앱을, `tsconfig.scripts.json`으로 라이브러리, CLI, 수집기, 테스트를 검사한다.
- `npm test`는 `tests/discovery.test.ts`와 `tests/mall-directory.test.ts`를 실행한다.
- 빌드 설정은 루트의 `next.config.js`와 `vercel.json`을 사용한다. `.next/`, `out/`, `node_modules/`는 생성물이다.
- [이전 구현](../legacy/README.md)은 현재 빌드와 타입 검사에서 제외한다. [파일 이동 기록](file-moves.json), [초기 요구사항](history/original-prd.txt), [이전 계획](history/future-plan.txt)은 과거 기록이다. 현재 기능은 [구현 명세](../명세.md)를 기준으로 한다.
