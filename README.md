# 팔도강산

전국 지역 쇼핑몰을 찾아보는 Next.js 정적 웹사이트입니다. [쇼핑몰 목록과 조사 기준](data/local-government-malls/README.md)을 참고하세요. 상품 카탈로그는 실제 상품을 가져오기 전까지 비어 있습니다.

## 실행

Node.js 22 환경에서 다음 명령을 실행합니다.

~~~sh
npm ci
npm run dev
~~~

브라우저에서 http://localhost:3000 을 엽니다.

## 검사와 빌드

~~~sh
npm test
npm run typecheck
npm run lint
npm run build
~~~

정적 빌드 결과는 out/에 생성됩니다. 앱 코드는 src/, 데이터는 data/, 관리 CLI는 scripts/, 수집기 골격은 tools/scrapers/에 있습니다. 현재 미사용 구현은 legacy/에 보존했습니다.

## 데이터 갱신

쇼핑몰 목록은 `data/local-government-malls/malls.json`을 수정합니다. 상품은 다음 명령으로 검증 후 가져옵니다.

~~~sh
npm run data:import -- path/to/catalog.json
npm run build
~~~

카탈로그의 mode는 sample 또는 live입니다. live 상품을 주소 목록에 연결할 때 몰 ID를 directory-원본숫자ID로 지정하거나 engname을 원본과 일치시키세요. 샘플 상품은 실제 몰에 합산하지 않습니다. 실제 수집기와 문의 서버는 미구현입니다.

## 문서

- [구현 명세](명세.md)
- [폴더 구조 및 기존 폴더 검토](docs/structure.md)
- [전체 파일 이동 기록](docs/file-moves.json)
- [데이터 구조와 출처](data/README.md)
- [정적 배포](docs/deployment.md)
- [PostHog Cloud 무료 플랜 연결과 행동 분석](docs/analytics.md)
- [수집기 골격](tools/scrapers/README.md)
- [이전 구현 보관](legacy/README.md)
