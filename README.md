# 오더메이트 (ORDERMATE) 공식 홈페이지

**산업 B2B 해외 수출·RFQ 매칭 플랫폼 오더메이트(ORDERMATE)** 의 공식 홈페이지입니다.
(Global CNS 패밀리 / 운영: 글로벌씨엔에스)

> **2026-12-25 산업군 B2B 전면 리뉴얼** — K-뷰티 사업은 세이지랩(`https://sagelab.kr/`)으로 분리되었습니다.
> - `index.html` — 산업 B2B 랜딩 전면 리뉴얼 (3대 산업군: 금형·핫러너·사출 / 정밀가공·판금 / 산업용 장비·소재·3D프린팅, KO/EN 전환)
> - `factory/index.html` — 국내 제조사·공장용 **1장 영문·일문 캐파·스펙·납기 시트 접수폼**
> - `rfq/index.html` — 해외 바이어용 **RFQ(견적 요청) 매칭 폼** (영어 기본, 한국어 전환)
> - `kbeauty/`, `everytoktok/`, `dearyoucosmetic/` — 세이지랩(`https://sagelab.kr/`) 이동 안내(meta refresh + 링크) 페이지
> - `blog/index.html` — 산업 수출 실무 글 7편 중심으로 개편, K-뷰티·K-푸드·K-패션 글 12편은 아카이브(파일 유지, 404 방지)
> - `assets/css/industrial.css`, `assets/js/industrial.js` — 리뉴얼 스타일·인터랙션(KO/EN 전환, 폼 접수)
> - `assets/img/industry/` — 자연광 산업 현장 이미지 6종 + OG 이미지(`og-ordermate-industrial.png`)
> - 롤백 태그: `backup-before-industrial-renewal-20261225`
>
> **2026-12-26 Japan Sourcing 페이지(`/japan/`) 추가**
> - `japan/index.html` — 일본 중소·중견 전문 메이커(마치코바) 정밀 부품 소싱 랜딩 (일본어 기본, 日本語 | 한국어 | EN 전환, Noto Sans JP 로컬 폰트, 6대 품목, 원스톱 패키지, 4단계 절차, 소싱 의뢰 폼)
> - 폼: 공용 Google Apps Script `homepage-intake` (`site: ordermate`, `form: 일본 정밀 부품 소싱 의뢰 (Japan Sourcing)`, `source: japan-sourcing`) → `홈페이지_통합_접수_DB`
> - 상단 내비게이션(메인·하위 페이지 26개)에 `Japan Sourcing` 링크 추가. 9개 항목 대응 위해 `industrial.css` 내비 간격·브레이크포인트 조정(1020px 이하 햄버거)
> - `sitemap.xml`에 `https://ordermate.io.kr/japan/` 추가
>
> 아래 표는 2026-12-19 초기 구축 당시의 기록입니다.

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
| `partner/index.html` | OrderMate Partner — 해외 현지 커뮤니티 운영자·셀러·리셀러 대상 K-뷰티·K-푸드 현지 지역 총판·공동구매 리더 프로그램 페이지 (신청 폼 포함)
| `referral/index.html` | 제조사 소개 파트너 레퍼럴 코드 발급기 + 실적 대시보드 — `?ref=s_코드` 링크·`안내 멘트+링크 복사`(본인 코드가 박힌 카톡용 안내 멘트 통째로 복사, 미리보기 박스, KO/EN) 즉시 생성, `data/referrals.json` 기반 KPI·실적 표(``?code=s_코드`` 파트너 전용 보기 — 발급기도 같은 코드로 자동 채움), KO/EN 전환 |
| `assets/css/referral.css` | 레퍼럴 페이지 스타일 (주간 에디토리얼 token 공유) |
| `assets/js/referral.js` | 레퍼럴 코드 정규화·링크/안내 멘트(`buildGuideMessage`) 생성·복사, 대시보드 렌더링·필터, KO/EN 전환 |
| `data/referrals.json` | 레퍼럴 실적 정적 현황 데이터(대표 관리용, 초기 0건·개인 연락처 비노출, 필드 설명 `_howto`) |
| `assets/css/partner.css` | 파트너 페이지 스타일 (주간 에디토리얼 token 공유) |
| `assets/css/network.css` | `#global-network` 글로벌 바이어·총판 네트워크 스타일 — 팩트 카드 4장(`.bnet-grid`) · 세계 지도 카드(`.gn-mapcard`, Leaflet 커스텀 핀·클러스터·팝업) · 하단 안내(`.bnet-foot`) |
| `assets/js/network-map.js` | `#global-network` 세계 지도 스크립트 — `assets/data/global-network.json`의 국가별 보유 DB 건수로 원형 마커(크기∝√건수, 급성장 6개국 오렌지 · 그 외 네이비), 겹치는 원은 클러스터(클릭 시 확대), 국가 클릭 시 팝업(국기·건수·대표 품목), `/kbeauty/` KO/EN 전환 연동 |
| `assets/data/global-network.json` | 국가별 집계 데이터 27개국 · 506곳 (2026-12-20 기준, 6개 바이어·총판 DB 통합·중복 0, 개인정보·연락처 미포함) |
| `assets/img/flags/*.png` | 팝업용 국가 국기 이미지 27개국 (flagcdn w80, 이모지 0건) |
| `assets/vendor/leaflet/` | Leaflet 1.9.4 자체 호스팅 (지도 타일은 Esri World Light Gray Canvas — 키 없음) |
| `assets/js/partner.js` | 파트너 신청 폼 제출·성공 화면 (공용 Apps Script `homepage-intake` 전송) |
| `everytoktok/index.html` | 에브리톡톡 × 아토리셋 브랜드 스토어프론트 — (주)드림인 공식 이미지·수출 조건(SKU 3종·카톤 스펙·MOQ 500개·결제 후 7일·FOB Korea·수출 제외 국가 없음) 기반 해외 B2B 페이지. EN 기본 / KO 전환(`?lang=ko`), RFQ 폼 포함. 단가·한국 소비자가 비공개(RFQ). 유통기한: 제조일로부터 36개월 · 헤어토닉 120ml·200ml 2029-09-20까지 · 아토리셋 스킨워시 60g 2028-01-14까지 · 수출 인증서·관련 서류는 RFQ 시 안내 |
| `assets/css/everytoktok.css` | 브랜드 스토어프론트 스타일 (kbeauty.css 공용 컴포넌트 재사용 + 제품 카드·스펙 표·브랜드 카드) |
| `assets/js/everytoktok.js` | EN/KO 전환, 제품 이미지 갤러리, "Add this SKU to RFQ" 자동 선택, RFQ 폼 제출(intake.js 공용 전송) |
| `assets/img/everytoktok/` | 에브리톡톡·아토리셋 공식 이미지(드림인 제공 가격표 첨부 + 공식몰 대표컷, 사용 동의 완료) webp/jpg 및 OG 이미지 |
| `dearyoucosmetic/index.html` | 디얼유코스메틱((주)디얼유코스메틱 · 대표 김재원) 브랜드 스토어프론트 — 투포라(Tofóla)·루미네라(LUMINERA)·힐리스 엑소우라(HEALYS EXOURA) 5개 SKU(미스트 세트·리필, 보루시카 EX 메모리 크림, 이브닝 글로우 크림, 시카좀 앰플). EN 기본 / KO 전환(`?lang=ko`), RFQ 폼 포함. 단가는 Upon RFQ, MOQ·리드타임·카톤·CBM·유통기한은 Confirmed upon RFQ. 인증은 입점 신청서 기재 ISO 22716 · OTC |
| `assets/css/dearyoucosmetic.css` | 디얼유코스메틱 스토어프론트 스타일 (everytoktok.css 공용 컴포넌트 재사용 + 브랜드 태그·제조사 카드·기술 카드) |
| `assets/js/dearyoucosmetic.js` | EN/KO 전환, 제품 이미지 갤러리, "Add this SKU to RFQ" 자동 선택, RFQ 폼 제출(intake.js 공용 전송) |
| `assets/img/dearyoucosmetic/` | 디얼유코스메틱 공식 홈페이지(dearyoucosmetic.com) 제품 이미지 webp/jpg 및 OG 이미지 |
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
- `everytoktok/index.html` RFQ 폼: `site: ordermate`, `form: 에브리톡톡 브랜드 도매 문의 (RFQ)` (회사명·담당자명·업무 이메일·국가·채널·관심 SKU·수량·희망 단가·상세·동의). 동일 웹앱·시트로 전송됩니다.
- `dearyoucosmetic/index.html` RFQ 폼: `site: ordermate`, `form: 디얼유코스메틱 브랜드 도매 문의 (RFQ)` (회사명·담당자명·업무 이메일·국가·채널·관심 SKU·수량·희망 단가·상세·동의). 동일 웹앱·시트로 전송됩니다.
- `kbeauty/index.html` 국내 브랜드·제조사 입점 신청 폼: 공식 홈페이지·제품 페이지(스토어프론트 미러링 기준 URL) · 희망 FOB 공급 할인율 · [필수] 해외 판매·이미지 사용 간편 동의(비독점·언제든 서면 중단 가능) 항목 포함. 제출 시 `미러링 동의: 예(YYYY-MM-DD)` · `희망 할인율` 필드가 함께 전송됩니다.
- `kbeauty/index.html` 추천인 추적: URL `?ref=s_코드`(또는 `b_코드`)로 들어오면 브랜드·제조사 입점 신청 폼을 먼저 열고 `추천인 코드: s_코드` 배지·읽기 전용 값을 표시합니다. 제출 페이로드 `fields`에 `추천인 코드: s_코드`가 자동 포함됩니다(코드 없으면 빈 값 — 페이로드에서 생략). 같은 브라우저에서 최대 90일간 `localStorage`에 유지되며, `s_` 코드로 들어오면 입점 신청서 탭을 자동으로 엽니다.

