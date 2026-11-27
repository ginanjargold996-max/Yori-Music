(function () {
  function injectStudioCSS() {
    if (document.getElementById("nkStudioCssInjected")) return;
    const st = document.createElement("style");
    st.id = "nkStudioCssInjected";
    st.textContent =
      ".nk-studio-card{width:100%;max-width:1040px;max-height:92vh;overflow-y:auto;background:rgba(19,20,27,0.68);background-image:radial-gradient(520px circle at var(--gx,var(--nk-gx,32%)) var(--gy,var(--nk-gy,18%)),rgba(255,255,255,0.12),transparent 58%),linear-gradient(165deg,rgba(255,255,255,0.11) 0%,rgba(255,255,255,0.02) 45%);backdrop-filter:blur(28px) saturate(185%);-webkit-backdrop-filter:blur(28px) saturate(185%);border:1px solid rgba(255,255,255,0.20);border-radius:20px;padding:16px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.26),0 28px 72px rgba(0,0,0,0.82)}" +
      ".nk-studio-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-items:start}" +
      "@media(min-width:900px){.nk-studio-grid{grid-template-columns:minmax(0,1.15fr) 340px}}" +
      ".nk-studio-stage-wrap{display:flex;align-items:center;justify-content:center;background:#0a0a0c;border:1px solid #24242b;border-radius:16px;padding:14px;min-height:400px}" +
      ".nk-studio-stage{position:relative;width:100%;max-width:348px;aspect-ratio:9/16;border-radius:16px;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;box-shadow:0 20px 48px rgba(0,0,0,0.7)}" +
      ".nk-float-card{position:absolute;width:34%;padding:6px;border-radius:14px;border:1px solid rgba(255,255,255,0.28);backdrop-filter:blur(14px) saturate(135%);-webkit-backdrop-filter:blur(14px) saturate(135%);box-shadow:0 18px 36px rgba(0,0,0,0.58),inset 0 1px 0 rgba(255,255,255,0.22);cursor:grab;user-select:none;touch-action:none;transform-style:preserve-3d;transition:box-shadow .16s ease,border-color .16s ease}" +
      ".nk-float-card:active{cursor:grabbing}" +
      ".nk-float-card.selected{border-color:#ff5533;box-shadow:0 0 0 2px rgba(255,85,51,0.55),0 20px 40px rgba(0,0,0,0.7)}";
    document.head.appendChild(st);
  }

  function createStudio(ctx) {
    const state = ctx.state;
    const LocalPlaylists = ctx.LocalPlaylists;
    const formatSeconds = ctx.formatSeconds;
    const esc = ctx.esc;
    const showToast = ctx.showToast;
    const COVER_NAKANODE = ctx.COVER_NAKANODE;

    // 4-card 3D perspective layouts (matches F1 floating 3D aesthetic)
    const LAYOUT_PRESETS = {
      f1: {
        label: "3D Bingkai F1",
        slots: [
          { x: 24, y: 21, rx: 6, ry: 20, rz: -5, scale: 0.98, alpha: 0.86, progress: 0.50, liked: false, paused: false },
          { x: 76, y: 29, rx: 6, ry: -20, rz: 4, scale: 0.98, alpha: 0.86, progress: 0.64, liked: false, paused: false },
          { x: 23, y: 74, rx: -5, ry: 18, rz: -3, scale: 0.98, alpha: 0.86, progress: 0.44, liked: false, paused: false },
          { x: 77, y: 70, rx: -5, ry: -18, rz: 4, scale: 0.98, alpha: 0.86, progress: 0.61, liked: false, paused: false }
        ]
      },
      arc: {
        label: "3D Kipas Bawah",
        slots: [
          { x: 20, y: 73, rx: 8, ry: 24, rz: -11, scale: 0.92, alpha: 0.86, progress: 0.42, liked: false, paused: false },
          { x: 40, y: 79, rx: 6, ry: 10, rz: -4, scale: 0.96, alpha: 0.88, progress: 0.58, liked: true, paused: false },
          { x: 60, y: 79, rx: 6, ry: -10, rz: 4, scale: 0.96, alpha: 0.88, progress: 0.66, liked: false, paused: false },
          { x: 80, y: 73, rx: 8, ry: -24, rz: 11, scale: 0.92, alpha: 0.86, progress: 0.36, liked: false, paused: false }
        ]
      },
      iso: {
        label: "3D Melayang",
        slots: [
          { x: 26, y: 20, rx: 14, ry: 22, rz: -6, scale: 0.95, alpha: 0.86, progress: 0.48, liked: true, paused: false },
          { x: 73, y: 34, rx: 12, ry: -22, rz: 6, scale: 0.94, alpha: 0.86, progress: 0.62, liked: false, paused: false },
          { x: 28, y: 66, rx: 10, ry: 20, rz: -5, scale: 0.96, alpha: 0.88, progress: 0.52, liked: false, paused: false },
          { x: 75, y: 80, rx: -10, ry: -20, rz: 5, scale: 0.95, alpha: 0.86, progress: 0.72, liked: true, paused: false }
        ]
      },
      wing: {
        label: "3D Sayap Samping",
        slots: [
          { x: 76, y: 18, rx: 8, ry: -24, rz: 5, scale: 0.92, alpha: 0.86, progress: 0.45, liked: false, paused: false },
          { x: 78, y: 40, rx: 4, ry: -20, rz: -3, scale: 0.94, alpha: 0.88, progress: 0.65, liked: true, paused: false },
          { x: 76, y: 62, rx: -4, ry: -20, rz: 3, scale: 0.94, alpha: 0.88, progress: 0.38, liked: false, paused: false },
          { x: 78, y: 83, rx: -8, ry: -24, rz: -5, scale: 0.92, alpha: 0.86, progress: 0.57, liked: false, paused: false }
        ]
      },
      hero: {
        label: "3D Hero +3",
        slots: [
          { x: 30, y: 74, rx: 4, ry: 12, rz: -3, scale: 1.12, alpha: 0.90, progress: 0.54, liked: true, paused: false },
          { x: 77, y: 20, rx: 10, ry: -24, rz: 6, scale: 0.85, alpha: 0.84, progress: 0.42, liked: false, paused: true },
          { x: 79, y: 48, rx: 4, ry: -22, rz: -4, scale: 0.86, alpha: 0.85, progress: 0.68, liked: false, paused: false },
          { x: 76, y: 77, rx: -8, ry: -20, rz: 5, scale: 0.88, alpha: 0.86, progress: 0.38, liked: false, paused: false }
        ]
      }
    };

    const THEMES = {
      obsidian: { label: "Obsidian Kaca", bgRGB: "22,23,28", text: "#f4f3ef", sub: "rgba(224,224,234,0.74)", track: "rgba(255,255,255,0.24)", fill: "#ffffff", border: "rgba(255,255,255,0.28)" },
      frosted: { label: "Frosted Terang", bgRGB: "248,248,252", text: "#141418", sub: "rgba(28,28,36,0.70)", track: "rgba(0,0,0,0.16)", fill: "#141418", border: "rgba(255,255,255,0.70)" },
      midnight: { label: "Warm Obsidian", bgRGB: "30,21,23", text: "#faf7f5", sub: "rgba(236,220,218,0.74)", track: "rgba(255,255,255,0.22)", fill: "#ff7256", border: "rgba(255,140,115,0.32)" }
    };

    const BG_PRESETS = [
      { id: "neon", label: "Studio Merah", css: "radial-gradient(circle at 20% 20%,#4c1d24,#111218 62%,#09131e 100%)", c1: "#4c1d24", c2: "#0d1117" },
      { id: "emerald", label: "Senja Zamrud", css: "radial-gradient(circle at 75% 25%,#134e4a,#0f172a 65%,#09090b 100%)", c1: "#134e4a", c2: "#09090b" },
      { id: "indigo", label: "Malam Indiko", css: "radial-gradient(circle at 50% 15%,#312e81,#111116 68%,#1f1218 100%)", c1: "#312e81", c2: "#111116" }
    ];

    const ICON_SVG = {
      brand: '<svg width="9" height="9" viewBox="0 0 16 16" fill="currentColor" style="opacity:.78;flex-shrink:0" aria-hidden="true"><rect x="1" y="5" width="2.2" height="9" rx="1"/><rect x="5" y="2" width="2.2" height="12" rx="1"/><rect x="9" y="6" width="2.2" height="8" rx="1"/><rect x="13" y="4" width="2.2" height="10" rx="1"/></svg>',
      heartOff: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M12 20.5l-1.35-1.23C5.4 14.5 2 11.4 2 7.6 2 4.5 4.42 2.2 7.5 2.2c1.74 0 3.41.82 4.5 2.12C13.09 3.02 14.76 2.2 16.5 2.2 19.58 2.2 22 4.5 22 7.6c0 3.8-3.4 6.9-8.65 11.67L12 20.5z"/></svg>',
      heartOn: '<svg width="11" height="11" viewBox="0 0 24 24" fill="#ff5533" aria-hidden="true"><path d="M12 20.5l-1.35-1.23C5.4 14.5 2 11.4 2 7.6 2 4.5 4.42 2.2 7.5 2.2c1.74 0 3.41.82 4.5 2.12C13.09 3.02 14.76 2.2 16.5 2.2 19.58 2.2 22 4.5 22 7.6c0 3.8-3.4 6.9-8.65 11.67L12 20.5z"/></svg>',
      prev: '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 6h2.2v12H6V6zm3.8 6l8.7 6V6l-8.7 6z"/></svg>',
      next: '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.8 6H18v12h-2.2V6zM5.5 18l8.7-6-8.7-6v12z"/></svg>',
      play: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6L19 12 8 5.2z"/></svg>',
      pause: '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
      speaker: '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="opacity:.65" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H3v6h3l5 4V5zM16 9a5 5 0 010 6"/></svg>',
      sparkle: '<svg width="12" height="12" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true"><path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7Z"/></svg>'
    };

    let _plId = "";
    let _allPlTracks = [];
    let _count = 4;
    let _layoutKey = "f1";
    let _themeKey = "obsidian";
    let _cards = [];
    let _selected = 0;
    let _bgUrl = "";
    let _bgPreset = 0;
    let _bgBlur = 0;
    let _bgDim = 8;
    let _bgScale = 1;
    let _bgX = 0;
    let _bgY = 0;
    let _bgRot = 0;
    let _bgFlipX = false;
    let _bgNatW = 0;
    let _bgNatH = 0;
    let _aspect = "9/16";
    let _glint = true;
    let _drag = null;

    function bgTransformCss() {
      const sx = (_bgFlipX ? -1 : 1) * _bgScale;
      const sy = _bgScale;
      return "translate(-50%,-50%) rotate(" + _bgRot + "deg) scale(" + sx + "," + sy + ")";
    }

    function computeBgBoxStyle() {
      const ar = _aspect === "1/1" ? 1 : (_aspect === "3/4" ? 0.75 : 9 / 16);
      let wPct = 100;
      let hPct = 100;
      if (_bgNatW > 0 && _bgNatH > 0) {
        const iar = _bgNatW / _bgNatH;
        if (iar > ar) {
          hPct = 100;
          wPct = Math.round((iar / ar) * 10000) / 100;
        } else {
          wPct = 100;
          hPct = Math.round((ar / iar) * 10000) / 100;
        }
      }
      return {
        left: (50 + _bgX) + "%",
        top: (50 + _bgY) + "%",
        width: wPct + "%",
        height: hPct + "%"
      };
    }

    function updateBgDom() {
      const img = document.getElementById("studioBgImg");
      if (img) {
        const box = computeBgBoxStyle();
        img.style.left = box.left;
        img.style.top = box.top;
        img.style.width = box.width;
        img.style.height = box.height;
        img.style.filter = "blur(" + _bgBlur + "px)";
        img.style.transform = bgTransformCss();
      }
      const setV = function (id, txt) { const el = document.getElementById(id); if (el) el.textContent = txt; };
      setV("stBgZoomVal", Math.round(_bgScale * 100) + "%");
      setV("stBgXVal", Math.round(_bgX) + "%");
      setV("stBgYVal", Math.round(_bgY) + "%");
      setV("stBgRotVal", Math.round(_bgRot) + "°");
      setV("stBlurVal", _bgBlur + "px");
      setV("stDimVal", _bgDim + "%");
      const zi = document.getElementById("stBgZoomIn"); if (zi) zi.value = Math.round(_bgScale * 100);
      const xi = document.getElementById("stBgXIn"); if (xi) xi.value = Math.round(_bgX);
      const yi = document.getElementById("stBgYIn"); if (yi) yi.value = Math.round(_bgY);
      const ri = document.getElementById("stBgRotIn"); if (ri) ri.value = Math.round(_bgRot);
      const fb = document.getElementById("stBgFlip");
      if (fb) {
        fb.textContent = _bgFlipX ? "⇄ Cermin: AKTIF" : "⇄ Cermin (Kiri↔Kanan)";
        fb.className = _bgFlipX
          ? "px-2 py-1 rounded bg-[#ff5533] border border-[#ff5533] text-[10px] text-black font-bold"
          : "px-2 py-1 rounded bg-[#18181c] border border-[#2e2e36] text-[10px] text-[#f4f3ef]";
      }
    }

    function buildPresetCards(tracks, count, key) {
      const pres = LAYOUT_PRESETS[key] || LAYOUT_PRESETS.f1;
      const n = Math.min(Math.max(count, 1), tracks.length, 4);
      const out = [];
      for (let i = 0; i < n; i++) {
        const sl = pres.slots[i] || pres.slots[0];
        out.push({
          trackId: tracks[i].id,
          x: sl.x, y: sl.y, rx: sl.rx, ry: sl.ry, rz: sl.rz, scale: sl.scale,
          alpha: sl.alpha, progress: sl.progress, liked: sl.liked, paused: sl.paused
        });
      }
      return out;
    }

    function applyLayoutPreset(key) {
      if (!LAYOUT_PRESETS[key]) return;
      _layoutKey = key;
      const slots = LAYOUT_PRESETS[key].slots;
      for (let i = 0; i < _cards.length; i++) {
        const sl = slots[i] || slots[0];
        _cards[i].x = sl.x; _cards[i].y = sl.y;
        _cards[i].rx = sl.rx; _cards[i].ry = sl.ry; _cards[i].rz = sl.rz;
        _cards[i].scale = sl.scale;
      }
      render();
    }

    function setCount(n) {
      _count = Math.max(1, Math.min(4, _allPlTracks.length, n || 4));
      if (_selected >= _count) _selected = Math.max(0, _count - 1);
      render();
    }

    function updateCard(idx, patch, keepInspectorDom) {
      if (!_cards[idx]) return;
      Object.assign(_cards[idx], patch);
      renderStage();
      if (keepInspectorDom) {
        const c = _cards[idx];
        const setTxt = function (id, txt) { const el = document.getElementById(id); if (el) el.textContent = txt; };
        setTxt("stRyVal", c.ry + "°");
        setTxt("stRxVal", c.rx + "°");
        setTxt("stRzVal", c.rz + "°");
        setTxt("stScaleVal", Math.round(c.scale * 100) + "%");
        setTxt("stAlphaVal", Math.round(c.alpha * 100) + "%");
        setTxt("stProgVal", Math.round(c.progress * 100) + "%");
      } else {
        syncInspector();
      }
    }

    function selectCard(idx) {
      if (idx < 0 || idx >= Math.min(_count, _cards.length)) return;
      _selected = idx;
      const stage = document.getElementById("studioCanvasStage");
      if (stage) {
        stage.querySelectorAll(".nk-float-card").forEach(function (el) {
          el.classList.toggle("selected", parseInt(el.getAttribute("data-card-idx"), 10) === _selected);
        });
      }
      syncInspector();
    }

    function resetLayout() { applyLayoutPreset(_layoutKey); }

    function randomizeLayout() {
      const keys = Object.keys(LAYOUT_PRESETS);
      const nextKey = keys[(keys.indexOf(_layoutKey) + 1) % keys.length];
      applyLayoutPreset(nextKey);
    }

    function getTrackForCard(c) {
      return _allPlTracks.find(function (t) { return t.id === c.trackId; }) ||
        state.tracks.find(function (t) { return t.id === c.trackId; }) ||
        _allPlTracks[0] || state.tracks[0];
    }

    function loadImageCorsSafe(src, fallbackSrc) {
      function tryLoad(url, useCors) {
        return new Promise(function (resolve) {
          const img = new Image();
          if (useCors) img.crossOrigin = "anonymous";
          img.onload = function () { resolve(img.naturalWidth > 0 ? img : null); };
          img.onerror = function () { resolve(null); };
          img.src = url;
        });
      }
      return (async function () {
        if (src) {
          const isLocal = src.indexOf("blob:") === 0 || src.indexOf("data:") === 0 ||
            (src.indexOf("http://") !== 0 && src.indexOf("https://") !== 0) ||
            src.indexOf(location.origin) === 0;
          if (isLocal) {
            const localImg = await tryLoad(src, false);
            if (localImg) return localImg;
          } else {
            const proxied = await tryLoad("/api/cover?url=" + encodeURIComponent(src), false);
            if (proxied) return proxied;
            const direct = await tryLoad(src, true);
            if (direct) return direct;
          }
        }
        if (fallbackSrc && fallbackSrc !== src) return loadImageCorsSafe(fallbackSrc, null);
        return null;
      })();
    }

    function canvasRoundRect(c2d, x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      c2d.beginPath();
      c2d.moveTo(x + rad, y);
      c2d.arcTo(x + w, y, x + w, y + h, rad);
      c2d.arcTo(x + w, y + h, x, y + h, rad);
      c2d.arcTo(x, y + h, x, y, rad);
      c2d.arcTo(x, y, x + w, y, rad);
      c2d.closePath();
    }

    function drawSparkle(c2d, cx, cy, r) {
      c2d.save();
      c2d.fillStyle = "rgba(255,255,255,0.96)";
      c2d.shadowColor = "rgba(255,255,255,0.85)";
      c2d.shadowBlur = 12;
      c2d.beginPath();
      c2d.moveTo(cx, cy - r);
      c2d.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy);
      c2d.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r);
      c2d.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy);
      c2d.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r);
      c2d.closePath();
      c2d.fill();
      c2d.restore();
    }

    function drawVectorHeart(c2d, cx, cy, size, filled, color) {
      c2d.save();
      c2d.translate(cx, cy);
      const s = size / 24;
      c2d.scale(s, s);
      c2d.beginPath();
      c2d.moveTo(0, 8.5);
      c2d.bezierCurveTo(-1.8, 6.8, -10, 0.5, -10, -4.5);
      c2d.bezierCurveTo(-10, -8.5, -6.5, -11, -3, -11);
      c2d.bezierCurveTo(-1, -11, 0, -9.2, 0, -8.2);
      c2d.bezierCurveTo(0, -9.2, 1, -11, 3, -11);
      c2d.bezierCurveTo(6.5, -11, 10, -8.5, 10, -4.5);
      c2d.bezierCurveTo(10, 0.5, 1.8, 6.8, 0, 8.5);
      c2d.closePath();
      if (filled) { c2d.fillStyle = "#ff5533"; c2d.fill(); }
      else { c2d.strokeStyle = color; c2d.lineWidth = 2.2; c2d.stroke(); }
      c2d.restore();
    }

    function drawVectorTransport(c2d, cx, cy, h, paused, color) {
      c2d.save();
      c2d.fillStyle = color;
      const px = cx - h * 2.1;
      c2d.fillRect(px - h * 0.65, cy - h * 0.5, h * 0.22, h);
      c2d.beginPath();
      c2d.moveTo(px - h * 0.4, cy);
      c2d.lineTo(px + h * 0.55, cy - h * 0.52);
      c2d.lineTo(px + h * 0.55, cy + h * 0.52);
      c2d.closePath();
      c2d.fill();
      if (paused) {
        c2d.beginPath();
        c2d.moveTo(cx - h * 0.45, cy - h * 0.65);
        c2d.lineTo(cx + h * 0.65, cy);
        c2d.lineTo(cx - h * 0.45, cy + h * 0.65);
        c2d.closePath();
        c2d.fill();
      } else {
        c2d.fillRect(cx - h * 0.48, cy - h * 0.6, h * 0.34, h * 1.2);
        c2d.fillRect(cx + h * 0.14, cy - h * 0.6, h * 0.34, h * 1.2);
      }
      const nx = cx + h * 2.1;
      c2d.fillRect(nx + h * 0.43, cy - h * 0.5, h * 0.22, h);
      c2d.beginPath();
      c2d.moveTo(nx + h * 0.4, cy);
      c2d.lineTo(nx - h * 0.55, cy - h * 0.52);
      c2d.lineTo(nx - h * 0.55, cy + h * 0.52);
      c2d.closePath();
      c2d.fill();
      c2d.restore();
    }

    // Project flat card texture in true 3D perspective onto main canvas
    function project3DPoint(lx, ly, rxDeg, ryDeg, rzDeg, persp) {
      const d2r = Math.PI / 180;
      const rz = rzDeg * d2r, ry = ryDeg * d2r, rx = rxDeg * d2r;
      // Rotate Z
      let x = lx * Math.cos(rz) - ly * Math.sin(rz);
      let y = lx * Math.sin(rz) + ly * Math.cos(rz);
      let z = 0;
      // Rotate Y
      const x1 = x * Math.cos(ry) + z * Math.sin(ry);
      const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
      x = x1; z = z1;
      // Rotate X
      const y2 = y * Math.cos(rx) - z * Math.sin(rx);
      const z2 = y * Math.sin(rx) + z * Math.cos(rx);
      y = y2; z = z2;
      const factor = persp / Math.max(120, persp - z);
      return { x: x * factor, y: y * factor };
    }

    function drawTexturedTriangle(c2d, img, sx0, sy0, sx1, sy1, sx2, sy2, dx0, dy0, dx1, dy1, dx2, dy2) {
      c2d.save();
      c2d.beginPath();
      c2d.moveTo(dx0, dy0); c2d.lineTo(dx1, dy1); c2d.lineTo(dx2, dy2);
      c2d.closePath();
      c2d.clip();
      const denom = sx0 * (sy2 - sy1) - sx1 * sy2 + sx2 * sy1 + (sx1 - sx2) * sy0;
      if (Math.abs(denom) > 0.001) {
        const m11 = -(sy0 * (dx2 - dx1) - sy1 * dx2 + sy2 * dx1 + (sy1 - sy2) * dx0) / denom;
        const m12 = (sy1 * dy2 + sy0 * (dy1 - dy2) - sy2 * dy1 + (sy2 - sy1) * dy0) / denom;
        const m21 = (sx0 * (dx2 - dx1) - sx1 * dx2 + sx2 * dx1 + (sx1 - sx2) * dx0) / denom;
        const m22 = -(sx1 * dy2 + sx0 * (dy1 - dy2) - sx2 * dy1 + (sx2 - sx1) * dy0) / denom;
        const dx = (sx0 * (sy2 * dx1 - sy1 * dx2) + sy0 * (sx1 * dx2 - sx2 * dx1) + (sx2 * sy1 - sx1 * sy2) * dx0) / denom;
        const dy = (sx0 * (sy2 * dy1 - sy1 * dy2) + sy0 * (sx1 * dy2 - sx2 * dy1) + (sx2 * sy1 - sx1 * sy2) * dy0) / denom;
        c2d.transform(m11, m12, m21, m22, dx, dy);
        c2d.drawImage(img, 0, 0);
      }
      c2d.restore();
    }

    function renderFlatCardCanvas(t, c, coverImg, th) {
      const cw = 420, ch = 612, pad = 26;
      const off = document.createElement("canvas");
      off.width = cw; off.height = ch;
      const oc = off.getContext("2d");

      oc.fillStyle = "rgba(" + th.bgRGB + "," + c.alpha + ")";
      canvasRoundRect(oc, 2, 2, cw - 4, ch - 4, 42);
      oc.fill();
      oc.strokeStyle = th.border;
      oc.lineWidth = 3;
      oc.stroke();

      const artSize = cw - pad * 2;
      oc.save();
      canvasRoundRect(oc, pad, pad, artSize, artSize, 28);
      oc.clip();
      if (coverImg) oc.drawImage(coverImg, pad, pad, artSize, artSize);
      else { oc.fillStyle = "#26262c"; oc.fillRect(pad, pad, artSize, artSize); }
      oc.restore();

      const brandY = pad + artSize + 34;
      oc.fillStyle = th.sub;
      [0.45, 0.85, 0.55, 0.7].forEach(function (hr, bi) {
        const bh = Math.round(18 * hr);
        oc.fillRect(pad + bi * 7, brandY - bh, 4, bh);
      });
      oc.font = "500 21px Inter, sans-serif";
      oc.fillText("Nadakufy", pad + 34, brandY);

      oc.save();
      canvasRoundRect(oc, pad, brandY + 6, artSize * 0.82, 86, 0);
      oc.clip();
      oc.fillStyle = th.text;
      oc.font = "700 35px Inter, sans-serif";
      oc.fillText(t.title || "Judul", pad, brandY + 40);
      oc.fillStyle = th.sub;
      oc.font = "500 26px Inter, sans-serif";
      oc.fillText(t.artist || "Artis", pad, brandY + 72);
      oc.restore();

      drawVectorHeart(oc, pad + artSize - 22, brandY + 38, 36, c.liked, th.text);

      const barY = pad + artSize + 130;
      oc.fillStyle = th.track;
      canvasRoundRect(oc, pad, barY, artSize, 5, 2.5);
      oc.fill();
      oc.fillStyle = th.fill;
      canvasRoundRect(oc, pad, barY, Math.max(8, artSize * c.progress), 5, 2.5);
      oc.fill();

      const totSec = t.seconds || 210;
      const curS = Math.round(totSec * c.progress);
      const remS = Math.max(0, totSec - curS);
      oc.fillStyle = th.sub;
      oc.font = "500 19px monospace";
      oc.fillText(formatSeconds(curS), pad, barY + 26);
      oc.textAlign = "right";
      oc.fillText("-" + formatSeconds(remS), pad + artSize, barY + 26);
      oc.textAlign = "left";

      drawVectorTransport(oc, cw / 2, barY + 56, 34, c.paused, th.text);
      return off;
    }

    async function exportPng() {
      const W = 1080;
      const H = _aspect === "1/1" ? 1080 : (_aspect === "3/4" ? 1440 : 1920);
      const canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      const c2d = canvas.getContext("2d");
      if (!c2d) return;

      const pre = BG_PRESETS[_bgPreset] || BG_PRESETS[0];
      const grad = c2d.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, pre.c1); grad.addColorStop(1, pre.c2);
      c2d.fillStyle = grad;
      c2d.fillRect(0, 0, W, H);

      if (_bgUrl) {
        const bgImg = await loadImageCorsSafe(_bgUrl, null);
        if (bgImg) {
          c2d.save();
          if (_bgBlur > 0) c2d.filter = "blur(" + (_bgBlur * 2.2) + "px)";
          const baseSc = Math.max(W / bgImg.width, H / bgImg.height);
          c2d.translate(W / 2 + (_bgX / 100) * W, H / 2 + (_bgY / 100) * H);
          c2d.rotate((_bgRot * Math.PI) / 180);
          c2d.scale((_bgFlipX ? -1 : 1) * _bgScale * baseSc, _bgScale * baseSc);
          c2d.drawImage(bgImg, -bgImg.width / 2, -bgImg.height / 2);
          c2d.restore();
        }
      }

      if (_bgDim > 0) {
        c2d.fillStyle = "rgba(0,0,0," + (_bgDim / 100) + ")";
        c2d.fillRect(0, 0, W, H);
      }

      const activeCards = _cards.slice(0, _count);
      const imgs = await Promise.all(activeCards.map(function (c) {
        const t = getTrackForCard(c);
        return loadImageCorsSafe(t ? t.cover : COVER_NAKANODE, COVER_NAKANODE);
      }));

      const th = THEMES[_themeKey] || THEMES.obsidian;
      const SUBDIV = 6;
      for (let i = 0; i < activeCards.length; i++) {
        const c = activeCards[i];
        const t = getTrackForCard(c);
        if (!t) continue;
        const flatCvs = renderFlatCardCanvas(t, c, imgs[i], th);
        const tw = Math.round(W * 0.34 * c.scale);
        const thPx = Math.round(tw * (flatCvs.height / flatCvs.width));
        const cx = (c.x / 100) * W, cy = (c.y / 100) * H;
        const persp = 1500;

        // Ambient 3D drop shadow polygon underneath card
        const corners = [
          project3DPoint(-tw / 2, -thPx / 2, c.rx, c.ry, c.rz, persp),
          project3DPoint(tw / 2, -thPx / 2, c.rx, c.ry, c.rz, persp),
          project3DPoint(tw / 2, thPx / 2, c.rx, c.ry, c.rz, persp),
          project3DPoint(-tw / 2, thPx / 2, c.rx, c.ry, c.rz, persp)
        ];
        c2d.save();
        c2d.shadowColor = "rgba(0,0,0,0.52)";
        c2d.shadowBlur = 34;
        c2d.shadowOffsetY = 16;
        c2d.fillStyle = "rgba(0,0,0,0.01)";
        c2d.beginPath();
        c2d.moveTo(cx + corners[0].x, cy + corners[0].y);
        c2d.lineTo(cx + corners[1].x, cy + corners[1].y);
        c2d.lineTo(cx + corners[2].x, cy + corners[2].y);
        c2d.lineTo(cx + corners[3].x, cy + corners[3].y);
        c2d.closePath();
        c2d.fill();
        c2d.restore();

        // Draw perspective-warped 6x6 triangle mesh of crisp flat card
        for (let gy = 0; gy < SUBDIV; gy++) {
          for (let gx = 0; gx < SUBDIV; gx++) {
            const u0 = gx / SUBDIV, u1 = (gx + 1) / SUBDIV;
            const v0 = gy / SUBDIV, v1 = (gy + 1) / SUBDIV;
            const sx0 = u0 * flatCvs.width, sx1 = u1 * flatCvs.width;
            const sy0 = v0 * flatCvs.height, sy1 = v1 * flatCvs.height;
            const p00 = project3DPoint((u0 - 0.5) * tw, (v0 - 0.5) * thPx, c.rx, c.ry, c.rz, persp);
            const p10 = project3DPoint((u1 - 0.5) * tw, (v0 - 0.5) * thPx, c.rx, c.ry, c.rz, persp);
            const p01 = project3DPoint((u0 - 0.5) * tw, (v1 - 0.5) * thPx, c.rx, c.ry, c.rz, persp);
            const p11 = project3DPoint((u1 - 0.5) * tw, (v1 - 0.5) * thPx, c.rx, c.ry, c.rz, persp);
            drawTexturedTriangle(c2d, flatCvs, sx0, sy0, sx1, sy0, sx1, sy1, cx + p00.x, cy + p00.y, cx + p10.x, cy + p10.y, cx + p11.x, cy + p11.y);
            drawTexturedTriangle(c2d, flatCvs, sx0, sy0, sx1, sy1, sx0, sy1, cx + p00.x, cy + p00.y, cx + p11.x, cy + p11.y, cx + p01.x, cy + p01.y);
          }
        }

        if (_glint) {
          drawSparkle(c2d, cx + corners[1].x - 6, cy + corners[1].y + 6, Math.round(tw * 0.055));
          drawSparkle(c2d, cx + corners[3].x + 6, cy + corners[3].y - 6, Math.round(tw * 0.04));
        }
      }

      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "nadakufy-playlist-studio.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Gambar PNG HD berhasil diunduh");
    }

    function renderStage() {
      const stage = document.getElementById("studioCanvasStage");
      if (!stage) return;
      stage.style.aspectRatio = _aspect === "1/1" ? "1 / 1" : (_aspect === "3/4" ? "3 / 4" : "9 / 16");
      stage.style.maxWidth = _aspect === "1/1" ? "430px" : "348px";
      const pre = BG_PRESETS[_bgPreset] || BG_PRESETS[0];
      stage.style.background = _bgUrl ? "#0b0b0d" : pre.css;

      const activeCards = _cards.slice(0, _count);
      const th = THEMES[_themeKey] || THEMES.obsidian;
      const bgBox = computeBgBoxStyle();
      let html = _bgUrl
        ? '<img id="studioBgImg" src="' + esc(_bgUrl) + '" alt="Foto Latar Studio" width="' + (_bgNatW || 348) + '" height="' + (_bgNatH || 618) + '" class="absolute pointer-events-none" style="max-width:none;max-height:none;object-fit:cover;left:' + bgBox.left + ';top:' + bgBox.top + ';width:' + bgBox.width + ';height:' + bgBox.height + ';transform-origin:center center;filter:blur(' + _bgBlur + 'px);transform:' + bgTransformCss() + '" />'
        : '';
      if (_bgDim > 0) {
        html += '<div class="absolute inset-0 pointer-events-none" style="background:rgba(0,0,0,' + (_bgDim / 100) + ')"></div>';
      }
      html += activeCards.map(function (c, i) {
        const t = getTrackForCard(c);
        if (!t) return "";
        const tot = t.seconds || 210;
        const curS = Math.round(tot * c.progress);
        const remS = Math.max(0, tot - curS);
        const bgCol = "rgba(" + th.bgRGB + "," + c.alpha + ")";
        const tf = "translate(-50%,-50%) perspective(540px) rotateX(" + c.rx + "deg) rotateY(" + c.ry + "deg) rotateZ(" + c.rz + "deg) scale(" + c.scale + ")";
        return '<div class="nk-float-card ' + (_selected === i ? "selected" : "") + '" data-card-idx="' + i + '" style="left:' + c.x + '%;top:' + c.y + '%;transform:' + tf + ';background:' + bgCol + ';color:' + th.text + ';border-color:' + (_selected === i ? "#ff5533" : th.border) + ';z-index:' + (_selected === i ? 20 : 10 + i) + '">' +
          (_glint ? '<span style="position:absolute;top:-5px;right:-4px;pointer-events:none;opacity:.92">' + ICON_SVG.sparkle + '</span>' : '') +
          '<div class="relative rounded-lg overflow-hidden mb-1.5 pointer-events-none" style="aspect-ratio:1">' +
            '<img src="' + esc(t.cover || COVER_NAKANODE) + '" alt="' + esc(t.title) + '" width="120" height="120" class="w-full h-full object-cover" />' +
          '</div>' +
          '<div class="flex items-center gap-1 pointer-events-none" style="color:' + th.sub + '">' + ICON_SVG.brand + '<span style="font-size:7.5px;font-weight:500">Nadakufy</span></div>' +
          '<div class="flex items-center justify-between gap-1 pointer-events-none mt-0.5">' +
            '<div class="min-w-0 flex-1">' +
              '<p style="font-size:10.5px;font-weight:700;line-height:1.18" class="truncate">' + esc(t.title) + '</p>' +
              '<p style="font-size:8.5px;color:' + th.sub + ';line-height:1.2" class="truncate">' + esc(t.artist) + '</p>' +
            '</div>' +
            '<span class="shrink-0 flex items-center" style="color:' + th.text + '">' + (c.liked ? ICON_SVG.heartOn : ICON_SVG.heartOff) + '</span>' +
          '</div>' +
          '<div class="mt-1.5 rounded-full overflow-hidden pointer-events-none" style="height:2px;background:' + th.track + '">' +
            '<div class="h-full rounded-full" style="width:' + Math.round(c.progress * 100) + '%;background:' + th.fill + '"></div>' +
          '</div>' +
          '<div class="flex justify-between font-mono-code mt-0.5 pointer-events-none" style="font-size:7px;color:' + th.sub + '">' +
            '<span>' + formatSeconds(curS) + '</span><span>-' + formatSeconds(remS) + '</span>' +
          '</div>' +
          '<div class="flex items-center justify-between mt-1 pointer-events-none" style="color:' + th.text + '">' +
            '<span style="width:9px"></span>' +
            '<div class="flex items-center gap-2.5">' + ICON_SVG.prev + (c.paused ? ICON_SVG.play : ICON_SVG.pause) + ICON_SVG.next + '</div>' +
            ICON_SVG.speaker +
          '</div>' +
        '</div>';
      }).join("");
      stage.innerHTML = html;
      const bgImgEl = document.getElementById("studioBgImg");
      if (bgImgEl) {
        const applyNat = function () {
          if (bgImgEl.naturalWidth > 0 && bgImgEl.naturalHeight > 0) {
            if (_bgNatW !== bgImgEl.naturalWidth || _bgNatH !== bgImgEl.naturalHeight) {
              _bgNatW = bgImgEl.naturalWidth;
              _bgNatH = bgImgEl.naturalHeight;
              updateBgDom();
            }
          }
        };
        if (bgImgEl.complete) applyNat();
        else bgImgEl.onload = applyNat;
      }
    }

    function syncInspector() {
      const ins = document.getElementById("studioInspector");
      if (!ins) return;
      const activeCards = _cards.slice(0, _count);
      const c = activeCards[_selected];
      if (!c) {
        ins.innerHTML = '<div class="p-4 rounded-xl bg-[#111114] border border-[#26262c] text-center space-y-2">' +
          '<p class="text-xs font-semibold text-[#f4f3ef]">Playlist ini belum punya lagu</p>' +
          '<p class="text-[11px] text-[#8e8e96]">Klik tombol di bawah untuk langsung mengisi 4 lagu teratas ke playlist ini.</p>' +
          '<button id="studioSeedBtn" type="button" class="aurora-btn px-3 py-1.5 rounded-lg text-xs">Isi 4 Lagu Top Hits Sekarang</button>' +
        '</div>';
        const sb = document.getElementById("studioSeedBtn");
        if (sb) sb.onclick = function () {
          const picks = state.tracks.filter(function (t) { return t.source === "nakanode"; }).slice(0, 4);
          picks.forEach(function (t) { LocalPlaylists.toggleTrack(_plId, t.id); });
          open(_plId);
        };
        return;
      }
      const trackOpts = _allPlTracks.map(function (t) {
        return '<option value="' + esc(t.id) + '" ' + (t.id === c.trackId ? "selected" : "") + '>' + esc(t.title + " — " + t.artist) + '</option>';
      }).join("");
      const pills = activeCards.map(function (_, i) {
        return '<button type="button" data-st-sel="' + i + '" class="px-2.5 py-1 rounded-md text-[11px] font-mono-code border ' + (_selected === i ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "bg-[#18181c] text-[#f4f3ef] border-[#2e2e36]") + '">#' + (i + 1) + '</button>';
      }).join("");

      ins.innerHTML =
        '<div class="space-y-2.5">' +
          '<div><p class="text-[10px] text-[#8e8e96] mb-1">Edit Kartu 3D (klik atau seret di foto):</p><div class="flex flex-wrap gap-1.5">' + pills + '</div></div>' +
          '<div><label for="stTrackSel" class="text-[10px] text-[#8e8e96] block mb-1">Lagu Kartu #' + (_selected + 1) + '</label><select id="stTrackSel" aria-label="Pilih lagu kartu studio" class="w-full px-2.5 py-1.5 rounded-lg bg-[#18181c] border border-[#2e2e36] text-xs text-[#f4f3ef]">' + trackOpts + '</select></div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>3D Miring Y</span><span id="stRyVal" class="font-mono-code">' + c.ry + '°</span></div><input id="stRyIn" type="range" min="-32" max="32" step="1" value="' + c.ry + '" aria-label="Kemiringan 3D horizontal" class="w-full" /></div>' +
            '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>3D Miring X</span><span id="stRxVal" class="font-mono-code">' + c.rx + '°</span></div><input id="stRxIn" type="range" min="-24" max="24" step="1" value="' + c.rx + '" aria-label="Kemiringan 3D vertikal" class="w-full" /></div>' +
            '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Putar (Z)</span><span id="stRzVal" class="font-mono-code">' + c.rz + '°</span></div><input id="stRotIn" type="range" min="-25" max="25" step="1" value="' + c.rz + '" aria-label="Rotasi kartu" class="w-full" /></div>' +
            '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Ukuran</span><span id="stScaleVal" class="font-mono-code">' + Math.round(c.scale * 100) + '%</span></div><input id="stScaleIn" type="range" min="70" max="130" step="1" value="' + Math.round(c.scale * 100) + '" aria-label="Ukuran kartu" class="w-full" /></div>' +
            '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Transparansi</span><span id="stAlphaVal" class="font-mono-code">' + Math.round(c.alpha * 100) + '%</span></div><input id="stAlphaIn" type="range" min="55" max="96" step="1" value="' + Math.round(c.alpha * 100) + '" aria-label="Transparansi kartu" class="w-full" /></div>' +
            '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Durasi Bar</span><span id="stProgVal" class="font-mono-code">' + Math.round(c.progress * 100) + '%</span></div><input id="stProgIn" type="range" min="5" max="95" step="1" value="' + Math.round(c.progress * 100) + '" aria-label="Posisi bar lagu kartu" class="w-full" /></div>' +
          '</div>' +
          '<div class="flex flex-wrap gap-1.5 pt-1">' +
            '<button id="stLikeBtn" type="button" class="px-2.5 py-1 rounded-lg border text-[11px] ' + (c.liked ? "bg-[#ff5533]/20 border-[#ff5533] accent-text" : "bg-[#18181c] border-[#2e2e36] text-[#f4f3ef]") + '">' + (c.liked ? "Favorit: ON" : "Favorit: OFF") + '</button>' +
            '<button id="stPauseBtn" type="button" class="px-2.5 py-1 rounded-lg border text-[11px] bg-[#18181c] border-[#2e2e36] text-[#f4f3ef]">Ikon: ' + (c.paused ? "Play" : "Pause") + '</button>' +
          '</div>' +
        '</div>';

      ins.querySelectorAll("[data-st-sel]").forEach(function (b) {
        b.onclick = function () { selectCard(parseInt(b.getAttribute("data-st-sel"), 10)); };
      });
      const ts = document.getElementById("stTrackSel");
      if (ts) ts.onchange = function () { updateCard(_selected, { trackId: ts.value }); };
      const ryi = document.getElementById("stRyIn");
      if (ryi) ryi.oninput = function () { updateCard(_selected, { ry: parseFloat(ryi.value) || 0 }, true); };
      const rxi = document.getElementById("stRxIn");
      if (rxi) rxi.oninput = function () { updateCard(_selected, { rx: parseFloat(rxi.value) || 0 }, true); };
      const rzi = document.getElementById("stRotIn");
      if (rzi) rzi.oninput = function () { updateCard(_selected, { rz: parseFloat(rzi.value) || 0 }, true); };
      const si = document.getElementById("stScaleIn");
      if (si) si.oninput = function () { updateCard(_selected, { scale: (parseFloat(si.value) || 98) / 100 }, true); };
      const ai = document.getElementById("stAlphaIn");
      if (ai) ai.oninput = function () { updateCard(_selected, { alpha: (parseFloat(ai.value) || 86) / 100 }, true); };
      const pi = document.getElementById("stProgIn");
      if (pi) pi.oninput = function () { updateCard(_selected, { progress: (parseFloat(pi.value) || 50) / 100 }, true); };
      const lb = document.getElementById("stLikeBtn");
      if (lb) lb.onclick = function () { updateCard(_selected, { liked: !c.liked }); };
      const pb = document.getElementById("stPauseBtn");
      if (pb) pb.onclick = function () { updateCard(_selected, { paused: !c.paused }); };
    }

    function ensureModal() {
      injectStudioCSS();
      const modal = document.getElementById("playlistStudioModal");
      if (!modal) return null;
      if (!modal.getAttribute("data-built")) {
        modal.setAttribute("data-built", "1");
        const layoutBtns = Object.keys(LAYOUT_PRESETS).map(function (k) {
          return '<button type="button" data-st-lay="' + k + '" class="px-2 py-1 rounded text-[10px] border border-[#2e2e36] bg-[#18181c] text-[#f4f3ef]">' + LAYOUT_PRESETS[k].label + '</button>';
        }).join("");
        const themeBtns = Object.keys(THEMES).map(function (k) {
          return '<button type="button" data-st-th="' + k + '" class="px-2 py-1 rounded text-[10px] border border-[#2e2e36] bg-[#18181c] text-[#f4f3ef]">' + THEMES[k].label + '</button>';
        }).join("");

        modal.innerHTML =
          '<div class="nk-studio-card space-y-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#26262c]">' +
              '<div><p class="font-mono-code text-[10px] uppercase tracking-wider accent-text">STUDIO 3D PLAYLIST</p><h3 id="studioPlHeading" class="text-sm sm:text-base font-bold text-[#f4f3ef]">4 Kartu Lagu 3D Melayang</h3></div>' +
              '<div class="flex items-center gap-2"><button id="studioExportBtn" type="button" class="aurora-btn px-3.5 py-1.5 rounded-lg text-xs">Unduh PNG HD</button><button id="studioCloseBtn" type="button" class="px-2.5 py-1.5 rounded-lg bg-[#1c1c20] text-xs text-[#f4f3ef] border border-[#2e2e36]" aria-label="Tutup Studio">Tutup</button></div>' +
            '</div>' +
            '<div class="nk-studio-grid">' +
              '<div class="space-y-2">' +
                '<div class="nk-studio-stage-wrap"><div id="studioCanvasStage" class="nk-studio-stage"></div></div>' +
                '<p class="text-[11px] text-[#8e8e96] text-center">Seret kartu 3D di atas foto atau atur sudut kemiringan X/Y/Z.</p>' +
              '</div>' +
              '<div class="space-y-3 bg-[#111114] border border-[#26262c] rounded-xl p-3.5">' +
                '<div class="space-y-1.5">' +
                  '<label class="text-[11px] font-semibold text-[#f4f3ef] block">1. Foto Latar Belakang (Seret/Scroll untuk Geser &amp; Zoom)</label>' +
                  '<div class="flex flex-wrap items-center gap-1.5">' +
                    '<label class="aurora-btn px-3 py-1.5 rounded-lg text-[11px] cursor-pointer">Upload Fotomu<input id="studioBgInput" type="file" accept="image/*" aria-label="Unggah foto latar studio" class="hidden" /></label>' +
                    BG_PRESETS.map(function (p, i) { return '<button type="button" data-st-bg="' + i + '" class="px-2 py-1 rounded bg-[#18181c] border border-[#2e2e36] text-[10px] text-[#cfcfd8]">' + p.label + '</button>'; }).join("") +
                  '</div>' +
                  '<div class="grid grid-cols-2 gap-2 pt-1">' +
                    '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Zoom Foto</span><span id="stBgZoomVal" class="font-mono-code">100%</span></div><input id="stBgZoomIn" type="range" min="40" max="260" step="2" value="100" aria-label="Zoom foto latar" class="w-full" /></div>' +
                    '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Putar Foto</span><span id="stBgRotVal" class="font-mono-code">0°</span></div><input id="stBgRotIn" type="range" min="-180" max="180" step="1" value="0" aria-label="Putar foto latar" class="w-full" /></div>' +
                    '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Geser Kiri/Kanan</span><span id="stBgXVal" class="font-mono-code">0%</span></div><input id="stBgXIn" type="range" min="-60" max="60" step="1" value="0" aria-label="Geser horizontal foto latar" class="w-full" /></div>' +
                    '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Geser Atas/Bawah</span><span id="stBgYVal" class="font-mono-code">0%</span></div><input id="stBgYIn" type="range" min="-60" max="60" step="1" value="0" aria-label="Geser vertikal foto latar" class="w-full" /></div>' +
                    '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Blur Latar</span><span id="stBlurVal" class="font-mono-code">0px</span></div><input id="stBgBlurIn" type="range" min="0" max="10" step="1" value="0" aria-label="Blur latar foto" class="w-full" /></div>' +
                    '<div><div class="flex justify-between text-[10px] text-[#8e8e96]"><span>Redup</span><span id="stDimVal" class="font-mono-code">8%</span></div><input id="stBgDimIn" type="range" min="0" max="50" step="2" value="8" aria-label="Gelapkan latar foto" class="w-full" /></div>' +
                  '</div>' +
                  '<div class="flex flex-wrap gap-1.5 pt-1">' +
                    '<button id="stBgRot90" type="button" class="px-2 py-1 rounded bg-[#18181c] border border-[#2e2e36] text-[10px] text-[#f4f3ef]">↻ Putar 90°</button>' +
                    '<button id="stBgFlip" type="button" class="px-2 py-1 rounded bg-[#18181c] border border-[#2e2e36] text-[10px] text-[#f4f3ef]">⇄ Cermin (Kiri↔Kanan)</button>' +
                    '<button id="stBgReset" type="button" class="px-2 py-1 rounded bg-[#18181c] border border-[#2e2e36] text-[10px] text-[#8e8e96] hover:text-[#f4f3ef]">Reset Foto</button>' +
                  '</div>' +
                '</div>' +
                '<div class="space-y-1.5 pt-2 border-t border-[#26262c]">' +
                  '<p class="text-[11px] font-semibold text-[#f4f3ef]">2. Preset Tata Letak 3D (4 Kartu)</p>' +
                  '<div class="flex flex-wrap gap-1.5">' + layoutBtns + '</div>' +
                '</div>' +
                '<div class="grid grid-cols-2 gap-2 pt-2 border-t border-[#26262c]">' +
                  '<div><p class="text-[10px] text-[#8e8e96] mb-1">Rasio Kanvas</p><div class="flex gap-1"><button type="button" data-st-ar="9/16" class="flex-1 px-1.5 py-1 rounded text-[10px] border border-[#2e2e36]">9:16</button><button type="button" data-st-ar="3/4" class="flex-1 px-1.5 py-1 rounded text-[10px] border border-[#2e2e36]">3:4</button><button type="button" data-st-ar="1/1" class="flex-1 px-1.5 py-1 rounded text-[10px] border border-[#2e2e36]">1:1</button></div></div>' +
                  '<div class="flex items-end"><button id="stGlintBtn" type="button" class="w-full px-2 py-1 rounded bg-[#18181c] border border-[#2e2e36] text-[10px] text-[#f4f3ef]">Kilau Bintang: ON</button></div>' +
                '</div>' +
                '<div class="space-y-1.5 pt-2 border-t border-[#26262c]">' +
                  '<p class="text-[10px] text-[#8e8e96]">Tema Kaca</p>' +
                  '<div class="flex flex-wrap gap-1.5">' + themeBtns + '</div>' +
                '</div>' +
                '<div id="studioInspector" class="pt-2 border-t border-[#26262c]"></div>' +
              '</div>' +
            '</div>' +
          '</div>';

        document.getElementById("studioCloseBtn").onclick = close;
        document.getElementById("studioExportBtn").onclick = exportPng;
        document.getElementById("stGlintBtn").onclick = function () {
          _glint = !_glint;
          this.textContent = "Kilau Bintang: " + (_glint ? "ON" : "OFF");
          renderStage();
        };
        modal.querySelectorAll("[data-st-lay]").forEach(function (b) {
          b.onclick = function () { applyLayoutPreset(b.getAttribute("data-st-lay")); };
        });
        modal.querySelectorAll("[data-st-th]").forEach(function (b) {
          b.onclick = function () { _themeKey = b.getAttribute("data-st-th"); render(); };
        });
        modal.querySelectorAll("[data-st-ar]").forEach(function (b) {
          b.onclick = function () { _aspect = b.getAttribute("data-st-ar"); render(); };
        });
        modal.querySelectorAll("[data-st-bg]").forEach(function (b) {
          b.onclick = function () { _bgPreset = parseInt(b.getAttribute("data-st-bg"), 10) || 0; _bgUrl = ""; renderStage(); };
        });
        document.getElementById("stBgBlurIn").oninput = function () {
          _bgBlur = parseInt(this.value, 10) || 0;
          updateBgDom();
        };
        document.getElementById("stBgDimIn").oninput = function () {
          _bgDim = parseInt(this.value, 10) || 0;
          renderStage();
          updateBgDom();
        };
        document.getElementById("stBgZoomIn").oninput = function () {
          _bgScale = Math.max(0.4, Math.min(2.6, (parseInt(this.value, 10) || 100) / 100));
          updateBgDom();
        };
        document.getElementById("stBgRotIn").oninput = function () {
          _bgRot = parseInt(this.value, 10) || 0;
          updateBgDom();
        };
        document.getElementById("stBgXIn").oninput = function () {
          _bgX = parseInt(this.value, 10) || 0;
          updateBgDom();
        };
        document.getElementById("stBgYIn").oninput = function () {
          _bgY = parseInt(this.value, 10) || 0;
          updateBgDom();
        };
        document.getElementById("stBgRot90").onclick = function () {
          _bgRot = ((_bgRot + 90 + 180) % 360) - 180;
          updateBgDom();
        };
        document.getElementById("stBgFlip").onclick = function () {
          _bgFlipX = !_bgFlipX;
          updateBgDom();
        };
        document.getElementById("stBgReset").onclick = function () {
          _bgScale = 1; _bgX = 0; _bgY = 0; _bgRot = 0; _bgFlipX = false; _bgBlur = 0; _bgDim = 8;
          updateBgDom(); renderStage();
        };
        document.getElementById("studioBgInput").onchange = function (e) {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          if (_bgUrl && _bgUrl.indexOf("blob:") === 0) try { URL.revokeObjectURL(_bgUrl); } catch (er) {}
          _bgUrl = URL.createObjectURL(f);
          _bgScale = 1; _bgX = 0; _bgY = 0; _bgRot = 0; _bgFlipX = false; _bgNatW = 0; _bgNatH = 0;
          renderStage();
          updateBgDom();
        };
        modal.addEventListener("click", function (e) { if (e.target === modal) close(); });

        const stage = document.getElementById("studioCanvasStage");
        stage.addEventListener("pointerdown", function (e) {
          const rect = stage.getBoundingClientRect();
          const cardEl = e.target.closest ? e.target.closest(".nk-float-card") : null;
          if (cardEl) {
            e.preventDefault();
            const idx = parseInt(cardEl.getAttribute("data-card-idx"), 10);
            selectCard(idx);
            _drag = { type: "card", idx: idx, el: cardEl, startX: e.clientX, startY: e.clientY, origX: _cards[idx].x, origY: _cards[idx].y, w: rect.width || 348, h: rect.height || 618 };
            if (cardEl.setPointerCapture) try { cardEl.setPointerCapture(e.pointerId); } catch (er) {}
          } else if (_bgUrl) {
            e.preventDefault();
            _drag = { type: "bg", startX: e.clientX, startY: e.clientY, origX: _bgX, origY: _bgY, w: rect.width || 348, h: rect.height || 618 };
            if (stage.setPointerCapture) try { stage.setPointerCapture(e.pointerId); } catch (er) {}
          }
        });
        stage.addEventListener("pointermove", function (e) {
          if (!_drag) return;
          const dx = ((e.clientX - _drag.startX) / _drag.w) * 100;
          const dy = ((e.clientY - _drag.startY) / _drag.h) * 100;
          if (_drag.type === "bg") {
            _bgX = Math.max(-60, Math.min(60, Math.round((_drag.origX + dx) * 10) / 10));
            _bgY = Math.max(-60, Math.min(60, Math.round((_drag.origY + dy) * 10) / 10));
            updateBgDom();
            return;
          }
          const nx = Math.max(8, Math.min(92, Math.round((_drag.origX + dx) * 10) / 10));
          const ny = Math.max(8, Math.min(92, Math.round((_drag.origY + dy) * 10) / 10));
          _cards[_drag.idx].x = nx; _cards[_drag.idx].y = ny;
          _drag.el.style.left = nx + "%";
          _drag.el.style.top = ny + "%";
        });
        stage.addEventListener("wheel", function (e) {
          if (!_bgUrl) return;
          e.preventDefault();
          _bgScale = Math.max(0.4, Math.min(2.6, Math.round((_bgScale + (e.deltaY < 0 ? 0.06 : -0.06)) * 100) / 100));
          updateBgDom();
        }, { passive: false });
        function endDrag() { _drag = null; }
        stage.addEventListener("pointerup", endDrag);
        stage.addEventListener("pointercancel", endDrag);
      }
      return modal;
    }

    function render() {
      document.querySelectorAll("[data-st-lay]").forEach(function (b) {
        const on = b.getAttribute("data-st-lay") === _layoutKey;
        b.className = "px-2 py-1 rounded text-[10px] border " + (on ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "border-[#2e2e36] bg-[#18181c] text-[#f4f3ef]");
      });
      document.querySelectorAll("[data-st-th]").forEach(function (b) {
        const on = b.getAttribute("data-st-th") === _themeKey;
        b.className = "px-2 py-1 rounded text-[10px] border " + (on ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "border-[#2e2e36] bg-[#18181c] text-[#f4f3ef]");
      });
      document.querySelectorAll("[data-st-ar]").forEach(function (b) {
        const on = b.getAttribute("data-st-ar") === _aspect;
        b.className = "flex-1 px-1.5 py-1 rounded text-[10px] border " + (on ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "border-[#2e2e36] bg-[#18181c] text-[#f4f3ef]");
      });
      renderStage();
      syncInspector();
    }

    function open(plId) {
      const lists = LocalPlaylists.load();
      const pl = lists.find(function (p) { return p.id === plId; }) || lists[0];
      if (!pl) { showToast("Buat playlist dulu di Pustaka Pribadi"); return; }
      _plId = pl.id;
      _allPlTracks = LocalPlaylists.resolveTracks(pl);
      const modal = ensureModal();
      if (!modal) return;
      const hd = document.getElementById("studioPlHeading");
      if (hd) hd.textContent = "Studio 3D: " + pl.name + " (" + Math.min(_allPlTracks.length, 4) + " Kartu)";
      _count = Math.min(4, Math.max(0, _allPlTracks.length));
      _cards = buildPresetCards(_allPlTracks, _count, _layoutKey);
      _selected = 0;
      modal.classList.remove("hidden");
      render();
    }

    function close() {
      const modal = document.getElementById("playlistStudioModal");
      if (modal) modal.classList.add("hidden");
    }

    return {
      open: open, close: close, render: render, setCount: setCount, updateCard: updateCard,
      selectCard: selectCard, resetLayout: resetLayout, randomizeLayout: randomizeLayout,
      applyLayoutPreset: applyLayoutPreset, loadImageCorsSafe: loadImageCorsSafe, exportPng: exportPng
    };
  }

  window.__NkStudioCreate = createStudio;
  if (window.NadaKuStudioCtx) {
    window.__NkStudioImpl = createStudio(window.NadaKuStudioCtx);
  }
})();
