/* ORDERMATE REFERRAL — ordermate.io.kr/referral/
   - 레퍼럴 코드(s_ / b_) & 공유 링크 발급기 (클라이언트 즉시 동작)
   - data/referrals.json 정적 현황 렌더링 (?code=s_코드 필터 지원, 개인 연락처 비노출)
   - KO / EN 전환 */
(function () {
  "use strict";

  var BASE = "https://ordermate.io.kr";
  var SAMPLE_URL = BASE + "/everytoktok/?lang=ko";
  var DATA_URLS = ["../data/referrals.json", "./data/referrals.json"];
  var LANG_KEY = "om_rf_lang";
  var RECENT_KEY = "om_rf_recent";
  var RECENT_MAX = 8;

  var root = document.documentElement;
  var lang = "ko";

  var TEXT = {
    ko: {
      emptyCode: "s_—",
      copied: "복사했습니다.",
      copyLinkDone: "전용 입점 신청 링크를 복사했습니다.",
      copyShareDone: "카톡 공유 문구를 통째로 복사했습니다. 카톡에 그대로 붙여넣으세요.",
      copyDashDone: "파트너 전용 대시보드 링크를 복사했습니다.",
      copyFail: "복사에 실패했습니다. 링크 칸을 길게 눌러 직접 복사해 주세요.",
      copiedBtn: "복사됨",
      previewEmpty: "영문 이니셜을 입력하면 카톡 공유 문구가 여기에 표시됩니다.",
      recentTitle: "",
      emptyTitle: "등록된 실적 0건 — 첫 추천 접수 시 자동 집계됩니다.",
      emptyDesc: "제조사가 전용 링크(?ref=s_코드)로 입점 신청서를 제출하면 이곳에 자동으로 표시됩니다.",
      emptyFilteredDesc: "{code} 파트너의 첫 추천 접수가 기록되면 이곳에 자동으로 표시됩니다.",
      emptyNoMatch: "검색 조건에 맞는 실적이 없습니다.",
      statusReceived: "접수",
      statusReview: "검토",
      statusOnboarded: "입점 완료",
      sampleTag: "예시",
      none: "—",
      unitWon: "원",
      currencyPrefix: "",
      cols: ["추천 코드", "제조사/브랜드", "상태", "확정 해외 매출", "적용 요율(1~2%)", "예상 로열티", "기준일"]
    },
    en: {
      emptyCode: "s_—",
      copied: "Copied.",
      copyLinkDone: "Copied the dedicated application link.",
      copyShareDone: "Copied the ready-to-paste KakaoTalk message.",
      copyDashDone: "Copied the partner dashboard link.",
      copyFail: "Copy failed. Press and hold the link field to copy it manually.",
      copiedBtn: "Copied",
      previewEmpty: "Type English initials to see the share message here.",
      recentTitle: "",
      emptyTitle: "No records yet — the first referred application will appear here.",
      emptyDesc: "When a manufacturer submits the application form through a dedicated link (?ref=s_code), it appears here automatically.",
      emptyFilteredDesc: "The first referral record for {code} will appear here automatically.",
      emptyNoMatch: "No records match the current filter.",
      statusReceived: "Received",
      statusReview: "In review",
      statusOnboarded: "Onboarded",
      sampleTag: "Sample",
      none: "—",
      unitWon: "",
      currencyPrefix: "KRW ",
      cols: ["Referral code", "Manufacturer / Brand", "Status", "Confirmed overseas sales", "Applied rate (1–2%)", "Estimated royalty", "As of"]
    }
  };

  function T() { return TEXT[lang] || TEXT.ko; }

  /* ---------- language ---------- */
  function readLangFromUrl() {
    try {
      var q = new URLSearchParams(window.location.search).get("lang");
      if (q === "en" || q === "ko") return q;
    } catch (e) {}
    return null;
  }

  function initialLang() {
    var fromUrl = readLangFromUrl();
    if (fromUrl) return fromUrl;
    try {
      var saved = window.localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "ko") return saved;
    } catch (e) {}
    return "ko";
  }

  function applyLang(next, persist) {
    lang = next === "en" ? "en" : "ko";
    root.lang = lang;
    root.setAttribute("data-lang", lang);

    var nodes = document.querySelectorAll("[data-ko]");
    Array.prototype.forEach.call(nodes, function (el) {
      var val = el.getAttribute("data-" + lang);
      if (val != null) el.textContent = val;
    });
    var phs = document.querySelectorAll("[data-ph-ko]");
    Array.prototype.forEach.call(phs, function (el) {
      var val = el.getAttribute("data-ph-" + lang);
      if (val != null) el.setAttribute("placeholder", val);
    });
    var arias = document.querySelectorAll("[data-aria-ko]");
    Array.prototype.forEach.call(arias, function (el) {
      var val = el.getAttribute("data-aria-" + lang);
      if (val != null) el.setAttribute("aria-label", val);
    });
    var metas = document.querySelectorAll("[data-meta-ko]");
    Array.prototype.forEach.call(metas, function (el) {
      var val = el.getAttribute("data-meta-" + lang);
      if (val != null) el.setAttribute("content", val);
    });
    var alts = document.querySelectorAll("[data-alt-ko]");
    Array.prototype.forEach.call(alts, function (el) {
      var val = el.getAttribute("data-alt-" + lang);
      if (val != null) el.setAttribute("alt", val);
    });

    var btns = document.querySelectorAll("[data-rf-lang]");
    Array.prototype.forEach.call(btns, function (btn) {
      var active = btn.getAttribute("data-rf-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (persist) {
      try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      try {
        var url = new URL(window.location.href);
        if (lang === "en") url.searchParams.set("lang", "en");
        else url.searchParams.delete("lang");
        window.history.replaceState(null, "", url.toString());
      } catch (e) {}
    }

    // refresh dynamic regions in the chosen language
    renderIssuer();
    renderDashboard();
    setCopyStatus("");
  }

  /* ---------- referral code helpers ---------- */
  function normalizeBody(raw) {
    var s = String(raw == null ? "" : raw).toLowerCase().trim();
    var m = s.match(/(?:ref|code)=([a-z0-9_]+)/);
    if (m) s = m[1];
    s = s.replace(/^[sb]_/, "");
    s = s.replace(/[^a-z0-9]/g, "").slice(0, 20);
    return s;
  }

  function normalizeCode(raw) {
    var s = String(raw == null ? "" : raw).toLowerCase().trim();
    var prefix = /^b_/.test(s) || /[?&]ref=b_/.test(s) ? "b_" : "s_";
    var body = normalizeBody(raw);
    if (body.length < 2) return "";
    return prefix + body;
  }

  function codePrefix(code) {
    return code.indexOf("b_") === 0 ? "b_" : "s_";
  }

  function buildShare(code) {
    if (codePrefix(code) === "b_") {
      return [
        "OrderMate is a B2B export platform connecting Korean K-beauty manufacturers directly with overseas buyers.",
        "",
        "Sample brand storefront:",
        SAMPLE_URL,
        "",
        "Overseas buyer wholesale inquiry:",
        BASE + "/kbeauty/?ref=" + code
      ].join("\n");
    }
    return [
      "제가 새로 만든 '해외 전용 올리브영 모델' B2B 직수출 플랫폼 오더메이트입니다.",
      "",
      "해외 바이어(살 사람)는 500여 곳 확보해 뒀습니다.",
      "아시는 한국 화장품 제조사·브랜드만 연결해 주세요.",
      "",
      "- 번거로운 일 없음: 제조사가 간단 신청서만 주면 제품 사진·영문/국문 전용 페이지는 저희가 다 만들어 올립니다. (고정비 0원·국내 유통 간섭 없음)",
      "- 간편 동의 포함: 해외 판매·이미지 사용 간편 동의가 신청서에 포함되어 있어 제조사는 신청서만 내면 됩니다.",
      "- 실제 해외 오더가 확정될 때만 진행되고 입점비·월 관리비는 없습니다.",
      "",
      "실제 올라간 샘플 페이지입니다.",
      SAMPLE_URL,
      "",
      "제조사 전달용 입점 신청 링크:",
      BASE + "/kbeauty/?ref=" + code
    ].join("\n");
  }

  /* ---------- issuer elements ---------- */
  var rawInput = document.getElementById("rfRawCode");
  var segS = document.getElementById("rfTypeS");
  var segB = document.getElementById("rfTypeB");
  var typeNote = document.getElementById("rfTypeNote");
  var prefixEl = document.getElementById("rfPrefix");
  var rawErr = document.getElementById("rfRawErr");
  var resultEl = document.getElementById("rfResult");
  var codeEl = document.getElementById("rfCode");
  var linkEl = document.getElementById("rfLink");
  var dashLinkEl = document.getElementById("rfDashLink");
  var previewEl = document.getElementById("rfPreview");
  var copyLinkBtn = document.getElementById("rfCopyLinkBtn");
  var copyShareBtn = document.getElementById("rfCopyShareBtn");
  var copyDashBtn = document.getElementById("rfCopyDashBtn");
  var copyStatusEl = document.getElementById("rfCopyStatus");
  var recentWrap = document.getElementById("rfRecentWrap");
  var recentList = document.getElementById("rfRecentList");

  var issuer = { type: "s", code: "", body: "", invalid: false };

  function currentType() {
    return segB && segB.checked ? "b" : "s";
  }

  function setType(type, syncRadios) {
    issuer.type = type === "b" ? "b" : "s";
    if (syncRadios) {
      if (segS) segS.checked = issuer.type === "s";
      if (segB) segB.checked = issuer.type === "b";
    }
  }

  function copyStatus(text, isError) {
    if (!copyStatusEl) return;
    copyStatusEl.textContent = text || "";
    copyStatusEl.classList.toggle("is-error", !!isError);
  }
  // keep an alias so applyLang can clear it
  function setCopyStatus(text, isError) { copyStatus(text, isError); }

  function renderIssuer() {
    if (!codeEl) return;
    var rawStr = rawInput ? rawInput.value : "";
    var lower = rawStr.toLowerCase().trim();

    // an explicit s_ / b_ prefix typed by the user switches the partner type
    if (/^s_/.test(lower) && issuer.type !== "s") setType("s", true);
    if (/^b_/.test(lower) && issuer.type !== "b") setType("b", true);

    var body = normalizeBody(rawStr);
    var code = body.length >= 2 ? (issuer.type === "b" ? "b_" : "s_") + body : "";
    issuer.body = body;
    issuer.code = code;
    issuer.invalid = rawStr.trim().length > 0 && body.length < 2;

    if (prefixEl) prefixEl.textContent = issuer.type === "b" ? "b_" : "s_";
    if (typeNote) typeNote.hidden = issuer.type !== "b";
    if (rawErr) rawErr.hidden = !issuer.invalid;

    if (resultEl) resultEl.classList.toggle("is-empty", !code);
    codeEl.textContent = code || (issuer.type === "b" ? "b_—" : T().emptyCode);
    if (linkEl) linkEl.value = code ? BASE + "/kbeauty/?ref=" + code : "";
    if (dashLinkEl) dashLinkEl.value = code ? BASE + "/referral/?code=" + code : "";
    if (previewEl) previewEl.textContent = code ? buildShare(code) : T().previewEmpty;

    [copyLinkBtn, copyShareBtn, copyDashBtn].forEach(function (btn) {
      if (btn) btn.disabled = !code;
    });
    if (copyLinkBtn) copyLinkBtn.textContent = copyLinkBtn.getAttribute("data-" + lang) || copyLinkBtn.textContent;
    if (copyShareBtn) copyShareBtn.textContent = copyShareBtn.getAttribute("data-" + lang) || copyShareBtn.textContent;

    renderRecent();
  }

  /* ---------- recent codes (this browser) ---------- */
  function readRecent() {
    try {
      var arr = JSON.parse(window.localStorage.getItem(RECENT_KEY) || "[]");
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (c) { return typeof c === "string" && /^[sb]_[a-z0-9]{2,20}$/.test(c); }).slice(0, RECENT_MAX);
    } catch (e) {
      return [];
    }
  }

  function saveRecent(code) {
    if (!code) return;
    var arr = readRecent().filter(function (c) { return c !== code; });
    arr.unshift(code);
    try { window.localStorage.setItem(RECENT_KEY, JSON.stringify(arr.slice(0, RECENT_MAX))); } catch (e) {}
    renderRecent();
  }

  function renderRecent() {
    if (!recentWrap || !recentList) return;
    var arr = readRecent();
    recentWrap.hidden = arr.length === 0;
    recentList.innerHTML = "";
    arr.forEach(function (code) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "rf-recent__chip";
      b.textContent = code;
      b.addEventListener("click", function () {
        if (!rawInput) return;
        var pref = codePrefix(code);
        setType(pref === "b_" ? "b" : "s", true);
        rawInput.value = code.slice(2);
        renderIssuer();
        rawInput.focus();
      });
      recentList.appendChild(b);
    });
  }

  /* ---------- copy ---------- */
  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      ta.style.top = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function flashButton(btn) {
    if (!btn) return;
    var prev = btn.getAttribute("data-" + lang) || btn.textContent;
    btn.textContent = T().copiedBtn;
    btn.classList.add("is-copied");
    window.setTimeout(function () {
      btn.classList.remove("is-copied");
      btn.textContent = btn.getAttribute("data-" + lang) || prev;
    }, 1400);
  }

  function copyWithFeedback(text, btn, doneKey) {
    if (!text) return;
    function ok() {
      copyStatus(T()[doneKey]);
      flashButton(btn);
      if (issuer.code) saveRecent(issuer.code);
    }
    function fail() {
      copyStatus(T().copyFail, true);
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(ok, function () {
        if (fallbackCopy(text)) ok(); else fail();
      });
    } else if (fallbackCopy(text)) {
      ok();
    } else {
      fail();
    }
  }

  if (rawInput) {
    rawInput.addEventListener("input", function () {
      renderIssuer();
      copyStatus("");
    });
    rawInput.addEventListener("change", function () {
      if (issuer.code) saveRecent(issuer.code);
    });
  }
  function onTypeChange() {
    // 사용자가 입력한 s_ / b_ 접두사는 파트너 구분 전환에 맞춰 정리합니다.
    if (rawInput && /^[sb]_/i.test(rawInput.value.trim())) {
      rawInput.value = rawInput.value.trim().slice(2);
    }
    setType(currentType(), false);
    renderIssuer();
  }
  if (segS) segS.addEventListener("change", onTypeChange);
  if (segB) segB.addEventListener("change", onTypeChange);

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", function () {
      if (!issuer.code) return;
      copyWithFeedback(BASE + "/kbeauty/?ref=" + issuer.code, copyLinkBtn, "copyLinkDone");
    });
  }
  if (copyShareBtn) {
    copyShareBtn.addEventListener("click", function () {
      if (!issuer.code) return;
      copyWithFeedback(buildShare(issuer.code), copyShareBtn, "copyShareDone");
    });
  }
  if (copyDashBtn) {
    copyDashBtn.addEventListener("click", function () {
      if (!issuer.code) return;
      copyWithFeedback(BASE + "/referral/?code=" + issuer.code, copyDashBtn, "copyDashDone");
    });
  }

  var langBtns = document.querySelectorAll("[data-rf-lang]");
  Array.prototype.forEach.call(langBtns, function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-rf-lang"), true);
    });
  });

  /* ---------- dashboard ---------- */
  var searchEl = document.getElementById("rfSearch");
  var statusEl = document.getElementById("rfStatus");
  var bannerEl = document.getElementById("rfCodeBanner");
  var bannerCodeEl = document.getElementById("rfCodeBannerCode");
  var resetFilterEl = document.getElementById("rfResetFilter");
  var rowsEl = document.getElementById("rfRows");
  var dashErrorEl = document.getElementById("rfDashError");
  var updatedEl = document.getElementById("rfUpdated");
  var sampleBadgeEl = document.getElementById("rfSampleBadge");
  var kpiPartners = document.getElementById("kpiPartners");
  var kpiReferrals = document.getElementById("kpiReferrals");
  var kpiOnboarded = document.getElementById("kpiOnboarded");
  var kpiRoyalty = document.getElementById("kpiRoyalty");

  var DATA = null;
  var loadFailed = false;
  var dash = { exact: "", text: "", status: "all" };

  function toNumber(v) {
    if (v === null || v === undefined || v === "") return null;
    if (typeof v === "number") return isFinite(v) ? v : null;
    var n = parseFloat(String(v).replace(/[^0-9.\-]/g, ""));
    return isFinite(n) ? n : null;
  }

  function statusKey(raw) {
    var s = String(raw == null ? "" : raw).trim().toLowerCase();
    if (!s) return "received";
    if (s === "접수" || s === "received" || s === "applied" || s === "new") return "received";
    if (s === "검토" || s === "검토중" || s === "검토 중" || s === "review" || s === "in_review" || s === "in review") return "review";
    if (s === "입점 완료" || s === "입점완료" || s === "onboarded" || s === "done" || s === "completed") return "onboarded";
    return "";
  }

  function statusLabel(raw) {
    var k = statusKey(raw);
    if (k === "received") return T().statusReceived;
    if (k === "review") return T().statusReview;
    if (k === "onboarded") return T().statusOnboarded;
    return String(raw || T().none);
  }

  function fmtNumber(n) {
    return Math.round(n).toLocaleString(lang === "en" ? "en-US" : "ko-KR");
  }

  function fmtMoney(n) {
    if (n === null || n === undefined) return T().none;
    return T().currencyPrefix + fmtNumber(n) + T().unitWon;
  }

  function fmtRate(n) {
    if (n === null || n === undefined) return T().none;
    var v = Math.round(n * 100) / 100;
    return String(v) + "%";
  }

  function getReferrals() {
    if (!DATA || !Array.isArray(DATA.referrals)) return [];
    return DATA.referrals.filter(function (r) { return r && typeof r === "object"; });
  }

  function getPartnerCodes() {
    var codes = {};
    if (DATA && Array.isArray(DATA.partners)) {
      DATA.partners.forEach(function (p) {
        var c = typeof p === "string" ? p : (p && p.code);
        c = String(c || "").trim().toLowerCase();
        if (/^[sb]_[a-z0-9]{2,20}$/.test(c)) codes[c] = true;
      });
    }
    getReferrals().forEach(function (r) {
      var c = String(r.code || "").trim().toLowerCase();
      if (/^[sb]_[a-z0-9]{2,20}$/.test(c)) codes[c] = true;
    });
    return Object.keys(codes);
  }

  function rowRoyalty(r) {
    var explicit = toNumber(r.royalty_krw);
    if (explicit !== null) return explicit;
    var sales = toNumber(r.confirmed_sales_krw);
    var rate = toNumber(r.rate_pct);
    if (sales === null || rate === null) return null;
    return Math.round(sales * rate / 100);
  }

  function inScope(r) {
    var code = String(r.code || "").trim().toLowerCase();
    if (dash.exact) return code === dash.exact;
    if (dash.text) {
      var hay = [r.code, r.company, r.brand].join(" ").toLowerCase();
      return hay.indexOf(dash.text) !== -1;
    }
    return true;
  }

  function renderDashboard() {
    if (!rowsEl) return;

    if (dashErrorEl) dashErrorEl.hidden = !loadFailed;
    if (updatedEl) updatedEl.textContent = (DATA && DATA.updated_at) ? String(DATA.updated_at) : T().none;

    if (!DATA) {
      if (loadFailed) {
        if (kpiPartners) kpiPartners.textContent = T().none;
        if (kpiReferrals) kpiReferrals.textContent = T().none;
        if (kpiOnboarded) kpiOnboarded.textContent = T().none;
        if (kpiRoyalty) kpiRoyalty.textContent = T().none;
        rowsEl.innerHTML = "";
      }
      return;
    }

    var all = getReferrals();
    var scope = all.filter(inScope);
    var scopeReal = scope.filter(function (r) { return r.sample !== true; });
    var hasSample = scope.some(function (r) { return r.sample === true; });
    if (sampleBadgeEl) sampleBadgeEl.hidden = !hasSample;

    // KPIs: filtered by code/search scope (all statuses), sample rows excluded
    var partnerCodes = getPartnerCodes().filter(function (c) {
      if (dash.exact) return c === dash.exact;
      if (dash.text) return c.indexOf(dash.text) !== -1;
      return true;
    });
    var onboarded = 0;
    var royaltySum = 0;
    var royaltyAny = false;
    scopeReal.forEach(function (r) {
      if (statusKey(r.status) === "onboarded") onboarded++;
      var rv = rowRoyalty(r);
      if (rv !== null) { royaltySum += rv; royaltyAny = true; }
    });
    if (kpiPartners) kpiPartners.textContent = fmtNumber(partnerCodes.length);
    if (kpiReferrals) kpiReferrals.textContent = fmtNumber(scopeReal.length);
    if (kpiOnboarded) kpiOnboarded.textContent = fmtNumber(onboarded);
    if (kpiRoyalty) kpiRoyalty.textContent = royaltyAny ? fmtMoney(royaltySum) : fmtMoney(0);

    // table rows: apply status filter on top of scope
    var rows = scope.filter(function (r) {
      if (dash.status === "all") return true;
      return statusKey(r.status) === dash.status;
    });

    rowsEl.innerHTML = "";
    if (!rows.length) {
      var tr = document.createElement("tr");
      var td = document.createElement("td");
      td.colSpan = 7;
      td.className = "rf-empty-cell";
      var box = document.createElement("div");
      box.className = "rf-empty";
      var tEl = document.createElement("p");
      tEl.className = "rf-empty__t";
      var dEl = document.createElement("p");
      dEl.className = "rf-empty__d";
      if (dash.status !== "all" && scope.length > 0) {
        tEl.textContent = T().emptyNoMatch;
        dEl.textContent = T().emptyDesc;
      } else if (dash.exact) {
        tEl.textContent = T().emptyTitle;
        dEl.textContent = T().emptyFilteredDesc.replace("{code}", dash.exact);
      } else {
        tEl.textContent = T().emptyTitle;
        dEl.textContent = T().emptyDesc;
      }
      box.appendChild(tEl);
      box.appendChild(dEl);
      td.appendChild(box);
      tr.appendChild(td);
      rowsEl.appendChild(tr);
      return;
    }

    var cols = T().cols;
    function cell(label, value, extraClass) {
      var td = document.createElement("td");
      if (extraClass) td.className = extraClass;
      td.setAttribute("data-label", label);
      td.textContent = value;
      return td;
    }

    rows.forEach(function (r) {
      var tr = document.createElement("tr");

      // code
      var tdCode = document.createElement("td");
      tdCode.setAttribute("data-label", cols[0]);
      var codeSpan = document.createElement("span");
      codeSpan.className = "rf-code";
      codeSpan.textContent = String(r.code || T().none).toLowerCase();
      tdCode.appendChild(codeSpan);
      if (r.sample === true) {
        var tag = document.createElement("span");
        tag.className = "rf-sample-tag";
        tag.textContent = T().sampleTag;
        tdCode.appendChild(tag);
      }
      tr.appendChild(tdCode);

      // company / brand
      var tdCo = document.createElement("td");
      tdCo.setAttribute("data-label", cols[1]);
      var co = document.createElement("span");
      co.className = "rf-co";
      co.textContent = String(r.company || r.brand || T().none);
      tdCo.appendChild(co);
      if (r.brand && r.company && String(r.brand) !== String(r.company)) {
        var br = document.createElement("span");
        br.className = "rf-co__brand";
        br.textContent = String(r.brand);
        tdCo.appendChild(br);
      }
      tr.appendChild(tdCo);

      // status
      var tdSt = document.createElement("td");
      tdSt.setAttribute("data-label", cols[2]);
      var badge = document.createElement("span");
      var sk = statusKey(r.status);
      badge.className = "rf-status" + (sk === "review" ? " rf-status--review" : sk === "onboarded" ? " rf-status--onboarded" : "");
      badge.textContent = statusLabel(r.status);
      tdSt.appendChild(badge);
      tr.appendChild(tdSt);

      // sales / rate / royalty / date
      tr.appendChild(cell(cols[3], fmtMoney(toNumber(r.confirmed_sales_krw)), "num"));
      tr.appendChild(cell(cols[4], fmtRate(toNumber(r.rate_pct)), "num"));
      tr.appendChild(cell(cols[5], fmtMoney(rowRoyalty(r)), "num"));
      tr.appendChild(cell(cols[6], String(r.as_of || (DATA && DATA.updated_at) || T().none), ""));

      rowsEl.appendChild(tr);
    });
  }

  function setBanner() {
    if (!bannerEl) return;
    if (dash.exact) {
      bannerEl.hidden = false;
      if (bannerCodeEl) bannerCodeEl.textContent = dash.exact;
    } else {
      bannerEl.hidden = true;
    }
  }

  function captureCodeFromUrl() {
    try {
      var q = new URLSearchParams(window.location.search).get("code");
      if (!q) return;
      var c = normalizeCode(q);
      if (!c) return;
      dash.exact = c;
      dash.text = "";
      if (searchEl) searchEl.value = c;
      setBanner();
      // partner-specific views are not indexed
      var meta = document.createElement("meta");
      meta.name = "robots";
      meta.content = "noindex,follow";
      document.head.appendChild(meta);
    } catch (e) {}
  }

  if (searchEl) {
    searchEl.addEventListener("input", function () {
      var v = searchEl.value.trim().toLowerCase();
      if (dash.exact && v === dash.exact) return;
      dash.exact = "";
      dash.text = v;
      setBanner();
      renderDashboard();
    });
  }
  if (statusEl) {
    statusEl.addEventListener("change", function () {
      dash.status = statusEl.value || "all";
      renderDashboard();
    });
  }
  if (resetFilterEl) {
    resetFilterEl.addEventListener("click", function (e) {
      e.preventDefault();
      dash.exact = "";
      dash.text = "";
      if (searchEl) searchEl.value = "";
      if (statusEl) { statusEl.value = "all"; dash.status = "all"; }
      setBanner();
      try {
        var url = new URL(window.location.href);
        url.searchParams.delete("code");
        window.history.replaceState(null, "", url.toString());
      } catch (err) {}
      renderDashboard();
    });
  }

  function loadData() {
    var idx = 0;
    function attempt() {
      if (idx >= DATA_URLS.length) {
        loadFailed = true;
        renderDashboard();
        return;
      }
      var url = DATA_URLS[idx++];
      fetch(url, { cache: "no-store" })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (json) {
          DATA = (json && typeof json === "object") ? json : {};
          loadFailed = false;
          renderDashboard();
        })
        .catch(function () { attempt(); });
    }
    attempt();
  }

  /* ---------- init ---------- */
  if (root) {
    applyLang(initialLang(), false);
  }
  if (rawInput) renderIssuer();
  captureCodeFromUrl();
  loadData();

  window.addEventListener("popstate", function () {
    var fromUrl = readLangFromUrl();
    applyLang(fromUrl || "ko", false);
  });
})();
