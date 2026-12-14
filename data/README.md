# 데이터 갱신

## 쇼핑몰 목록

[목록 원본](local-government-malls/malls.json)은 홈 지도, 지역 버튼 아래의 카드, `/malls/`에서 공유한다. 수정할 때는 [수록 기준과 지역별 표](local-government-malls/README.md)도 갱신한다.

- 기존 `id`와 `engname`은 유지한다. 이름이 바뀌면 이전 명칭은 `aliases`에 넣는다.
- 지역은 목록의 한글 약칭을 쓴다. 화면에서는 [지역 매핑](../src/lib/mall-directory.ts)을 거쳐 영문 코드로 변환한다.
- `source_urls`에 근거 자료를 기록한다. 외부 주소는 사용자 이름이나 비밀번호가 없는 HTTP 또는 HTTPS URL을 쓴다.
- `unscraped`와 `error`는 과거 상품 수집 기록이다. 현재 영업 여부나 URL 접속 가능 여부를 보증하지 않는다.

## 상품 카탈로그

[catalog.json](catalog.json)은 `mode`, `updated_at`, `malls`, `products`를 가진 객체다. 현재 `live` 모드의 두 배열은 비어 있다. 카탈로그의 `malls`에는 상품이 참조하는 몰 정보를 넣는다. 공개 쇼핑몰 목록은 별도 파일로 유지한다.

1. [몰 타입](../src/types/mall.ts), [상품 타입](../src/types/product.ts), [검증 규칙](../src/lib/catalog-validation.ts)에 맞춰 JSON을 준비한다. 상품의 `mall_id`와 `mall_region`은 카탈로그에 있는 몰의 ID와 영문 지역 코드에 맞춘다.
2. 프로젝트 루트에서 다음 명령을 실행한다. 입력이 검증을 통과하면 기존 상품 카탈로그 전체를 교체한다.

~~~sh
npm run data:import -- path/to/catalog.json
npm test
npm run build
~~~

`live` 모드에서 카탈로그 몰의 ID가 `directory-원본숫자ID`와 일치하면 그 쇼핑몰에 집계한다. 일치하는 ID가 없을 때만 `engname`으로 연결한다. 어느 쪽도 일치하지 않으면 공개 쇼핑몰의 연결 상품 수에 포함되지 않는다. 연결 상품 수는 상품 배열에서 직접 계산한다.

`sample` 모드에서는 실제 쇼핑몰에 상품 수를 더하지 않고 상품 구매 링크를 숨긴다. 검색 검사용 상품은 [테스트 파일](../tests/discovery.test.ts)에만 있다. [재배포](../docs/deployment.md) 후 운영 사이트에 반영된다.
