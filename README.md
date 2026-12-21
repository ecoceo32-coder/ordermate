# 오더메이트 (ORDERMATE) 공식 홈페이지

B2B 판로 개척 · 오더 성사 플랫폼 **오더메이트(ORDERMATE)** 의 공식 랜딩 페이지입니다.
(엑스포메이트 패밀리 브랜드 / 운영: 글로벌씨엔에스 · 주식회사 ABB)

- 라이브(공식 도메인): https://ordermate.io.kr/ (GitHub Pages: `ecoceo32-coder/ordermate`, `main` 브랜치 루트)
- 임시 주소: https://ecoceo32-coder.github.io/ordermate/ (CNAME 연결로 https://ordermate.io.kr/ 로 이동)

## 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 메인 랜딩 (히어로 · 3대 지원 대상 · 이달의 오더 현황판 · 운영 프로세스 · 신뢰의 원칙 · FAQ · 무료 입점·판로 심사 신청 폼) |
| `assets/css/style.css` | 전체 스타일 (데이라이트 에디토리얼: 잉크 네이비 `#101E39` / 시그니처 오렌지 `#E86723` / 헤어라인 `#E2E6EC` / 오프화이트 `#F6F8FA`, 반응형) |
| `assets/js/intake.js` | 공용 Google Apps Script 접수 웹앱(`homepage-intake`) 전송 헬퍼 |
| `assets/js/site.js` | 모바일 메뉴, 현황판 필터, 문의하기 모달, FAQ 아코디언, 신청 폼 제출·대기번호 표시 |
| `assets/img/hero-jumbo-night.jpg` | 히어로 풀블리드 배경 — 밤 활주로 대한항공 점보제트 (1234×1275, 사용자 공유 이미지). 히어로는 이 사진 위에 딥 네이비 그라데이션 스크림: 데스크톱 좌→우 방향성, 모바일(≤960px) 상→하 밸런스 스크림 |
| `assets/day-hero-port.jpg` | (이전 히어로) 항만 항공 사진 (1400x787, Pexels 실사) — 밤 활주로 히어로 교체로 현재 미사용(보관) |
| `assets/trade-01-targets.jpg` | 지원 대상 섹션 사진 — 대한항공 화물기 (1200x750, 16:10) |
| `assets/trade-02-logistics.jpg` | 운영 프로세스 섹션 사진 — 컨테이너 야적장·크레인 (1200x750, 16:10) |
| `assets/trade-03-contract.jpg` | 신뢰의 원칙 섹션 사진 — 수출 컨테이너선 (1200x750, 16:10) |
| `assets/img/og-ordermate.png` | Open Graph 대표 이미지 (1200x630) |
| `assets/img/favicon.svg`, `apple-touch-icon.png` | 파비콘 |
| `partner/index.html` | OrderMate Partner — 해외 현지 커뮤니티 운영자·셀러·리셀러 대상 K-뷰티·K-푸드 현지 마이크로 총판·공동구매 리더 모집 페이지 (신청 폼 포함)
| `assets/css/partner.css` | 파트너 페이지 스타일 (주간 에디토리얼 token 공유) |
| `assets/js/partner.js` | 파트너 신청 폼 제출·성공 화면 (공용 Apps Script `homepage-intake` 전송) |
| `assets/data/partners-map.json` | 전 세계 마이크로 총판 지도 데이터(단일 파일). `points[]` 항목: `id`, `city`, `city_en`, `country`, `country_en`, `lat`, `lng`, `status`(`confirmed`\|`recruiting`), `owner_masked`, `address`, `address_en`, `note`, `note_en` |
| `assets/js/network-map.js` | `#global-network` 세계 지도 렌더링 — `partners-map.json` fetch, Leaflet 마커·도시 라벨(충돌 시 자동 숨김)·클릭 팝업, 모집 중 도시 `[이 도시 파트너 지원]` → `/partner/?city=도시&country=국가`, K-Beauty EN 전환 연동 |
| `assets/css/network-map.css` | 지도 섹션·패널·마커(확정 진한 초록 점 / 모집 중 연한 점)·라벨·팝업 스타일 |
| `assets/vendor/leaflet/` | Leaflet 1.9.4 셀프호스팅(BSD-2-Clause, `LICENSE` 포함) — JS·CSS·이미지 |
| `blog/index.html` | 수출 인사이트 목록 (시드 3편 카드, 카테고리 필터, 상단 CTA) |
| `blog/2026-k-beauty-export-strategy/index.html` | 시드 1 — K-뷰티 수출 전략 (국가·품목 전략) |
| `blog/2026-k-food-global-buyer-guide/index.html` | 시드 2 — K-푸드 바이어가 찾는 품목 5가지 (국가·품목 전략) |
| `blog/export-order-direct-deal-checklist/index.html` | 시드 3 — 수출 계약 성사를 가르는 5가지 기준 (수출 실무) |
| `privacy/index.html` | 개인정보처리방침 |
| `robots.txt`, `sitemap.xml`, `llms.txt` | 검색·AI 크롤러 안내 |

## 신청 폼 연동

- 엔드포인트: 공용 Google Apps Script 웹앱 `homepage-intake`
  `https://script.google.com/macros/s/AKfycbzUdCHz-QzJ_j--yq1klr6GLsvODcN6lSFvLZ2AtEyr4Tjj36pgZISmFRJFI0fgggoC/exec`
- `site`: `ordermate` (앱 스크립트 `SITES.ordermate`, `waitPrefix: 'OM-2026-'`)
- `form`: `무료 입점·판로 심사 신청`
- 저장처: 구글 시트 `홈페이지_통합_접수_DB`
- 제출 즉시 서버가 대기번호(`OM-2026-0001` 형식, 오더메이트 접수 순번)를 발급해 응답 JSON `wait` 로 돌려주고,
  신청자 확인 메일 본문에 대기번호·심사 절차·준비 팁을 담아 발송합니다.
