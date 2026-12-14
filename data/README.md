# 데이터 갱신

## 쇼핑몰 목록

[목록 원본](local-government-malls/malls.json)은 홈 지도, 지역 버튼 아래의 카드, `/malls/`에서 공유한다. 수정할 때는 [수록 기준과 지역별 표](local-government-malls/README.md)도 갱신한다.

- 기존 `id`와 `engname`은 유지한다. 이름이 바뀌면 이전 명칭은 `aliases`에 넣는다.
- 지역은 목록의 한글 약칭을 쓴다. 화면에서는 [지역 매핑](../src/lib/mall-directory.ts)을 거쳐 영문 코드로 변환한다.
- `source_urls`에 근거 자료를 기록한다. 외부 주소는 사용자 이름이나 비밀번호가 없는 HTTP 또는 HTTPS URL을 쓴다.
- `unscraped`와 `error`는 과거 상품 수집 기록이다. 현재 영업 여부나 URL 접속 가능 여부를 보증하지 않는다.

## 접속 상태와 공개 기준

[접속 상태 파일](local-government-malls/availability.json)은 원본 쇼핑몰의 숫자 ID를 사용한다. 접속 문제가 있어도 원본, 출처, 영문 식별자는 유지한다. 웹사이트는 이 상태를 빌드 시 반영한다. 방문자 브라우저에서 개별 쇼핑몰에 접속해 검사하지 않는다.

| 상태 | 화면 | 다음 점검 결과 |
| --- | --- | --- |
| 기록 없음 | 공개 | 명확한 오류가 발생하면 `pending`으로 기록 |
| `pending` | 공개 | 오류가 연속되면 `hidden`, 나머지는 기록 해제 |
| `hidden` | 비공개 | 정상 화면을 확인하면 `recovering` |
| `recovering` | 비공개 | 정상 화면을 다시 확인하면 기록 해제, 나머지는 `hidden` 유지 |

비공개인 동안 지도, 지역별 개수, 목록, 검색 결과, 소개 페이지 집계, 연결된 실제 상품에서 제외한다. `reason`과 `since`는 보류 또는 숨김 사유와 시작일이다. 상태 변경 내역은 Git에 남는다.

- [점검기](../scripts/mall-probe.ts)는 연결 거부, DNS 조회 실패, 시간 초과, 인증서 만료·도메인 불일치, HTTP 404·410·5xx, 확인된 도메인 판매 사이트 이동 등을 오류로 본다.
- 복구에는 HTTP 200과 쇼핑몰 이름, 별칭, 앱 이름, 확인된 플랫폼 명칭 중 하나가 필요하다. HTTP 403·429, 미확인 외부 이동, 이름을 확인할 수 없는 화면은 판정을 보류한다. 정상 확인이 한 건도 없거나 전체의 20%를 초과해 오류가 나면 상태 파일을 갱신하지 않는다.
- 운영자가 주소 변경을 확인했다면 [원본](local-government-malls/malls.json)에서 기존 ID의 URL을 수정한다. 바로 숨겨야 하는 곳은 상태 파일에 `hidden`으로 추가할 수 있다. 정상 영업을 직접 확인해 즉시 공개하려면 해당 ID의 상태 기록을 제거한다. 변경 후 테스트하고 다시 배포한다.

프로젝트 루트에서 먼저 미리 보기를 실행한다. `--write`가 있는 실행만 상태를 변경하며 한 번 실행할 때 한 단계씩 전환한다.

~~~sh
npm run malls:check
npm run malls:check -- --write
npm test
~~~

[GitHub Actions](../.github/workflows/mall-availability.yml)는 매일 한국 시간 오전 6시 17분에 실행하도록 설정했다. `main`에서 수동 실행도 가능하다. 점검 결과가 달라지면 테스트 통과 후 상태 파일만 커밋하고 푸시한다. GitHub Actions 쓰기 권한과 `main` 푸시가 허용되어야 하며, Vercel 배포가 완료되면 화면에 반영된다. 구조가 바뀐 페이지나 접속 제한으로 자동 복구가 어려운 경우 실행 로그를 확인한다.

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
