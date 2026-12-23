/* ORDERMATE BRAND STOREFRONT — DEARYOU COSMETIC · Tofóla · LUMINERA · HEALYS EXOURA (ordermate.io.kr/dearyoucosmetic/)
   - EN default / KO toggle (URL ?lang=ko or saved preference)
   - product image gallery (lifestyle / packshot / box)
   - "Add this SKU to RFQ" fills the inquiry form
   - RFQ form submits through the shared OrderMate intake endpoint (intake.js) */
(function () {
  "use strict";

  var STORAGE_KEY = "om_dy_lang";
  var root = document.documentElement;
  var lang = "en";

  /* ---------- capture English defaults ---------- */
  function captureDefaults() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-ko]"), function (el) {
      if (el.hasAttribute("data-en")) return;
      if (el.tagName === "META") el.setAttribute("data-en", el.getAttribute("content") || "");
      else el.setAttribute("data-en", el.textContent);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-ph-ko]"), function (el) {
      if (!el.hasAttribute("data-ph-en")) el.setAttribute("data-ph-en", el.getAttribute("placeholder") || "");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-aria-ko]"), function (el) {
      if (!el.hasAttribute("data-aria-en")) el.setAttribute("data-aria-en", el.getAttribute("aria-label") || "");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-label-ko]"), function (el) {
      if (!el.hasAttribute("data-label-en")) el.setAttribute("data-label-en", el.getAttribute("data-label") || "");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-alt-ko]"), function (el) {
      if (!el.hasAttribute("data-alt-en")) el.setAttribute("data-alt-en", el.getAttribute("alt") || "");
    });
  }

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
    return "en";
  }

  function applyLang(next, persist) {
    lang = next === "ko" ? "ko" : "en";
    root.lang = lang;
    root.setAttribute("data-lang", lang);

    var title = document.querySelector("title");
    if (title && title.hasAttribute("data-ko")) {
      var tv = title.getAttribute("data-" + lang);
      if (tv != null) title.textContent = tv;
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-ko]"), function (el) {
      if (el.tagName === "META" || el.tagName === "TITLE") return;
      var v = el.getAttribute("data-" + lang);
      if (v != null) el.textContent = v;
    });
    Array.prototype.forEach.call(document.querySelectorAll("meta[data-ko]"), function (el) {
      var v = el.getAttribute("data-" + lang);
      if (v != null) el.setAttribute("content", v);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-ph-ko]"), function (el) {
      var v = el.getAttribute("data-ph-" + lang);
      if (v != null) el.setAttribute("placeholder", v);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-aria-ko]"), function (el) {
      var v = el.getAttribute("data-aria-" + lang);
      if (v != null) el.setAttribute("aria-label", v);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-label-ko]"), function (el) {
      var v = el.getAttribute("data-label-" + lang);
      if (v != null) el.setAttribute("data-label", v);
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-alt-ko]"), function (el) {
      var v = el.getAttribute("data-alt-" + lang);
      if (v != null) el.setAttribute("alt", v);
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-dy-lang]"), function (btn) {
      var active = btn.getAttribute("data-dy-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    var submitBtn = document.getElementById("rfqSubmit");
    if (submitBtn && !submitBtn.disabled) {
      submitBtn.textContent = submitBtn.getAttribute("data-idle-" + lang) || submitBtn.textContent;
    }

    var navToggle = document.getElementById("navToggle");
    if (navToggle) {
      var open = document.body.classList.contains("nav-open");
      navToggle.setAttribute("aria-label",
        lang === "en" ? (open ? "Close menu" : "Open menu") : (open ? "메뉴 닫기" : "메뉴 열기"));
    }

    if (persist) {
      try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
      try {
        var url = new URL(window.location.href);
        if (lang === "ko") url.searchParams.set("lang", "ko");
        else url.searchParams.delete("lang");
        window.history.replaceState(null, "", url.toString());
      } catch (e) {}
    }
  }

  /* ---------- product gallery ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".et-card"), function (card) {
    var img = card.querySelector(".et-card__main");
    var source = card.querySelector(".et-card__source");
    var thumbs = Array.prototype.slice.call(card.querySelectorAll(".et-thumb"));
    if (!img || !thumbs.length) return;
    thumbs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.getAttribute("data-src") || img.getAttribute("src");
        var srcset = btn.getAttribute("data-srcset") || "";
        var altEn = btn.getAttribute("data-alt-en") || "";
        var altKo = btn.getAttribute("data-alt-ko") || altEn;
        img.setAttribute("data-alt-en", altEn);
        img.setAttribute("data-alt-ko", altKo);
        if (source && srcset) source.setAttribute("srcset", srcset);
        img.setAttribute("src", src);
        img.setAttribute("alt", lang === "ko" ? altKo : altEn);
        thumbs.forEach(function (t) {
          var active = t === btn;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-pressed", active ? "true" : "false");
        });
      });
    });
  });

  /* ---------- add SKU to RFQ ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-dy-sku]"), function (btn) {
    btn.addEventListener("click", function () {
      var value = btn.getAttribute("data-dy-sku");
      var select = document.getElementById("f-dy-product");
      if (select) {
        select.value = value;
        if (select.value !== value) select.value = "";
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      var inquiry = document.getElementById("inquiry");
      if (inquiry) inquiry.scrollIntoView({ behavior: "smooth", block: "start" });
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.search + "#inquiry");
      } catch (e) {}
      var company = document.getElementById("f-dy-company");
      if (company) {
        try { company.focus({ preventScroll: true }); } catch (e) {}
      }
    });
  });

  /* ---------- RFQ form ---------- */
  (function setupForm() {
    var form = document.getElementById("rfqForm");
    if (!form) return;
    var card = form.closest(".apply-card");
    if (!card) return;
    var success = card.querySelector(".apply-success");
    var status = form.querySelector(".form-status");
    var submitBtn = document.getElementById("rfqSubmit");
    var resetBtn = card.querySelector("[data-dy-reset]");
    var waitEl = card.querySelector("[data-dy-wait]");
    var dynEmail = card.querySelector("[data-dyn-email]");
    var formName = form.getAttribute("data-form-name") || "디얼유코스메틱 도매 문의 (RFQ)";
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

      Array.prototype.forEach.call(form.querySelectorAll("[data-label-ko]"), function (el) {
        var v = el.getAttribute("data-label-" + lang);
        if (v != null) el.setAttribute("data-label", v);
      });

      submitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = submitBtn.getAttribute("data-loading-" + lang) || "Sending…";
      }

      window.Intake.sendForm("ordermate", formName, form).then(function (res) {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = submitBtn.getAttribute("data-idle-" + lang) || "Send RFQ";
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
  })();

  /* ---------- language buttons ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-dy-lang]"), function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-dy-lang"), true);
    });
  });

  window.addEventListener("popstate", function () {
    applyLang(readLangFromUrl() || "en", false);
  });

  /* ---------- init ---------- */
  captureDefaults();
  applyLang(initialLang(), false);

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