- `partner/index.html` 신청 폼: `site: ordermate`, `form: K-뷰티·K-푸드 현지 마이크로 총판·공구 리더 신청` (성명·이메일·거주 국가·도시·소속·활동 채널·희망 유형·관심 품목·한 줄 소개·동의). 동일 웹앱·시트에 적재되며 접수 알림 메일 제목은 `[오더메이트] K-뷰티·K-푸드 현지 마이크로 총판·공구 리더 신청 접수 - 이름` 형식입니다.

### 확인 메일 (발신: 오더메이트 운영 관리자 계정)

제목: `[오더메이트] 무료 입점·판로 심사 신청 접수 확인`
본문: 대기번호, 심사 절차 4단계, 준비 팁.

## 글로벌 마이크로 총판 지도 (2026-12-22)

- 배치: 메인 `/#global-network` (히어로 지표 아래·3대 지원 대상 위) · `/kbeauty/#global-network` (두 트랙 소싱 아래·쇼룸 위, KO/EN 전환 연동). 메인 상단 내비·푸터에 `글로벌 총판` 링크.
- 지도: Leaflet 1.9.4(셀프호스팅, `assets/vendor/leaflet/`) + OpenStreetMap 표준 타일(API 키 없음, CSS로 연회색 데이라이트 톤 보정). 지도 스크롤 확대는 막고(+/− 버튼·핀치만), sticky 헤더 아래로 지도 컨트롤이 올라오지 않도록 `.gn-map { z-index: 0 }`.
- 데이터는 `assets/data/partners-map.json` 한 파일만 고칩니다.
  - **모집 중 도시**(`status: "recruiting"`): 연한 점. 클릭 시 `점주 모집 중` / `주소 파트너 확정 시 공개` / `상태 파트너 모집 중` + `[이 도시 파트너 지원]` 버튼 → `/partner/?city=도시&country=국가`.
  - **확정 총판**(`status: "confirmed"`): 진한 초록 점(펄스). 클릭 시 `점주 홍**` / `주소 ...` / `상태 운영 중`. 확정 시 해당 항목의 `status`를 `confirmed`로 바꾸고 `owner_masked`(예: `홍**`)·`address`·`address_en`·`note`를 채웁니다. 새 도시는 객체 1개를 `points`에 추가하면 지도에 바로 반영됩니다.
  - **원칙**: 파트너 본인 동의 없이 실명·상세 주소를 입력하지 않습니다(점주는 성 1자 + `**` 가림, 주소는 동의한 범위만). 확정 전에는 가짜 점주·주소를 넣지 않습니다. 커뮤니티·유학 관련 비공개 노하우 문구는 쓰지 않습니다(기존 커밋 `46d5349` 규칙).
- `/partner/?city=&country=`로 들어오면 파트너 페이지가 `거주 국가·도시` 칸을 미리 채우고 신청 섹션(`#apply`)으로 이동합니다(폼 항목·구조는 변경 없음).
- 향후 확정 총판이 생기면 공개 동의(점주 이름 가림·주소 공개 범위)를 받는 체크박스를 파트너 신청 폼에 추가하는 것이 다음 단계입니다.

## 검색 등록 (SEO · GEO)

- `index.html` head 에 meta description, canonical, Open Graph, Twitter 카드, JSON-LD
  (`Organization` · `WebSite` · `Service` · `FAQPage`) 포함.
- `robots.txt` (네이버 Yeti · AI 크롤러 허용), `sitemap.xml`, `llms.txt` 포함.
- 도메인 연결 후 Google Search Console · 네이버 서치어드바이저 · Bing Webmaster 에 등록합니다.

## 도메인 연결 (ordermate.io.kr) — 2026-12-19 완료

1. 저장소 루트 `CNAME` 파일: `ordermate.io.kr`
2. 가비아 DNS 레코드 (저장 완료: 2026-12-19 19:57)
   - `A` 레코드: `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` 레코드: `www` → `ecoceo32-coder.github.io.`
3. GitHub Pages: Custom domain `ordermate.io.kr`, Enforce HTTPS
4. URL 일괄 교체 완료 (`https://ecoceo32-coder.github.io/ordermate/` → `https://ordermate.io.kr/`)
   - `index.html` (canonical, og:url, og:image, twitter:image, JSON-LD), `privacy/index.html`
   - `sitemap.xml`, `robots.txt`, `llms.txt`
5. 검색 등록: Google Search Console(HTML 파일 소유확인) · Bing Webmaster(XML 인증) · 네이버 서치어드바이저
   - 소유확인 파일: `google71d4176460fa91ba.html`, `BingSiteAuth.xml`

## 이메일 포워딩 · 운영사 정보 (2026-12-19)

- 포워딩: Forward Email 무료 플랜 — `info@ordermate.io.kr` → `ecoceo32@gmail.com` (catch-all)
  - 가비아 DNS: `MX @` 10 `mx1.forwardemail.net.`, `MX @` 20 `mx2.forwardemail.net.`, `TXT @` `forward-email=ecoceo32@gmail.com`, `TXT @` `v=spf1 a include:spf.forwardemail.net -all`
- 푸터·개인정보처리방침·llms.txt 운영사 정보: 글로벌씨엔에스 (Global CNS) · 대표 정주필 · 사업자등록번호 211-08-02448 · 통신판매업신고 제 2012-서울서초-1425호 · 서울특별시 서초구 강남대로 365, 1709호 (06621) · info@ordermate.io.kr
- 로고: `assets/img/ordermate-logo-light.png`(헤더), `assets/img/ordermate-logo-dark.png`(푸터), 1052×391
