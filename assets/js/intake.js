/* 오더메이트 접수 헬퍼 — 공용 Google Apps Script 웹앱(homepage-intake)
   - 신청서 값을 라벨 기준 JSON 으로 묶어 POST 한다.
   - 응답의 wait 값(대기번호 OM-2026-XXXX)을 돌려준다.
   - 응답을 읽을 수 없을 때(CORS 차단 등)는 같은 내용을 no-cors 로 한 번 더 보낸다.
     서버가 10분간 같은 내용을 중복으로 걸러 내므로 행이 두 개 생기지 않는다. */
(function (w) {
  "use strict";

  var ENDPOINT = "https://script.google.com/macros/s/AKfycbzUdCHz-QzJ_j--yq1klr6GLsvODcN6lSFvLZ2AtEyr4Tjj36pgZISmFRJFI0fgggoC/exec";

  function clean(s) {
    return String(s == null ? "" : s).replace(/\s+/g, " ").trim();
  }

  function labelOf(el) {
    var dl = el.getAttribute && el.getAttribute("data-label");
    if (dl) return clean(dl);
    if (el.id) {
      var l = document.querySelector('label[for="' + el.id + '"]');
      if (l && clean(l.textContent)) {
        return clean(l.textContent).replace(/\*/g, "").replace(/\s*(선택|필수)\s*$/g, "").trim();
      }
    }
    var aria = el.getAttribute && el.getAttribute("aria-label");
    if (aria) return clean(aria);
    return el.name || "";
  }

  function collect(form) {
    var out = {};
    if (!form) return out;
    var els = form.querySelectorAll("input[name], select[name], textarea[name]");
    Array.prototype.forEach.call(els, function (el) {
      var name = el.name || "";
      if (!name) return;
      if (el.type === "checkbox" || el.type === "password" || el.type === "file" ||
          el.type === "submit" || el.type === "button" || el.type === "hidden") return;
      var val;
      if (el.tagName === "SELECT") {
        if (el.selectedIndex < 0 || !el.value) return;
        val = clean(el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : el.value);
      } else {
        val = clean(el.value);
      }
      if (!val) return;
      var key = labelOf(el);
      if (Object.prototype.hasOwnProperty.call(out, key)) key = key + " (" + name + ")";
      out[key] = val;
    });
    return out;
  }

  function sendForm(site, formName, form) {
    var data = collect(form);
    if (!Object.keys(data).length) return Promise.resolve({ ok: false, error: "empty" });

    var payload = JSON.stringify({
      site: site,
      form: formName || "",
      page: w.location.href.split("#")[0],
      fields: data
    });
    var headers = { "Content-Type": "text/plain;charset=utf-8" };

    return fetch(ENDPOINT, { method: "POST", headers: headers, body: payload })
      .then(function (res) {
        return res.text().then(function (text) {
          var json = null;
          try { json = JSON.parse(text); } catch (err) { json = null; }
          if (json && json.ok === true) {
            return { ok: true, wait: json.wait || "", id: json.id || 0, duplicate: !!json.duplicate };
          }
          if (json && json.ok === false) return { ok: false, error: json.error || "server" };
          return { ok: !!res.ok, wait: "" };
        });
      })
      .catch(function () {
        return fetch(ENDPOINT, { method: "POST", mode: "no-cors", headers: headers, body: payload })
          .then(function () { return { ok: true, wait: "", fallback: true }; })
          .catch(function () { return { ok: false, error: "network" }; });
      });
  }

  w.Intake = { endpoint: ENDPOINT, collect: collect, sendForm: sendForm };
})(window);
