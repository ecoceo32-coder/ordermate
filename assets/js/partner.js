/* ORDERMATE PARTNER — ordermate.io.kr/partner/ 신청 폼 */
(function () {
  "use strict";

  var form = document.getElementById("partnerForm");
  if (!form) return;
  var card = form.closest(".apply-card") || document;
  var success = card.querySelector(".apply-success");
  var status = card.querySelector(".form-status");
  var submitBtn = card.querySelector("[data-pt-submit]");
  var resetBtn = card.querySelector("[data-pt-reset]");
  var waitEl = card.querySelector("[data-pt-wait]");
  var dynEmail = card.querySelector("[data-dyn-email]");
  var formName = form.getAttribute("data-form-name") || "K-뷰티·K-푸드 현지 마이크로 총판·공구 리더 신청";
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
    var idleText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "전송 중입니다…";
    }

    window.Intake.sendForm("ordermate", formName, form).then(function (res) {
      submitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = idleText || "파트너 신청 제출";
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
          status.textContent = "요청을 전송했지만 서버 확인 응답을 받지 못했습니다. 접수 여부는 info@ordermate.io.kr로 확인해 주세요.";
        } else {
          status.textContent = "전송에 실패했습니다. 잠시 후 다시 시도하시거나 info@ordermate.io.kr로 문의해 주세요.";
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
