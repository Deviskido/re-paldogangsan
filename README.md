# 팔도마트

지자체와 공공기관이 운영하거나 소개한 지역 쇼핑몰을 모은 Next.js 정적 사이트입니다. [홈 지도](https://re-paldogangsan-ruddy.vercel.app/)에서 지역을 누르면 같은 페이지에 쇼핑몰이 표시됩니다. [쇼핑몰 목록](https://re-paldogangsan-ruddy.vercel.app/malls/)에서는 이름과 시·군·구로 검색할 수 있습니다.

[2026-12-14 조사 목록](data/local-government-malls/README.md)에는 17개 지역의 쇼핑몰 132곳이 있습니다. [접속 상태](data/README.md#접속-상태와-공개-기준)에 따라 일시적으로 숨긴 곳은 웹사이트의 목록과 집계에서 제외합니다. 상품 카탈로그는 비어 있으며 상품 등록 전에는 상품 검색과 정렬을 숨깁니다. 주문과 결제는 각 판매처에서 진행합니다.

## 로컬 실행

Node.js 22 환경에서 프로젝트 루트로 이동해 실행합니다.

~~~sh
npm ci
npm run dev
~~~

[로컬 사이트](http://localhost:3000/)를 엽니다. 환경 변수 없이도 탐색할 수 있습니다. 선택적으로 [PostHog Cloud 무료 플랜](docs/analytics.md)을 연결할 수 있습니다.

## 검사와 빌드

~~~sh
npm test
npm run typecheck
npm run lint
npm run build
~~~

정적 결과물은 `out/`에 생성됩니다. `npm start`는 개발 서버를 실행합니다.

## 데이터 및 상호명 변경

- 상호명을 변경할 때는 [브랜드 설정](src/config/brand.ts)의 `BRAND.name`만 수정하고 `npm run brand:sync`를 실행하면 문서 제목과 타이틀 폰트 서브셋까지 한 번에 갱신됩니다.
- 로고와 브라우저 파비콘을 변경할 때는 [브랜드 마크 정의](src/config/brand-mark.ts)를 수정하고 `npm run brand:icons`를 실행하면 헤더·푸터 로고와 `public/icon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`가 캐시 무효화 버전과 함께 일괄 동기화됩니다.
- 쇼핑몰을 추가하거나 수정할 때는 [목록 원본](data/local-government-malls/malls.json)과 [지역별 표](data/local-government-malls/README.md)를 함께 갱신합니다.
- 상품을 가져올 때는 [데이터 규칙](data/README.md)을 확인하고 `npm run data:import -- path/to/catalog.json`을 실행합니다. 이 명령은 기존 카탈로그 전체를 교체합니다.
- 데이터 변경 후 검사와 빌드를 다시 실행합니다. 자동 상품 수집과 문의 접수는 아직 제공하지 않습니다.

## 문서

- [구현 명세](명세.md)
- [코드와 폴더 구조](docs/structure.md)
- [정적 배포](docs/deployment.md)
- [이용 분석 설정과 이벤트](docs/analytics.md)
- [수집기 개발 도구](tools/scrapers/README.md)
- [이전 구현 보관](legacy/README.md)
