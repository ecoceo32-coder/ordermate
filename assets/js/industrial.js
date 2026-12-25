/* ORDERMATE — industrial renewal interactions
   - sticky header, mobile nav
   - KO / EN language switch for core sections (data-en / data-en-html / data-en-ph)
   - FAQ single-open
   - contact dialog
   - intake forms (shared homepage-intake Apps Script via window.Intake) */
(function () {
  "use strict";

  var docEl = document.documentElement;
  var body = document.body;
  var header = document.getElementById("siteHeader");
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");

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
      navToggle.setAttribute("aria-label", "메뉴 열기");
    }
  }
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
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

  /* ---------- language switch (KO / EN) ---------- */
  var langNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en], [data-en-html]"));
  langNodes.forEach(function (el) {
    if (el.hasAttribute("data-en-html")) {
      el.setAttribute("data-ko-html", el.innerHTML);
    } else {
      el.setAttribute("data-ko", el.textContent);
    }
  });
  var phNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-ph]"));
  phNodes.forEach(function (el) {
    el.setAttribute("data-ko-ph", el.getAttribute("placeholder") || "");
  });
  var ariaNodes = Array.prototype.slice.call(document.querySelectorAll("[data-en-aria]"));
  ariaNodes.forEach(function (el) {
    el.setAttribute("data-ko-aria", el.getAttribute("aria-label") || "");
  });

  var langButtons = Array.prototype.slice.call(document.querySelectorAll("[data-set-lang]"));

  function currentLang() {
    var q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "ko") return q;
    try {
      var saved = window.localStorage.getItem("om_lang");
      if (saved === "en" || saved === "ko") return saved;
    } catch (err) {}
    return body.getAttribute("data-default-lang") || "ko";
  }

  function applyLang(lang) {
    var en = lang === "en";
    langNodes.forEach(function (el) {
      if (el.hasAttribute("data-en-html")) {
        el.innerHTML = en ? el.getAttribute("data-en-html") : el.getAttribute("data-ko-html");
      } else {
        el.textContent = en ? el.getAttribute("data-en") : el.getAttribute("data-ko");
      }
    });
    phNodes.forEach(function (el) {
      el.setAttribute("placeholder", en ? el.getAttribute("data-en-ph") : el.getAttribute("data-ko-ph"));
    });
    ariaNodes.forEach(function (el) {
      el.setAttribute("aria-label", en ? el.getAttribute("data-en-aria") : el.getAttribute("data-ko-aria"));
    });
    langButtons.forEach(function (btn) {
      var on = btn.getAttribute("data-set-lang") === lang;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    docEl.setAttribute("lang", en ? "en" : "ko");
    body.classList.toggle("lang-en", en);
    var tk = body.getAttribute("data-title-ko");
    var te = body.getAttribute("data-title-en");
    if (tk && te) document.title = en ? te : tk;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) {
      var dk = body.getAttribute("data-desc-ko");
      var de = body.getAttribute("data-desc-en");
      if (dk && de) desc.setAttribute("content", en ? de : dk);
    }
    try {
      document.dispatchEvent(new CustomEvent("om:langchange", { detail: { lang: lang } }));
    } catch (err) {}
  }

  if (langButtons.length) {
    langButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var lang = btn.getAttribute("data-set-lang");
        try {
          window.localStorage.setItem("om_lang", lang);
        } catch (err) {}
        applyLang(lang);
      });
    });
    applyLang(currentLang());
  }

  /* ---------- FAQ: open one at a time ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* ---------- contact dialog ---------- */
  var contact = document.getElementById("contactDialog");
  function openContact(e) {
    if (e) e.preventDefault();
    if (!contact) return;
    if (typeof contact.showModal === "function") {
      if (!contact.open) contact.showModal();
    } else {
      contact.setAttribute("open", "");
    }
  }
  function closeContact() {
    if (!contact) return;
    if (typeof contact.close === "function") {
      if (contact.open) contact.close();
    } else {
      contact.removeAttribute("open");
    }
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-open-contact]")) {
      openContact(e);
      return;
    }
    if (e.target.closest("[data-close-contact]")) {
      closeContact();
      return;
    }
    if (contact && e.target === contact) closeContact();
  });

  /* ---------- intake forms ---------- */
  var forms = Array.prototype.slice.call(document.querySelectorAll("form[data-intake]"));
  forms.forEach(function (form) {
    var scope = form.closest(".form-card") || document;
    var success = scope.querySelector("[data-form-success]");
    var waitOut = scope.querySelector("[data-success-no]");
    var emailOut = scope.querySelector("[data-success-email]");
    var msgOut = scope.querySelector("[data-success-msg]");
    var status = scope.querySelector("[data-form-status]");
    var submitBtn = form.querySelector('button[type="submit"]');
    var resetBtn = scope.querySelector("[data-form-reset]");
    var idleLabel = submitBtn ? submitBtn.textContent : "";
    var busyLabel = form.getAttribute("data-busy-label") || "접수 중입니다…";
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
          status.textContent = "전송 모듈을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
          status.classList.add("is-error");
        }
        return;
      }
      submitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = busyLabel;
      }
      var formName = form.getAttribute("data-form-name") || "산업 B2B 접수";
      window.Intake.sendForm("ordermate", formName, form).then(function (res) {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = idleLabel;
        }
        if (res && res.ok) {
          var emailEl = form.querySelector('input[type="email"]');
          var email = emailEl ? emailEl.value.trim() : "";
          if (waitOut) {
            if (res.wait) {
              waitOut.textContent = res.wait;
              waitOut.hidden = false;
            } else {
              waitOut.hidden = true;
            }
          }
          if (msgOut) {
            msgOut.textContent = res.wait
              ? msgOut.getAttribute("data-text-with-no") || msgOut.textContent
              : msgOut.getAttribute("data-text-no-number") || msgOut.textContent;
          }
          if (emailOut) emailOut.textContent = email ? email : "";
          form.hidden = true;
          if (success) {
            success.hidden = false;
            success.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        } else {
          if (status) {
            status.textContent = "접수에 실패했습니다. 잠시 후 다시 시도해 주세요.";
            status.classList.add("is-error");
          }
        }
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        if (success) success.hidden = true;
        form.reset();
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        var first = form.querySelector("input, select, textarea");
        if (first) first.focus({ preventScroll: true });
        if (status) {
          status.textContent = "";
          status.classList.remove("is-error");
        }
      });
    }
  });
})();
