# 상품 수집기 개발 도구

현재 실행 가능한 쇼핑몰별 수집기는 없다. [서울 예시](malls/seoul/example-mall.ts.example)는 확장자가 `.ts.example`이라 실행 대상에서 제외된다. 운영 화면에 상품을 반영하려면 [카탈로그 가져오기](../../data/README.md)를 사용한다.

## 작업 흐름

명령은 저장소 루트에서 실행한다. 이 도구에서 생성하는 JSON은 운영 카탈로그와 별개다.

| 명령 | 입력과 결과 |
| --- | --- |
| `npm run scrape:all` | `malls/<지역 코드>/*.ts`를 실행한다. 결과를 `data/scraped/<지역 코드>/`에, 요약을 `data/scraped/summary.json`에 저장한다. 수집 결과가 없으면 실패한다. |
| `npm run generate-json` | 수집된 `*-products.json`을 합쳐 `data/products/all-products.json`, `by-region/`과 `metadata.json`을 생성한다. |
| `npm run build-index` | 전체 상품 파일로 `data/search-index.json`과 `data/search-index-sample.json`을 생성한다. |
| `npm run generate-regional` | 전체 상품 파일에서 별도 형식의 `data/products/regional/` 파일들을 생성한다. 기본 파이프라인에서는 실행하지 않는다. |

[기본 인터페이스](base/interfaces.ts)와 [저장 로직](base/BaseScraper.ts)을 참고한다. 각 모듈은 `scrape()`와 `saveResults(result)`를 제공하는 객체를 기본 내보내기로 제공해야 한다. 지역 폴더명은 [영문 지역 코드](../../src/types/mall.ts)를 쓴다.

## 파이프라인과 Git

`npm run pipeline -- --no-commit`은 수집, JSON 생성, 검색 인덱스 생성 순서로 실행한다. 한 단계만 실행하려면 위 표의 명령을 사용한다. 다른 옵션은 `npm run pipeline -- --help`로 확인한다.

`npm run pipeline:full`은 Git 커밋까지, `npm run pipeline:deploy`는 푸시까지 시도한다. `AUTO_COMMIT=true`와 `AUTO_PUSH=true`도 같은 동작을 켤 수 있다. 자동 커밋은 `data/` 전체를 스테이징하고 기존에 스테이징한 변경도 포함할 수 있다. 푸시 전에 대상 브랜치와 변경 파일을 확인한다. 이 명령들은 `data/catalog.json`을 자동으로 교체하지 않는다.
