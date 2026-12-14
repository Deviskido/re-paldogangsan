# PostHog Cloud 이용 분석

브라우저에서 공식 PostHog Cloud로 직접 전송한다. 자체 서버나 프록시는 사용하지 않는다. 모바일 웹과 데스크톱 웹에서 같은 이벤트를 보낸다.

## 무료 플랜 연결

1. [PostHog Cloud](https://posthog.com/signup)에서 무료 프로젝트를 만들거나 기존 무료 프로젝트를 선택한다. [요금제](https://posthog.com/pricing)에서 무료 사용량을 확인하고 결제 수단을 등록하거나 유료 플랜을 활성화하지 않는다. 코드에서 조직의 과금 설정을 변경하거나 조회하지 않는다.
2. [프로젝트 설정](https://app.posthog.com/settings/project)에서 공개 Project Token과 리전을 확인한다. 개인 API 키는 사용하지 않는다.
3. [Vercel 프로젝트 환경 변수](https://vercel.com/deviskido/re-paldogangsan/settings/environment-variables)에 아래 두 값을 Production 범위로 등록한다. Next.js 정적 빌드에 포함되는 공개 값이다. 변경 후 **새로 빌드하고 배포**한다. Preview와 로컬은 비워 두면 수집하지 않는다.

| 환경 변수 | 값 |
| --- | --- |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | `phc_`로 시작하는 프로젝트 토큰 |
| `NEXT_PUBLIC_POSTHOG_REGION` | 미국은 `us`, 유럽은 `eu` |

토큰 또는 리전이 누락되거나 형식이 맞지 않으면 안내창과 SDK가 비활성화된다. 전송 서버는 `https://us.i.posthog.com`과 `https://eu.i.posthog.com` 중 하나로 제한한다. 수집을 중단하려면 운영 토큰을 제거하고 재배포한다.

## 수집 범위

방문자가 허용한 뒤 SDK를 불러온다. 하단의 **이용 분석 설정**에서 철회할 수 있다. 분석에는 임의의 브라우저 식별자와 세션, 브라우저·기기 정보, 페이지 경로를 사용한다. 검색어, URL 쿼리와 해시, 외부 링크 주소는 이벤트에 넣지 않는다. 모든 클릭 자동 수집, 세션 녹화, 히트맵, 사용자 프로필 생성은 끈다.

| 이벤트 | 의미와 속성 |
| --- | --- |
| `$pageview` | 허용 시 현재 페이지 및 이후 경로 변경. 같은 페이지의 검색·필터 변경은 제외 |
| `region_filter` | 지역 지도·버튼·몰 목록에서 바뀐 `region`과 `source`(map, chip, directory). 전체 선택은 all |
| `mall_search`, `product_search` | 입력이 700ms 멈춘 시점의 검색어 길이 `query_length`, 결과 수 `result_count`, 결과 없음 `zero_results` |
| `mall_click` | 몰 ID·이름, 지역, 목록 내 순위 `position`(1부터), 이동 유형 `destination`(website 또는 app_guide). 출처 링크는 제외 |
| `category_click` | 상품 카테고리와 선택 여부 `selected` |
| `product_click` | 상품 판매처 링크의 상품 ID·몰 ID·지역 |

카탈로그가 비어 있으면 상품 관련 이벤트는 발생하지 않는다. 무료 한도 관리를 위해 카드마다 노출 이벤트를 보내지 않는다.

## 대시보드에서 보기

- **쇼핑몰 이동률** — Funnels에서 `$pageview` 이후 `destination = website`인 `mall_click`이 발생한 세션 비율을 본다. 두 단계의 `$pathname`을 같은 경로로 제한해 홈, 검색, 카테고리와 `/malls/`를 각각 비교한다. 끝 슬래시 유무를 모두 포함한다. `$device_type`으로 모바일과 PC를 구분한다. 판매처의 구매 완료는 측정하지 않는다.
- **지역 선택 효과** — `region_filter` 다음에 발생한 `mall_click`을 살핀다. `source`가 `map` 또는 `chip`인 경우 같은 화면에서 쇼핑몰을 열 수 있으므로 중간에 `/malls/` 방문을 요구하지 않는다.
- **인기 쇼핑몰** — Trends에서 `mall_click`을 `mall_name`으로 나누고, 앱 안내 클릭은 별도로 본다. `position`으로 노출 순서에 따른 차이를 살핀다.
- **검색 개선** — `mall_search` 중 `zero_results = true`인 비율을 확인한다. 검색어 원문은 복원할 수 없다.
- **수집 확인** — 배포 후 이용 분석을 허용하고 지도 선택, 목록 검색, 판매처 방문을 진행한다. PostHog의 실시간 이벤트 화면에서 같은 순서로 들어오는지 살핀다.
