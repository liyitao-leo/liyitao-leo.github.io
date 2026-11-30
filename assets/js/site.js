/* ============================================================
 * 【全站交互脚本】assets/js/site.js
 * 包含 4 个独立功能模块：
 *   1. 链接新开标签页（读取 _config.yml 的 link_target_mode）
 *   2. 联系我页面的邮箱一键复制按钮
 *   3. 爱好页摄影相册灯箱（点击放大、左右切换、ESC 关闭）
 *   4. 爱好页 3D 可拖拽矢量地球（读取 _data/travels.yml）
 * ============================================================ */

(function () {
  "use strict";

  /* ----------------------------------------------------------
   * 1. 页面跳转自动新开标签页
   * ---------------------------------------------------------- */
  function initLinkTargets() {
    var mode = (document.body.getAttribute("data-link-mode") || "all").toLowerCase();
    var links = document.querySelectorAll("a[href]");
    var currentPath = window.location.pathname.replace(/\/index\.html$/, "/");

    links.forEach(function (link) {
      var rawHref = (link.getAttribute("href") || "").trim();
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:") || rawHref.startsWith("javascript:")) {
        return;
      }
      if (link.classList.contains("skip-link") || link.hasAttribute("target")) {
        return;
      }

      var url;
      try {
        url = new URL(rawHref, window.location.href);
      } catch (e) {
        return;
      }

      var isExternal = url.origin !== window.location.origin;
      var targetPath = url.pathname.replace(/\/index\.html$/, "/");
      var isSamePageAnchor = !isExternal && targetPath === currentPath && url.hash;

      if (isSamePageAnchor) {
        return;
      }

      if (mode === "all" || isExternal) {
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  /* ----------------------------------------------------------
   * 2. 多邮箱一键复制按钮
   * ---------------------------------------------------------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.focus();
      area.select();
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("Copy failed"));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  function initCopyButtons() {
    var buttons = document.querySelectorAll("[data-copy]");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-copy");
        if (!value) return;
        copyText(value).then(function () {
          var defaultLabel = btn.getAttribute("data-label-default") || "复制";
          var copiedLabel = btn.getAttribute("data-label-copied") || "已复制 ✓";
          btn.textContent = copiedLabel;
          btn.classList.add("is-copied");
          window.clearTimeout(btn._copyTimer);
          btn._copyTimer = window.setTimeout(function () {
            btn.textContent = defaultLabel;
            btn.classList.remove("is-copied");
          }, 1800);
        }).catch(function () {
          window.prompt("请手动复制：", value);
        });
      });
    });
  }

  /* ----------------------------------------------------------
   * 3. 分主题摄影相册米白翻阅视图（原比例、键盘 + 触摸滑动）
   * ---------------------------------------------------------- */
  function initLightbox() {
    var dataEl = document.getElementById("albums-data");
    var modal = document.getElementById("album-reader");
    if (!dataEl || !modal) return;
    if (modal.parentElement !== document.body) {
      document.body.appendChild(modal);
    }

    var albums = [];
    try {
      albums = JSON.parse(dataEl.textContent || "[]");
    } catch (e) {
      return;
    }

    var albumMap = {};
    albums.forEach(function (a) {
      if (a && a.id) albumMap[a.id] = a;
    });

    var titleEl = modal.querySelector(".reader-album-title");
    var dateEl = modal.querySelector(".reader-album-date");
    var imgEl = modal.querySelector(".reader-img");
    var capEl = modal.querySelector(".reader-caption");
    var counterEl = modal.querySelector(".reader-counter");
    var prevBtn = modal.querySelector("[data-reader-prev]");
    var nextBtn = modal.querySelector("[data-reader-next]");
    var thumbsWrap = modal.querySelector("[data-reader-thumbs]");
    var stageEl = modal.querySelector("[data-reader-stage]");
    var closeEls = modal.querySelectorAll("[data-reader-close]");

    var activeAlbum = null;
    var activeIndex = 0;
    var touchStartX = null;

    function pad2(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function renderPhoto(index) {
      if (!activeAlbum || !activeAlbum.photos || !activeAlbum.photos.length) return;
      var total = activeAlbum.photos.length;
      activeIndex = (index + total) % total;
      var photo = activeAlbum.photos[activeIndex];

      imgEl.src = photo.src || "";
      imgEl.alt = photo.caption || activeAlbum.title || "";
      capEl.textContent = photo.caption || "";
      counterEl.textContent = pad2(activeIndex + 1) + " / " + pad2(total);

      if (prevBtn) prevBtn.hidden = total <= 1;
      if (nextBtn) nextBtn.hidden = total <= 1;

      var thumbBtns = thumbsWrap.querySelectorAll(".reader-thumb");
      thumbBtns.forEach(function (btn, idx) {
        btn.classList.toggle("is-active", idx === activeIndex);
      });
    }

    function buildThumbs(photos) {
      thumbsWrap.innerHTML = "";
      if (photos.length <= 1) {
        thumbsWrap.hidden = true;
        return;
      }
      thumbsWrap.hidden = false;
      photos.forEach(function (photo, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "reader-thumb";
        btn.setAttribute("aria-label", pad2(idx + 1));
        var img = document.createElement("img");
        img.src = photo.src;
        img.alt = photo.caption || "";
        img.loading = "lazy";
        btn.appendChild(img);
        btn.addEventListener("click", function () {
          renderPhoto(idx);
        });
        thumbsWrap.appendChild(btn);
      });
    }

    function openAlbum(albumId, startIndex) {
      var album = albumMap[albumId];
      if (!album || !album.photos || !album.photos.length) return;
      activeAlbum = album;
      titleEl.textContent = album.title || "";
      dateEl.textContent = album.date || "";
      buildThumbs(album.photos);
      renderPhoto(startIndex || 0);
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeReader() {
      modal.hidden = true;
      document.body.style.overflow = "";
    }

    window.openPhotoAlbum = openAlbum;
    window.hasPhotoAlbum = function (albumId) {
      return Boolean(albumId && albumMap[albumId] && albumMap[albumId].photos && albumMap[albumId].photos.length > 0);
    };

    document.addEventListener("click", function (ev) {
      var trigger = ev.target.closest("[data-open-album]");
      if (!trigger) return;
      var id = trigger.getAttribute("data-open-album");
      if (id && albumMap[id]) {
        openAlbum(id, 0);
      }
    });

    closeEls.forEach(function (el) {
      el.addEventListener("click", closeReader);
    });

    if (prevBtn) prevBtn.addEventListener("click", function () { renderPhoto(activeIndex - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { renderPhoto(activeIndex + 1); });

    document.addEventListener("keydown", function (event) {
      if (modal.hidden) return;
      if (event.key === "Escape") closeReader();
      if (event.key === "ArrowLeft") renderPhoto(activeIndex - 1);
      if (event.key === "ArrowRight") renderPhoto(activeIndex + 1);
    });

    if (stageEl) {
      stageEl.addEventListener("touchstart", function (ev) {
        if (ev.touches && ev.touches.length === 1) {
          touchStartX = ev.touches[0].clientX;
        }
      }, { passive: true });
      stageEl.addEventListener("touchend", function (ev) {
        if (touchStartX === null || !ev.changedTouches || !ev.changedTouches.length) return;
        var dx = ev.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) > 42) {
          renderPhoto(dx < 0 ? activeIndex + 1 : activeIndex - 1);
        }
      }, { passive: true });
    }
  }

  /* ----------------------------------------------------------
   * 4. 「我的足迹」3D 线稿地球（HiDPI Canvas + 三级缩放 + 按需加载省市界）
   * ---------------------------------------------------------- */
  function initTravelGlobe() {
    var shell = document.querySelector("[data-travel-globe]");
    if (!shell || !window.d3 || !window.topojson) return;

    var canvas = shell.querySelector(".footprint-canvas");
    var dataEl = shell.querySelector(".travel-globe-data");
    var geoBase = (shell.getAttribute("data-geo-base") || "").replace(/\/$/, "");
    var geoVer = shell.getAttribute("data-geo-ver") || "2";
    var isEn = shell.getAttribute("data-lang") === "en";

    var toggleBtn = shell.querySelector("[data-globe-toggle]");
    var resetBtn = shell.querySelector("[data-globe-reset]");
    var zoomInBtn = shell.querySelector("[data-globe-zoom-in]");
    var zoomOutBtn = shell.querySelector("[data-globe-zoom-out]");
    var indexButtons = Array.prototype.slice.call(shell.querySelectorAll("[data-place-index]"));

    var cardTitle = shell.querySelector("[data-card-title]");
    var cardType = shell.querySelector("[data-card-type]");
    var cardMeta = shell.querySelector("[data-card-meta]");
    var cardNote = shell.querySelector("[data-card-note]");
    var cardAlbumWrap = shell.querySelector("[data-card-album-wrap]");
    var cardAlbumBtn = shell.querySelector("[data-card-album]");

    var places = [];
    try {
      places = JSON.parse(dataEl.textContent || "[]");
    } catch (e) {
      places = [];
    }

    var TYPE_LABELS = {
      study: { zh: "求学", en: "Study" },
      exchange: { zh: "交流", en: "Exchange" },
      competition: { zh: "竞赛", en: "Competition" },
      trip: { zh: "出行", en: "Trip" },
      home: { zh: "家乡", en: "Home" }
    };

    var DEFAULT_ROT = [-96, -34, 0];
    var MIN_ZOOM = 1;
    var MAX_ZOOM = 12;

    var rotation = DEFAULT_ROT.slice();
    var zoom = 1;
    var selectedIndex = 0;
    var hoveredPinIndex = -1;
    var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var autoSpin = !prefersReduced;
    var anim = null;

    var cssSize = 368;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var ctx = canvas.getContext("2d");

    var projection = window.d3.geoOrthographic().clipAngle(90);
    var pathGen = window.d3.geoPath(projection, ctx);
    var graticuleData = window.d3.geoGraticule10();

    // 地理图层缓存（worldBase 首屏加载，其余在点击/放大时按需加载一次）
    var worldCountries = [];
    var chinaJd = null;
    var detailCache = {
      cnProvs: null,
      cnProvMesh: null,
      ruAdmin1: null,
      refCities: null,
      provinces: {}
    };
    var pendingFetches = {};

    // 不画城市间的连线，避免城市较多时中国区域出现网状干扰线

    function clamp(v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    }

    function fetchJsonOnce(key, url) {
      if (pendingFetches[key]) return pendingFetches[key];
      var sep = url.indexOf("?") === -1 ? "?" : "&";
      pendingFetches[key] = fetch(url + sep + "v=" + geoVer)
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
      return pendingFetches[key];
    }

    function ensureRegionData(regionKey) {
      var tasks = [];
      // 只要放大或点到中国地点，按需加载中国省界
      if (!detailCache.cnProvs && (!regionKey || regionKey.indexOf("cn") === 0)) {
        tasks.push(
          fetchJsonOnce("cnProvs", geoBase + "/china-provinces.topo.json").then(function (topo) {
            if (!topo) return;
            var objKey = Object.keys(topo.objects)[0];
            detailCache.cnProvs = window.topojson.feature(topo, topo.objects[objKey]).features;
            detailCache.cnProvMesh = window.topojson.mesh(topo, topo.objects[objKey], function (a, b) { return a !== b; });
          })
        );
      }
      // 辽宁/四川地级市精细边界
      if (regionKey && /^cn-\d{6}$/.test(regionKey) && !detailCache.provinces[regionKey]) {
        tasks.push(
          fetchJsonOnce(regionKey, geoBase + "/" + regionKey + ".topo.json").then(function (topo) {
            if (!topo) return;
            var objKey = Object.keys(topo.objects)[0];
            detailCache.provinces[regionKey] = {
              features: window.topojson.feature(topo, topo.objects[objKey]).features,
              mesh: window.topojson.mesh(topo, topo.objects[objKey], function (a, b) { return a !== b; })
            };
          })
        );
      }
      // 俄罗斯州界 + 周边大城市
      if (regionKey === "ru" && !detailCache.ruAdmin1) {
        tasks.push(
          fetchJsonOnce("ruAdmin1", geoBase + "/ru-admin1.topo.json").then(function (topo) {
            if (!topo) return;
            var objKey = Object.keys(topo.objects)[0];
            detailCache.ruAdmin1 = window.topojson.feature(topo, topo.objects[objKey]);
          })
        );
        tasks.push(
          fetchJsonOnce("refCities", geoBase + "/ref-cities.json").then(function (data) {
            if (data) detailCache.refCities = data;
          })
        );
      }
      if (tasks.length) {
        Promise.all(tasks).then(function () {
          draw();
        });
      }
    }

    function ensureVisibleDetails() {
      if (zoom < 1.5) return;
      var centerLonLat = [-rotation[0], -rotation[1]];
      if (centerLonLat[0] > 70 && centerLonLat[0] < 140 && centerLonLat[1] > 15 && centerLonLat[1] < 56) {
        ensureRegionData("cn");
      }
      if (zoom < 2.2) return;
      // 根据当前视野中心，自动按需加载附近已标记地点的省份/区域细节包
      places.forEach(function (p) {
        if (!p.region) return;
        var dist = window.d3.geoDistance([Number(p.lon), Number(p.lat)], centerLonLat);
        if (dist < 0.28) {
          ensureRegionData(p.region);
        }
      });
    }

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      cssSize = Math.max(240, Math.round(rect.width || 368));
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(cssSize * dpr);
      canvas.height = Math.round(cssSize * dpr);
      draw();
    }

    function updateButtons() {
      if (toggleBtn) {
        toggleBtn.textContent = isEn
          ? (autoSpin ? "Pause Spin" : "Resume Spin")
          : (autoSpin ? "暂停自转" : "继续自转");
      }
      if (resetBtn) {
        resetBtn.hidden = zoom <= 1.25;
      }
    }

    function updateCard(index, scrollList) {
      if (!places.length) return;
      selectedIndex = index;
      var p = places[index];
      cardTitle.textContent = isEn ? (p.name_en || p.name_zh || "") : (p.name_zh || "");
      if (cardType) cardType.textContent = "";
      var loc = isEn ? (p.place_en || p.place_zh || "") : (p.place_zh || "");
      cardMeta.textContent = [loc, p.date].filter(Boolean).join(" · ");
      cardNote.textContent = isEn ? (p.note_en || p.note_zh || "") : (p.note_zh || "");

      if (cardAlbumWrap && cardAlbumBtn) {
        if (p.album && window.hasPhotoAlbum && window.hasPhotoAlbum(p.album)) {
          cardAlbumWrap.hidden = false;
          cardAlbumBtn.setAttribute("data-open-album", p.album);
        } else {
          cardAlbumWrap.hidden = true;
          cardAlbumBtn.removeAttribute("data-open-album");
        }
      }

      var listEl = shell.querySelector("[data-globe-index]");
      indexButtons.forEach(function (btn, idx) {
        var active = idx === index;
        btn.classList.toggle("is-active", active);
        // 只滚动城市列表内部，绝不触发整个网页窗口跳动
        if (active && scrollList && listEl) {
          var itemTop = btn.offsetTop;
          var itemBottom = itemTop + btn.offsetHeight;
          if (itemTop < listEl.scrollTop) {
            listEl.scrollTop = itemTop;
          } else if (itemBottom > listEl.scrollTop + listEl.clientHeight) {
            listEl.scrollTop = itemBottom - listEl.clientHeight;
          }
        }
      });
    }

    function animateTo(targetRot, targetZoom, duration) {
      autoSpin = false;
      updateButtons();
      anim = {
        startRot: rotation.slice(),
        endRot: [targetRot[0], targetRot[1], 0],
        startZoom: zoom,
        endZoom: clamp(targetZoom, MIN_ZOOM, MAX_ZOOM),
        startTime: performance.now(),
        duration: duration || 880
      };
    }

    function focusPlace(index) {
      var p = places[index];
      if (!p) return;
      updateCard(index, true);
      if (p.region) ensureRegionData(p.region);
      var targetZoom = Number(p.zoom) || 8.0;
      animateTo([-Number(p.lon), -Number(p.lat), 0], targetZoom, 900);
    }

    function getPinScreenPositions() {
      var centerLonLat = [-rotation[0], -rotation[1]];
      var list = [];
      places.forEach(function (place, idx) {
        var coords = [Number(place.lon), Number(place.lat)];
        if (window.d3.geoDistance(coords, centerLonLat) >= Math.PI / 2 - 0.03) return;
        var pt = projection(coords);
        if (!pt) return;
        list.push({ idx: idx, x: pt[0], y: pt[1], place: place });
      });
      return list;
    }

    function boxesOverlap(a, b) {
      return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
    }

    function drawLabelsWithCollision(candidates, cx, cy, baseR, maxCount, fontCss, fillCss, dotColor, reservedBoxes) {
      var placedBoxes = reservedBoxes ? reservedBoxes.slice() : [];
      var drawn = 0;
      ctx.font = fontCss;
      ctx.textBaseline = "middle";

      candidates.sort(function (a, b) { return (b.priority || 0) - (a.priority || 0); });

      for (var i = 0; i < candidates.length && drawn < maxCount; i++) {
        var c = candidates[i];
        var dx = c.x - cx;
        var dy = c.y - cy;
        if (dx * dx + dy * dy > (baseR - 14) * (baseR - 14)) continue;

        var tw = ctx.measureText(c.text).width;
        var sides = c.offsetX !== undefined
          ? [{ align: "left", ox: c.offsetX }]
          : [{ align: "left", ox: 6 }, { align: "right", ox: -6 }];

        var chosen = null;
        for (var s = 0; s < sides.length; s++) {
          var side = sides[s];
          var x1 = side.align === "left" ? c.x + side.ox - 3 : c.x + side.ox - tw - 3;
          var x2 = side.align === "left" ? c.x + side.ox + tw + 4 : c.x + side.ox + 4;
          var box = { x1: x1, y1: c.y - 8, x2: x2, y2: c.y + 8 };
          if (box.x2 > cx + baseR - 6 || box.x1 < cx - baseR + 6) continue;
          var hits = false;
          for (var j = 0; j < placedBoxes.length; j++) {
            if (boxesOverlap(box, placedBoxes[j])) { hits = true; break; }
          }
          if (!hits) {
            chosen = { side: side, box: box };
            break;
          }
        }
        if (!chosen) continue;

        placedBoxes.push(chosen.box);
        drawn++;

        if (dotColor) {
          ctx.beginPath();
          ctx.arc(c.x, c.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = dotColor;
          ctx.stroke();
        }

        ctx.textAlign = chosen.side.align;
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255,255,255,0.92)";
        ctx.strokeText(c.text, c.x + chosen.side.ox, c.y);
        ctx.fillStyle = fillCss;
        ctx.fillText(c.text, c.x + chosen.side.ox, c.y);
      }
      ctx.textAlign = "left";
      return placedBoxes;
    }

    function draw() {
      if (!ctx) return;
      var cx = cssSize / 2;
      var cy = cssSize / 2;
      var baseR = cssSize * 0.468;
      var scaledR = baseR * zoom;

      projection.scale(scaledR).translate([cx, cy]).rotate(rotation);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssSize, cssSize);

      // 圆形球面/透镜裁剪框
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.clip();

      // 1. 白色纸质球面底色（全球视角带微弱球面阴影，放大后趋于纯净白纸）
      var shadeMix = clamp(1 - (zoom - 1) / 3, 0, 1);
      if (shadeMix > 0.05) {
        var grad = ctx.createRadialGradient(cx - baseR * 0.28, cy - baseR * 0.3, baseR * 0.08, cx, cy, baseR);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.75, "#fcfbf8");
        grad.addColorStop(1, "rgba(235, 231, 221, " + (0.75 * shadeMix).toFixed(2) + ")");
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = "#ffffff";
      }
      ctx.fillRect(0, 0, cssSize, cssSize);

      // 2. 极细虚线经纬网
      ctx.beginPath();
      pathGen(graticuleData);
      ctx.setLineDash([2, 4]);
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = "rgba(182, 177, 166, 0.42)";
      ctx.stroke();
      ctx.setLineDash([]);

      // 3. 陆地（统一淡米色）与细墨线海岸线/国界
      var borderAlpha = clamp((zoom - 1.4) / 2.2, 0.22, 0.85);
      for (var i = 0; i < worldCountries.length; i++) {
        ctx.beginPath();
        pathGen(worldCountries[i]);
        ctx.fillStyle = "#f4f1ea";
        ctx.fill();
        ctx.lineWidth = zoom > 3 ? 0.8 : 0.65;
        ctx.strokeStyle = "rgba(104, 100, 92, " + borderAlpha.toFixed(2) + ")";
        ctx.stroke();
      }

      // 南海九段线
      if (chinaJd) {
        ctx.beginPath();
        pathGen(chinaJd);
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = "rgba(104, 100, 92, 0.65)";
        ctx.stroke();
      }

      // 4. 第二级缩放（>= 2.3x）：中国省界与俄罗斯州界淡入
      var level2Alpha = clamp((zoom - 2.3) / 1.5, 0, 1);
      var centerLonLat = [-rotation[0], -rotation[1]];

      if (level2Alpha > 0.02 && detailCache.cnProvs) {
        // 用高精度 DataV 省界轮廓覆写中国陆地，使放大后的海岸线更精细
        for (var pIdx = 0; pIdx < detailCache.cnProvs.length; pIdx++) {
          ctx.beginPath();
          pathGen(detailCache.cnProvs[pIdx]);
          ctx.fillStyle = "#f4f1ea";
          ctx.fill();
          ctx.lineWidth = 0.75;
          ctx.strokeStyle = "rgba(104, 100, 92, " + (0.68 * level2Alpha).toFixed(2) + ")";
          ctx.stroke();
        }
        if (detailCache.cnProvMesh) {
          ctx.beginPath();
          pathGen(detailCache.cnProvMesh);
          ctx.lineWidth = 0.6;
          ctx.strokeStyle = "rgba(142, 136, 124, " + (0.8 * level2Alpha).toFixed(2) + ")";
          ctx.stroke();
        }
      }

      if (level2Alpha > 0.02 && detailCache.ruAdmin1) {
        ctx.beginPath();
        pathGen(detailCache.ruAdmin1);
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = "rgba(146, 140, 129, " + (0.78 * level2Alpha).toFixed(2) + ")";
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 5. 第三级缩放（>= 4.5x）：辽宁/四川地级市界与周边城市名
      var level3Alpha = clamp((zoom - 4.5) / 1.8, 0, 1);
      var activePlace = places[selectedIndex];
      var activeShortName = activePlace ? (isEn ? activePlace.name_en : activePlace.name_zh) : "";

      if (level3Alpha > 0.02) {
        Object.keys(detailCache.provinces).forEach(function (regKey) {
          var provData = detailCache.provinces[regKey];
          if (!provData) return;
          for (var k = 0; k < provData.features.length; k++) {
            var feat = provData.features[k];
            var isMatchedCity = activePlace && (
              feat.properties.zh === activePlace.name_zh ||
              feat.properties.en === activePlace.name_en
            );
            if (isMatchedCity) {
              ctx.beginPath();
              pathGen(feat);
              ctx.fillStyle = "rgba(81, 59, 38, " + (0.09 * level3Alpha).toFixed(3) + ")";
              ctx.fill();
            }
          }
          if (provData.mesh) {
            ctx.beginPath();
            pathGen(provData.mesh);
            ctx.lineWidth = 0.55;
            ctx.strokeStyle = "rgba(170, 163, 150, " + (0.85 * level3Alpha).toFixed(2) + ")";
            ctx.stroke();
          }
        });
      }

      // 6. 预先计算全部可见足迹标记的占位框（所有标记点均尽量显示地名，自动避让四方向不重叠）
      var pins = getPinScreenPositions();
      var pinReserved = [];
      var pinLayouts = [];
      var orderedPins = pins.slice().sort(function (a, b) {
        return (b.idx === selectedIndex ? 1 : 0) - (a.idx === selectedIndex ? 1 : 0);
      });
      orderedPins.forEach(function (pin) {
        var isActive = pin.idx === selectedIndex;
        var isHover = pin.idx === hoveredPinIndex;
        var r = isActive ? 5.2 : (isHover ? 4.8 : 3.8);
        pinReserved.push({ x1: pin.x - r - 2, y1: pin.y - r - 2, x2: pin.x + r + 2, y2: pin.y + r + 2 });
        var pName = isEn ? (pin.place.name_en || pin.place.name_zh) : pin.place.name_zh;
        ctx.font = (isActive ? "600 12px " : "400 10.5px ") + '"LXGW WenKai", Georgia, serif';
        var tw = ctx.measureText(pName).width;
        var placements = [
          { align: "left", x: pin.x + r + 6, y: pin.y, box: { x1: pin.x + r + 4, y1: pin.y - 7, x2: pin.x + r + 8 + tw, y2: pin.y + 7 } },
          { align: "right", x: pin.x - r - 6, y: pin.y, box: { x1: pin.x - r - 8 - tw, y1: pin.y - 7, x2: pin.x - r - 4, y2: pin.y + 7 } },
          { align: "center", x: pin.x, y: pin.y - r - 9, box: { x1: pin.x - tw / 2 - 2, y1: pin.y - r - 16, x2: pin.x + tw / 2 + 2, y2: pin.y - r - 2 } },
          { align: "center", x: pin.x, y: pin.y + r + 10, box: { x1: pin.x - tw / 2 - 2, y1: pin.y + r + 3, x2: pin.x + tw / 2 + 2, y2: pin.y + r + 17 } }
        ];
        var chosen = null;
        for (var pIdx = 0; pIdx < placements.length; pIdx++) {
          var pl = placements[pIdx];
          var b = pl.box;
          if (b.x1 < cx - baseR + 4 || b.x2 > cx + baseR - 4 || b.y1 < cy - baseR + 4 || b.y2 > cy + baseR - 4) continue;
          var hits = pinReserved.some(function (rb) { return boxesOverlap(b, rb); });
          if (!hits) {
            chosen = pl;
            break;
          }
        }
        if (!chosen && isActive) chosen = placements[0];
        if (chosen) pinReserved.push(chosen.box);
        pinLayouts.push({ pin: pin, r: r, isActive: isActive, pName: pName, placement: chosen });
      });

      // 7. 省名与周边地级市/俄罗斯大城市标注（台湾省从第 2 次放大起就靠海侧优先清晰标注，不被厦门遮挡）
      if (level2Alpha > 0.15 && level3Alpha < 0.75 && detailCache.cnProvs) {
        var provLabels = [];
        detailCache.cnProvs.forEach(function (f) {
          var c = f.properties.c;
          if (!c || c.length < 2) return;
          if (window.d3.geoDistance(c, centerLonLat) >= Math.PI / 2 - 0.05) return;
          var pt = projection(c);
          if (!pt) return;
          var isTaiwan = String(f.properties.adcode) === "710000";
          provLabels.push({
            x: pt[0],
            y: pt[1],
            offsetX: isTaiwan ? undefined : -12,
            text: isEn ? f.properties.en : f.properties.zh,
            priority: isTaiwan ? 10 : 1
          });
        });
        ctx.globalAlpha = level2Alpha * (1 - level3Alpha * 0.65);
        drawLabelsWithCollision(provLabels, cx, cy, baseR, 34, '10.5px "LXGW WenKai", Georgia, serif', "#847e73", null, pinReserved);
        ctx.globalAlpha = 1;
      }

      if (level3Alpha > 0.12) {
        var cityCandidates = [];
        var markedNames = {};
        places.forEach(function (pl) {
          if (pl.name_zh) markedNames[pl.name_zh] = true;
          if (pl.name_en) markedNames[pl.name_en] = true;
        });
        // 放大到东南沿海（如厦门）时，确保台湾省标注依然清晰可见
        if (detailCache.cnProvs) {
          detailCache.cnProvs.forEach(function (f) {
            if (String(f.properties.adcode) !== "710000") return;
            var c = f.properties.c;
            if (!c || window.d3.geoDistance(c, centerLonLat) >= Math.PI / 2 - 0.05) return;
            var pt = projection(c);
            if (!pt) return;
            cityCandidates.push({
              x: pt[0],
              y: pt[1],
              offsetX: undefined,
              text: isEn ? f.properties.en : f.properties.zh,
              priority: 10
            });
          });
        }
        Object.keys(detailCache.provinces).forEach(function (regKey) {
          var provData = detailCache.provinces[regKey];
          if (!provData) return;
          provData.features.forEach(function (f) {
            var c = f.properties.c;
            var label = isEn ? f.properties.en : f.properties.zh;
            if (!label || !c || c.length < 2) return;
            if (label === activeShortName || markedNames[label]) return;
            if (window.d3.geoDistance(c, centerLonLat) >= Math.PI / 2 - 0.05) return;
            var pt = projection(c);
            if (!pt) return;
            cityCandidates.push({
              x: pt[0],
              y: pt[1],
              text: label,
              priority: f.properties.p || 1
            });
          });
        });
        if (detailCache.refCities && detailCache.refCities.ru) {
          detailCache.refCities.ru.forEach(function (city) {
            var label = isEn ? city.en : city.zh;
            if (label === activeShortName || markedNames[label]) return;
            if (window.d3.geoDistance(city.c, centerLonLat) >= Math.PI / 2 - 0.05) return;
            var pt = projection(city.c);
            if (!pt) return;
            cityCandidates.push({
              x: pt[0],
              y: pt[1],
              text: label,
              priority: city.p || 1
            });
          });
        }
        ctx.globalAlpha = level3Alpha;
        drawLabelsWithCollision(cityCandidates, cx, cy, baseR, 14, '11px "LXGW WenKai", Georgia, serif', "#5e5a52", "#8e887d", pinReserved);
        ctx.globalAlpha = 1;
      }

      // 8. 绘制暖棕色极简圆点足迹标记（无编号，尽量全部标注地名）
      pinLayouts.slice().reverse().forEach(function (item) {
        var pin = item.pin;
        var r = item.r;
        var isActive = item.isActive;

        if (isActive) {
          ctx.beginPath();
          ctx.arc(pin.x, pin.y, r + 5.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(81, 59, 38, 0.15)";
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(pin.x, pin.y, r + 1.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(pin.x, pin.y, r, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? "#513b26" : "#876e56";
        ctx.fill();

        if (item.placement) {
          ctx.font = (isActive ? "600 12px " : "400 10.5px ") + '"LXGW WenKai", Georgia, serif';
          ctx.textAlign = item.placement.align;
          ctx.lineWidth = 3.2;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.94)";
          ctx.strokeText(item.pName, item.placement.x, item.placement.y);
          ctx.fillStyle = isActive ? "#333332" : "#5e5a52";
          ctx.fillText(item.pName, item.placement.x, item.placement.y);
        }
      });
      ctx.textAlign = "left";

      ctx.restore();

      // 球体外框细墨线
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#cbc6ba";
      ctx.stroke();

      ctx.restore();
    }

    // 指针交互：单指拖拽旋转 + 双指捏合缩放（配合 touch-action: pan-y 保留手机纵向滚屏）
    var pointers = new Map();
    var dragMoved = false;
    var downPos = null;
    var lastSingle = null;
    var lastPinchDist = null;

    function getCanvasCoords(ev) {
      var rect = canvas.getBoundingClientRect();
      return [ev.clientX - rect.left, ev.clientY - rect.top];
    }

    function findHitPin(x, y) {
      var pins = getPinScreenPositions();
      for (var i = pins.length - 1; i >= 0; i--) {
        var dx = x - pins[i].x;
        var dy = y - pins[i].y;
        if (dx * dx + dy * dy <= 16 * 16) return pins[i].idx;
      }
      return -1;
    }

    canvas.addEventListener("pointerdown", function (ev) {
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
      }
      anim = null;
      if (pointers.size === 1) {
        dragMoved = false;
        downPos = [ev.clientX, ev.clientY];
        lastSingle = [ev.clientX, ev.clientY];
        lastPinchDist = null;
        canvas.classList.add("is-dragging");
      } else if (pointers.size === 2) {
        dragMoved = true;
        var pts = Array.from(pointers.values());
        lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      }
    });

    canvas.addEventListener("pointermove", function (ev) {
      if (pointers.has(ev.pointerId)) {
        pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
        if (pointers.size === 1 && lastSingle) {
          var dx = ev.clientX - lastSingle[0];
          var dy = ev.clientY - lastSingle[1];
          if (!dragMoved && downPos && Math.hypot(ev.clientX - downPos[0], ev.clientY - downPos[1]) > 5) {
            dragMoved = true;
            autoSpin = false;
            updateButtons();
          }
          var sens = 0.34 / zoom;
          rotation[0] = (rotation[0] + dx * sens) % 360;
          rotation[1] = clamp(rotation[1] - dy * sens, -72, 72);
          lastSingle = [ev.clientX, ev.clientY];
          ensureVisibleDetails();
          draw();
        } else if (pointers.size === 2) {
          var pts = Array.from(pointers.values());
          var dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (lastPinchDist && dist > 0) {
            zoom = clamp(zoom * (dist / lastPinchDist), MIN_ZOOM, MAX_ZOOM);
            autoSpin = false;
            updateButtons();
            ensureVisibleDetails();
            draw();
          }
          lastPinchDist = dist;
        }
        return;
      }

      // 悬停命中标记时切换小手光标
      var pos = getCanvasCoords(ev);
      var hit = findHitPin(pos[0], pos[1]);
      if (hit !== hoveredPinIndex) {
        hoveredPinIndex = hit;
        canvas.classList.toggle("is-pin-hover", hit !== -1);
        draw();
      }
    });

    function onPointerEnd(ev) {
      var wasSingleTap = ev.type === "pointerup" && pointers.size === 1 && !dragMoved;
      pointers.delete(ev.pointerId);
      if (pointers.size === 0) {
        downPos = null;
        lastSingle = null;
        lastPinchDist = null;
        canvas.classList.remove("is-dragging");
      }
      if (wasSingleTap) {
        var pos = getCanvasCoords(ev);
        var hit = findHitPin(pos[0], pos[1]);
        if (hit !== -1) {
          focusPlace(hit);
        }
      }
    }

    canvas.addEventListener("pointerup", onPointerEnd);
    canvas.addEventListener("pointercancel", onPointerEnd);

    // 双击放大（聚焦双击位置）
    canvas.addEventListener("dblclick", function (ev) {
      var pos = getCanvasCoords(ev);
      var hit = findHitPin(pos[0], pos[1]);
      if (hit !== -1) {
        focusPlace(hit);
        return;
      }
      var lonLat = projection.invert(pos);
      if (!lonLat || isNaN(lonLat[0]) || isNaN(lonLat[1])) return;
      var nextZoom = clamp(zoom * 1.85, MIN_ZOOM, MAX_ZOOM);
      ensureVisibleDetails();
      animateTo([-lonLat[0], -lonLat[1], 0], nextZoom, 620);
    });

    // + / - / 回到全球 / 自转控制
    if (zoomInBtn) {
      zoomInBtn.addEventListener("click", function () {
        var nextZoom = clamp(zoom * 1.65, MIN_ZOOM, MAX_ZOOM);
        if (nextZoom >= 1.5) ensureRegionData("cn");
        animateTo(rotation, nextZoom, 460);
      });
    }

    if (zoomOutBtn) {
      zoomOutBtn.addEventListener("click", function () {
        var nextZoom = clamp(zoom / 1.65, MIN_ZOOM, MAX_ZOOM);
        animateTo(rotation, nextZoom < 1.15 ? 1 : nextZoom, 460);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        animateTo(DEFAULT_ROT, 1, 820);
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        anim = null;
        if (zoom > 1.25 && !autoSpin) {
          animateTo(DEFAULT_ROT, 1, 700);
          return;
        }
        autoSpin = !autoSpin;
        updateButtons();
      });
    }

    indexButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-place-index"));
        focusPlace(idx);
      });
    });

    function tick(now) {
      if (anim) {
        var t = Math.min(1, (now - anim.startTime) / anim.duration);
        var ease = 1 - Math.pow(1 - t, 3);
        var dLon = anim.endRot[0] - anim.startRot[0];
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;
        rotation[0] = anim.startRot[0] + dLon * ease;
        rotation[1] = anim.startRot[1] + (anim.endRot[1] - anim.startRot[1]) * ease;
        zoom = anim.startZoom + (anim.endZoom - anim.startZoom) * ease;
        ensureVisibleDetails();
        updateButtons();
        draw();
        if (t >= 1) anim = null;
      } else if (autoSpin && pointers.size === 0 && zoom <= 1.05) {
        rotation[0] = (rotation[0] + 0.1) % 360;
        draw();
      }
      window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resizeCanvas);
    updateCard(0);
    updateButtons();
    resizeCanvas();

    // 首屏只加载世界基础底图（含标准中国轮廓与九段线）
    fetch(geoBase + "/world-base.topo.json?v=" + geoVer)
      .then(function (res) { return res.json(); })
      .then(function (world) {
        if (world.objects && world.objects.countries) {
          worldCountries = window.topojson.feature(world, world.objects.countries).features;
        }
        if (world.antarctica) {
          worldCountries.push(world.antarctica);
        }
        if (world.objects && world.objects.jd) {
          chinaJd = window.topojson.feature(world, world.objects.jd);
        }
        draw();
        window.requestAnimationFrame(tick);
      })
      .catch(function () {
        draw();
        window.requestAnimationFrame(tick);
      });
  }

  function boot() {
    initLinkTargets();
    initCopyButtons();
    initLightbox();
    initTravelGlobe();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
