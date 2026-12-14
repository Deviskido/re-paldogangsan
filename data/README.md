# 현재 데이터

## local-government-malls/malls.json
홈 지도와 쇼핑몰 목록은 [전국 쇼핑몰 데이터](local-government-malls/malls.json)를 함께 사용합니다. [수록 기준과 출처](local-government-malls/README.md)를 확인하고 기존 항목의 ID와 영문 식별자를 유지하세요.

`unscraped`와 `error`는 수집 기록이며 영업 상태가 아닙니다. 현재 URL 접속 여부를 보증하지 않습니다.

## catalog.json
상품 카탈로그와 그 상품이 참조하는 몰 정보를 담습니다. `mode: sample` 데이터는 실제 쇼핑몰 주소 목록과 분리됩니다. 갱신은 프로젝트 루트에서 실행합니다.

```sh
npm run data:import -- path/to/catalog.json
```

live 상품을 실제 몰에 연결할 때 카탈로그 몰의 `id`는 `directory-원본숫자ID`로 지정하거나 `engname`을 목록과 일치시키세요. 정적 배포에는 데이터 변경 후 재빌드가 필요합니다.

초기 카탈로그와 이전 예시 파일은 비어 있습니다. 검색 검사용 상품은 테스트 코드 안에만 있습니다.
