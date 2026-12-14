# 정적 배포

[운영 사이트](https://re-paldogangsan-ruddy.vercel.app/)는 GitHub의 `Deviskido/re-paldogangsan` 저장소와 연결된 [Vercel 프로젝트](https://vercel.com/deviskido/re-paldogangsan)에서 배포한다.

## 로컬 검증

Node.js 22를 사용해 저장소 루트에서 실행한다.

~~~sh
npm ci
npm test
npm run typecheck
npm run lint
npm run build:production
~~~

`build:production`은 `npm run build`를 호출한다. [Next.js 설정](../next.config.js)은 정적 내보내기와 경로 끝 슬래시를 사용한다. 다른 정적 호스팅에 배포할 때는 하위 경로에서 `index.html`을 제공하도록 설정하고 `out/` 전체를 올린다.

## Vercel 운영 배포

1. [vercel.json](../vercel.json)의 설치 명령은 `npm install`, 빌드 명령은 `npm run build:production`, 출력 폴더는 `out`이다.
2. 이용 분석을 사용할 때만 [PostHog Cloud 설정](analytics.md)에 따라 공개 환경 변수를 등록한다. 데이터와 공개 환경 변수는 빌드 시 반영되므로 변경 후 새 배포가 필요하다.
3. `main`에 푸시한 뒤 GitHub 커밋의 Vercel 상태와 배포된 커밋을 확인한다. 환경 변수만 변경한 경우에는 Vercel에서 다시 배포한다.
4. 운영 홈에서 지역 선택과 해제를 확인하고 [쇼핑몰 목록](https://re-paldogangsan-ruddy.vercel.app/malls/)에서 검색과 초기화를 확인한다. 상품이 없는 경우에도 두 화면에서 쇼핑몰을 열 수 있어야 한다.

`npm start`는 개발 서버용이다. 수집기와 상품 가져오기 명령은 배포 절차에 포함되지 않는다.
