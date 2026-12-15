# 전국 지자체·공공기관 연계 쇼핑몰

2026-12-14 조사 기준으로 프로젝트의 17개 지역 분류에서 132개를 정리했다. [malls.json](malls.json)이 홈페이지 지도와 `/malls/`의 공통 원본이다. 지역 안에서 몰 이름순으로 정렬했다. 아래 표는 일시적으로 숨긴 곳을 포함한다. 웹사이트의 공개 범위는 [접속 상태 파일](availability.json)과 [공개 기준](../README.md#접속-상태와-공개-기준)을 따른다.

[농식품정보누리 지자체 온라인몰](https://foodnuri.go.kr/portal/main/contents.do?menuNo=300159)의 95개 항목을 기존 주소록과 대조하고, 지자체 안내·공고와 몰 운영 정보를 보완했다. [전남 지역 쇼핑몰 안내](https://www.jeonnam.go.kr/contentsView.do?menuId=jeonnam0502060300) 등에서 확인한 새 명칭과 주소를 우선했다. 광주와 전남 등 지역 표기는 사이트의 기존 지도 분류를 따른다.

- `operator_verified`는 직접 운영, 위탁, 출자법인 또는 공공기관 운영 근거를 확인한 경우다. `public_directory`는 공공 목록이나 지역 안내 자료에서 확인한 판매처이며 직영 여부를 보증하지 않는다.
- `source_urls`는 근거 자료, `checked_at`은 자료 조사일이다. 상시 영업 여부와 모든 링크의 접속 가능 여부를 검증한 전수조사는 아니다. `status`는 과거 상품 수집 기록이다.
- 앱 전용 몰은 `app`에 앱 이름을, `url`에 지자체 안내 페이지를 기록했다. 태안군처럼 농가별 판매처를 연결하는 공공 장터도 포함한다. 이름이나 도메인이 바뀐 몰은 같은 ID를 유지하고 검색에 쓸 이전 이름을 `aliases`에 적었다.
- [검토 대상](research/needs-review.json)은 폐지, 개설 준비 또는 운영 근거 부족으로 화면에서 제외했다. 기존 43번과 46번은 다시 배정하지 않는다. [남부권 추가 조사](research/south.json)는 조사 당시의 운영 근거와 보류 사유를 담은 기록이다.

| 지역 | 수 | 쇼핑몰 |
| --- | ---: | --- |
| 서울 | 1 | [함께누리몰](https://www.hknuri.co.kr/) |
| 부산 | 2 | [동백몰](https://www.busan.go.kr/depart/bssalefesta) (동백전 앱) · [부기타운](https://smartstore.naver.com/boogitown) |
| 대구 | 2 | [우리몰](https://wemall.kr/) · [참달성](https://chamds.com/) |
| 인천 | 1 | [옹진자연](https://ongjinmall.co.kr/) |
| 광주 | 1 | [광주김치몰](https://www.k-kimchi.kr/index.php) |
| 대전 | 1 | [대전사랑몰](https://ontongdaejeon.ezwel.com/onnuri/main) |
| 울산 | 1 | [울산몰](https://www.ulsan.go.kr/u/rep/bbs/view.ulsan?bbsId=BBS_0000000000000027&dataId=170686&mId=001004003001000000) (울산페이 앱) |
| 세종 | 1 | [따사누리](https://www2.sejong.go.kr/dsnuri/biz/index.do) |
| 경기 | 6 | [광명가치몰](http://gmsocial.mangotree.co.kr/mall/) · [마켓경기](https://smartstore.naver.com/marketgyeonggi) · [양주농부마켓](https://market.yangju.go.kr/) · [오산함께장터](http://www.osansemall.com/) · [이천향토몰](https://www.2000localfood.co.kr/) · [착착착](https://chack3.com/) |
| 강원 | 19 | [강릉몰](https://gangneung-mall.com/) · [강원더몰](https://gwdmall.kr/) · [고성몰](https://gwgoseong-mall.com/) · [동해몰](https://donghae-mall.com/) · [삼척몰](https://samcheok-mall.com/) · [속초몰](https://sokcho-mall.com/) · [양구몰](https://yanggu-mall.com/) · [양양몰](https://yangyang-mall.com/) · [영월몰](https://yeongwol-mall.com/) · [원주몰](https://wonju-mall.co.kr/) · [인제몰](https://inje-mall.com/) · [정선몰](https://jeongseon-mall.com/) · [철원몰](https://cheorwon-mall.com/) · [춘천몰](https://gwch-mall.com/) · [태백몰](https://taebaek-mall.com/) · [평창몰](https://gwpc-mall.com/) · [홍천몰](https://hongcheon-mall.com/) · [화천몰](https://gwhwacheon-mall.com/) · [횡성몰](https://hoengseong-mall.com/) |
| 충북 | 9 | [괴산장터](https://www.gsjangter.go.kr/) · [온충북](https://onchib.co.kr/) · [음성장터](https://www.esjang.go.kr/) · [제천로컬푸드](https://www.jclocal.co.kr/index.local) · [진천몰](https://jcmall.net/) · [청원생명쇼핑몰](https://smmall.cheongju.go.kr/) · [청주팡](https://www.cjpang.com/) · [충주씨샵](https://chungjuc.com/) · [한방바이오제천몰](https://www.jc-mall.com/) |
| 충남 | 10 | [고맛나루장터](https://www.gmjangter.com/) · [굿뜨래몰](https://goodtraemall.co.kr/) · [농사랑](https://nongsarang.co.kr/) · [당진팜](https://dangjinfarm.com/) · [서산뜨레](https://seosanttre.com/index.html) · [아산맑은물](https://smartstore.naver.com/asan2021) · [육군병장몰](https://ns-foodmall.com) · [칠갑마루](https://칠갑마루.com/) · [태안군 농특산물 비대면 직거래장터](https://www.taean.go.kr/area/sub09_00.do) · [e홍성장터](https://ehongseong.com/) |
| 전북 | 13 | [고창마켓](https://noblegochang.com/) · [김제지평선몰](https://www.jpsmall.com/) · [단풍미인쇼핑몰](https://www.danpoongmall.kr/) · [무주반딧불사이버장터](https://www.mj1614.com/) · [완주몰](https://smartstore.naver.com/wanju-mall) · [익산몰](https://iksanmall.com/) · [임실몰](https://www.imsilin.kr/home) · [장수몰](https://xn--352bl9k1ze.com/) · [전북생생장터](https://freshjb.com/) · [진안고원몰](https://jinangowonmall.com/) · [텃밭할매](https://www.xn--9z2bv5bx25anyd.kr/) · [해가람몰](https://haegaram.com/) · [행복순창몰](https://www.happyscmall.com/) |
| 전남 | 21 | [고흥몰](https://go-hmall.com/) · [곡성몰](https://www.gokseongmall.com/) · [광양 농특산물온라인마켓](https://www.gwangyang.go.kr/shop) · [나주몰](https://najumall.kr/) · [남도장터](https://www.jnmall.kr/) · [담양장터](https://damyangmk.kr/) · [맛뜰무안몰](https://muanshop.com/) · [보성몰](https://boseongmall.co.kr/) · [산들해랑장흥몰](https://okjmall.com/) · [순천로컬푸드 함께가게](https://sclocal.kr/) · [신안1004몰](https://shinan1004mall.kr/) · [영광몰](https://www.ygmall.kr/) · [영암몰](https://yeongammall.co.kr/) · [완도청정마켓](https://wandofood.go.kr/) · [장성몰](https://www.jangseongmall.co.kr/) · [진도아리랑쇼핑몰](https://jindoarirangmall.com/) · [초록믿음강진](https://greengj.com/) · [함평천지몰](https://hampyeongm.com/) · [해남미소](https://www.hnmiso.com/) · [해피굿팜](https://shop.goodfarm.net/www/index.php?mode=main) · [화순팜](https://www.hwasunfarm.com/) |
| 경북 | 24 | [경산몰](https://gsmall.cyso.co.kr/) · [경주몰](https://gjmall.cyso.co.kr/) · [고령몰](https://grmall.cyso.co.kr/) · [구미팜](https://gmmall.cyso.co.kr/) · [김천팜앤장터](https://gcmall.cyso.co.kr/) · [명실상주몰](https://sjmall.cyso.co.kr/) · [문경 새재의아침](https://mgmall.cyso.co.kr/) · [별빛촌장터](https://01000.cyso.co.kr/) · [봉화장터](https://bmall.cyso.co.kr/) · [사이소](https://www.cyso.co.kr/) · [성주참외공식쇼핑몰](https://sjcmall.cyso.co.kr/) · [실라리안 공식몰](https://silla4989.com/) · [안동장터](https://andongjang.cyso.co.kr/) · [영덕장터](https://ydmall.cyso.co.kr/) · [영양온심마켓](https://onsim.cyso.co.kr/) · [영주장날](https://yjmarket.cyso.co.kr/) · [예천장터](https://ycjang.cyso.co.kr/) · [울릉몰](https://ulmall.cyso.co.kr/) · [울진몰](https://ujmall.cyso.co.kr/) · [의성장날](https://esmall.cyso.co.kr/) · [청리브](https://cdmall.cyso.co.kr/) · [청송몰](https://csmall.cyso.co.kr/) · [칠곡몰](https://cgmall.cyso.co.kr/) · [포항마켓](https://pohangmarket.cyso.co.kr/) |
| 경남 | 16 | [거제몰](https://smartstore.naver.com/geojemall) · [거창몰](https://gcgcmall.net/) · [공룡나라쇼핑몰](https://www.edinomall.com/shop/smain/index.php) · [김해온몰](https://gimhaemall.kr) · [남해몰](https://enamhae.co.kr/) · [밀양팜](https://www.miryangfarm.kr/) · [별천지하동쇼핑몰](https://hadongshop.co.kr/) · [사천몰](https://4000mall.kr/) · [산엔청몰](https://sanencheong.com/) · [수려한합천](https://haewain.co.kr/) · [양산몰](https://www.yangsan.go.kr/portal/saeol/gosi/view.do?mid=0102010000&notAncmtMgtNo=75506) (양산사랑카드 앱) · [진주드림](https://jinjudream.com/) · [토요애](https://toyoae.com/) · [함안몰](https://hamanmall.com/) · [함양군쇼핑몰](https://2900.co.kr/) · [e경남몰](https://egnmall.kr/) |
| 제주 | 4 | [서귀포in정](https://www.sgpij.com/) · [이제주몰](https://mall.ejeju.net/main/index.do) · [탐나는장터](https://www.tamnao.com/jejusimall) · [탐나오](https://www.tamnao.com/) |

목록을 갱신할 때는 JSON을 수정하고 위 표도 함께 갱신한다. 기존 `id`와 `engname`은 상품 카탈로그에서 참조하므로 유지한다. 정적 사이트에 반영하려면 다시 빌드한다.

## 지역별 쇼핑몰 로고

[logos.json](logos.json)에 쇼핑몰 `id`별 원본 이미지 주소를 기록한다. 화면에서는 [public/images/malls](../../public/images/malls)의 `{id}.webp`를 사용한다. 로고가 등록되지 않은 몰은 이름만 표시한다.

대부분 각 몰의 머리글 로고를 사용했다. 마켓경기는 공식 카카오톡 채널, 부기타운은 부산시보에 실린 매장 화면, 완주몰은 자체 쇼핑몰에서 가져왔다. 동백몰·울산몰·양산몰은 이용 앱의 공식 아이콘을 사용한다. 태안군 직거래장터는 안내 배너의 꽃다지 표장, 탐나는장터는 입점 플랫폼인 탐나오의 로고를 사용한다.