### 확인 메일 (발신: 오더메이트 운영 관리자 계정)

제목: `[오더메이트] 무료 입점·판로 심사 신청 접수 확인`
본문: 대기번호, 심사 절차 4단계, 준비 팁.

## 글로벌 바이어·총판 네트워크 (#global-network, 2026-12-22)

- 2026-12-22 저녁, `확정 총판 0개 도시`·`파트너 모집 중 28개 도시` 지도를 **걷어내고** 공개 출처로 직접 구축한 팩트 기반 섹션으로 교체했습니다(사용자 지시: "마이크로 총판 준비중이라고 하면 안 될 것 같아. 준비중 없애는 것이 좋겠다").
- 배치: 메인 `/#global-network` (히어로 지표 아래·3대 지원 대상 위) · `/kbeauty/#global-network` (두 트랙 소싱 아래·쇼룸 위, KO/EN 전환 연동). 메인 상단 내비·푸터에 `글로벌 네트워크` / `글로벌 바이어 네트워크` 링크.
- 팩트 카드 4장 (기준일 2026-12-20, 공개 출처 직접 구축 DB):
  - 글로벌 바이어·총판 DB **452곳+** (해외 바이어·총판·대리점 누적)
  - 해외 총판·대리점 **113곳** — K-뷰티 29 · K-패션 25 · K-푸드 30 · 산업기계 29
  - K-뷰티 급성장 6개국 도매·총판 **54곳** — 폴란드 · UAE · 프랑스 · 영국 · 네덜란드 · 미국
  - 「2027 K-뷰티 & 윈터 웰니스 페스티벌」 초청 바이어 **99곳** (13개국)
