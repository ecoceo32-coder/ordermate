/* ==========================================================================
   ORDERMATE — GLOBAL MICRO-DISTRIBUTOR NETWORK MAP (#global-network)
   - 단일 데이터 파일(assets/data/partners-map.json)의 points[] 를 읽어 그린다.
   - status: "confirmed"(확정 총판 · 진한 점) | "recruiting"(파트너 모집 중 · 연한 점)
   - 확정 총판 1줄 예시(파트너 동의 후에만 입력):
     { "id":"sydney", "city":"시드니", "city_en":"Sydney", "country":"호주", "country_en":"Australia",
       "lat":-33.8688, "lng":151.2093, "status":"confirmed",
       "owner_masked":"홍**", "address":"호주 NSW 시드니 ...", "address_en":"...", "note":"", "note_en":"" }
   - 지도: Leaflet 1.9.4 (assets/vendor/leaflet, self-hosted) + OpenStreetMap 오픈 타일(키 없음)
   ========================================================================== */
(function () {
  "use strict";

  var section = document.getElementById("global-network");
  if (!section) return;

  var mapEl = section.querySelector("[data-gn-map]");
  var loadingEl = section.querySelector("[data-gn-loading]");
  var fallbackEl = section.querySelector("[data-gn-fallback]");
  var fallbackMsgEl = section.querySelector("[data-gn-fallback-msg]");
  var fallbackListEl = section.querySelector("[data-gn-fallback-list]");
  var legendConfirmedEl = section.querySelector("[data-gn-legend-confirmed]");
  var legendRecruitingEl = section.querySelector("[data-gn-legend-recruiting]");
  var updatedEl = section.querySelector("[data-gn-updated]");

  var dataSrc = (mapEl && mapEl.getAttribute("data-gn-src")) || "assets/data/partners-map.json";
  var partnerBase = section.getAttribute("data-gn-partner") || "partner/";
  if (partnerBase.charAt(partnerBase.length - 1) !== "/") partnerBase += "/";

  var TXT = {
    ko: {
      legendConfirmed: function (n) { return "확정 총판 " + n + "개 도시"; },
      legendRecruiting: function (n) { return "파트너 모집 중 " + n + "개 도시"; },
      updated: function (d) { return "기준일 " + d; },
      owner: "점주",
      address: "주소",
      status: "상태",
      ownerRecruiting: "모집 중",
      addressHidden: "파트너 확정 시 공개",
      statusRecruiting: "파트너 모집 중",
      statusOperating: "운영 중",
      ctaRecruiting: "이 도시 파트너 지원",
      ownerPrivate: "비공개",
      addressPrivate: "비공개",
      fallbackListTitle: "현재 파트너를 모집 중인 도시",
      fallbackNoData: "지도 데이터를 불러오지 못했습니다. 잠시 후 다시 시도하시거나 info@ordermate.io.kr로 문의해 주세요."
    },
    en: {
      legendConfirmed: function (n) { return "Confirmed partners · " + n + (n === 1 ? " city" : " cities"); },
      legendRecruiting: function (n) { return "Recruiting partners · " + n + (n === 1 ? " city" : " cities"); },
      updated: function (d) { return "Updated " + d; },
      owner: "Owner",
      address: "Address",
      status: "Status",
      ownerRecruiting: "Recruiting",
      addressHidden: "Shared once a partner is confirmed",
      statusRecruiting: "Recruiting partners",
      statusOperating: "Operating",
      ctaRecruiting: "Apply as a partner for this city",
      ownerPrivate: "Private",
      addressPrivate: "Private",
      fallbackListTitle: "Cities currently recruiting a partner",
      fallbackNoData: "The map data could not be loaded. Please try again shortly or contact info@ordermate.io.kr."
    }
  };

  var points = [];
  var metaUpdated = "";
  var map = null;
  var markers = [];

  function currentLang() {
    return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "ko";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function cityOf(p, l) { return l === "en" ? (p.city_en || p.city || "") : (p.city || p.city_en || ""); }
  function countryOf(p, l) { return l === "en" ? (p.country_en || p.country || "") : (p.country || p.country_en || ""); }
  function addressOf(p, l) { return l === "en" ? (p.address_en || p.address || "") : (p.address || p.address_en || ""); }
  function noteOf(p, l) { return l === "en" ? (p.note_en || p.note || "") : (p.note || p.note_en || ""); }
  function isConfirmed(p) { return p.status === "confirmed"; }

  function markerAria(p, l) {
    var t = TXT[l];
    return cityOf(p, l) + ", " + countryOf(p, l) + " · " + (isConfirmed(p) ? t.statusOperating : t.statusRecruiting);
  }

  function partnerHref(p, l) {
    return partnerBase +
      "?city=" + encodeURIComponent(cityOf(p, l)) +
      "&country=" + encodeURIComponent(countryOf(p, l));
  }

  /* ---------- popup ---------- */
  function buildPopupHtml(p) {
    var l = currentLang();
    var t = TXT[l];
    var conf = isConfirmed(p);
    var owner = conf ? (p.owner_masked || t.ownerPrivate) : t.ownerRecruiting;
    var address = conf ? (addressOf(p, l) || t.addressPrivate) : t.addressHidden;
    var status = conf ? t.statusOperating : t.statusRecruiting;
    var note = conf ? noteOf(p, l) : "";

    return '<div class="gn-pop ' + (conf ? "gn-pop--confirmed" : "gn-pop--recruiting") + '">' +
      '<h3 class="gn-pop__city">' + esc(cityOf(p, l)) + '</h3>' +
      '<p class="gn-pop__country">' + esc(countryOf(p, l)) + '</p>' +
      '<dl class="gn-pop__rows">' +
        '<div class="gn-pop__row"><dt>' + esc(t.owner) + '</dt><dd>' + esc(owner) + '</dd></div>' +
        '<div class="gn-pop__row"><dt>' + esc(t.address) + '</dt><dd' + (conf ? "" : ' class="is-muted"') + '>' + esc(address) + '</dd></div>' +
        '<div class="gn-pop__row"><dt>' + esc(t.status) + '</dt><dd>' + esc(status) + '</dd></div>' +
      '</dl>' +
      (note ? '<p class="gn-pop__note">' + esc(note) + '</p>' : "") +
      (conf ? "" : '<a class="gn-pop__cta" href="' + esc(partnerHref(p, l)) + '">' + esc(t.ctaRecruiting) + '</a>') +
      '</div>';
  }

  /* ---------- legend / updated ---------- */
  function updateLegend() {
    var t = TXT[currentLang()];
    var c = 0, r = 0;
    points.forEach(function (p) { if (isConfirmed(p)) c++; else r++; });
    if (legendConfirmedEl) legendConfirmedEl.textContent = t.legendConfirmed(c);
    if (legendRecruitingEl) legendRecruitingEl.textContent = t.legendRecruiting(r);
    if (updatedEl) updatedEl.textContent = metaUpdated ? t.updated(metaUpdated) : "";
  }

  /* ---------- city label collision (reveal more labels as you zoom in) ---------- */
  function priorityOf(m) {
    return (isConfirmed(m._gn.point) ? -100000 : 0) + m._gn.order;
  }

  function relayoutLabels() {
    if (!map || !mapEl) return;
    var els = Array.prototype.slice.call(mapEl.querySelectorAll(".leaflet-tooltip.gn-label"));
    if (!els.length) return;

    els.forEach(function (el) { el.classList.remove("is-collapsed"); });

    var box = mapEl.getBoundingClientRect();
    var prioById = {};
    markers.forEach(function (m) { prioById[m._gn.id] = priorityOf(m); });

    var items = els.map(function (el) {
      var p = prioById[el.getAttribute("data-gn-id")];
      return { el: el, prio: p == null ? 999999 : p, r: el.getBoundingClientRect() };
    });
    items.sort(function (a, b) { return a.prio - b.prio; });

    var kept = [];
    var PAD = 3;
    items.forEach(function (it) {
      var r = it.r;
      var inside = r.width > 0 && r.height > 0 &&
        r.left >= box.left - 1 && r.right <= box.right + 1 &&
        r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
      if (!inside) { it.el.classList.add("is-collapsed"); return; }
      for (var i = 0; i < kept.length; i++) {
        var k = kept[i];
        if (!(r.right + PAD < k.left || r.left - PAD > k.right || r.bottom + PAD < k.top || r.top - PAD > k.bottom)) {
          it.el.classList.add("is-collapsed");
          return;
        }
      }
      kept.push(r);
    });
  }

  function onMapSettled() {
    if (window.requestAnimationFrame) window.requestAnimationFrame(relayoutLabels);
    else relayoutLabels();
  }

  /* ---------- markers ---------- */
  function paddingValue() {
    return window.innerWidth <= 560 ? 18 : 40;
  }

  function computeBounds() {
    var b = L.latLngBounds([]);
    points.forEach(function (p) {
      if (typeof p.lat === "number" && typeof p.lng === "number" && isFinite(p.lat) && isFinite(p.lng)) {
        b.extend([p.lat, p.lng]);
      }
    });
    return b;
  }

  function renderPoints(skipFit) {
    if (!map) return;
    var l = currentLang();

    markers.forEach(function (m) { map.removeLayer(m); });
    markers = [];

    var bounds = L.latLngBounds([]);
    var valid = 0;

    points.forEach(function (p, idx) {
      if (typeof p.lat !== "number" || typeof p.lng !== "number" || !isFinite(p.lat) || !isFinite(p.lng)) return;
      var conf = isConfirmed(p);
      var name = cityOf(p, l);
      var id = p.id || ("p" + idx);

      var icon = L.divIcon({
        className: "gn-marker " + (conf ? "gn-marker--confirmed" : "gn-marker--recruiting"),
        html: '<span class="gn-dot" aria-hidden="true"></span>',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -12]
      });

      var marker = L.marker([p.lat, p.lng], {
        icon: icon,
        title: name,
        alt: name,
        riseOnHover: true,
        zIndexOffset: conf ? 500 : 0
      });
      marker._gn = { id: id, point: p, order: idx };

      marker.bindTooltip(esc(name), {
        permanent: true,
        direction: "top",
        offset: [0, -12],
        opacity: 1,
        interactive: false,
        className: "gn-label" + (conf ? " gn-label--confirmed" : "")
      });

      marker.bindPopup(buildPopupHtml(p), {
        maxWidth: 300,
        minWidth: 236,
        offset: [0, -2],
        className: "gn-popup",
        closeButton: true,
        autoPan: true,
        autoPanPadding: [24, 24]
      });

      marker.on("tooltipopen", function (e) {
        var el = e.tooltip.getElement();
        if (el) el.setAttribute("data-gn-id", id);
      });

      marker.addTo(map);
      markers.push(marker);
      bounds.extend([p.lat, p.lng]);
      valid++;
      var mel = marker.getElement();
      if (mel) mel.setAttribute("aria-label", markerAria(p, l));
    });

    if (valid && !skipFit) {
      var pad = paddingValue();
      map.fitBounds(bounds, { padding: [pad, pad], maxZoom: 3 });
    }
    onMapSettled();
  }

  function refreshLanguage() {
    var l = currentLang();
    updateLegend();
    if (!map) { renderFallbackList(); return; }

    markers.forEach(function (m) {
      var p = m._gn.point;
      var name = cityOf(p, l);
      m.setTooltipContent(esc(name));
      m.setPopupContent(buildPopupHtml(p));
      var el = m.getElement();
      if (el) {
        el.setAttribute("title", name);
        el.setAttribute("aria-label", markerAria(p, l));
      }
    });
    relayoutLabels();
  }

  /* ---------- map ---------- */
  function initMap() {
    if (loadingEl) loadingEl.hidden = true;

    map = L.map(mapEl, {
      center: [22, 35],
      zoom: 2,
      minZoom: 0.5,
      maxZoom: 7,
      zoomSnap: 0.25,
      zoomDelta: 0.5,
      scrollWheelZoom: false,
      worldCopyJump: true,
      attributionControl: true
    });
    map.attributionControl.setPrefix(
      '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>'
    );

    var bounds = computeBounds();
    if (bounds.isValid()) {
      var pad0 = paddingValue();
      map.fitBounds(bounds, { padding: [pad0, pad0], maxZoom: 3, animate: false });
    }

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    }).addTo(map);

    map.on("zoomend moveend resize", onMapSettled);

    renderPoints(true);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { onMapSettled(); });
    }
  }

  /* ---------- fallback (Leaflet/tile data unavailable) ---------- */
  function renderFallbackList(msg) {
    if (!fallbackEl) return;
    if (mapEl) mapEl.style.display = "none";
    if (loadingEl) loadingEl.hidden = true;
    fallbackEl.hidden = false;
    var t = TXT[currentLang()];
    if (fallbackMsgEl) fallbackMsgEl.textContent = msg || t.fallbackListTitle;
    if (fallbackListEl) {
      fallbackListEl.innerHTML = "";
      points.forEach(function (p) {
        var li = document.createElement("li");
        if (isConfirmed(p)) li.className = "is-confirmed";
        li.textContent = cityOf(p, currentLang()) + " · " + countryOf(p, currentLang());
        fallbackListEl.appendChild(li);
      });
    }
  }

  /* ---------- language change (kbeauty.js sets <html data-lang>) ---------- */
  function watchLanguage() {
    if (!window.MutationObserver) return;
    var last = currentLang();
    var mo = new MutationObserver(function () {
      var now = currentLang();
      if (now !== last) {
        last = now;
        refreshLanguage();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang", "lang"] });
  }

  /* ---------- boot ---------- */
  function load() {
    fetch(dataSrc, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        points = Array.isArray(data && data.points) ? data.points : [];
        metaUpdated = (data && data.updated) || "";
        updateLegend();
        if (typeof window.L === "undefined") {
          renderFallbackList();
          return;
        }
        initMap();
      })
      .catch(function () {
        updateLegend();
        renderFallbackList(TXT[currentLang()].fallbackNoData);
      });
  }

  window.addEventListener("resize", function () {
    if (!map) return;
    map.invalidateSize();
    onMapSettled();
  });

  watchLanguage();
  load();
})();
