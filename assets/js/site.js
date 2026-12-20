/* ORDERMATE — 오더메이트 랜딩 인터랙션 */
(function () {
  "use strict";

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

  /* ---------- order board filter ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".board-tab"));
  var rows = Array.prototype.slice.call(document.querySelectorAll(".board-row"));
  var boardCount = document.getElementById("boardCount");
  var boardEmpty = document.getElementById("boardEmpty");
  var LABEL = { all: "전체", done: "성사 완료", quote: "견적 진행", match: "바이어 매칭" };

  function applyFilter(filter) {
    var shown = 0;
    rows.forEach(function (row) {
      var show = filter === "all" || row.getAttribute("data-status") === filter;
      row.hidden = !show;
      if (show) shown++;
    });
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-filter") === filter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (boardCount) boardCount.textContent = (LABEL[filter] || "전체") + " " + shown + "건";
    if (boardEmpty) boardEmpty.hidden = shown !== 0;
  }
  if (tabs.length && rows.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        applyFilter(tab.getAttribute("data-filter"));
      });
    });
    applyFilter("all");
  }

  /* ---------- contact dialog ---------- */
  var contact = document.getElementById("contactDialog");
  function openContact() {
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
      e.preventDefault();
      openContact();
      return;
    }
    if (e.target.closest("[data-close-contact]")) {
      closeContact();
      return;
    }
    if (contact && e.target === contact) closeContact();
  });

  /* ---------- flowchart zoom dialog ---------- */
  var flowDialog = document.getElementById("flowchartDialog");
  function openFlow() {
    if (!flowDialog) return;
    if (typeof flowDialog.showModal === "function") {
      if (!flowDialog.open) flowDialog.showModal();
    } else {
      flowDialog.setAttribute("open", "");
    }
  }
  function closeFlow() {
    if (!flowDialog) return;
    if (typeof flowDialog.close === "function") {
      if (flowDialog.open) flowDialog.close();
    } else {
      flowDialog.removeAttribute("open");
    }
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-flowchart-zoom]")) {
      if (!flowDialog) return;
      e.preventDefault();
      openFlow();
      return;
    }
    if (e.target.closest("[data-close-flowchart]")) {
      closeFlow();
      return;
    }
    if (flowDialog && e.target === flowDialog) closeFlow();
  });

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

  /* ---------- apply form ---------- */
  var form = document.getElementById("applyForm");
  var success = document.getElementById("applySuccess");
  var waitNo = document.getElementById("waitNo");
  var waitNote = document.getElementById("waitNote");
  var successEmail = document.getElementById("successEmail");
  var status = document.getElementById("formStatus");
  var submitBtn = document.getElementById("applySubmit");
  var resetBtn = document.getElementById("applyReset");
  var submitting = false;

  if (form) {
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
        submitBtn.textContent = "접수 중입니다…";
      }

      window.Intake.sendForm("ordermate", "무료 입점·판로 심사 신청", form).then(function (res) {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "무료 입점·판로 심사 신청서 제출";
        }

        if (res && res.ok) {
          var emailEl = document.getElementById("f-email");
          var email = emailEl ? emailEl.value.trim() : "";

          if (waitNo) waitNo.textContent = res.wait || "접수 완료";
          if (waitNote) {
            if (res.wait) {
              waitNote.hidden = true;
              waitNote.textContent = "";
            } else {
              waitNote.hidden = false;
              waitNote.textContent = "대기번호는 접수 확인 메일에서 확인하실 수 있습니다.";
            }
          }
          if (successEmail) {
            successEmail.textContent = email ? "접수 확인 메일 발송 주소: " + email : "";
          }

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
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (success) success.hidden = true;
      if (form) {
        form.reset();
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        var first = document.getElementById("f-company");
        if (first) first.focus({ preventScroll: true });
      }
      if (status) {
        status.textContent = "";
        status.classList.remove("is-error");
      }
    });
  }
})();