- 삭제한 지도 자산: `assets/data/partners-map.json`, `assets/css/network-map.css` (기존 모집 도시용 지도). `assets/vendor/leaflet/`는 2026-12-22 밤 세계 지도 복원과 함께 다시 추가했습니다.
- **2026-12-22 21:51 지도 복원(사용자 피드백 "지도가 없어짐" · "예쁘게 해주세요")**: 4장 팩트 카드 바로 아래에 `assets/data/global-network.json` 기반 세계 지도를 다시 넣었습니다.
  - 데이터: 6개 DB(`급성장 6개국` · `페스티벌 13개국` · `시드 1차` · `해외총판대리점 K-뷰티·K-패션` · `해외총판대리점 K-푸드·산업기계` · `고수익 타깃 3차`)를 국가별로 집계 — 27개국 · 506곳, 데이터셋 간 중복 0, 개인정보·이메일·전화번호 0건. `UAE`는 `아랍에미리트`로 합산, `태국·말레이시아(법인 홍콩)` 1건은 태국으로 집계. 실제 보유 0건인 국가(중국·호주 등)는 핀 없음.
  - 디자인: 밝은 주간 톤의 Esri World Light Gray Canvas 타일 + 숫자가 보이는 원형 마커(지름 ∝ √건수, 24~52px · 흰 테두리+드롭섀도), 급성장 6개국(미국·아랍에미리트·폴란드·영국·프랑스·네덜란드)은 오렌지(`#E86723`), 그 외는 딥 네이비(`#10233D`). 겹치는 원은 `N개국` 클러스터로 묶고 클릭 시 확대(최대 4.5).
  - 팝업: 국기(자체 호스팅 PNG) · 국가명(KO/EN) · 굵은 건수(`67곳`/`67 records`) · 대표 품목 태그(건수 포함, 상위 4개+`+N`, 전체는 툴팁) · 개인정보 비공개 안내 · CTA(홈 `#apply` / K-뷰티 `#buyer-form`).
  - 모바일(≤520px): 세계 지도 클러스터 뷰(라벨은 확대 시 표시), 팝업 컴팩트 스타일로 지도 안에 전체 표시. /kbeauty/ EN 전환 시 범례·요약·마커명·팝업·zoom 버튼 라벨까지 전환.
  - 금지 문구 0건: `확정 총판 0개 도시`·`파트너 모집 중 28개 도시`·`마이크로 총판`·`준비중` (화면 문구).
- `partner/index.html`의 신청 폼 `data-form-name`은 접수 시트·관리자 알림 메일 제목·자동 회신 감시(`✉️-오더메이트-파트너-총판-공구-리더-신청-자동-회신`)와 연동되는 내부 식별자라서 `K-뷰티·K-푸드 현지 마이크로 총판·공구 리더 신청` 값을 **유지**했습니다(화면 문구는 모두 `지역 총판`으로 정리). 이 값을 바꾸면 같은 시트·알림 감시 쪽도 함께 바꿔야 합니다.
- `/partner/?city=&country=`로 들어오면 파트너 페이지가 `거주 국가·도시` 칸을 미리 채우고 신청 섹션(`#apply`)으로 이동합니다(폼 항목·구조는 변경 없음).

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
- 로고(Global CNS 패밀리 CI `CNS | ORDER MATE`): `assets/img/cns_order_mate_light.png`(헤더·라이트 배경, 1135×322), `assets/img/cns_order_mate_dark.png`(푸터·다크 배경, 1137×322), 투명 PNG — CNS↔구분선↔ORDER MATE 간격 각 26px(2027-01-01 축소)
