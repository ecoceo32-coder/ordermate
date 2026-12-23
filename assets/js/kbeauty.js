/* ORDERMATE K-BEAUTY B2B — language switch, showroom filter, sample inquiry, dual forms */
(function () {
  "use strict";

  var STORAGE_KEY = "om_kb_lang";
  var root = document.documentElement;
  var lang = "ko";

  /* ---------- referral code capture (?ref=s_코드) ---------- */
  var REF_KEY_SESSION = "om_ref_code";
  var REF_KEY_LOCAL = "om_ref_code_v1";
  var REF_TTL_MS = 90 * 24 * 60 * 60 * 1000;
  var referralCode = "";

  function normalizeRef(raw) {
    var s = String(raw == null ? "" : raw).toLowerCase().trim();
    var prefix = "s_";
    if (s.indexOf("s_") === 0) {
      prefix = "s_";
      s = s.slice(2);
    } else if (s.indexOf("b_") === 0) {
      prefix = "b_";
      s = s.slice(2);
    }
    s = s.replace(/[^a-z0-9]/g, "").slice(0, 20);
    if (s.length < 2) return "";
    return prefix + s;
  }

  function readStoredRef() {
    var stores = [];
    try { stores.push(window.sessionStorage.getItem(REF_KEY_SESSION)); } catch (e) {}
    try { stores.push(window.localStorage.getItem(REF_KEY_LOCAL)); } catch (e) {}
    for (var i = 0; i < stores.length; i++) {
      var raw = stores[i];
      if (!raw) continue;
      try {
        var obj = JSON.parse(raw);
        if (obj && obj.code && obj.at && (Date.now() - obj.at) < REF_TTL_MS) {
          var stored = normalizeRef(obj.code);
          if (stored && stored === obj.code) return stored;
        }
      } catch (e) {}
    }
    return "";
  }

  function captureReferral() {
    var code = "";
    try {
      var q = new URLSearchParams(window.location.search).get("ref");
      if (q) {
        code = normalizeRef(q);
        if (code) {
          var payload = JSON.stringify({ code: code, at: Date.now() });
          try { window.sessionStorage.setItem(REF_KEY_SESSION, payload); } catch (e) {}
          try { window.localStorage.setItem(REF_KEY_LOCAL, payload); } catch (e) {}
        }
      }
    } catch (e) {}
    if (!code) code = readStoredRef();
    return code;
  }

  function applyReferralFields() {
    var badges = document.querySelectorAll("[data-ref-badge]");
    Array.prototype.forEach.call(badges, function (box) {
      box.hidden = !referralCode;
    });
    var codes = document.querySelectorAll("[data-ref-code]");
    Array.prototype.forEach.call(codes, function (el) {
      el.textContent = referralCode;
    });
    var inputs = document.querySelectorAll('input[name="referral_code"]');
    Array.prototype.forEach.call(inputs, function (el) {
      el.value = referralCode || "";
    });
  }

  var COUNT_LABEL = {
    ko: {
      all: "전체", skincare: "스킨케어", mask: "마스크·토너패드", sun: "선케어",
      makeup: "메이크업·색조", derma: "더마·바디", wellness: "웰니스"
    },
    en: {
      all: "All", skincare: "Skincare", mask: "Mask & Toner Pad", sun: "Sun Care",
      makeup: "Makeup & Color", derma: "Derma & Body", wellness: "Wellness"
    }
  };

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
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "ko") return saved;
    } catch (e) {}
    return "ko";
  }

  function updateDynamicTexts() {
    // refresh showroom count with the active language
    updateCount();
    // refresh nav toggle aria-label
    var navToggle = document.getElementById("navToggle");
    if (navToggle) {
      var open = document.body.classList.contains("nav-open");
      navToggle.setAttribute("aria-label",
        lang === "en" ? (open ? "Close menu" : "Open menu") : (open ? "메뉴 닫기" : "메뉴 열기"));
    }
    // clear transient form status messages so they don't stay in the old language
    var statuses = document.querySelectorAll(".form-status");
    Array.prototype.forEach.call(statuses, function (el) {
      if (!el.getAttribute("data-keep")) {
        el.textContent = "";
        el.classList.remove("is-error");
      }
    });
  }

  function applyLang(next, persist) {
    lang = next === "en" ? "en" : "ko";
    root.lang = lang === "en" ? "en" : "ko";
    root.setAttribute("data-lang", lang);

    // plain text nodes
    var nodes = document.querySelectorAll("[data-ko]");
    Array.prototype.forEach.call(nodes, function (el) {
      var val = el.getAttribute("data-" + lang);
      if (val == null) return;
      if (el.tagName === "OPTION") {
        el.textContent = val;
      } else {
        el.textContent = val;
      }
    });
    // placeholders
    var phs = document.querySelectorAll("[data-ph-ko]");
    Array.prototype.forEach.call(phs, function (el) {
      var val = el.getAttribute("data-ph-" + lang);
      if (val != null) el.setAttribute("placeholder", val);
    });
    // aria-labels
    var arias = document.querySelectorAll("[data-aria-ko]");
    Array.prototype.forEach.call(arias, function (el) {
      var val = el.getAttribute("data-aria-" + lang);
      if (val != null) el.setAttribute("aria-label", val);
    });
    // intake data-label (labelOf in intake.js prefers data-label)
    var labels = document.querySelectorAll("[data-label-ko]");
    Array.prototype.forEach.call(labels, function (el) {
      var val = el.getAttribute("data-label-" + lang);
      if (val != null) el.setAttribute("data-label", val);
    });
    // meta contents
    var metas = document.querySelectorAll("[data-meta-ko]");
    Array.prototype.forEach.call(metas, function (el) {
      var val = el.getAttribute("data-meta-" + lang);
      if (val != null) el.setAttribute("content", val);
    });
    // image alt text
    var alts = document.querySelectorAll("[data-alt-ko]");
    Array.prototype.forEach.call(alts, function (el) {
      var val = el.getAttribute("data-alt-" + lang);
      if (val != null) el.setAttribute("alt", val);
    });

    // language toggle buttons
    var btns = document.querySelectorAll("[data-kb-lang]");
    Array.prototype.forEach.call(btns, function (btn) {
      var active = btn.getAttribute("data-kb-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (persist) {
      try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
      try {
        var url = new URL(window.location.href);
        if (lang === "en") url.searchParams.set("lang", "en");
        else url.searchParams.delete("lang");
        window.history.replaceState(null, "", url.toString());
      } catch (e) {}
    }

    updateDynamicTexts();
  }

  /* ---------- showroom filter ---------- */
  var filterTabs = Array.prototype.slice.call(document.querySelectorAll("[data-kb-filter]"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".kb-card[data-cat]"));
  var countEl = document.getElementById("kbCardCount");
  var activeFilter = "all";

  function countText(cat, n) {
    var label = (COUNT_LABEL[lang] && COUNT_LABEL[lang][cat]) || "";
    if (lang === "en") return label + " · " + n + (n === 1 ? " item" : " items");
    return label + " " + n + "개";
  }

  function updateCount() {
    if (!countEl) return;
    var shown = 0;
    cards.forEach(function (card) {
      if (!card.hidden) shown++;
    });
    countEl.textContent = countText(activeFilter, shown);
  }

  function applyFilter(cat) {
    activeFilter = cat || "all";
    var shown = 0;
    cards.forEach(function (card) {
      var match = activeFilter === "all" || card.getAttribute("data-cat") === activeFilter;
      card.hidden = !match;
      if (match) shown++;
    });
    filterTabs.forEach(function (tab) {
      var active = tab.getAttribute("data-kb-filter") === activeFilter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (countEl) countEl.textContent = countText(activeFilter, shown);
  }

  filterTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      applyFilter(tab.getAttribute("data-kb-filter"));
    });
  });

  /* ---------- form tabs (buyer / brand) ---------- */
  var formTabs = Array.prototype.slice.call(document.querySelectorAll("[data-kb-form-tab]"));
  var panels = {
    buyer: document.getElementById("buyer-form"),
    brand: document.getElementById("brand-form")
  };

  function activateFormTab(which, doScroll) {
    if (!panels.buyer || !panels.brand) return;
    var key = which === "brand" ? "brand" : "buyer";
    formTabs.forEach(function (tab) {
      var active = tab.getAttribute("data-kb-form-tab") === key;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    Object.keys(panels).forEach(function (k) {
      panels[k].hidden = k !== key;
    });
    if (doScroll && panels[key]) {
      panels[key].scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  formTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var key = tab.getAttribute("data-kb-form-tab");
      activateFormTab(key, false);
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.search + "#" + key + "-form");
      } catch (e) {}
    });
  });

  // CTA links pointing to #buyer-form / #brand-form
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href$="#buyer-form"], a[href$="#brand-form"]') : null;
    if (!a) return;
    e.preventDefault();
    var href = a.getAttribute("href") || "";
    var key = href.indexOf("brand-form") !== -1 ? "brand" : "buyer";
    activateFormTab(key, true);
    try {
      window.history.replaceState(null, "", window.location.pathname + window.location.search + "#" + key + "-form");
    } catch (err) {}
  });

  function applyHash() {
    var h = window.location.hash;
    if (h === "#brand-form") activateFormTab("brand", false);
    else if (h === "#buyer-form") activateFormTab("buyer", false);
  }
  window.addEventListener("hashchange", applyHash);

  /* ---------- sample inquiry buttons ---------- */
  var sampleBtns = document.querySelectorAll("[data-kb-sample]");
  Array.prototype.forEach.call(sampleBtns, function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".kb-card");
      var cat = card ? card.getAttribute("data-cat") : "";
      var pkg = btn.getAttribute("data-pkg-" + lang) || "";
      activateFormTab("buyer", false);

      var catSelect = document.getElementById("f-kb-category");
      if (catSelect) {
        catSelect.value = cat;
        if (catSelect.value !== cat) catSelect.value = "";
      }
      var pkgInput = document.getElementById("f-kb-package");
      if (pkgInput) pkgInput.value = pkg;

      var panel = panels.buyer;
      if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.search + "#buyer-form");
      } catch (e) {}
    });
  });

  /* ---------- forms ---------- */
  function setupForm(formId) {
    var form = document.getElementById(formId);
    if (!form) return;
    var panel = form.closest(".kb-form-panel");
    if (!panel) return;
    var success = panel.querySelector(".apply-success");
    var status = panel.querySelector(".form-status");
    var submitBtn = panel.querySelector("[data-kb-submit]");
    var resetBtn = panel.querySelector("[data-kb-reset]");
    var waitEl = panel.querySelector("[data-kb-wait]");
    var dynEmail = panel.querySelector("[data-dyn-email]");
    var formName = form.getAttribute("data-form-name") || "K-Beauty 문의";
    var submitting = false;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitting) return;

      if (status) {
        status.textContent = "";
        status.classList.remove("is-error");
      }
      if (!form.reportValidity()) return;

      if (!window.Intake) {
        if (status) {
          status.textContent = lang === "en"
            ? "The form module could not be loaded. Please try again in a moment."
            : "전송 모듈을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
          status.classList.add("is-error");
        }
        return;
      }

      // make sure data-label is in the currently active language before collecting
      var labels = form.querySelectorAll("[data-label-ko]");
      Array.prototype.forEach.call(labels, function (el) {
        var val = el.getAttribute("data-label-" + lang);
        if (val != null) el.setAttribute("data-label", val);
      });

      // brand form: record the simple overseas-sales / image-use consent as '예(YYYY-MM-DD)'
      if (formId === "brandForm") {
        var consentBox = document.getElementById("f-kb-b-consent");
        var consentLog = document.getElementById("f-kb-b-consent-log");
        if (consentBox && consentLog) {
          if (consentBox.checked) {
            var today = new Date();
            var mm = String(today.getMonth() + 1).padStart(2, "0");
            var dd = String(today.getDate()).padStart(2, "0");
            consentLog.value = "예(" + today.getFullYear() + "-" + mm + "-" + dd + ")";
          } else {
            consentLog.value = "";
          }
        }
      }

      submitting = true;
      var idleText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = submitBtn.getAttribute("data-loading-" + lang) || "Sending…";
      }

      window.Intake.sendForm("ordermate", formName, form).then(function (res) {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.getAttribute("data-idle-" + lang) || idleText;
        }

        if (res && res.ok && !res.fallback) {
          var emailInput = form.querySelector('input[type="email"]');
          var email = emailInput ? emailInput.value.trim() : "";
          if (waitEl) {
            if (res.wait) {
              waitEl.textContent = res.wait;
              waitEl.hidden = false;
            } else {
              waitEl.textContent = "";
              waitEl.hidden = true;
            }
          }
          if (dynEmail) dynEmail.textContent = email;
          form.hidden = true;
          if (success) {
            success.hidden = false;
            success.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          return;
        }

        if (status) {
          if (res && res.fallback) {
            status.textContent = lang === "en"
              ? "Your request was sent, but the server confirmation could not be read. Please check receipt with info@ordermate.io.kr."
              : "요청을 전송했지만 서버 확인 응답을 받지 못했습니다. 접수 여부는 info@ordermate.io.kr로 확인해 주세요.";
          } else {
            status.textContent = lang === "en"
              ? "Sending failed. Please try again in a moment, or contact info@ordermate.io.kr."
              : "전송에 실패했습니다. 잠시 후 다시 시도하시거나 info@ordermate.io.kr로 문의해 주세요.";
          }
          status.classList.add("is-error");
        }
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (success) success.hidden = true;
        form.hidden = false;
        form.reset();
        applyReferralFields();
        if (status) {
          status.textContent = "";
          status.classList.remove("is-error");
        }
        if (waitEl) waitEl.hidden = true;
        if (dynEmail) dynEmail.textContent = "";
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        var first = form.querySelector("input, select, textarea");
        if (first) first.focus({ preventScroll: true });
      });
    }
  }

  setupForm("buyerForm");
  setupForm("brandForm");

  /* ---------- language toggle buttons ---------- */
  var langBtns = document.querySelectorAll("[data-kb-lang]");
  Array.prototype.forEach.call(langBtns, function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-kb-lang"), true);
    });
  });

  window.addEventListener("popstate", function () {
    var fromUrl = readLangFromUrl();
    applyLang(fromUrl || "ko", false);
  });

  /* ---------- init ---------- */
  referralCode = captureReferral();
  applyReferralFields();
  applyLang(initialLang(), false);
  if (filterTabs.length) applyFilter("all");
  // 제조사 소개 파트너(s_) 링크로 들어오면 입점 신청서(브랜드·제조사) 탭을 먼저 엽니다.
  if (referralCode.indexOf("s_") === 0 && !window.location.hash) {
    activateFormTab("brand", false);
  }
  applyHash();

  // site.js sets the menu button label in Korean; refresh it in the active language
  var navToggleEl = document.getElementById("navToggle");
  if (navToggleEl) {
    navToggleEl.addEventListener("click", function () {
      window.setTimeout(function () {
        var open = document.body.classList.contains("nav-open");
        navToggleEl.setAttribute("aria-label",
          lang === "en" ? (open ? "Close menu" : "Open menu") : (open ? "메뉴 닫기" : "메뉴 열기"));
      }, 0);
    });
  }
})();
