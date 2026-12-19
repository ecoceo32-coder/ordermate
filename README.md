# 오더메이트 (ORDERMATE) 공식 홈페이지

B2B 판로 개척 · 오더 성사 플랫폼 **오더메이트(ORDERMATE)** 의 공식 랜딩 페이지입니다.
(엑스포메이트 패밀리 브랜드 / 운영: 글로벌씨엔에스 · 주식회사 ABB)

- 라이브(현재): https://ecoceo32-coder.github.io/ordermate/
- 예정 도메인: https://ordermate.io.kr/ (도메인 구매 후 연결)

## 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 메인 랜딩 (히어로 · 3대 지원 대상 · 이달의 오더 현황판 · 운영 프로세스 · 신뢰의 원칙 · FAQ · 무료 입점·판로 심사 신청 폼) |
| `assets/css/style.css` | 전체 스타일 (딥 네이비 / 로열 블루 / 쿨 그레이 / 골드 포인트, 반응형) |
| `assets/js/intake.js` | 공용 Google Apps Script 접수 웹앱(`homepage-intake`) 전송 헬퍼 |
| `assets/js/site.js` | 모바일 메뉴, 현황판 필터, 문의하기 모달, FAQ 아코디언, 신청 폼 제출·대기번호 표시 |
| `assets/hero-global-trade.png` | 히어로 배경 이미지 |
| `assets/b2b-meeting.png` | 신뢰의 원칙 섹션 이미지 |
| `assets/global-logistics.png` | 운영 프로세스 섹션 이미지 |
| `assets/img/og-ordermate.png` | Open Graph 대표 이미지 (1200x630) |
| `assets/img/favicon.svg`, `apple-touch-icon.png` | 파비콘 |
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

### 확인 메일 (발신: 오더메이트 운영 관리자 계정)

제목: `[오더메이트] 무료 입점·판로 심사 신청 접수 확인`
본문: 대기번호, 심사 절차 4단계, 준비 팁.

## 검색 등록 (SEO · GEO)

- `index.html` head 에 meta description, canonical, Open Graph, Twitter 카드, JSON-LD
  (`Organization` · `WebSite` · `Service` · `FAQPage`) 포함.
- `robots.txt` (네이버 Yeti · AI 크롤러 허용), `sitemap.xml`, `llms.txt` 포함.
- 도메인 연결 후 Google Search Console · 네이버 서치어드바이저 · Bing Webmaster 에 등록합니다.

## 도메인 연결 (ordermate.io.kr)

1. 저장소 루트에 `CNAME` 파일 추가: 내용 `ordermate.io.kr`
2. DNS 레코드
   - `A` 레코드: `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` 레코드: `www` → `ecoceo32-coder.github.io`
3. GitHub 저장소 Settings → Pages → Custom domain 에 `ordermate.io.kr` 입력 후 Enforce HTTPS 체크
4. 아래 파일의 URL 을 `https://ecoceo32-coder.github.io/ordermate/` → `https://ordermate.io.kr/` 로 일괄 교체
   - `index.html` (canonical, og:url, og:image, twitter:image, JSON-LD)
   - `privacy/index.html`
   - `sitemap.xml`, `robots.txt`, `llms.txt`
5. Google Search Console · 네이버 서치어드바이저 · Bing 에 `ordermate.io.kr` 등록 및 사이트맵 제출
