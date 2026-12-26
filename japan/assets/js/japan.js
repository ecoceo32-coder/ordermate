/* ORDERMATE — Japan Precision Sourcing (/japan/) interactions
   - header shadow, mobile nav
   - 日本語 (default) / 한국어 / EN language toggle
   - sourcing request form: validation + POST to the shared OrderMate intake
     endpoint (Google Apps Script homepage-intake) with source "japan-sourcing" */
(function () {
  "use strict";

  /* Shared OrderMate intake endpoint (same as ../assets/js/intake.js).
     window.Intake.endpoint is preferred when intake.js is loaded. */
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbzUdCHz-QzJ_j--yq1klr6GLsvODcN6lSFvLZ2AtEyr4Tjj36pgZISmFRJFI0fgggoC/exec";
  var SOURCE = "japan-sourcing";
  var FORM_NAME = "일본 정밀 부품 소싱 의뢰 (Japan Sourcing)";
  var PAGE_URL = "https://ordermate.io.kr/japan/";

  var root = document.documentElement;
  var header = document.getElementById("siteHeader");
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");
  var body = document.body;

  /* ---------- header shadow ---------- */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile navigation ---------- */
  function closeNav() {
    body.classList.remove("nav-open");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "メニューを開く");
    }
  }
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("click", function (e) {
      if (!body.classList.contains("nav-open")) return;
      if (e.target.closest("#siteHeader")) return;
      closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("nav-open")) closeNav();
    });
  }

  /* ---------- language toggle (ja default / ko / en) ---------- */
  var i18nNodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n]"));
  var phNodes = Array.prototype.slice.call(document.querySelectorAll("[data-i18n-ph]"));
  var jaSnap = {};
  var jaPh = {};
  var jaTitle = document.title;
  var metaDesc = document.getElementById("metaDesc");
  var jaDesc = metaDesc ? metaDesc.getAttribute("content") : "";

  i18nNodes.forEach(function (el) {
    var k = el.getAttribute("data-i18n");
    if (!(k in jaSnap)) jaSnap[k] = el.innerHTML;
  });
  phNodes.forEach(function (el) {
    var k = el.getAttribute("data-i18n-ph");
    if (!(k in jaPh)) jaPh[k] = el.getAttribute("placeholder") || "";
  });

  var JA_MSG = {
    "req.err_summary": "未入力または形式に誤りのある項目があります。赤字の項目をご確認ください。",
    "req.err_email2": "メールアドレスの形式をご確認ください。",
    "req.s_email_label": "ご入力のメールアドレス：",
    "req.submit": "この内容で送信する",
    "req.sending": "送信中…",
    "req.err_send": "送信に失敗しました。しばらくしてからもう一度お試しいただくか、info@ordermate.io.kr までご連絡ください。"
  };

  var langButtons = Array.prototype.slice.call(document.querySelectorAll(".lang button[data-lang]"));
  var currentLang = "ja";
  var refreshErrorMessage = function () {};

  function dictFor(lang) {
    if (lang === "ja") return null;
    return (window.OM_JA_I18N && window.OM_JA_I18N[lang]) || null;
  }

  function message(key) {
    var dict = dictFor(currentLang);
    if (dict && typeof dict[key] === "string") return dict[key].replace(/<[^>]+>/g, "");
    return JA_MSG[key] || "";
  }

  function applyLang(lang) {
    if (lang !== "ja" && lang !== "ko" && lang !== "en") lang = "ja";
    currentLang = lang;
    var dict = dictFor(lang);

    i18nNodes.forEach(function (el) {
      var k = el.getAttribute("data-i18n");
      if (dict && typeof dict[k] === "string") el.innerHTML = dict[k];
      else if (k in jaSnap) el.innerHTML = jaSnap[k];
    });
    phNodes.forEach(function (el) {
      var k = el.getAttribute("data-i18n-ph");
      var v = dict && typeof dict[k] === "string" ? dict[k] : jaPh[k];
      el.setAttribute("placeholder", v);
    });

    document.title = dict && dict["meta.title"] ? dict["meta.title"] : jaTitle;
    if (metaDesc) {
      metaDesc.setAttribute("content", dict && dict["meta.desc"] ? dict["meta.desc"] : jaDesc);
    }
    root.setAttribute("lang", lang);

    langButtons.forEach(function (btn) {
      var on = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });

    if (lastEmail) renderSuccessEmail(lastEmail);
    refreshErrorMessage();
  }

  langButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"));
    });
  });

  /* ---------- request form ---------- */
  var form = document.getElementById("sourcingForm");
  var success = document.querySelector(".form-success");
  var successNo = document.getElementById("successNo");
  var successEmail = document.getElementById("successEmail");
  var resetBtn = document.getElementById("resetFormBtn");
  var statusEl = document.getElementById("formStatus");
  var lastEmail = "";
  var emailErrorNode = null;

  if (form) {
    var emailField = form.querySelector('.field[data-field="email"]');
    emailErrorNode = emailField ? emailField.querySelector(".field__error") : null;
    var emailErrorOrig = emailErrorNode ? emailErrorNode.innerHTML : "";
    var emailFormatError = false;

    refreshErrorMessage = function () {
      if (!emailErrorNode) return;
      if (emailFormatError) {
        emailErrorNode.textContent = message("req.err_email2");
      } else if (currentLang === "ja") {
        emailErrorNode.innerHTML = emailErrorOrig;
      } else {
        emailErrorNode.textContent = message("req.err_email");
      }
    };

    function renderSuccessEmail(email) {
      successEmail.textContent = email ? message("req.s_email_label") + email : "";
    }

    function setFieldError(name, on) {
      var wrap = form.querySelector('.field[data-field="' + name + '"]');
      if (wrap) wrap.classList.toggle("has-error", !!on);
    }

    function validate() {
      var company = form.elements.company.value.trim();
      var country = form.elements.country.value;
      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      var checks = form.querySelectorAll('input[name="interest"]:checked');
      var consent = form.elements.consent.checked;
      var firstInvalid = null;

      emailFormatError = !!email && !emailOk;
      if (emailFormatError && emailErrorNode) emailErrorNode.textContent = message("req.err_email2");

      var state = {
        company: !!company,
        country: !!country,
        name: !!name,
        email: !!email && emailOk,
        interests: checks.length > 0,
        consent: !!consent
      };

      Object.keys(state).forEach(function (key) {
        setFieldError(key, !state[key]);
        if (!state[key] && !firstInvalid) firstInvalid = key;
      });
      refreshErrorMessage();
      if (!firstInvalid) return null;
      return firstInvalid;
    }

    var submitting = false;
    var submitBtn = document.getElementById("submitBtn");

    function showSuccess(wait) {
      lastEmail = form.elements.email.value.trim();
      if (successNo) {
        successNo.textContent = wait || ("JP-2026-" + String(Math.floor(1000 + Math.random() * 9000)));
      }
      renderSuccessEmail(lastEmail);
      form.hidden = true;
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    function collectPayload() {
      var fields = {};
      if (window.Intake && typeof window.Intake.collect === "function") {
        var base = window.Intake.collect(form) || {};
        Object.keys(base).forEach(function (k) { fields[k] = base[k]; });
      }
      var items = [];
      Array.prototype.forEach.call(form.querySelectorAll('input[name="interest"]:checked'), function (cb) {
        var lab = cb.closest ? cb.closest("label") : null;
        var txt = lab ? lab.textContent.replace(/\s+/g, " ").trim() : "";
        items.push(txt || cb.value);
      });
      fields["관심 품목"] = items.join(" · ");
      fields["개인정보 동의"] = "예";
      fields["유입 채널"] = SOURCE;
      fields["언어"] = currentLang;

      return {
        site: "ordermate",
        form: FORM_NAME,
        source: SOURCE,
        page: PAGE_URL,
        fields: fields
      };
    }

    function postIntake(payload) {
      var endpoint = (window.Intake && window.Intake.endpoint) || ENDPOINT;
      var headers = { "Content-Type": "text/plain;charset=utf-8" };
      var body = JSON.stringify(payload);
      return fetch(endpoint, { method: "POST", headers: headers, body: body })
        .then(function (res) {
          return res.text().then(function (text) {
            var json = null;
            try { json = JSON.parse(text); } catch (err) { json = null; }
            if (json && json.ok === true) return { ok: true, wait: json.wait || "", duplicate: !!json.duplicate };
            if (json && json.ok === false) return { ok: false, error: json.error || "server" };
            return { ok: !!res.ok, wait: "" };
          });
        })
        .catch(function () {
          return fetch(endpoint, { method: "POST", mode: "no-cors", headers: headers, body: body })
            .then(function () { return { ok: true, wait: "", fallback: true }; })
            .catch(function () { return { ok: false, error: "network" }; });
        });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitting) return;
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-error");
      }
      var invalid = validate();
      if (invalid) {
        if (statusEl) {
          statusEl.textContent = message("req.err_summary");
          statusEl.classList.add("is-error");
        }
        var wrap = form.querySelector('.field[data-field="' + invalid + '"]');
        if (wrap) {
          var focusable = wrap.querySelector("input, select, textarea");
          if (focusable && typeof focusable.focus === "function") focusable.focus();
          wrap.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      submitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = message("req.sending");
      }

      postIntake(collectPayload()).then(function (res) {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = message("req.submit");
        }
        if (res && res.ok) {
          showSuccess(res.wait);
        } else if (statusEl) {
          statusEl.textContent = message("req.err_send");
          statusEl.classList.add("is-error");
        }
      });
    });

    form.addEventListener("change", function (e) {
      var field = e.target.closest ? e.target.closest(".field[data-field]") : null;
      if (!field) return;
      if (e.target.type === "checkbox" && e.target.name === "interest") {
        var any = form.querySelectorAll('input[name="interest"]:checked').length > 0;
        setFieldError("interests", !any);
      } else if (e.target.name === "consent") {
        setFieldError("consent", !e.target.checked);
      } else if (e.target.name === "country") {
        setFieldError("country", !e.target.value);
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (success) success.hidden = true;
        form.reset();
        form.hidden = false;
        lastEmail = "";
        emailFormatError = false;
        ["company", "country", "name", "email", "interests", "consent"].forEach(function (k) {
          setFieldError(k, false);
        });
        if (statusEl) {
          statusEl.textContent = "";
          statusEl.classList.remove("is-error");
        }
        refreshErrorMessage();
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        var first = document.getElementById("f-company");
        if (first) first.focus({ preventScroll: true });
      });
    }
  }

  /* default language: Japanese (the HTML itself is Japanese) */
  applyLang("ja");
})();
