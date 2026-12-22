/* ==========================================================================
   ORDERMATE — GLOBAL BUYER & DISTRIBUTOR NETWORK MAP (#global-network)
   - Reads assets/data/global-network.json: country-level counts only
     (no company names, e-mails or phone numbers).
   - Leaflet 1.9.4 (self-hosted, assets/vendor/leaflet) + CARTO Positron
     light tiles (keyless, bright editorial tone).
   - Circle markers: diameter grows with sqrt(count).
       orange = K-Beauty 6 growth markets (US · PL · AE · FR · GB · NL)
       navy   = other markets with buyer / distributor DB records
   - Circles that would overlap merge into a cluster bubble; click to zoom in.
   - Language: follows <html data-lang="en"> on /kbeauty/ (MutationObserver).
   ========================================================================== */
(function () {
  "use strict";

  var section = document.getElementById("global-network");
  if (!section) return;
  var mapEl = section.querySelector("[data-gn-map]");
  if (!mapEl) return;

  var loadingEl = section.querySelector("[data-gn-loading]");
  var fallbackEl = section.querySelector("[data-gn-fallback]");
  var fallbackMsgEl = section.querySelector("[data-gn-fallback-msg]");
  var fallbackListEl = section.querySelector("[data-gn-fallback-list]");

  var dataSrc = mapEl.getAttribute("data-gn-src") || "assets/data/global-network.json";
  var flagBase = mapEl.getAttribute("data-gn-flagbase") || "assets/img/flags/";
  var ctaHref = mapEl.getAttribute("data-gn-cta") || "";
  var ctaKo = mapEl.getAttribute("data-gn-cta-ko") || "";
  var ctaEn = mapEl.getAttribute("data-gn-cta-en") || "";

  var TILE_BASE = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
  var TILE_REF = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}";
  var TILE_ATTR = 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a> — Esri, HERE, Garmin &copy; OpenStreetMap contributors';

  var TXT = {
    ko: {
      growthEyebrow: "K-BEAUTY GROWTH MARKET",
      marketEyebrow: "BUYER & DISTRIBUTOR DB",
      dbLabel: "보유 바이어·총판 DB",
      unitCount: "곳",
      unitCountries: "개국",
      tagsAria: "대표 품목",
      popNote: "개인정보·연락처는 비공개이며, 품목·인증 요건에 맞춰 선별해 컨택합니다.",
      more: function (n) { return "+" + n; },
      clusterShort: function (n) { return n + "개국"; },
      clusterLabel: function (n) { return n + "개국"; },
      clusterLabel2: function (a, b) { return a + " · " + b; },
      clusterLabelMany: function (a, n) { return a + " 외 " + n + "개국"; },
      clusterAria: function (n, c) { return n + "개국 통합 · " + c + "곳 · 클릭하면 확대"; },
      countryAria: function (name, c) { return name + " · 보유 DB " + c + "곳"; },
      zoomIn: "확대",
      zoomOut: "축소",
      fallbackMsg: "지도를 불러오지 못했습니다. 국가별 보유 DB 목록입니다.",
      fallbackNoData: "지도 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
      fallbackCount: function (c) { return c + "곳"; }
    },
    en: {
      growthEyebrow: "K-BEAUTY GROWTH MARKET",
      marketEyebrow: "BUYER & DISTRIBUTOR DB",
      dbLabel: "Buyer & distributor DB",
      unitCount: "records",
      unitCountries: "countries",
      tagsAria: "Leading categories",
      popNote: "Personal details and contact information are not shown. We contact buyers after selecting them by category, market and certification requirements.",
      more: function (n) { return "+" + n; },
      clusterShort: function (n) { return n + (n === 1 ? " country" : " countries"); },
      clusterLabel: function (n) { return n + (n === 1 ? " country" : " countries"); },
      clusterLabel2: function (a, b) { return a + " · " + b; },
      clusterLabelMany: function (a, n) { return a + " +" + n; },
      clusterAria: function (n, c) { return n + " countries combined · " + c + " records · click to zoom in"; },
      countryAria: function (name, c) { return name + " · " + c + " records in our DB"; },
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      fallbackMsg: "The map could not be loaded. Country-level DB counts are listed below.",
      fallbackNoData: "The map data could not be loaded. Please try again shortly.",
      fallbackCount: function (c) { return c + " records"; }
    }
  };

  var points = [];
  var meta = null;
  var map = null;
  var layer = null;
  var zoomCtl = null;
  var uidSeq = 0;

  function currentLang() {
    return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "ko";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function nameOf(p, l) { return l === "en" ? (p.country_en || p.country) : p.country; }
  function subNameOf(p, l) { return l === "en" ? "" : (p.country_en || ""); }

  function markerScale() {
    // slightly smaller circles on narrow screens (mobile) so the world view stays readable
    return mapEl.clientWidth < 520 ? 0.82 : 1;
  }
  function pinDiameter(count, k) {
    var d = (20 + 3.0 * Math.sqrt(Math.max(1, count))) * k;
    return Math.round(Math.max(24 * k, Math.min(52 * k, d)) * 10) / 10;
  }
  function clusterDiameter(sum, k) {
    var d = (20 + 3.2 * Math.sqrt(Math.max(1, sum))) * k;
    return Math.round(Math.max(50 * k, Math.min(64 * k, d)) * 10) / 10;
  }

  /* ---------- clustering (screen-space collision merge) ---------- */
  function recomputeCluster(c) {
    var w = 0, sx = 0, sy = 0;
    c.items.forEach(function (m) { w += m.p.count; sx += m.x * m.p.count; sy += m.y * m.p.count; });
    c.sum = w;
    c.x = sx / w;
    c.y = sy / w;
    c.r = clusterDiameter(w, c.k) / 2;
    c.growth = c.items.some(function (m) { return m.p.growth; });
  }

  function buildClusters(zoom) {
    var k = markerScale();
    var items = points.map(function (p) {
      var pt = map.project([p.lat, p.lng], zoom);
      return { p: p, x: pt.x, y: pt.y, r: pinDiameter(p.count, k) / 2 };
    });
    // growth markets first, then larger counts — the "owner" of a cluster is the most important pin
    items.sort(function (a, b) {
      if (a.p.growth !== b.p.growth) return a.p.growth ? -1 : 1;
      return b.p.count - a.p.count;
    });

    var clusters = [];
    items.forEach(function (it) {
      var best = null, bestD = Infinity;
      for (var i = 0; i < clusters.length; i++) {
        var c = clusters[i];
        var dx = it.x - c.x, dy = it.y - c.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < it.r + c.r - 1.5 && d < bestD) { best = c; bestD = d; }
      }
      if (best) {
        best.items.push(it);
        recomputeCluster(best);
      } else {
        clusters.push({ items: [it], x: it.x, y: it.y, r: it.r, sum: it.p.count, growth: it.p.growth, k: k });
      }
    });

    // merge clusters that ended up overlapping after their radius grew
    var changed = true, guard = 0;
    while (changed && guard++ < 12) {
      changed = false;
      for (var i = 0; i < clusters.length && !changed; i++) {
        for (var j = i + 1; j < clusters.length; j++) {
          var a = clusters[i], b = clusters[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          if (Math.sqrt(dx * dx + dy * dy) < a.r + b.r - 2) {
            if (b.sum > a.sum) { clusters[i] = b; clusters[j] = a; a = clusters[i]; b = clusters[j]; }
            a.items = a.items.concat(b.items);
            recomputeCluster(a);
            clusters.splice(j, 1);
            changed = true;
            break;
          }
        }
      }
    }
    return clusters;
  }

  /* ---------- popup ---------- */
  function popupHtml(p, l) {
    var t = TXT[l];
    var name = nameOf(p, l);
    var sub = subNameOf(p, l);
    var tags = p.tags.slice(0, 4);
    var rest = p.tags.slice(4);
    var html = '<div class="gn-pop' + (p.growth ? " gn-pop--growth" : "") + '">';

    html += '<div class="gn-pop__head">';
    html += '<span class="gn-pop__flag"><img src="' + esc(flagBase + p.iso2 + ".png") + '" alt="" width="42" height="29" decoding="async"></span>';
    html += '<div class="gn-pop__titles">';
    html += '<p class="gn-pop__eyebrow">' + esc(p.growth ? t.growthEyebrow : t.marketEyebrow) + "</p>";
    html += '<h3 class="gn-pop__name">' + esc(name) + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</h3>";
    html += "</div></div>";

    html += '<div class="gn-pop__count"><strong>' + p.count + "</strong>" +
      '<span class="gn-pop__unit">' + esc(t.unitCount) + "</span>" +
      "<em>" + esc(t.dbLabel) + "</em></div>";

    html += '<ul class="gn-pop__tags" aria-label="' + esc(t.tagsAria) + '">';
    tags.forEach(function (g) {
      html += "<li>" + esc(l === "en" ? g.en : g.ko) + " <b>" + g.n + "</b></li>";
    });
    if (rest.length) {
      var restText = rest.map(function (g) {
        return (l === "en" ? g.en : g.ko) + " " + g.n;
      }).join(", ");
      html += '<li class="is-more" title="' + esc(restText) + '">' + esc(t.more(rest.length)) + "</li>";
    }
    html += "</ul>";

    html += '<p class="gn-pop__note">' + esc(t.popNote) + "</p>";

    if (ctaHref) {
      var label = l === "en" ? (ctaEn || ctaKo) : (ctaKo || ctaEn);
      if (label) html += '<a class="gn-pop__cta" href="' + esc(ctaHref) + '">' + esc(label) + "</a>";
    }
    html += "</div>";
    return html;
  }

  /* ---------- markers ---------- */
  function addCountryMarker(p, l, t, k) {
    var d = pinDiameter(p.count, k);
    var name = nameOf(p, l);
    var prio = (p.growth ? -100000 : 0) - p.count;
    var uid = "gn-" + (++uidSeq);
    var icon = L.divIcon({
      className: "gn-marker" + (p.growth ? " gn-marker--growth" : ""),
      html: '<span class="gn-pin' + (p.growth ? " gn-pin--growth" : "") + '" style="--gn-d:' + d + 'px">' + p.count + "</span>",
      iconSize: [d, d],
      iconAnchor: [d / 2, d / 2],
      popupAnchor: [0, -Math.round(d / 2) - 1]
    });
    var m = L.marker([p.lat, p.lng], {
      icon: icon,
      title: name,
      alt: name,
      riseOnHover: true,
      zIndexOffset: (p.growth ? 1000 : 0) + p.count
    });
    m.bindTooltip('<span class="gn-label__t">' + esc(name) + "</span>", {
      permanent: true,
      direction: "bottom",
      offset: [0, Math.round(d / 2) + 3],
      opacity: 1,
      interactive: false,
      className: "gn-label" + (p.growth ? " gn-label--growth" : "")
    });
    m.on("tooltipopen", function (e) {
      var el = e.tooltip.getElement();
      if (el) {
        el.setAttribute("data-gn-prio", String(prio));
        el.setAttribute("data-gn-owner", uid);
      }
      var mel = m.getElement();
      if (mel) mel.setAttribute("data-gn-id", uid);
    });
    m.bindPopup(popupHtml(p, l), {
      maxWidth: 330,
      minWidth: 250,
      offset: [0, -1],
      className: "gn-popup",
      closeButton: true,
      autoPan: true,
      autoPanPaddingTopLeft: [56, 56],
      autoPanPaddingBottomRight: [20, 20]
    });
    m.addTo(layer);
    var el = m.getElement();
    if (el) el.setAttribute("aria-label", t.countryAria(name, p.count));
  }

  function addClusterMarker(c, l, t, k) {
    var d = clusterDiameter(c.sum, k);
    var n = c.items.length;
    var names = c.items.map(function (it) { return nameOf(it.p, l); });
    var labelText = n === 2 ? t.clusterLabel2(names[0], names[1]) : t.clusterLabelMany(names[0], n - 1);
    var prio = (c.growth ? -100000 : 0) - c.sum;
    var uid = "gn-" + (++uidSeq);
    var ll = map.unproject(L.point(c.x, c.y), map.getZoom());
    var icon = L.divIcon({
      className: "gn-marker gn-marker--cluster" + (c.growth ? " gn-marker--growth" : ""),
      html: '<span class="gn-cluster' + (c.growth ? " gn-cluster--growth" : "") + '" style="--gn-d:' + d + 'px">' +
        '<span class="gn-cluster__n">' + c.sum + "</span>" +
        '<span class="gn-cluster__c' + (l === "en" ? " gn-cluster__c--en" : "") + '">' + esc(t.clusterShort(n)) + "</span></span>",
      iconSize: [d, d],
      iconAnchor: [d / 2, d / 2]
    });
    var m = L.marker(ll, {
      icon: icon,
      title: labelText,
      riseOnHover: true,
      zIndexOffset: 600 + c.sum
    });
    m.bindTooltip('<span class="gn-label__t">' + esc(labelText) + "</span>", {
      permanent: true,
      direction: "bottom",
      offset: [0, Math.round(d / 2) + 3],
      opacity: 1,
      interactive: false,
      className: "gn-label gn-label--cluster" + (c.growth ? " gn-label--growth" : "")
    });
    m.on("tooltipopen", function (e) {
      var el = e.tooltip.getElement();
      if (el) {
        el.setAttribute("data-gn-prio", String(prio));
        el.setAttribute("data-gn-owner", uid);
      }
      var mel = m.getElement();
      if (mel) mel.setAttribute("data-gn-id", uid);
    });
    m.on("click", function () {
      var b = L.latLngBounds(c.items.map(function (it) { return [it.p.lat, it.p.lng]; }));
      map.fitBounds(b, { padding: [56, 56], maxZoom: 4.5, animate: true });
    });
    m.addTo(layer);
    var el = m.getElement();
    if (el) el.setAttribute("aria-label", t.clusterAria(n, c.sum));
  }

  function render() {
    if (!map || !layer) return;
    var l = currentLang();
    var t = TXT[l];
    var k = markerScale();
    layer.clearLayers();
    var clusters = buildClusters(map.getZoom());
    clusters.forEach(function (c) {
      if (c.items.length === 1) addCountryMarker(c.items[0].p, l, t, k);
      else addClusterMarker(c, l, t, k);
    });
    scheduleLabels();
  }

  /* ---------- label collision: keep labels of the most important pins visible ---------- */
  var labelTimer = null;
  function scheduleLabels() {
    if (window.requestAnimationFrame) window.requestAnimationFrame(relayoutLabels);
    if (labelTimer) clearTimeout(labelTimer);
    labelTimer = setTimeout(relayoutLabels, 260);
  }
  function relayoutLabels() {
    if (!map || !mapEl) return;
    var els = Array.prototype.slice.call(mapEl.querySelectorAll(".leaflet-tooltip.gn-label"));
    if (!els.length) return;

    // the mobile world view is a clean cluster map — names appear once zoomed in
    if (mapEl.clientWidth < 520 && map.getZoom() < 1.75) {
      els.forEach(function (el) { el.classList.add("is-collapsed"); });
      return;
    }
    els.forEach(function (el) { el.classList.remove("is-collapsed"); });

    var box = mapEl.getBoundingClientRect();
    var pins = Array.prototype.slice.call(mapEl.querySelectorAll(".leaflet-marker-icon")).map(function (el) {
      var r = el.getBoundingClientRect();
      return { id: el.getAttribute("data-gn-id"), cx: r.left + r.width / 2, cy: r.top + r.height / 2, rad: r.width / 2 };
    }).filter(function (o) { return o.rad > 0; });
    function hitsPin(r, owner) {
      for (var i = 0; i < pins.length; i++) {
        var c = pins[i];
        if (c.id && c.id === owner) continue;
        var nx = Math.max(r.left, Math.min(c.cx, r.right));
        var ny = Math.max(r.top, Math.min(c.cy, r.bottom));
        var dx = c.cx - nx, dy = c.cy - ny;
        if (dx * dx + dy * dy < (c.rad + 2) * (c.rad + 2)) return true;
      }
      return false;
    }

    var items = els.map(function (el) {
      var p = parseFloat(el.getAttribute("data-gn-prio"));
      return { el: el, owner: el.getAttribute("data-gn-owner"), prio: isFinite(p) ? p : 1e9, r: el.getBoundingClientRect() };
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
      if (hitsPin(r, it.owner)) { it.el.classList.add("is-collapsed"); return; }
      for (var i = 0; i < kept.length; i++) {
        var q = kept[i];
        if (!(r.right + PAD < q.left || r.left - PAD > q.right || r.bottom + PAD < q.top || r.top - PAD > q.bottom)) {
          it.el.classList.add("is-collapsed");
          return;
        }
      }
      kept.push(r);
    });
  }

  /* ---------- chrome / language ---------- */
  function updateChrome() {
    var t = TXT[currentLang()];
    if (!zoomCtl) return;
    var box = zoomCtl.getContainer();
    if (!box) return;
    var zi = box.querySelector(".leaflet-control-zoom-in");
    var zo = box.querySelector(".leaflet-control-zoom-out");
    if (zi) { zi.title = t.zoomIn; zi.setAttribute("aria-label", t.zoomIn); }
    if (zo) { zo.title = t.zoomOut; zo.setAttribute("aria-label", t.zoomOut); }
  }

  function refreshLanguage() {
    updateChrome();
    if (map) render();
    else renderFallbackList();
  }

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

  /* ---------- map ---------- */
  function fitAll(animate) {
    if (!map || !points.length) return;
    var b = L.latLngBounds(points.map(function (p) { return [p.lat, p.lng]; }));
    var narrow = mapEl.clientWidth < 520;
    map.fitBounds(b, {
      padding: narrow ? [20, 20] : [32, 32],
      maxZoom: 3,
      animate: !!animate
    });
  }

  function initMap() {
    if (loadingEl) loadingEl.hidden = true;

    map = L.map(mapEl, {
      center: [25, 20],
      zoom: 2,
      minZoom: 0.5,
      maxZoom: 7,
      zoomSnap: 0.1,
      zoomDelta: 0.5,
      zoomControl: false,
      scrollWheelZoom: false,
      worldCopyJump: true,
      attributionControl: true
    });
    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');

    zoomCtl = L.control.zoom({
      position: "topleft",
      zoomInTitle: TXT[currentLang()].zoomIn,
      zoomOutTitle: TXT[currentLang()].zoomOut
    }).addTo(map);

    L.tileLayer(TILE_BASE, {
      maxZoom: 16,
      attribution: TILE_ATTR
    }).addTo(map);
    // light reference layer: borders & place names (sits below the markers)
    L.tileLayer(TILE_REF, {
      maxZoom: 16,
      pane: "overlayPane"
    }).addTo(map);

    layer = L.layerGroup().addTo(map);

    map.on("zoomend", function () { render(); });
    map.on("moveend", scheduleLabels);
    map.on("resize", function () { map.invalidateSize(); scheduleLabels(); });

    updateChrome();
    fitAll(false);
    render();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleLabels);
    }
    // labels can only be measured once Leaflet has positioned the tooltip panes
    setTimeout(scheduleLabels, 120);
    setTimeout(scheduleLabels, 600);
    // and again when the section scrolls into view
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) scheduleLabels(); });
      }, { threshold: 0.05 });
      io.observe(mapEl);
    }
  }

  /* ---------- fallback (data or Leaflet unavailable) ---------- */
  function renderFallbackList(msg) {
    if (!fallbackEl) return;
    var t = TXT[currentLang()];
    if (mapEl) mapEl.style.display = "none";
    if (loadingEl) loadingEl.hidden = true;
    fallbackEl.hidden = false;
    if (fallbackMsgEl) fallbackMsgEl.textContent = msg || t.fallbackMsg;
    if (fallbackListEl) {
      fallbackListEl.innerHTML = "";
      points.forEach(function (p) {
        var li = document.createElement("li");
        var nm = document.createElement("span");
        nm.textContent = nameOf(p, currentLang());
        var ct = document.createElement("b");
        ct.textContent = t.fallbackCount(p.count);
        li.appendChild(nm);
        li.appendChild(ct);
        fallbackListEl.appendChild(li);
      });
    }
  }

  /* ---------- window resize: rebuild marker sizes on breakpoint change ---------- */
  var lastScale = null;
  window.addEventListener("resize", function () {
    if (!map) return;
    var k = markerScale();
    if (lastScale !== null && k !== lastScale) render();
    lastScale = k;
    scheduleLabels();
  });

  /* ---------- boot ---------- */
  function load() {
    fetch(dataSrc, { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        points = Array.isArray(data && data.points) ? data.points : [];
        meta = data || null;
        if (typeof window.L === "undefined") {
          renderFallbackList();
          return;
        }
        lastScale = markerScale();
        initMap();
      })
      .catch(function () {
        renderFallbackList();
      });
  }

  watchLanguage();
  load();
})();
