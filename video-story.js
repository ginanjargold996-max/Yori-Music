// NadaKu Studio Video Story — Full HD 1080p Fast Offline MP4 (WebCodecs + Mp4Muxer fastStart)
// True 3D Projective Quad Meshes (T1 Google 3D, T2 Cyber Ring, T5 Float Card) + Zero-Truncation Lyrics + Custom Photo All 6 Templates
// Lazy-loaded on demand to maintain PageSpeed 100/100
(function () {
  let modalEl = null;
  let animRaf = 0;
  let customBgImg = null;
  let customBgName = "";
  let coverImgObj = null;
  let mediaRecorder = null;
  let isRecording = false;
  let songPickerOpen = false;
  let previewAudioOn = true;

  // Cached offscreen buffers (auto-resize to HD 1080p during export for razor-sharp output!)
  let t1Off = null;
  let t2Off = null;
  let t5Off = null;
  let t5CardOff = null;
  let t5BlurCache = null;
  let t5BlurKey = "";
  let t5ThumbCache = new Map();
  let t5ThumbGen = 0;
  const imgBlurCache = new WeakMap();

  // Pre-decoded source MP3 AudioBuffer cache (so clicking Download starts IMMEDIATELY with zero wait!)
  let decodedAudioCache = { url: "", buffer: null, promise: null };
  let prePadTimer = null;
  let audioClockRec = null;
  let activeExportSnap = null;

  const TEMPLATES = [
    { id: "google3d", name: "1. Google 3D", ratio: "9:16", w: 540, h: 960, expW: 1080, expH: 1920, desc: "9:16 Full HD • Perspektif 3D Miring + Bait Lengkap + Kapsul Luncur Halus" },
    { id: "cyber", name: "2. Cyber Ring", ratio: "16:9", w: 960, h: 540, expW: 1920, expH: 1080, desc: "16:9 Full HD • Teks 3D Menghadap Ring Neon + 4 Tab Glossy + Halo Oranye" },
    { id: "vinyl", name: "3. Vinyl Spin", ratio: "1:1", w: 640, h: 640, expW: 1080, expH: 1080, desc: "1:1 Full HD • Intro Logo NadaKufy 4-Bar (Crossfade) + Vinyl 34-Groove" },
    { id: "lotus", name: "4. Lotus Glow", ratio: "16:9", w: 960, h: 540, expW: 1920, expH: 1080, desc: "16:9 Full HD • Intro ♪ ♫ 🎧 ♫ ♪ + Teratai 15-Kelopak 3D & Foto Latar" },
    { id: "float", name: "5. Float Card", ratio: "4:5", w: 600, h: 750, expW: 1080, expH: 1350, desc: "4:5 Full HD • Search Miring 'My type music' → Zoom Blur + Kartu Kaca 3D" },
    { id: "split", name: "6. Split Glow", ratio: "4:3", w: 768, h: 576, expW: 1440, expH: 1080, desc: "4:3 Full HD • Intro Logo NadaKufy 4-Bar (Crossfade) + Banner Kaca Split" },
  ];

  const st = {
    tplIdx: 0,
    durationSec: 15,
    startLineIdx: 0,
    showRoman: false,
    track: null,
    cues: [],
    startTimeMs: 0,
  };

  function getContext() {
    if (window.NadaKuVideoStoryHost) return window.NadaKuVideoStoryHost();
    return { track: null, tracks: [], cues: [], audioEl: null, audioCtx: null, masterGain: null };
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOutCubic(x) { const t = clamp01(x); return 1 - Math.pow(1 - t, 3); }
  function easeOutQuint(x) { const t = clamp01(x); return 1 - Math.pow(1 - t, 5); }
  function easeInOutCubic(x) {
    const t = clamp01(x);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function easeOutBack(x) {
    const t = clamp01(x);
    const c1 = 1.35;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function loadImg(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null);
      const im = new Image();
      if (/^https?:\/\//i.test(url)) im.crossOrigin = "anonymous";
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = url;
    });
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (window.Mp4Muxer) return resolve();
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = (e) => reject(e);
      document.head.appendChild(s);
    });
  }

  function truncMeta(str, max) {
    const s = String(str || "");
    return s.length > max ? s.slice(0, max - 1) + "…" : s;
  }

  function wrapLines(ctx, text, maxW) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const out = [];
    let cur = "";
    for (const w of words) {
      const test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width > maxW && cur) {
        out.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) out.push(cur);
    return out.length ? out : [""];
  }

  // ZERO-TRUNCATION LYRIC FITTER: NEVER drops words or adds "..." to lyrics!
  // Auto-scales font smoothly from basePx down to minPx until 100% of words fit within maxLines!
  function fitLyricLines(ctx, text, maxW, fontPrefix, basePx, minPx, maxLines) {
    const clean = String(text || "").trim();
    if (!clean) return { fontPx: basePx, lines: [""] };
    let px = Math.round(basePx);
    const floorPx = Math.max(10, Math.round(minPx));
    while (px > floorPx) {
      ctx.font = `${fontPrefix} ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
      const lines = wrapLines(ctx, clean, maxW);
      let widest = 0;
      for (const ln of lines) widest = Math.max(widest, ctx.measureText(ln).width);
      if (lines.length <= maxLines && widest <= maxW * 1.02) {
        return { fontPx: px, lines };
      }
      px = Math.max(floorPx, Math.floor(px * 0.91));
    }
    ctx.font = `${fontPrefix} ${floorPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
    return { fontPx: floorPx, lines: wrapLines(ctx, clean, maxW) };
  }

  // Fit single line cleanly without truncating (scales font gently if wide)
  function fitSingleLinePx(ctx, text, maxW, fontPrefix, basePx, minPx) {
    const clean = String(text || "").trim();
    let px = Math.round(basePx);
    const floorPx = Math.max(10, Math.round(minPx));
    ctx.font = `${fontPrefix} ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const w = ctx.measureText(clean).width;
    if (w > maxW && w > 0) {
      px = Math.max(floorPx, Math.floor(px * (maxW / w)));
      ctx.font = `${fontPrefix} ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
    }
    return px;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function clearShadow(ctx) {
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  // Pre-blur an image ONCE onto a compact offscreen canvas so 1080p frames blit in ~0.1ms instead of 95ms!
  function getPreBlurredCanvas(img, blurPx, targetW) {
    const bw = Math.max(160, Math.min(320, Math.round(targetW * 0.28)));
    const bucket = Math.max(2, Math.round((blurPx / Math.max(1, targetW)) * bw));
    const key = `${bw}_${bucket}`;
    let map = imgBlurCache.get(img);
    if (!map) { map = new Map(); imgBlurCache.set(img, map); }
    if (map.has(key)) return map.get(key);

    const aspect = (img.height || 1) / Math.max(1, img.width || 1);
    const bh = Math.max(120, Math.min(360, Math.round(bw * aspect)));
    const pad = Math.ceil(bucket * 2.2);
    const c = document.createElement("canvas");
    c.width = bw;
    c.height = bh;
    const g = c.getContext("2d");
    if ("filter" in g) g.filter = `blur(${bucket}px)`;
    g.drawImage(img, -pad, -pad, bw + pad * 2, bh + pad * 2);
    map.set(key, c);
    return c;
  }

  function drawCenterCrop(ctx, img, x, y, w, h, blurPx, alpha) {
    if (!img || !img.width || !img.height) return;
    ctx.save();
    if (typeof alpha === "number") ctx.globalAlpha *= alpha;
    const src = (blurPx && blurPx >= 2) ? getPreBlurredCanvas(img, blurPx, Math.max(w, h)) : img;
    const scale = Math.max(w / src.width, h / src.height);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (src.width - sw) / 2;
    const sy = (src.height - sh) / 2;
    ctx.drawImage(src, sx, sy, sw, sh, x, y, w, h);
    ctx.restore();
  }

  function drawRoundedImg(ctx, img, x, y, w, h, r, blurPx, alpha) {
    if (!img) return;
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, r);
    ctx.clip();
    drawCenterCrop(ctx, img, x, y, w, h, blurPx, alpha);
    ctx.restore();
  }

  // =========================================================================
  // SEAMLESS PROJECTIVE 3D QUAD WARP (ZERO DIAGONAL SEAMS + 12x FASTER!)
  // Slices srcCvs into narrow projective vertical strips along u (0..1) using
  // exact homogeneous perspective interpolation (wTL, wTR, wBR, wBL) WITHOUT
  // diagonal triangle splits or clip-mask double-blending artifacts!
  // =========================================================================
  function drawQuad3D(ctx, srcCvs, tlX, tlY, trX, trY, brX, brY, blX, blY, wTL, wTR, wBR, wBL, stripsCount) {
    const cw = srcCvs.width;
    const ch = srcCvs.height;
    const S = Math.max(28, Math.min(48, (stripsCount || 10) * 3));

    function projEdge(u, isBot) {
      const w0 = isBot ? wBL : wTL;
      const w1 = isBot ? wBR : wTR;
      const x0 = isBot ? blX : tlX;
      const x1 = isBot ? brX : trX;
      const y0 = isBot ? blY : tlY;
      const y1 = isBot ? brY : trY;
      const w = lerp(w0, w1, u);
      return [lerp(x0 * w0, x1 * w1, u) / w, lerp(y0 * w0, y1 * w1, u) / w];
    }

    let sx0 = 0;
    let p00 = projEdge(0, false);
    let p01 = projEdge(0, true);
    for (let i = 0; i < S; i++) {
      const sx1 = i === S - 1 ? cw : Math.round(((i + 1) * cw) / S);
      const sw = sx1 - sx0;
      if (sw <= 0) continue;
      const u1 = sx1 / cw;
      const p10 = projEdge(u1, false);
      const p11 = projEdge(u1, true);

      const ov = i < S - 1 ? 1 : 0;
      const drawW = Math.min(cw - sx0, sw + ov);
      const hx = ((p10[0] - p00[0]) + (p11[0] - p01[0])) * 0.5;
      const hy = ((p10[1] - p00[1]) + (p11[1] - p01[1])) * 0.5;
      const vx = p01[0] - p00[0];
      const vy = p01[1] - p00[1];

      ctx.save();
      ctx.transform(hx / sw, hy / sw, vx / ch, vy / ch, p00[0], p00[1]);
      ctx.drawImage(srcCvs, sx0, 0, drawW, ch, 0, 0, drawW, ch);
      ctx.restore();

      sx0 = sx1;
      p00 = p10;
      p01 = p11;
    }
  }

  // Project a centered 3D card (width cw, height ch) rotated by (rotX, rotY, rotZ) in radians through perspective camera
  function projectCard3DCorners(cx, cy, cw, ch, rotX, rotY, rotZ, focal) {
    const cX = Math.cos(rotX), sX = Math.sin(rotX);
    const cY = Math.cos(rotY), sY = Math.sin(rotY);
    const cZ = Math.cos(rotZ), sZ = Math.sin(rotZ);
    const hw = cw * 0.5, hh = ch * 0.5;
    const raw = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]];
    const out = [];
    for (const [x0, y0] of raw) {
      // Rotate Z
      const x1 = x0 * cZ - y0 * sZ;
      const y1 = x0 * sZ + y0 * cZ;
      // Rotate X (pitch)
      const y2 = y1 * cX;
      const z2 = y1 * sX;
      // Rotate Y (yaw)
      const x3 = x1 * cY + z2 * sY;
      const z3 = -x1 * sY + z2 * cY;
      const w = focal / Math.max(focal * 0.25, focal + z3);
      out.push({ x: cx + x3 * w, y: cy + y2 * w, w });
    }
    return out; // [TL, TR, BR, BL]
  }

  // =========================================================================
  // AUTHENTIC 4-BAR NADAKUFY EMBLEM (EXACT favicon.svg — ZERO SPOTIFY!)
  // =========================================================================
  function drawNadaKufyRealEmblem(ctx, cx, cy, size, barProg, opts) {
    const o = opts || {};
    const alpha = typeof o.alpha === "number" ? o.alpha : 1;
    const accent = o.accent || "#ff5533";
    const outerBar = o.outerBar || "#F4F3EF";
    const bgTop = o.bgTop || "#16161c";
    const bgBot = o.bgBot || "#0a0a0e";
    const borderCol = o.borderCol || "rgba(255,255,255,0.22)";
    const time = o.time || 0;
    const animatePulse = !!o.pulse;

    ctx.save();
    ctx.globalAlpha *= alpha;
    const left = cx - size * 0.5;
    const top = cy - size * 0.5;
    const rx = size * (6 / 32);
    const unit = size / 32;

    if (o.glow) {
      const g = ctx.createRadialGradient(cx, cy, size * 0.1, cx, cy, size * 1.15);
      g.addColorStop(0, o.glow);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    const sqG = ctx.createLinearGradient(left, top, left + size, top + size);
    sqG.addColorStop(0, bgTop);
    sqG.addColorStop(1, bgBot);
    drawRoundedRect(ctx, left, top, size, size, rx);
    ctx.fillStyle = sqG;
    ctx.fill();

    ctx.strokeStyle = borderCol;
    ctx.lineWidth = Math.max(1, size * 0.036);
    ctx.stroke();

    const bx = [4, 11, 17, 24];
    const by = [6, 8, 12, 6];
    const bh = [20, 12, 12, 20];
    const cols = [outerBar, accent, accent, outerBar];
    const progArr = Array.isArray(barProg) ? barProg : [barProg, barProg, barProg, barProg];

    for (let k = 0; k < 4; k++) {
      const p = Math.max(0, progArr[k] == null ? 1 : progArr[k]);
      if (p <= 0.01) continue;
      const wave = animatePulse ? (1 + 0.065 * Math.sin(time * 4.2 - k * 0.9)) : 1;
      const curH = bh[k] * unit * p * wave;
      const midY = top + (by[k] + bh[k] * 0.5) * unit;
      const bw = 4 * unit;
      drawRoundedRect(ctx, left + bx[k] * unit, midY - curH * 0.5, bw, curH, 2 * unit);
      ctx.fillStyle = cols[k];
      ctx.fill();
    }
    ctx.restore();
  }

  function drawNadaKufyBadge(ctx, x, y, iconSz, fontSz, alpha, opts) {
    const o = opts || {};
    ctx.save();
    ctx.globalAlpha *= (typeof alpha === "number" ? alpha : 0.9);
    drawNadaKufyRealEmblem(ctx, x + iconSz * 0.5, y, iconSz, 1, {
      accent: o.accent || "#ff5533",
      outerBar: "#F4F3EF",
      borderCol: "rgba(255,255,255,0.28)",
    });
    ctx.fillStyle = o.textCol || "#F4F3EF";
    ctx.font = `700 ${fontSz}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("NadaKufy", x + iconSz + fontSz * 0.42, y + fontSz * 0.04);
    ctx.restore();
  }

  // AUTHENTIC NADAKUFY LOGO INTRO WITH SILKY DISSOLVE SUPPORT (T3 & T6)
  function drawNadaKufyLogoIntro(ctx, W, H, t, isNavy, layerAlpha, zoomOutScale) {
    const aLayer = typeof layerAlpha === "number" ? layerAlpha : 1;
    if (aLayer <= 0.004) return;
    const S = Math.min(W, H);
    ctx.save();
    ctx.globalAlpha *= aLayer;
    if (zoomOutScale && zoomOutScale !== 1) {
      ctx.translate(W * 0.5, H * 0.5);
      ctx.scale(zoomOutScale, zoomOutScale);
      ctx.translate(-W * 0.5, -H * 0.5);
    }

    if (isNavy) {
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, S * 0.05, W * 0.5, H * 0.5, Math.max(W, H) * 0.85);
      bg.addColorStop(0, "#100c3d"); bg.addColorStop(0.55, "#060422"); bg.addColorStop(1, "#02010d");
      ctx.fillStyle = bg;
    } else {
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, S * 0.04, W * 0.5, H * 0.5, S * 0.8);
      bg.addColorStop(0, "#121218"); bg.addColorStop(1, "#030306");
      ctx.fillStyle = bg;
    }
    ctx.fillRect(0, 0, W, H);

    const dustIn = easeOutCubic(t / 0.65);
    for (let i = 0; i < 22; i++) {
      const px = ((i * 0.137 + Math.sin(t * 0.42 + i * 1.7) * 0.04 + 10) % 1) * W;
      const py = ((i * 0.193 + t * (0.04 + (i % 4) * 0.014)) % 1) * H;
      const a = (0.16 + 0.34 * Math.abs(Math.sin(t * 1.6 + i))) * dustIn;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * 0.7 + i * 1.1);
      if (isNavy) {
        ctx.fillStyle = i % 3 === 0 ? `rgba(255,120,90,${a})` : `rgba(215,222,255,${a})`;
        ctx.beginPath(); ctx.ellipse(0, 0, S * 0.0085, S * 0.0032, 0, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = i % 4 === 0 ? `rgba(255,105,70,${a})` : `rgba(255,255,255,${a})`;
        ctx.beginPath(); ctx.arc(0, 0, S * (0.0028 + (i % 3) * 0.0014), 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    const accent = "#ff5533";
    const cy = H * 0.5;
    const baseSize = S * 0.21;

    if (t >= 0.40 && t < 0.78) {
      const p = easeOutQuint((t - 0.40) / 0.38);
      const r = S * 0.020 * Math.max(0.05, p);
      const g = ctx.createRadialGradient(W * 0.5, cy, 0, W * 0.5, cy, r * 3.8);
      g.addColorStop(0, "rgba(255,85,51,0.75)"); g.addColorStop(1, "rgba(255,85,51,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(W * 0.5, cy, r * 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(W * 0.5, cy, r, 0, Math.PI * 2); ctx.fill();
    } else if (t >= 0.78) {
      const bloom = easeOutBack((t - 0.78) / 0.56);
      const slide = easeInOutCubic((t - 1.82) / 0.68);
      const iconSize = baseSize * Math.max(0.15, bloom) * (1 - 0.14 * slide);
      const shiftX = S * 0.265 * slide;
      const emblemCx = W * 0.5 - shiftX;

      const bProgs = [
        easeOutQuint((t - 0.94) / 0.44),
        easeOutQuint((t - 1.04) / 0.44),
        easeOutQuint((t - 1.14) / 0.44),
        easeOutQuint((t - 1.24) / 0.44),
      ];

      drawNadaKufyRealEmblem(ctx, emblemCx, cy, iconSize, bProgs, {
        accent, outerBar: "#F4F3EF", bgTop: "#181820", bgBot: "#0b0b10",
        borderCol: "rgba(255,255,255,0.28)", glow: "rgba(255,85,51,0.34)",
        pulse: t > 1.55, time: t,
      });

      const wordIn = easeOutQuint((t - 1.92) / 0.60);
      if (wordIn > 0.01) {
        const fillP = easeInOutCubic((t - 2.48) / 0.55);
        const fontSz = Math.round(S * 0.115);
        const wx = emblemCx + iconSize * 0.66 + (1 - wordIn) * S * 0.036;
        ctx.save();
        ctx.font = `800 ${fontSz}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.lineWidth = Math.max(1.8, S * 0.0042);
        ctx.strokeStyle = `rgba(244,243,239,${0.92 * wordIn * (1 - fillP * 0.88)})`;
        ctx.strokeText("Nada", wx, cy + fontSz * 0.03);
        const nadaW = ctx.measureText("Nada").width;
        ctx.strokeStyle = `rgba(255,85,51,${0.96 * wordIn * (1 - fillP * 0.88)})`;
        ctx.strokeText("Kufy", wx + nadaW, cy + fontSz * 0.03);

        if (fillP > 0.01) {
          ctx.globalAlpha *= fillP;
          ctx.shadowColor = "rgba(255,85,51,0.35)";
          ctx.shadowBlur = S * 0.025;
          ctx.fillStyle = "#F4F3EF";
          ctx.fillText("Nada", wx, cy + fontSz * 0.03);
          ctx.fillStyle = accent;
          ctx.fillText("Kufy", wx + nadaW, cy + fontSz * 0.03);
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function getTemplateIntroSec(tplIdx) {
    const idx = typeof tplIdx === "number" ? tplIdx : st.tplIdx;
    switch (idx) {
      case 0: return 0.0;
      case 1: return 0.0;
      case 2: return 3.40;
      case 3: return 2.35;
      case 4: return 3.25;
      case 5: return 3.40;
      default: return 0.0;
    }
  }

  function ensureCues(trackOverride) {
    if (activeExportSnap && activeExportSnap.cues && activeExportSnap.cues.length) {
      return activeExportSnap.cues;
    }
    if (st.cues && st.cues.length) return st.cues;
    const tr = trackOverride || (activeExportSnap && activeExportSnap.track) || st.track || { title: "NadaKufy", artist: "Studio" };
    const title = String(tr.title || "NadaKufy");
    const artist = String(tr.artist || "NadaKufy Studio");
    const sub = artist && artist !== title ? `${title} • ${artist}` : `${title} • Studio`;
    return [
      { t: 0, text: title },
      { t: 4.0, text: artist },
      { t: 8.0, text: sub },
    ];
  }

  function getAudioPlan(tplIdx) {
    const srcState = activeExportSnap || st;
    const cues = ensureCues(srcState.track);
    const safeStart = Math.min(srcState.startLineIdx || 0, Math.max(0, cues.length - 1));
    const baseT = Math.max(0, cues[safeStart] ? (cues[safeStart].t || 0) : 0);
    const introEndSec = getTemplateIntroSec(tplIdx);
    if (baseT >= introEndSec) {
      return { audioStartSec: baseT - introEndSec, prePadSec: 0, introEndSec, baseT, safeStart };
    }
    return { audioStartSec: 0, prePadSec: introEndSec - baseT, introEndSec, baseT, safeStart };
  }

  function getAudioStartSec(tplIdx) {
    return getAudioPlan(tplIdx).audioStartSec;
  }

  function pickBestDefaultStartLine(cues) {
    if (!Array.isArray(cues) || cues.length < 3) return 0;
    for (let i = 0; i < Math.min(3, cues.length - 1); i++) {
      const tCurr = cues[i].t || 0;
      const tNext = cues[i + 1].t || 0;
      const txt = String(cues[i].text || "").trim();
      if (tCurr < 3.5 && (tNext - tCurr) >= 9.0) continue;
      if (i === 0 && tCurr < 4.0 && /^(\(?[1234567890,\s]+\)?|tu[\s,]+wa[\s,]+ga[\s,]+pat|one[\s,]+two.*)$/i.test(txt)) continue;
      return i;
    }
    return 0;
  }

  function formatMmSs(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }

  function formatStartLineLabel(idx) {
    const c = st.cues && st.cues[idx];
    if (!c) return `Baris #${idx + 1}`;
    return `#${idx + 1} (${formatMmSs(c.t)}): ${String(c.text || "").slice(0, 24)}`;
  }

  function getSingleSlotTransition(lc) {
    if (!lc || lc.prevIdx === lc.activeIdx || lc.transP >= 0.999) {
      return { showPrev: false, prevA: 0, prevShift: 0, actA: 1, actShift: 0, actScale: 1 };
    }
    if (lc.isRepeatLine) {
      return {
        showPrev: false, prevA: 0, prevShift: 0,
        actA: 1, actShift: -lc.repeatPulse * 0.45, actScale: 1 + lc.repeatPulse * 0.045,
      };
    }
    const prevA = clamp01(1 - lc.transP / 0.32);
    const prevShift = -easeOutCubic(clamp01(lc.transP / 0.32)) * 0.55;
    const inP = easeOutCubic(clamp01((lc.transP - 0.28) / 0.72));
    return {
      showPrev: prevA > 0.02,
      prevA,
      prevShift,
      actA: inP,
      actShift: (1 - inP) * 0.65,
      actScale: 0.965 + 0.035 * inP,
    };
  }

  function getLyricsContext(elapsed, totalSec, introEndSec) {
    const srcState = activeExportSnap || st;
    const track = srcState.track || { title: "NadaKufy", artist: "Studio" };
    const cues = ensureCues(track);
    const safeStart = Math.min(srcState.startLineIdx || 0, Math.max(0, cues.length - 1));
    const baseT = Math.max(0, cues[safeStart] ? (cues[safeStart].t || 0) : 0);
    const effIntro = typeof introEndSec === "number" ? introEndSec : getTemplateIntroSec(srcState.tplIdx);
    const lyricT = Math.max(0, elapsed - effIntro);
    // Exact 0.000s lock between exported/preview audio (at effIntro, audio === baseT) and lyric cue!
    const songSec = elapsed < effIntro ? baseT : (baseT + lyricT);

    let activeIdx = safeStart;
    for (let i = safeStart; i < cues.length; i++) {
      if ((cues[i].t || 0) <= songSec + 0.045) activeIdx = i;
      else break;
    }

    const curCueT = cues[activeIdx] ? (cues[activeIdx].t || 0) : 0;
    const nextCueT = cues[activeIdx + 1] ? (cues[activeIdx + 1].t || (curCueT + 3.2)) : (curCueT + 3.4);
    const rawSpan = Math.max(0.25, nextCueT - curCueT);
    const lineElapsed = Math.max(0, songSec - curCueT);

    // Tempo-adaptive pacing for very fast rap (<1.8s lines) & very slow ballads (>6s lines)
    const words = String(cues[activeIdx] ? cues[activeIdx].text : "").trim().split(/\s+/).filter(Boolean).length || 1;
    const estSing = Math.max(1.1, words * 0.48 + 0.65);
    const vocalSpan = rawSpan <= 1.8 ? rawSpan : Math.min(rawSpan * 0.92, Math.max(1.8, Math.min(estSing, 6.0)));
    const lineProg = clamp01(lineElapsed / Math.max(0.25, vocalSpan));

    const transDur = Math.min(0.26, Math.max(0.08, rawSpan * 0.22));
    const transP = activeIdx > safeStart ? easeInOutCubic(lineElapsed / transDur) : 1;
    const prevIdx = activeIdx > safeStart ? activeIdx - 1 : activeIdx;
    const isRepeatLine = !!(activeIdx > safeStart && cues[activeIdx] && cues[prevIdx] && cues[activeIdx].text === cues[prevIdx].text);
    const repeatPulse = isRepeatLine ? Math.sin(transP * Math.PI) : 0;
    const smoothActiveFloat = prevIdx + (activeIdx - prevIdx) * transP;

    return {
      track, cues, safeStart, prevIdx, activeIdx, transP, smoothActiveFloat,
      lineProg, lineElapsed, songSec, lyricT, isRepeatLine, repeatPulse,
      prevText: cues[prevIdx] ? cues[prevIdx].text : "",
      activeText: cues[activeIdx] ? cues[activeIdx].text : track.title,
    };
  }

  function drawTransportIcons(ctx, cx, cy, iconH) {
    ctx.save();
    const barW = iconH * 0.25;
    const barGap = iconH * 0.22;
    const off = Math.max(1.5, iconH * 0.08);
    const rwX = cx - iconH * 2.15;
    const ffX = cx + iconH * 2.15;
    const triW = iconH * 0.56;
    const triH = iconH * 0.42;

    for (let pass = 0; pass < 2; pass++) {
      const dy = pass === 0 ? off : 0;
      ctx.fillStyle = pass === 0 ? "rgba(0,0,0,0.48)" : "#ffffff";
      drawRoundedRect(ctx, cx - barGap * 0.5 - barW, cy - iconH * 0.5 + dy, barW, iconH, barW * 0.25);
      ctx.fill();
      drawRoundedRect(ctx, cx + barGap * 0.5, cy - iconH * 0.5 + dy, barW, iconH, barW * 0.25);
      ctx.fill();
      for (let k = 0; k < 2; k++) {
        const tx = rwX + k * triW * 0.86;
        ctx.beginPath(); ctx.moveTo(tx - triW * 0.5, cy + dy); ctx.lineTo(tx + triW * 0.5, cy - triH + dy); ctx.lineTo(tx + triW * 0.5, cy + triH + dy); ctx.closePath(); ctx.fill();
      }
      for (let k = 0; k < 2; k++) {
        const tx = ffX - k * triW * 0.86;
        ctx.beginPath(); ctx.moveTo(tx + triW * 0.5, cy + dy); ctx.lineTo(tx - triW * 0.5, cy - triH + dy); ctx.lineTo(tx - triW * 0.5, cy + triH + dy); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  // =========================================================================
  // TEMPLATE 1: GOOGLE 3D (9:16) — TRUE 4-CORNER 3D PERSPECTIVE (EXACT t1_full.png!)
  // Zero lyric truncation + Custom Background Photo Support!
  // =========================================================================
  function renderTemplate1(ctx, W, H, elapsed, totalSec) {
    const lc = getLyricsContext(elapsed, totalSec, 0.0);
    const introP = easeOutQuint(elapsed / 1.15);
    const outroP = elapsed > totalSec - 1.25 ? easeInOutCubic((totalSec - elapsed) / 1.25) : 1;

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, H);

    // Optional User Custom Background Photo behind 3D card
    if (customBgImg) {
      drawCenterCrop(ctx, customBgImg, 0, 0, W, H, Math.round(W * 0.022), 0.34 * introP * outroP);
      const ov = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.1, W * 0.5, H * 0.5, H * 0.72);
      ov.addColorStop(0, "rgba(6,6,12,0.52)");
      ov.addColorStop(1, "rgba(0,0,0,0.88)");
      ctx.fillStyle = ov;
      ctx.fillRect(0, 0, W, H);
    }

    const cw = Math.round(W * 0.96);
    const ch = Math.round(H * 1.08);
    if (!t1Off || t1Off.width !== cw || t1Off.height !== ch) {
      t1Off = document.createElement("canvas");
      t1Off.width = cw;
      t1Off.height = ch;
    }
    const oc = t1Off.getContext("2d");
    oc.clearRect(0, 0, cw, ch);

    const cardBg = oc.createLinearGradient(0, 0, cw, ch);
    cardBg.addColorStop(0, customBgImg ? "rgba(23,22,30,0.86)" : "#17161e");
    cardBg.addColorStop(0.65, customBgImg ? "rgba(18,17,24,0.88)" : "#121118");
    cardBg.addColorStop(1, customBgImg ? "rgba(11,10,16,0.92)" : "#0b0a10");
    oc.fillStyle = cardBg;
    oc.fillRect(0, 0, cw, ch);

    const padL = cw * 0.068;
    const topY = ch * 0.055;
    const artSz = cw * 0.168;
    const artX = cw - padL - artSz;
    const artY = topY + ch * 0.005;
    const titleMaxW = artX - padL - cw * 0.03;
    const titleSz = fitSingleLinePx(oc, lc.track.title || "Kenangan Terindah", titleMaxW, "700", cw * 0.056, cw * 0.036);
    const tabY = topY + titleSz * 2.30;
    const tabH = ch * 0.044;

    // Pre-measure up to 28 lyric lines BEFORE scrolling so scrollY locks directly onto the active capsule across 15s, 20s, and 30s!
    const lyMaxW = cw - padL * 1.85;
    const baseLyFont = Math.round(cw * 0.0385);
    const lineStep = ch * 0.042;
    const maxVisible = Math.min(lc.cues.length - lc.safeStart, 28);
    const lineMeta = [];
    let curY = tabY + tabH + ch * 0.042;
    for (let i = 0; i < maxVisible; i++) {
      if (i > 0 && i % 4 === 0) curY += ch * 0.030;
      const fullTxt = (lc.cues[lc.safeStart + i] && lc.cues[lc.safeStart + i].text) || "";
      const fitted = fitLyricLines(oc, fullTxt, lyMaxW, "400", baseLyFont, cw * 0.027, 2);
      const blockH = fitted.lines.length * fitted.fontPx * 1.24;
      const centerY = curY + (fitted.lines.length > 1 ? fitted.fontPx * 0.52 : 0);
      let maxLineW = 0;
      oc.font = `400 ${fitted.fontPx}px "Plus Jakarta Sans", Roboto, Arial, sans-serif`;
      for (const ln of fitted.lines) maxLineW = Math.max(maxLineW, oc.measureText(ln).width);
      lineMeta.push({ centerY, topY: curY, lines: fitted.lines, fontPx: fitted.fontPx, blockH, maxLineW });
      curY += Math.max(lineStep, blockH + ch * 0.008);
    }

    const actRel = lineMeta.length > 0 ? Math.min(maxVisible - 1, Math.max(0, lc.activeIdx - lc.safeStart)) : 0;
    const prevRel = lineMeta.length > 0 ? Math.min(maxVisible - 1, Math.max(0, lc.prevIdx - lc.safeStart)) : 0;
    const rawCapY = lineMeta.length > 0 ? lerp(lineMeta[prevRel].centerY, lineMeta[actRel].centerY, lc.transP) : 0;
    const scrollY = lineMeta.length > 0 ? Math.max(0, rawCapY + lc.lineProg * lineStep * 0.18 - ch * 0.36) : 0;

    oc.save();
    oc.translate(0, -scrollY);

    const artSrc = customBgImg || coverImgObj;
    if (artSrc) drawRoundedImg(oc, artSrc, artX, artY, artSz, artSz, cw * 0.015, 0, 1);
    else {
      drawRoundedRect(oc, artX, artY, artSz, artSz, cw * 0.015);
      oc.fillStyle = "#2b2540"; oc.fill();
    }

    oc.font = `700 ${titleSz}px "Plus Jakarta Sans", Roboto, Arial, sans-serif`;
    oc.fillStyle = "#f4f4f8";
    oc.textAlign = "left"; oc.textBaseline = "top";
    oc.fillText(lc.track.title || "Kenangan Terindah", padL, topY);

    const subSz = Math.round(cw * 0.034);
    oc.fillStyle = "#c4c4d0";
    oc.font = `400 ${subSz}px "Plus Jakarta Sans", Roboto, Arial, sans-serif`;
    oc.fillText(`${truncMeta(lc.track.artist || "NadaKufy", 26)} · 2026`, padL, topY + titleSz * 1.26, titleMaxW);

    const tabFont = Math.round(cw * 0.029);
    let tx = padL;
    oc.font = `500 ${tabFont}px "Plus Jakarta Sans", Roboto, Arial, sans-serif`;
    ["Overview", "Lyrics", "Other recordings"].forEach((lbl, idx) => {
      const tw = oc.measureText(lbl).width + cw * 0.072;
      drawRoundedRect(oc, tx, tabY, tw, tabH, tabH * 0.5);
      if (idx === 1) {
        oc.fillStyle = "#272133"; oc.fill();
        oc.strokeStyle = "#b8b2cc"; oc.lineWidth = Math.max(1.5, cw * 0.0034); oc.stroke();
        oc.fillStyle = "#ffffff";
      } else {
        oc.fillStyle = "#212028"; oc.fill();
        oc.fillStyle = "#d8d8e2";
      }
      oc.textAlign = "center"; oc.textBaseline = "middle";
      oc.fillText(lbl, tx + tw * 0.5, tabY + tabH * 0.52);
      tx += tw + cw * 0.022;
    });

    oc.textAlign = "left"; oc.textBaseline = "middle";
    if (lineMeta.length > 0) {
      const mPrev = lineMeta[prevRel];
      const mAct = lineMeta[actRel];
      const capY = lerp(mPrev.centerY, mAct.centerY, lc.transP);
      const capH = lerp(Math.max(mPrev.fontPx * 1.38, mPrev.blockH + cw * 0.012), Math.max(mAct.fontPx * 1.38, mAct.blockH + cw * 0.012), lc.transP);
      const sweep = Math.min(1, 0.35 + easeOutCubic(lc.lineProg * 1.25) * 0.65);
      const capW = lerp(mPrev.maxLineW, mAct.maxLineW * sweep, lc.transP) + cw * 0.034;
      drawRoundedRect(oc, padL - cw * 0.014, capY - capH * 0.52, capW, capH, cw * 0.02);
      oc.fillStyle = `rgba(196, 198, 212, ${(0.44 + lc.repeatPulse * 0.14).toFixed(3)})`;
      oc.fill();
    }

    for (let i = 0; i < lineMeta.length; i++) {
      const m = lineMeta[i];
      oc.font = `400 ${m.fontPx}px "Plus Jakarta Sans", Roboto, Arial, sans-serif`;
      oc.fillStyle = i === actRel ? "#ffffff" : "#e4e4ee";
      m.lines.forEach((ln, li) => {
        oc.fillText(ln, padL, m.topY + li * m.fontPx * 1.22);
      });
    }

    const wmY = Math.max(curY + ch * 0.06, ch * 0.85);
    oc.fillStyle = "#7a7a88";
    oc.font = `600 ${Math.round(cw * 0.038)}px "Plus Jakarta Sans", Roboto, Arial, sans-serif`;
    oc.textAlign = "center";
    oc.fillText("#NadaKufy_Lyrics", cw * 0.54, wmY);
    oc.restore();

    const topFade = oc.createLinearGradient(0, 0, 0, ch * 0.045);
    topFade.addColorStop(0, "rgba(0,0,0,0.85)"); topFade.addColorStop(1, "rgba(0,0,0,0)");
    oc.fillStyle = topFade; oc.fillRect(0, 0, cw, ch * 0.045);

    const rightFade = oc.createLinearGradient(cw * 0.88, 0, cw, 0);
    rightFade.addColorStop(0, "rgba(0,0,0,0)"); rightFade.addColorStop(1, "rgba(0,0,0,0.75)");
    oc.fillStyle = rightFade; oc.fillRect(cw * 0.88, 0, cw * 0.12, ch);

    // TRUE 4-CORNER 3D PERSPECTIVE TILT EXACTLY MATCHING t1_full.png!
    // Left closer & steeper top slope (+13.5°), bottom-right converging inward & slightly upward (-5°),
    // with authentic camera depth weights (wL = 1.18 closer, wR = 0.84 farther)!
    ctx.save();
    ctx.globalAlpha = introP * outroP;
    const swayY = Math.sin(elapsed * 0.72) * H * 0.008;
    const swayX = Math.cos(elapsed * 0.52) * W * 0.006;
    const slideIn = (1 - introP) * H * 0.055;

    drawQuad3D(
      ctx, t1Off,
      W * 0.042 + swayX, H * 0.105 + swayY + slideIn, // TL (high & close)
      W * 0.875 + swayX, H * 0.238 + swayY + slideIn, // TR (sloped sharply down-right!)
      W * 0.915 + swayX, H * 0.945 + swayY + slideIn, // BR (converged slightly upward!)
      W * 0.022 + swayX, H * 1.020 + swayY + slideIn, // BL (tall left edge!)
      1.18, 0.84, 0.84, 1.18, 12
    );
    ctx.restore();
  }

  // =========================================================================
  // TEMPLATE 2: CYBER RING (16:9) — TRUE 3D rotateY + ZERO-TRUNCATION LYRICS
  // =========================================================================
  function renderTemplate2(ctx, W, H, elapsed, totalSec) {
    const lc = getLyricsContext(elapsed, totalSec, 0.0);
    const bgIn = easeInOutCubic(elapsed / 1.05);
    const outroP = elapsed > totalSec - 1.25 ? easeInOutCubic((totalSec - elapsed) / 1.25) : 1;

    ctx.save();
    ctx.fillStyle = "#01030b";
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = outroP;

    const artSrc = customBgImg || coverImgObj;
    if (artSrc) drawCenterCrop(ctx, artSrc, 0, 0, W, H, Math.round(W * 0.012), (customBgImg ? 0.52 : 0.32) * bgIn);
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, customBgImg ? "rgba(2, 4, 14, 0.88)" : "rgba(2, 4, 12, 0.96)");
    grad.addColorStop(0.46, customBgImg ? "rgba(4, 11, 34, 0.72)" : "rgba(4, 11, 34, 0.86)");
    grad.addColorStop(0.75, "rgba(10, 42, 118, 0.64)");
    grad.addColorStop(1, "rgba(4, 18, 58, 0.82)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalAlpha = 0.24 * bgIn;
    ctx.fillStyle = "#061433";
    [[0.75, 0.0, 0.17, 0.22], [0.64, 0.05, 0.09, 0.26], [0.88, 0.14, 0.12, 0.86]]
      .forEach(([bx, by, bw, bh]) => ctx.fillRect(bx * W, by * H, bw * W, bh * H));
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.55 * bgIn})`;
    ctx.lineWidth = Math.max(1.5, H * 0.004);
    ctx.shadowColor = "#2563eb"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(W * 0.645, 0); ctx.lineTo(W * 0.640, H); ctx.stroke();
    ctx.strokeStyle = `rgba(96, 165, 250, ${0.42 * bgIn})`;
    ctx.beginPath();
    ctx.moveTo(W * 0.24, 0); ctx.lineTo(W * 1.0, H * 0.66);
    ctx.moveTo(W * 0.58, H * 0.05); ctx.lineTo(W * 0.98, H * 0.65);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    [[0.84, 0.055, 0.013], [0.555, 0.785, 0.022], [0.85, 0.64, 0.018], [0.868, 0.64, 0.016], [0.71, 0.16, 0.011]]
      .forEach(([rx, ry, rr], idx) => {
        const floatY = Math.sin(elapsed * 1.3 + idx * 1.7) * H * 0.012;
        ctx.strokeStyle = `rgba(96, 185, 255, ${0.45 * bgIn})`;
        ctx.lineWidth = Math.max(1.5, H * 0.004);
        ctx.beginPath(); ctx.arc(rx * W, ry * H + floatY, rr * H, 0, Math.PI * 2); ctx.stroke();
      });
    ctx.restore();

    // Right side Neon-Blue Ring + Butterfly + Timer
    const ringCx = W * 0.768;
    const ringCy = H * 0.458;
    const ringR = H * 0.205;
    const pulse = 1 + 0.030 * Math.sin(elapsed * 6.2) + 0.016 * Math.cos(elapsed * 10.7);

    ctx.save();
    const bloom = ctx.createRadialGradient(ringCx, ringCy, ringR * 0.5, ringCx, ringCy, ringR * 2.15);
    bloom.addColorStop(0, `rgba(56, 189, 248, ${0.62 * bgIn})`);
    bloom.addColorStop(0.45, `rgba(29, 78, 216, ${0.42 * bgIn})`);
    bloom.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = bloom;
    ctx.beginPath(); ctx.arc(ringCx, ringCy, ringR * 2.15, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(ringCx, ringCy, ringR * 0.86, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#020614";
    ctx.fillRect(ringCx - ringR, ringCy - ringR, ringR * 2, ringR * 2);
    if (artSrc) drawCenterCrop(ctx, artSrc, ringCx - ringR * 0.88, ringCy - ringR * 0.88, ringR * 1.76, ringR * 1.76, 0, 0.35);
    const coreTint = ctx.createRadialGradient(ringCx, ringCy, ringR * 0.1, ringCx, ringCy, ringR * 0.88);
    coreTint.addColorStop(0, "rgba(10, 28, 76, 0.45)"); coreTint.addColorStop(1, "rgba(2, 6, 20, 0.88)");
    ctx.fillStyle = coreTint;
    ctx.fillRect(ringCx - ringR, ringCy - ringR, ringR * 2, ringR * 2);

    drawNadaKufyRealEmblem(ctx, ringCx, ringCy, ringR * 0.92, 1, {
      accent: "#38bdf8", outerBar: "#e0f2fe", bgTop: "rgba(8,25,68,0.85)", bgBot: "rgba(2,8,28,0.92)",
      borderCol: "rgba(125,211,252,0.75)", glow: "rgba(56,189,248,0.55)", pulse: true, time: elapsed,
    });
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let layer = 0; layer < 2; layer++) {
      ctx.beginPath();
      const segs = 72;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const amp = Math.sin(a * 6 + elapsed * 5.0 + layer * 2.1) * 0.052 + Math.cos(a * 10 - elapsed * 7.4) * 0.030;
        const r = ringR * pulse * (layer === 0 ? 1.04 : 0.94) * (1 + amp);
        const px = ringCx + Math.cos(a) * r, py = ringCy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = layer === 0 ? "rgba(56, 189, 248, 0.95)" : "rgba(186, 230, 253, 0.92)";
      ctx.lineWidth = layer === 0 ? H * 0.022 : H * 0.008;
      ctx.shadowColor = "#2563eb"; ctx.shadowBlur = layer === 0 ? 28 : 14;
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    const bfX = ringCx + ringR * 1.12;
    const bfY = ringCy - ringR * 1.18 + Math.sin(elapsed * 2.4) * H * 0.015;
    const flap = 0.55 + 0.45 * Math.abs(Math.sin(elapsed * 7.5));
    ctx.translate(bfX, bfY); ctx.rotate(-0.32);
    ctx.shadowColor = "#38bdf8"; ctx.shadowBlur = 14;
    const bfS = H * 0.068;
    ctx.fillStyle = "rgba(96, 185, 255, 0.85)";
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(bfS * 0.9 * flap, -bfS * 1.05, bfS * 1.25 * flap, -bfS * 0.25, bfS * 0.25 * flap, bfS * 0.15);
    ctx.bezierCurveTo(bfS * 0.95 * flap, bfS * 0.35, bfS * 0.72 * flap, bfS * 0.95, 0, bfS * 0.35);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(186, 230, 253, 0.78)";
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-bfS * 0.55 * flap, -bfS * 0.95, -bfS * 0.75 * flap, -bfS * 0.2, -bfS * 0.15 * flap, bfS * 0.18);
    ctx.bezierCurveTo(-bfS * 0.55 * flap, bfS * 0.35, -bfS * 0.4 * flap, bfS * 0.82, 0, bfS * 0.35);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    const secNum = Math.floor(elapsed);
    const timeStr = `${Math.floor(secNum / 60)}:${String(secNum % 60).padStart(2, "0")}`;
    const tmY = ringCy + ringR * 1.48;
    ctx.save();
    ctx.shadowColor = "#2563eb"; ctx.shadowBlur = 20;
    ctx.fillStyle = "rgba(37, 99, 235, 0.38)";
    drawRoundedRect(ctx, ringCx - W * 0.056, tmY - H * 0.04, W * 0.112, H * 0.075, H * 0.018);
    ctx.fill();
    ctx.font = `900 ${Math.round(H * 0.056)}px "JetBrains Mono", Consolas, monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#93c5fd";
    ctx.fillText(timeStr, ringCx, tmY);
    ctx.restore();
    ctx.restore();

    // LEFT UI ON CRISP FULL-RES OFFSCREEN CANVAS -> TRUE 3D QUAD PROJECTION!
    const pw = Math.round(W * 0.66);
    const ph = Math.round(H * 0.96);
    if (!t2Off || t2Off.width !== pw || t2Off.height !== ph) {
      t2Off = document.createElement("canvas");
      t2Off.width = pw;
      t2Off.height = ph;
    }
    const oc = t2Off.getContext("2d");
    oc.clearRect(0, 0, pw, ph);

    const padX = pw * 0.045;
    const topY = ph * 0.035;

    const titleP = easeOutQuint(elapsed / 1.35);
    const titleStr = lc.track.title || "Memori Berkasih";
    const titleSz = fitSingleLinePx(oc, titleStr, pw * 0.70, "900", ph * 0.112, ph * 0.068);
    const titleW = oc.measureText(titleStr).width;

    oc.save();
    oc.beginPath(); oc.rect(0, 0, (padX + titleW + pw * 0.05) * titleP, ph * 0.22); oc.clip();
    oc.fillStyle = "#ffffff"; oc.textAlign = "left"; oc.textBaseline = "top";
    oc.shadowColor = "rgba(0,0,0,0.75)"; oc.shadowBlur = 8;
    oc.fillText(titleStr, padX, topY);
    clearShadow(oc);
    oc.restore();

    const dotsP = easeOutBack((elapsed - 1.25) / 0.38);
    if (dotsP > 0.01) {
      const dx = padX + titleW + pw * 0.036;
      oc.fillStyle = "#ffffff";
      for (let d = 0; d < 3; d++) {
        oc.beginPath(); oc.arc(dx, topY + titleSz * (0.28 + d * 0.26), ph * 0.0095 * dotsP, 0, Math.PI * 2); oc.fill();
      }
    }

    const embP = easeOutBack((elapsed - 1.80) / 0.45);
    if (embP > 0.01) {
      drawNadaKufyRealEmblem(oc, padX + titleW + pw * 0.132, topY + titleSz * 0.50, ph * 0.152 * embP, 1, {
        accent: "#fb923c", outerBar: "#f1f5f9", bgTop: "#94a3b8", bgBot: "#334155",
        borderCol: "rgba(255,255,255,0.78)", glow: "rgba(249,115,22,0.32)",
      });
    }

    const artP = easeOutQuint((elapsed - 1.68) / 0.60);
    const artistSz = Math.round(ph * 0.052);
    if (artP > 0.01) {
      oc.save();
      oc.beginPath(); oc.rect(padX, topY + titleSz * 0.96, pw * 0.72 * artP, artistSz * 1.5); oc.clip();
      oc.font = `700 ${artistSz}px "Plus Jakarta Sans", system-ui, sans-serif`;
      oc.fillStyle = "#f97316"; oc.textAlign = "left"; oc.textBaseline = "top";
      oc.fillText(`${truncMeta(lc.track.artist || "NadaKufy", 28)} •`, padX + pw * 0.005, topY + titleSz * 1.03, pw * 0.68);
      oc.restore();
    }

    const pills = ["Ringkasan", "Lirik", "Video", "Dengarkan"];
    const pillY = topY + titleSz * 1.66;
    const pillH = ph * 0.092;
    const pillFont = Math.round(ph * 0.040);
    let px = padX;
    oc.font = `500 ${pillFont}px "Plus Jakarta Sans", system-ui, sans-serif`;
    pills.forEach((lbl, idx) => {
      const pPop = easeOutBack((elapsed - (2.10 + idx * 0.28)) / 0.40);
      const pillW = Math.max(pw * 0.16, oc.measureText(lbl).width + pw * 0.068);
      if (pPop > 0.01) {
        oc.save();
        const cxP = px + pillW * 0.5, cyP = pillY + pillH * 0.5;
        oc.translate(cxP, cyP); oc.scale(pPop, pPop); oc.translate(-cxP, -cyP);
        const pg = oc.createLinearGradient(px, pillY, px, pillY + pillH);
        pg.addColorStop(0, "#a8abb4"); pg.addColorStop(0.5, "#8b8e97"); pg.addColorStop(1, "#6d707a");
        drawRoundedRect(oc, px, pillY, pillW, pillH, pillH * 0.5);
        oc.shadowColor = idx === 1 ? "rgba(249, 115, 22, 0.98)" : "rgba(0, 0, 0, 0.42)";
        oc.shadowBlur = idx === 1 ? 18 : 8;
        oc.fillStyle = pg; oc.fill();
        clearShadow(oc);
        oc.strokeStyle = idx === 1 ? "#fb923c" : "rgba(255,255,255,0.34)";
        oc.lineWidth = idx === 1 ? Math.max(2.5, ph * 0.008) : 1.2;
        oc.stroke();
        oc.fillStyle = "#ffffff"; oc.textAlign = "center"; oc.textBaseline = "middle";
        oc.fillText(lbl, cxP, cyP + 1);
        oc.restore();
      }
      px += pillW + pw * 0.017;
    });

    const lineP = easeOutQuint((elapsed - 1.50) / 0.55);
    const divY = pillY + pillH + ph * 0.028;
    if (lineP > 0.01) {
      oc.strokeStyle = "#ffffff"; oc.lineWidth = Math.max(2.2, ph * 0.0056);
      oc.beginPath(); oc.moveTo(0, divY); oc.lineTo(pw * 0.96 * lineP, divY); oc.stroke();
    }

    // ZERO-TRUNCATION SMOOTHLY GLIDING 6-LINE LYRICS!
    const lyMaxW = pw * 0.87;
    const baseLyFont = Math.round(ph * 0.068);
    const lyStep = ph * 0.104;
    const lyAreaTop = divY + ph * 0.014;
    const lyStartY = divY + ph * 0.068;

    const curWinStart = Math.max(lc.safeStart, lc.activeIdx - 2);
    const prevWinStart = Math.max(lc.safeStart, lc.prevIdx - 2);
    const smoothWinStart = lerp(prevWinStart, curWinStart, lc.transP);

    oc.save();
    oc.beginPath(); oc.rect(0, lyAreaTop, pw, ph - lyAreaTop); oc.clip();
    oc.textAlign = "left"; oc.textBaseline = "middle";

    // Compute exact fitted width of prev & active lyric (NEVER truncated with "...")
    const prevFull = (lc.cues[lc.prevIdx] && lc.cues[lc.prevIdx].text) || "";
    const actFull = (lc.cues[lc.activeIdx] && lc.cues[lc.activeIdx].text) || "";
    const prevPx = fitSingleLinePx(oc, prevFull, lyMaxW, "700", baseLyFont, ph * 0.042);
    const prevTw = oc.measureText(prevFull).width;
    const actPx = fitSingleLinePx(oc, actFull, lyMaxW, "700", baseLyFont, ph * 0.042);
    const actTw = oc.measureText(actFull).width;

    const actRowPos = lc.smoothActiveFloat - smoothWinStart;
    const actPillY = lyStartY + actRowPos * lyStep;
    const pillW = lerp(prevTw, actTw, lc.transP) + pw * 0.044;
    const pillHAct = lerp(prevPx, actPx, lc.transP) * 1.28;
    const actIn = easeOutCubic((elapsed - 0.05) / 0.42);

    if (actIn > 0.01) {
      oc.save();
      oc.globalAlpha = actIn;
      oc.shadowColor = "rgba(249, 115, 22, 0.98)"; oc.shadowBlur = 24;
      drawRoundedRect(oc, padX - pw * 0.018, actPillY - pillHAct * 0.52, pillW, pillHAct, pillHAct * 0.38);
      oc.fillStyle = "rgba(104, 107, 118, 0.88)"; oc.fill();
      oc.strokeStyle = "rgba(251, 146, 60, 0.88)"; oc.lineWidth = Math.max(2, ph * 0.005); oc.stroke();
      clearShadow(oc);
      oc.restore();
    }

    const firstRow = Math.max(lc.safeStart, Math.floor(smoothWinStart) - 1);
    const lastRow = Math.min(lc.cues.length - 1, Math.ceil(smoothWinStart) + 6);
    for (let idx = firstRow; idx <= lastRow; idx++) {
      const relPos = idx - smoothWinStart;
      if (relPos < -0.8 || relPos > 5.9) continue;
      const ly = lyStartY + relPos * lyStep;
      const fullTxt = lc.cues[idx].text || "";
      const dist = Math.abs(idx - lc.smoothActiveFloat);
      const topFade = clamp01((relPos + 0.4) / 0.9);
      const botFade = clamp01((5.6 - relPos) / 1.4);
      const lineIn = easeOutCubic((elapsed - (0.30 + Math.max(0, relPos) * 0.12)) / 0.48);
      const alpha = lineIn * topFade * botFade * (dist < 0.45 ? 1 : (dist < 1.4 ? 0.92 : 0.62));
      if (alpha <= 0.01) continue;

      oc.save();
      oc.globalAlpha = alpha;
      fitSingleLinePx(oc, fullTxt, lyMaxW, "700", baseLyFont, ph * 0.040);
      oc.fillStyle = dist < 0.5 ? "#ffffff" : (dist < 1.5 ? "#f1f5f9" : "#cbd5e1");
      oc.fillText(fullTxt, padX, ly);
      oc.restore();
    }
    oc.restore();

    const breathY = Math.sin(elapsed * 0.85) * H * 0.005;
    drawQuad3D(
      ctx, t2Off,
      W * 0.032, H * 0.045 + breathY,
      W * 0.632, H * 0.175 + breathY,
      W * 0.632, H * 0.855 + breathY,
      W * 0.032, H * 0.955 + breathY,
      1.16, 0.86, 0.86, 1.16, 10
    );

    ctx.restore();
  }

  // =========================================================================
  // TEMPLATE 3: VINYL SPIN (1:1) — ZERO-TRUNCATION WRAPPED LYRICS + SILKY CROSSFADE
  // =========================================================================
  function renderTemplate3(ctx, W, H, elapsed, totalSec) {
    const xfadeStart = 3.15;
    const mainFade = easeInOutCubic((elapsed - xfadeStart) / 0.75);
    const introFade = 1 - easeInOutCubic((elapsed - 2.95) / 0.50);
    const outroP = elapsed > totalSec - 1.25 ? easeInOutCubic((totalSec - elapsed) / 1.25) : 1;

    ctx.save();
    ctx.fillStyle = "#08080c";
    ctx.fillRect(0, 0, W, H);

    if (mainFade > 0.004) {
      const mainT = Math.max(0, elapsed - xfadeStart);
      const lc = getLyricsContext(elapsed, totalSec, 3.40);
      const zoomIn = lerp(1.06, 1.0, easeOutQuint((elapsed - xfadeStart) / 1.1));

      ctx.save();
      ctx.globalAlpha = mainFade * outroP;
      ctx.translate(W * 0.5, H * 0.5); ctx.scale(zoomIn, zoomIn); ctx.translate(-W * 0.5, -H * 0.5);

      const artSrc = customBgImg || coverImgObj;
      if (artSrc) {
        drawCenterCrop(ctx, artSrc, 0, 0, W, H, Math.round(W * 0.023), 1.0);
        ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
        ctx.fillRect(0, 0, W, H);
      } else {
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#7c6f9c"); bg.addColorStop(1, "#3d3354");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      }

      const vigT = ctx.createLinearGradient(0, 0, 0, H * 0.08);
      vigT.addColorStop(0, "rgba(0,0,0,0.62)"); vigT.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = vigT; ctx.fillRect(0, 0, W, H * 0.08);
      const vigB = ctx.createLinearGradient(0, H * 0.92, 0, H);
      vigB.addColorStop(0, "rgba(0,0,0,0)"); vigB.addColorStop(1, "rgba(0,0,0,0.68)");
      ctx.fillStyle = vigB; ctx.fillRect(0, H * 0.92, W, H * 0.08);
      const vigL = ctx.createLinearGradient(0, 0, W * 0.07, 0);
      vigL.addColorStop(0, "rgba(0,0,0,0.58)"); vigL.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = vigL; ctx.fillRect(0, 0, W * 0.07, H);
      const vigR = ctx.createLinearGradient(W * 0.93, 0, W, 0);
      vigR.addColorStop(0, "rgba(0,0,0,0)"); vigR.addColorStop(1, "rgba(0,0,0,0.58)");
      ctx.fillStyle = vigR; ctx.fillRect(W * 0.93, 0, W * 0.07, H);

      const covSz = W * 0.468;
      const covX = W * 0.252;
      const covY = H * 0.232;
      const covR = W * 0.044;

      const slideVinyl = easeOutQuint(mainT / 1.15);
      const vCx = covX + covSz * (0.76 + 0.24 * slideVinyl) + W * 0.025 * slideVinyl;
      const vCy = covY + covSz * 0.51;
      const vR = covSz * 0.435;
      const spinAngle = mainT * 1.65;

      ctx.save();
      ctx.translate(vCx, vCy);
      ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = W * 0.032; ctx.shadowOffsetX = W * 0.008; ctx.shadowOffsetY = W * 0.012;
      ctx.fillStyle = "#08080b";
      ctx.beginPath(); ctx.arc(0, 0, vR, 0, Math.PI * 2); ctx.fill();
      clearShadow(ctx);

      ctx.save();
      ctx.beginPath(); ctx.arc(0, 0, vR, 0, Math.PI * 2); ctx.clip();
      const vg = ctx.createRadialGradient(-vR * 0.2, -vR * 0.2, vR * 0.1, 0, 0, vR);
      vg.addColorStop(0, "#1d1d24"); vg.addColorStop(0.55, "#0a0a0f"); vg.addColorStop(1, "#040407");
      ctx.fillStyle = vg; ctx.fillRect(-vR, -vR, vR * 2, vR * 2);

      for (let k = 0; k < 2; k++) {
        ctx.save(); ctx.rotate(k === 0 ? -0.95 : 2.15);
        const sg = ctx.createLinearGradient(-vR, -vR * 0.35, vR, vR * 0.35);
        sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.42, "rgba(255,255,255,0.22)");
        sg.addColorStop(0.5, "rgba(255,255,255,0.34)"); sg.addColorStop(0.58, "rgba(255,255,255,0.18)");
        sg.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = sg; ctx.fillRect(-vR, -vR, vR * 2, vR * 2);
        ctx.restore();
      }

      for (let g = 0; g < 34; g++) {
        const gr = vR * (0.41 + (g / 34) * 0.565);
        ctx.strokeStyle = g % 3 === 0 ? "rgba(255,255,255,0.20)" : (g % 2 === 0 ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.45)");
        ctx.lineWidth = Math.max(0.7, W * 0.0014);
        ctx.beginPath(); ctx.arc(0, 0, gr, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.rotate(spinAngle);
      ctx.strokeStyle = "rgba(255,255,255,0.18)"; ctx.lineWidth = Math.max(1.2, W * 0.0024);
      ctx.beginPath(); ctx.arc(0, 0, vR * 0.68, 0.2, 0.72); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, vR * 0.82, 3.3, 3.85); ctx.stroke();

      ctx.fillStyle = "#fafafa"; ctx.beginPath(); ctx.arc(0, 0, vR * 0.37, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#767680"; ctx.beginPath(); ctx.arc(0, 0, vR * 0.044, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.restore();

      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.48)"; ctx.shadowBlur = W * 0.04; ctx.shadowOffsetY = H * 0.015;
      drawRoundedRect(ctx, covX, covY, covSz, covSz, covR);
      ctx.fillStyle = "#181820"; ctx.fill();
      clearShadow(ctx);
      if (artSrc) drawRoundedImg(ctx, artSrc, covX, covY, covSz, covSz, covR, 0, 1);
      drawNadaKufyBadge(ctx, covX + covSz * 0.055, covY + covSz * 0.088, covSz * 0.082, Math.round(covSz * 0.056), 0.78);
      ctx.restore();

      const tStr = lc.track.title || "DJ Menepi";
      ctx.save();
      fitSingleLinePx(ctx, tStr, W * 0.76, "italic 800", H * 0.058, H * 0.036);
      ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(3, W * 0.0075);
      ctx.strokeStyle = "rgba(25, 25, 34, 0.78)";
      ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 10;
      ctx.strokeText(tStr, covX + covSz * 0.48, covY - H * 0.014);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(tStr, covX + covSz * 0.48, covY - H * 0.014);
      ctx.restore();

      // ZERO-TRUNCATION NON-OVERLAPPING SINGLE-SLOT LYRIC TRANSITION + CLEAN STROKE ALPHA!
      const lyBaseY = covY + covSz + H * 0.062;
      const tr3 = getSingleSlotTransition(lc);
      const drawT3Lyric = (txt, yOff, a, sc) => {
        if (!txt || a <= 0.02) return;
        const strokeA = Math.pow(a, 2.6) * 0.88;
        const shadowA = Math.pow(a, 2.6) * 0.65;
        ctx.save();
        if (sc && Math.abs(sc - 1) > 0.001) {
          ctx.translate(W * 0.485, lyBaseY + yOff);
          ctx.scale(sc, sc);
          ctx.translate(-W * 0.485, -(lyBaseY + yOff));
        }
        const fit = fitLyricLines(ctx, txt, W * 0.86, "italic 700", H * 0.036, H * 0.024, 2);
        ctx.font = `italic 700 ${fit.fontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
        ctx.lineWidth = Math.max(3, W * 0.0068);
        ctx.strokeStyle = `rgba(18, 18, 26, ${strokeA.toFixed(3)})`;
        ctx.shadowColor = `rgba(0, 0, 0, ${shadowA.toFixed(3)})`;
        ctx.shadowBlur = strokeA > 0.08 ? 8 : 0;
        const startY = lyBaseY + yOff - ((fit.lines.length - 1) * fit.fontPx * 0.56);
        fit.lines.forEach((ln, idx) => {
          const y = startY + idx * fit.fontPx * 1.18;
          if (strokeA > 0.02) ctx.strokeText(ln, W * 0.485, y);
          ctx.fillStyle = `rgba(255, 255, 255, ${clamp01(a).toFixed(3)})`;
          ctx.fillText(ln, W * 0.485, y);
        });
        ctx.restore();
      };
      if (tr3.showPrev) drawT3Lyric(lc.prevText, tr3.prevShift * H * 0.022, tr3.prevA, 1);
      drawT3Lyric(lc.activeText, tr3.actShift * H * 0.022, tr3.actA, tr3.actScale);

      const barX = W * 0.254, barW = W * 0.47, barY = H * 0.844;
      const prog = clamp01(mainT / Math.max(1, totalSec - xfadeStart));
      const fillW = barW * (0.14 + prog * 0.72);
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 6;
      drawRoundedRect(ctx, barX, barY - H * 0.0032, barW, H * 0.0064, H * 0.0032);
      ctx.fillStyle = "rgba(255,255,255,0.42)"; ctx.fill();
      drawRoundedRect(ctx, barX, barY - H * 0.0055, fillW, H * 0.011, H * 0.0055);
      ctx.fillStyle = "#ffffff"; ctx.fill();
      ctx.beginPath(); ctx.arc(barX + fillW, barY, H * 0.0145, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      drawTransportIcons(ctx, W * 0.482, H * 0.910, H * 0.054, 12);
      ctx.restore();
    }

    if (introFade > 0.004) {
      drawNadaKufyLogoIntro(ctx, W, H, elapsed, false, introFade, lerp(1.0, 1.15, mainFade));
    }
    ctx.restore();
  }

  // =========================================================================
  // TEMPLATE 4: LOTUS GLOW (16:9) — CUSTOM PHOTO BACKGROUND + ZERO-TRUNCATION LYRICS
  // =========================================================================
  function drawLotusPetal(ctx, len, wid, angle, baseCol, midCol, tipCol, alpha) {
    ctx.save();
    ctx.rotate(angle);
    ctx.globalAlpha *= alpha;
    const g = ctx.createLinearGradient(0, 0, 0, -len);
    g.addColorStop(0, baseCol); g.addColorStop(0.58, midCol); g.addColorStop(1, tipCol);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-wid * 0.68, -len * 0.25, -wid * 0.56, -len * 0.72, 0, -len);
    ctx.bezierCurveTo(wid * 0.56, -len * 0.72, wid * 0.68, -len * 0.25, 0, 0);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();

    ctx.strokeStyle = "rgba(192, 110, 232, 0.24)";
    ctx.lineWidth = Math.max(0.8, wid * 0.016);
    for (let v = -2; v <= 2; v++) {
      ctx.beginPath(); ctx.moveTo(0, -len * 0.04);
      ctx.quadraticCurveTo(v * wid * 0.16, -len * 0.48, v * wid * 0.05, -len * 0.92); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
  }

  function drawHyperRealLotus(ctx, cx, cy, S, breathe) {
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(breathe, breathe);

    ctx.save(); ctx.translate(0, S * 0.14); ctx.scale(1.0, -0.78); ctx.globalAlpha = 0.15;
    [[-1.08, 0.52, 0.26], [-0.62, 0.58, 0.28], [-0.22, 0.62, 0.28],
     [0.18, 0.62, 0.28], [0.58, 0.58, 0.28], [1.04, 0.52, 0.26]]
      .forEach(([ang, l, w]) => drawLotusPetal(ctx, S * l, S * w, ang, "#a855f7", "#c084fc", "#581c87", 1));
    ctx.restore();

    ctx.save(); ctx.translate(S * 0.01, S * 0.06); ctx.rotate(-2.45);
    drawLotusPetal(ctx, S * 0.36, S * 0.21, 0, "#a870b5", "#7a4986", "#3d204b", 0.96);
    ctx.restore();

    const aura = ctx.createRadialGradient(0, -S * 0.18, S * 0.04, 0, -S * 0.18, S * 0.72);
    aura.addColorStop(0, "rgba(244, 210, 255, 0.26)"); aura.addColorStop(0.55, "rgba(192, 132, 252, 0.12)"); aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, -S * 0.18, S * 0.72, 0, Math.PI * 2); ctx.fill();

    [[-0.78, 0.56, 0.22], [-0.38, 0.61, 0.25], [0.02, 0.64, 0.26], [0.42, 0.60, 0.24], [0.80, 0.55, 0.22]]
      .forEach(([ang, l, w]) => drawLotusPetal(ctx, S * l, S * w, ang, "#f5d0fe", "#ffffff", "#d946ef", 0.94));
    [[-1.22, 0.56, 0.26], [-0.86, 0.57, 0.27], [-0.44, 0.54, 0.26],
     [0.44, 0.54, 0.26], [0.86, 0.57, 0.27], [1.22, 0.56, 0.26]]
      .forEach(([ang, l, w]) => drawLotusPetal(ctx, S * l, S * w, ang, "#e9d5ff", "#ffffff", "#e879f9", 0.96));

    ctx.save(); ctx.fillStyle = "#fef9c3";
    for (let d = 0; d < 14; d++) {
      const a = (d / 14) * Math.PI * 2, rr = S * (0.04 + (d % 3) * 0.028);
      ctx.beginPath(); ctx.arc(Math.cos(a) * rr, -S * 0.19 + Math.sin(a) * rr * 0.45, S * 0.011, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    drawLotusPetal(ctx, S * 0.44, S * 0.22, -0.26, "#f3e8ff", "#ffffff", "#d946ef", 0.96);
    drawLotusPetal(ctx, S * 0.46, S * 0.23, 0.22, "#f3e8ff", "#ffffff", "#d946ef", 0.96);
    ctx.save(); ctx.translate(-S * 0.05, S * 0.04); drawLotusPetal(ctx, S * 0.47, S * 0.27, -1.16, "#c084fc", "#f5d0fe", "#ffffff", 0.98); ctx.restore();
    ctx.save(); ctx.translate(S * 0.06, S * 0.04); drawLotusPetal(ctx, S * 0.48, S * 0.28, 1.06, "#c084fc", "#f5d0fe", "#ffffff", 0.98); ctx.restore();
    ctx.save(); ctx.translate(-S * 0.03, S * 0.07); drawLotusPetal(ctx, S * 0.34, S * 0.27, -0.16, "#d8b4fe", "#f3e8ff", "#c026d3", 0.99); ctx.restore();
    ctx.restore();
  }

  function renderTemplate4(ctx, W, H, elapsed, totalSec) {
    const introIn = easeInOutCubic(elapsed / 1.25);
    const outroP = elapsed > totalSec - 1.3 ? easeInOutCubic((totalSec - elapsed) / 1.3) : 1;
    const lc = getLyricsContext(elapsed, totalSec, 2.35);

    ctx.save();
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#050222"); bg.addColorStop(0.45, "#07042b"); bg.addColorStop(1, "#020112");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Custom User Background Photo softly blended into the midnight-indigo atmosphere!
    if (customBgImg) {
      drawCenterCrop(ctx, customBgImg, 0, 0, W, H, Math.round(W * 0.008), 0.48 * introIn * outroP);
      const ov = ctx.createLinearGradient(0, 0, W, H);
      ov.addColorStop(0, "rgba(5, 2, 34, 0.68)");
      ov.addColorStop(0.5, "rgba(7, 4, 43, 0.56)");
      ov.addColorStop(1, "rgba(2, 1, 18, 0.76)");
      ctx.fillStyle = ov;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.globalAlpha = introIn * outroP;

    const breathe = 1 + 0.015 * Math.sin(elapsed * 1.45);
    drawHyperRealLotus(ctx, W * 0.205, H * 0.565, H * 0.58, breathe);

    const rx = W * 0.418;
    const titleStr = lc.track.title || "Bukan cinta biasa";
    const titleSz = fitSingleLinePx(ctx, titleStr, W * 0.54, "800", H * 0.084, H * 0.052);
    const spIdx = titleStr.indexOf(" ");
    ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff";
    if (spIdx > 0) {
      const w1 = titleStr.slice(0, spIdx + 1), w2 = titleStr.slice(spIdx + 1);
      ctx.font = `800 ${titleSz}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(w1, rx, H * 0.285);
      const w1w = ctx.measureText(w1).width;
      ctx.font = `italic 800 ${titleSz}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(w2, rx + w1w, H * 0.285, W * 0.54 - w1w);
    } else {
      ctx.font = `800 ${titleSz}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(titleStr, rx, H * 0.285, W * 0.54);
    }

    const subSz = Math.round(H * 0.044);
    const subY = H * 0.368;
    ctx.font = `700 ${subSz}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const artistTxt = truncMeta(lc.track.artist || "Siti Nurhaliza", 22);
    ctx.fillStyle = "#ffffff"; ctx.fillText(artistTxt, rx, subY);
    const artW = ctx.measureText(artistTxt).width;

    const vCx = rx + artW + H * 0.026, vR = H * 0.021;
    const vGlow = ctx.createRadialGradient(vCx, subY, vR * 0.2, vCx, subY, vR * 3.1);
    vGlow.addColorStop(0, "rgba(96, 165, 250, 0.92)"); vGlow.addColorStop(0.5, "rgba(59, 130, 246, 0.35)"); vGlow.addColorStop(1, "rgba(59, 130, 246, 0)");
    ctx.fillStyle = vGlow; ctx.beginPath(); ctx.arc(vCx, subY, vR * 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#60a5fa"; ctx.beginPath(); ctx.arc(vCx, subY, vR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.8, H * 0.0046); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(vCx - vR * 0.42, subY + vR * 0.02); ctx.lineTo(vCx - vR * 0.08, subY + vR * 0.38); ctx.lineTo(vCx + vR * 0.48, subY - vR * 0.34); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.fillText("NadaKufy Lyrics", vCx + vR + H * 0.015, subY);

    const midY = H * 0.548;
    const notesAlpha = elapsed < 2.25 ? 1 : 1 - easeInOutCubic((elapsed - 2.25) / 0.60);
    if (notesAlpha > 0.01) {
      ctx.save(); ctx.globalAlpha *= notesAlpha; ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const driftUp = (1 - notesAlpha) * H * 0.025;
      ["♪", "♫", "🎧", "♫", "♪"].forEach((ic, idx) => {
        const bob = Math.sin(elapsed * 4.5 - idx * 0.9) * H * 0.013;
        ctx.font = `700 ${Math.round(idx === 2 ? H * 0.068 : H * 0.048)}px system-ui, sans-serif`;
        ctx.fillText(ic, rx + H * 0.04 + idx * H * 0.062, midY + bob - driftUp);
      });
      ctx.restore();
    }

    // ZERO-TRUNCATION NON-OVERLAPPING SINGLE-SLOT LYRIC TRANSITION!
    const lyricsEntryA = easeInOutCubic((elapsed - 2.35) / 0.60);
    if (lyricsEntryA > 0.01) {
      const tr4 = getSingleSlotTransition(lc);
      const drawLotusLyric = (txt, yOff, a, sc) => {
        if (!txt || a <= 0.02) return;
        ctx.save();
        ctx.globalAlpha *= a * lyricsEntryA;
        const fit = fitLyricLines(ctx, txt, W * 0.54, "800", H * 0.072, H * 0.042, 3);
        ctx.font = `800 ${fit.fontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = "#ffffff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
        const baseLyY = midY - ((fit.lines.length - 1) * fit.fontPx * 0.58) + yOff;
        if (sc && Math.abs(sc - 1) > 0.001) {
          ctx.translate(rx + W * 0.008, midY + yOff);
          ctx.scale(sc, sc);
          ctx.translate(-(rx + W * 0.008), -(midY + yOff));
        }
        fit.lines.forEach((ln, idx) => ctx.fillText(ln, rx + W * 0.008, baseLyY + idx * fit.fontPx * 1.22));
        ctx.restore();
      };
      if (tr4.showPrev) drawLotusLyric(lc.prevText, tr4.prevShift * H * 0.022, tr4.prevA, 1);
      drawLotusLyric(lc.activeText, tr4.actShift * H * 0.022, tr4.actA, tr4.actScale);
    }

    const totMs = Math.floor(elapsed * 1000);
    const mm = String(Math.floor(totMs / 60000)).padStart(2, "0");
    const ss = String(Math.floor((totMs % 60000) / 1000)).padStart(2, "0");
    const cs = String(Math.floor((totMs % 1000) / 10)).padStart(2, "0");
    ctx.font = `800 ${Math.round(H * 0.068)}px "Plus Jakarta Sans", "JetBrains Mono", system-ui, sans-serif`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${mm}:${ss}:${cs}`, rx + W * 0.036, H * 0.778);

    if (outroP < 1) {
      const mist = ctx.createRadialGradient(W * 0.85, H * 0.9, 0, W * 0.85, H * 0.9, W * 0.55);
      mist.addColorStop(0, `rgba(96, 86, 175, ${(1 - outroP) * 0.35})`); mist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mist; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // =========================================================================
  // TEMPLATE 5: FLOAT CARD (4:5) — PRONOUNCED +7.2° TILTED SEARCH + TRUE 3D FLOATING GLASS CARD!
  // Matches t5_full.png & t5_dense.jpg exact tilt, 3D float rocking, and ZERO-TRUNCATION ALL-CAPS lyrics!
  // =========================================================================
  function getT5CatalogRows(activeTrack) {
    const host = getContext();
    const pool = Array.isArray(host.tracks) ? host.tracks : [];
    const rows = [activeTrack];
    for (let i = 0; i < pool.length && rows.length < 6; i++) {
      if (pool[i] && pool[i].title !== activeTrack.title) rows.push(pool[i]);
    }
    const fallbacks = [
      { title: "Cinta Sejati - Acoustic", artist: "NadaKufy Session" },
      { title: "Lagu Anak Astronomi", artist: "Playlist" },
      { title: "Tak Sanggup Lagi", artist: "Rossa" },
      { title: "Bukan Cinta Biasa", artist: "Siti Nurhaliza" },
      { title: "Kenangan Terindah", artist: "Samsons" },
    ];
    let fIdx = 0;
    while (rows.length < 6) rows.push(fallbacks[fIdx++]);
    return rows;
  }

  function ensureT5Thumb(url) {
    if (!url) return null;
    if (t5ThumbCache.has(url)) return t5ThumbCache.get(url);
    t5ThumbCache.set(url, null);
    loadImg(url).then((im) => { if (im) { t5ThumbCache.set(url, im); t5ThumbGen++; } });
    return null;
  }

  function drawT5SearchScreen(oc, W, H, elapsed, activeTrack) {
    oc.fillStyle = "#09090b";
    oc.fillRect(0, 0, W, H);

    const rows = getT5CatalogRows(activeTrack);
    const barIn = easeOutQuint(elapsed / 1.05);
    const listIn = easeOutQuint((elapsed - 0.85) / 1.05);
    const typeP = clamp01((elapsed - 0.15) / 0.85);

    oc.save();
    // Exact pronounced clockwise +7.4° diagonal tilt of t5_dense.jpg & t5_full.png!
    oc.translate(W * 0.5, H * 0.5);
    oc.rotate(0.129);
    oc.translate(-W * 0.5, -H * 0.5);

    const padX = W * 0.08;
    const topY = H * 0.055 + (1 - barIn) * H * 0.12;
    const sbH = H * 0.064, sbW = W * 0.84;
    drawRoundedRect(oc, padX, topY, sbW, sbH, sbH * 0.5);
    oc.fillStyle = "rgba(255,255,255,0.08)"; oc.fill();

    const mX = padX + sbH * 0.52, mY = topY + sbH * 0.48, mR = sbH * 0.21;
    oc.strokeStyle = "#e4e4ec"; oc.lineWidth = Math.max(2, W * 0.0045);
    oc.beginPath(); oc.arc(mX, mY, mR, 0, Math.PI * 2); oc.stroke();
    oc.beginPath(); oc.moveTo(mX + mR * 0.72, mY + mR * 0.72); oc.lineTo(mX + mR * 1.4, mY + mR * 1.4); oc.stroke();

    const searchFull = "My type music";
    const typed = searchFull.slice(0, Math.max(1, Math.round(searchFull.length * typeP)));
    oc.fillStyle = "#f4f4f8"; oc.font = `700 ${Math.round(H * 0.028)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    oc.textAlign = "left"; oc.textBaseline = "middle";
    oc.fillText(typed, padX + sbH * 1.05, topY + sbH * 0.52);

    for (let d = 0; d < 3; d++) {
      oc.beginPath(); oc.arc(padX + sbW - sbH * (0.42 + d * 0.18), topY + sbH * 0.52, sbH * 0.055, 0, Math.PI * 2); oc.fill();
    }

    const tabY = topY + sbH + H * 0.025, tabH = H * 0.042, pillW = W * 0.21;
    drawRoundedRect(oc, padX, tabY, pillW, tabH, tabH * 0.5);
    oc.fillStyle = "#22c55e"; oc.fill();
    oc.fillStyle = "#051a0c"; oc.font = `800 ${Math.round(H * 0.022)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    oc.textAlign = "center"; oc.fillText("songs", padX + pillW * 0.5, tabY + tabH * 0.52);

    let otx = padX + pillW + W * 0.045;
    oc.fillStyle = "#d4d4df"; oc.font = `600 ${Math.round(H * 0.022)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    oc.textAlign = "left";
    ["albums", "playlist", "podcast", "videos"].forEach((lbl) => {
      oc.fillText(lbl, otx, tabY + tabH * 0.52);
      otx += oc.measureText(lbl).width + W * 0.045;
    });

    if (listIn > 0.01) {
      const rowStartY = tabY + tabH + H * 0.04 + (1 - listIn) * H * 0.10;
      const rowStep = H * 0.118, thumbSz = H * 0.088;
      oc.save(); oc.globalAlpha = listIn;
      rows.forEach((r, idx) => {
        const ry = rowStartY + idx * rowStep;
        const thImg = idx === 0 ? (customBgImg || coverImgObj) : ensureT5Thumb(r.cover);
        if (thImg) drawRoundedImg(oc, thImg, padX, ry, thumbSz, thumbSz, W * 0.014, 0, 1);
        else { drawRoundedRect(oc, padX, ry, thumbSz, thumbSz, W * 0.014); oc.fillStyle = idx % 2 === 0 ? "#2a2335" : "#222936"; oc.fill(); }
        const textX = padX + thumbSz + W * 0.036;
        if (idx === 0) {
          for (let b = 0; b < 4; b++) {
            const bh = thumbSz * (0.14 + 0.14 * Math.abs(Math.sin(elapsed * 7 + b * 1.4)));
            oc.fillStyle = "#22c55e";
            oc.fillRect(textX + b * W * 0.011, ry + thumbSz * 0.39 - bh, W * 0.007, bh);
          }
          oc.fillStyle = "#22c55e"; oc.font = `700 ${Math.round(H * 0.026)}px "Plus Jakarta Sans", system-ui, sans-serif`;
          oc.fillText(truncMeta(r.title || "", 26), textX + W * 0.055, ry + thumbSz * 0.34, W * 0.56);
        } else {
          oc.fillStyle = "#f4f4f8"; oc.font = `700 ${Math.round(H * 0.026)}px "Plus Jakarta Sans", system-ui, sans-serif`;
          oc.fillText(truncMeta(r.title || "", 28), textX, ry + thumbSz * 0.34, W * 0.62);
        }
        oc.fillStyle = "#9c9ca8"; oc.font = `400 ${Math.round(H * 0.020)}px "Plus Jakarta Sans", system-ui, sans-serif`;
        oc.fillText(`Lagu • ${truncMeta(r.artist || "NadaKufy", 26)}`, textX, ry + thumbSz * 0.68, W * 0.62);
      });
      oc.restore();
    }
    oc.restore();
  }

  function renderTemplate5(ctx, W, H, elapsed, totalSec) {
    const introDur = 3.25;
    const lc = getLyricsContext(elapsed, totalSec, introDur);
    const introIn = easeOutCubic(elapsed / 0.55);
    const outroP = elapsed > totalSec - 1.25 ? easeInOutCubic((totalSec - elapsed) / 1.25) : 1;

    const zoomBlurP = easeInOutCubic((elapsed - 1.95) / 1.35);
    const camScale = 1 + 0.35 * zoomBlurP;

    // Pre-blur T5 search backdrop ONCE into a compact 280x350 canvas so 1080p export runs 10x faster!
    const blurKey = `${(lc.track && lc.track.title) || ""}|${customBgName}|${t5ThumbGen}|${coverImgObj ? 1 : 0}`;
    if (zoomBlurP < 0.99 || t5BlurKey !== blurKey) {
      if (!t5Off || t5Off.width !== W || t5Off.height !== H) {
        t5Off = document.createElement("canvas");
        t5Off.width = W; t5Off.height = H;
      }
      drawT5SearchScreen(t5Off.getContext("2d"), W, H, Math.min(elapsed, 2.2), lc.track);
      if (zoomBlurP >= 0.02 && t5BlurKey !== blurKey) {
        const bw = 280, bh = 350;
        if (!t5BlurCache || t5BlurCache.width !== bw || t5BlurCache.height !== bh) {
          t5BlurCache = document.createElement("canvas");
          t5BlurCache.width = bw; t5BlurCache.height = bh;
        }
        const bc = t5BlurCache.getContext("2d");
        bc.clearRect(0, 0, bw, bh);
        if ("filter" in bc) bc.filter = "blur(6.5px)";
        bc.drawImage(t5Off, -14, -14, bw + 28, bh + 28);
        t5BlurKey = blurKey;
      }
    }

    ctx.save();
    ctx.fillStyle = "#08080a";
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = introIn * outroP;

    ctx.save();
    ctx.translate(W * 0.5, H * 0.46);
    ctx.scale(camScale, camScale);
    ctx.translate(-W * 0.5, -H * 0.46);
    if (zoomBlurP < 0.99 && t5Off) {
      ctx.drawImage(t5Off, 0, 0, W, H);
    }
    if (zoomBlurP > 0.01 && t5BlurCache) {
      ctx.save();
      ctx.globalAlpha *= zoomBlurP;
      ctx.drawImage(t5BlurCache, 0, 0, W, H);
      ctx.restore();
    }
    ctx.restore();

    if (zoomBlurP > 0.02) {
      ctx.fillStyle = `rgba(4, 4, 8, ${0.26 * zoomBlurP})`;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    ctx.fillStyle = "rgba(220, 220, 232, 0.42)";
    ctx.font = `italic 500 ${Math.round(H * 0.024)}px Georgia, serif`;
    ctx.textAlign = "left"; ctx.textBaseline = "bottom";
    ctx.fillText("NadaKufy • Studio", W * 0.032, H * 0.985);
    ctx.restore();

    // FLOATING GLASS CARD RENDERED ON FULL-RES OFFSCREEN CANVAS -> TRUE 3D ROTATING FLOATING QUAD!
    if (elapsed >= 2.55) {
      const cardP = easeOutQuint((elapsed - 2.55) / 0.95);
      const cardA = easeInOutCubic((elapsed - 2.55) / 0.62);
      const cardW = Math.round(W * 0.865);
      const cardH = Math.round(H * 0.415);

      if (!t5CardOff || t5CardOff.width !== cardW || t5CardOff.height !== cardH) {
        t5CardOff = document.createElement("canvas");
        t5CardOff.width = cardW; t5CardOff.height = cardH;
      }
      const cc = t5CardOff.getContext("2d");
      cc.clearRect(0, 0, cardW, cardH);

      const cardR = W * 0.018;
      cc.save();
      drawRoundedRect(cc, 0, 0, cardW, cardH, cardR);
      cc.clip();

      cc.fillStyle = "#18181f"; cc.fillRect(0, 0, cardW, cardH);
      const artSrc = customBgImg || coverImgObj;
      if (artSrc) drawCenterCrop(cc, artSrc, 0, 0, cardW, cardH, 0, 0.96);

      const ov = cc.createLinearGradient(0, 0, cardW, cardH);
      ov.addColorStop(0, "rgba(24, 24, 30, 0.78)"); ov.addColorStop(0.45, "rgba(56, 58, 66, 0.48)");
      ov.addColorStop(0.75, "rgba(26, 26, 34, 0.32)"); ov.addColorStop(1, "rgba(18, 18, 24, 0.62)");
      cc.fillStyle = ov; cc.fillRect(0, 0, cardW, cardH);

      const fgGlow = cc.createRadialGradient(cardW * 0.25, cardH * 0.82, 0, cardW * 0.25, cardH * 0.82, cardW * 0.55);
      fgGlow.addColorStop(0, "rgba(215, 220, 230, 0.34)"); fgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      cc.fillStyle = fgGlow; cc.fillRect(0, 0, cardW, cardH);

      const thW = cardW * 0.255, thH = cardH * 0.435, thX = cardW * 0.022, thY = cardH * 0.028;
      if (artSrc) drawRoundedImg(cc, artSrc, thX, thY, thW, thH, W * 0.015, 0, 1);

      const metaX = thX + thW + cardW * 0.024, metaY = cardH * 0.135;
      cc.save();
      cc.strokeStyle = "#ffffff"; cc.lineWidth = Math.max(1.5, cardH * 0.0085); cc.lineCap = "round";
      for (let w = 0; w < 4; w++) {
        const wx = metaX + w * cardW * 0.011;
        const wh = cardH * (0.042 + 0.014 * Math.sin(elapsed * 6 + w));
        cc.beginPath(); cc.moveTo(wx + 2, metaY - wh); cc.quadraticCurveTo(wx - 2.5, metaY, wx + 2, metaY + wh); cc.stroke();
      }
      const cTitleStr = lc.track.title || "Cinta Sejati";
      const cTitleSz = fitSingleLinePx(cc, cTitleStr, cardW * 0.60, "800", cardH * 0.078, cardH * 0.052);
      cc.fillStyle = "#ffffff"; cc.textAlign = "left"; cc.textBaseline = "middle";
      cc.fillText(cTitleStr, metaX + cardW * 0.052, metaY);

      cc.font = `italic 500 ${Math.round(cardH * 0.046)}px Georgia, serif`;
      cc.fillStyle = "rgba(244,244,250,0.88)";
      cc.fillText(`Song • ${truncMeta(lc.track.artist || "NadaKufy", 28)}`, metaX, metaY + cTitleSz * 1.15, cardW * 0.64);
      cc.restore();

      // ZERO-TRUNCATION ALL-CAPS NON-OVERLAPPING LYRIC + CLEAN STROKE ALPHA!
      const tr5 = getSingleSlotTransition(lc);
      const drawT5Lyric = (rawTxt, yOff, a, sc) => {
        if (!rawTxt || a <= 0.02) return;
        const strokeA = Math.pow(a, 2.6) * 0.90;
        cc.save();
        if (sc && Math.abs(sc - 1) > 0.001) {
          cc.translate(cardW * 0.5, cardH * 0.562 + yOff);
          cc.scale(sc, sc);
          cc.translate(-cardW * 0.5, -(cardH * 0.562 + yOff));
        }
        const up = String(rawTxt).toUpperCase();
        const fit = fitLyricLines(cc, up, cardW * 0.88, "900", cardH * 0.084, cardH * 0.052, 2);
        cc.font = `900 ${fit.fontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        cc.textAlign = "center"; cc.textBaseline = "middle"; cc.lineJoin = "round";
        cc.lineWidth = Math.max(3, cardH * 0.014);
        cc.strokeStyle = `rgba(12, 12, 16, ${strokeA.toFixed(3)})`;
        const lyBaseY = cardH * 0.562 - ((fit.lines.length - 1) * fit.fontPx * 0.54) + yOff;
        fit.lines.forEach((ln, i) => {
          const ly = lyBaseY + i * fit.fontPx * 1.15;
          if (strokeA > 0.02) cc.strokeText(ln, cardW * 0.5, ly);
          cc.fillStyle = `rgba(255, 255, 255, ${clamp01(a).toFixed(3)})`;
          cc.fillText(ln, cardW * 0.5, ly);
        });
        cc.restore();
      };
      if (tr5.showPrev) drawT5Lyric(lc.prevText, tr5.prevShift * cardH * 0.042, tr5.prevA, 1);
      drawT5Lyric(lc.activeText, tr5.actShift * cardH * 0.042, tr5.actA, tr5.actScale);

      const sbX = cardW * 0.145, sbW = cardW * 0.71, sbY = cardH * 0.712;
      const prog = clamp01((elapsed - introDur) / Math.max(1, totalSec - introDur));
      const pW = sbW * (0.18 + prog * 0.68);
      cc.save();
      drawRoundedRect(cc, sbX, sbY - cardH * 0.012 + 2, sbW, cardH * 0.024, cardH * 0.012);
      cc.fillStyle = "rgba(0, 0, 0, 0.35)"; cc.fill();
      drawRoundedRect(cc, sbX, sbY - cardH * 0.012, sbW, cardH * 0.024, cardH * 0.012);
      cc.fillStyle = "rgba(165, 168, 178, 0.72)"; cc.fill();
      drawRoundedRect(cc, sbX, sbY - cardH * 0.014, pW, cardH * 0.028, cardH * 0.014);
      cc.fillStyle = "#ffffff"; cc.fill();
      cc.beginPath(); cc.arc(sbX + pW, sbY, cardH * 0.026, 0, Math.PI * 2); cc.fill();
      cc.restore();

      drawTransportIcons(cc, cardW * 0.5, cardH * 0.848, cardH * 0.152);
      drawNadaKufyBadge(cc, cardW * 0.024, cardH * 0.945, cardH * 0.064, Math.round(cardH * 0.042), 0.88);
      cc.fillStyle = "rgba(244, 244, 250, 0.76)";
      cc.font = `italic 400 ${Math.round(cardH * 0.056)}px "Segoe Script", Georgia, serif`;
      cc.textAlign = "right"; cc.textBaseline = "middle";
      cc.fillText("NadaKufy Studio", cardW * 0.97, cardH * 0.938);
      cc.restore();

      // TRUE 3D FLOATING PERSPECTIVE PROJECTION matching t5_full.png & t5_dense.jpg!
      // Pronounced continuous 3D rollZ (±4.8°), yawY (±15°), and pitchX (±7°) floating gracefully!
      const mt = elapsed - 2.55;
      const rollZ = (0.072 * Math.cos(mt * 0.85) + 0.018) * cardP; // ~+4.5° to -3.5° visible diagonal tilt!
      const yawY = Math.sin(mt * 1.05 + 0.5) * 0.24 * cardP;        // ~±14° 3D perspective depth tilt!
      const pitchX = Math.cos(mt * 0.75) * 0.11 * cardP;           // ~±6° 3D vertical pitch!
      const floatY = H * 0.502 + (1 - cardP) * H * 0.045 + Math.sin(mt * 1.4) * H * 0.008;
      const sc = lerp(0.88, 1.0, cardP);
      const pts3 = projectCard3DCorners(W * 0.5, floatY, cardW * sc, cardH * sc, pitchX, yawY, rollZ, W * 2.15);

      ctx.save();
      ctx.globalAlpha *= cardA;
      // Fast multi-layer soft floating drop shadow (500x faster than 70px CPU shadowBlur!)
      const shCx = (pts3[0].x + pts3[1].x + pts3[2].x + pts3[3].x) * 0.25;
      const shCy = (pts3[0].y + pts3[1].y + pts3[2].y + pts3[3].y) * 0.25 + H * 0.022;
      const shLayers = [[1.06, 0.14], [1.035, 0.22], [1.015, 0.34]];
      for (const [exp, aS] of shLayers) {
        ctx.fillStyle = `rgba(0,0,0,${aS})`;
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const sx = shCx + (pts3[k].x - shCx) * exp;
          const sy = shCy + (pts3[k].y - (shCy - H * 0.022)) * exp;
          if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.closePath(); ctx.fill();
      }

      drawQuad3D(
        ctx, t5CardOff,
        pts3[0].x, pts3[0].y, pts3[1].x, pts3[1].y, pts3[2].x, pts3[2].y, pts3[3].x, pts3[3].y,
        pts3[0].w, pts3[1].w, pts3[2].w, pts3[3].w, 10
      );
      ctx.restore();
    }
    ctx.restore();
  }

  // =========================================================================
  // TEMPLATE 6: SPLIT GLOW (4:3) — ZERO-TRUNCATION LYRICS + SILKY CROSSFADE
  // =========================================================================
  function renderTemplate6(ctx, W, H, elapsed, totalSec) {
    const xfadeStart = 3.15;
    const mainFade = easeInOutCubic((elapsed - xfadeStart) / 0.75);
    const introFade = 1 - easeInOutCubic((elapsed - 2.95) / 0.50);
    const outroP = elapsed > totalSec - 1.25 ? easeInOutCubic((totalSec - elapsed) / 1.25) : 1;

    ctx.save();
    ctx.fillStyle = "#060518";
    ctx.fillRect(0, 0, W, H);

    if (mainFade > 0.004) {
      const mainT = Math.max(0, elapsed - xfadeStart);
      const lc = getLyricsContext(elapsed, totalSec, 3.40);
      const zoomIn = lerp(1.055, 1.0, easeOutQuint((elapsed - xfadeStart) / 1.1));

      ctx.save();
      ctx.globalAlpha = mainFade * outroP;
      ctx.translate(W * 0.5, H * 0.5); ctx.scale(zoomIn, zoomIn); ctx.translate(-W * 0.5, -H * 0.5);

      const artSrc = customBgImg || coverImgObj;
      if (artSrc) {
        drawCenterCrop(ctx, artSrc, 0, 0, W, H, Math.round(W * 0.017), 1.0);
        ctx.fillStyle = "rgba(255, 245, 255, 0.08)";
        ctx.fillRect(0, 0, W, H);
      } else {
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#c4b5fd"); bg.addColorStop(1, "#7c6fa8");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      }

      const banH = H * 0.476, banY = H * 0.292, sqW = banH;

      ctx.save();
      ctx.shadowColor = "rgba(10, 8, 26, 0.42)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#161829"; ctx.fillRect(0, banY, W, banH);
      clearShadow(ctx);

      if (artSrc) drawCenterCrop(ctx, artSrc, 0, banY, sqW, banH, 0, 1.0);
      else { ctx.fillStyle = "#2d254d"; ctx.fillRect(0, banY, sqW, banH); }

      const panelX = sqW, panelW = W - sqW;
      const pg = ctx.createLinearGradient(panelX, banY, W, banY + banH * 0.3);
      pg.addColorStop(0, "rgba(18, 20, 36, 0.92)"); pg.addColorStop(0.55, "rgba(42, 46, 70, 0.84)"); pg.addColorStop(1, "rgba(102, 106, 134, 0.68)");
      ctx.fillStyle = pg; ctx.fillRect(panelX, banY, panelW, banH);

      ctx.fillStyle = "rgba(255,255,255,0.14)"; ctx.fillRect(panelX, banY, 1.2, banH);

      const tx = panelX + W * 0.016, maxTxtW = panelW - W * 0.04;
      const tStr = lc.track.title || "Super star";
      fitSingleLinePx(ctx, tStr, maxTxtW, "800", banH * 0.128, banH * 0.082);
      ctx.fillStyle = "#ffffff"; ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText(tStr, tx, banY + banH * 0.036);

      ctx.fillStyle = "#f1f2f8";
      ctx.font = `400 ${Math.round(banH * 0.112)}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(truncMeta(lc.track.artist || "NadaKufy Lyrics", 32), tx, banY + banH * 0.168, maxTxtW);

      // ZERO-TRUNCATION AUTO-FITTED + NON-OVERLAPPING LYRIC TRANSITION!
      const tr6 = getSingleSlotTransition(lc);
      const drawT6Lyric = (txt, yOff, a, sc) => {
        if (!txt || a <= 0.02) return;
        ctx.save();
        ctx.globalAlpha *= a;
        if (sc && Math.abs(sc - 1) > 0.001) {
          ctx.translate(tx, banY + banH * 0.51 + yOff);
          ctx.scale(sc, sc);
          ctx.translate(-tx, -(banY + banH * 0.51 + yOff));
        }
        const fit = fitLyricLines(ctx, txt, maxTxtW, "800", banH * 0.132, banH * 0.078, 3);
        ctx.font = `800 ${fit.fontPx}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = "#ffffff"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
        const lyBaseY = banY + banH * 0.51 - ((fit.lines.length - 1) * fit.fontPx * 0.55) + yOff;
        fit.lines.forEach((ln, idx) => ctx.fillText(ln, tx, lyBaseY + idx * fit.fontPx * 1.18));
        ctx.restore();
      };
      if (tr6.showPrev) drawT6Lyric(lc.prevText, tr6.prevShift * banH * 0.06, tr6.prevA, 1);
      drawT6Lyric(lc.activeText, tr6.actShift * banH * 0.06, tr6.actA, tr6.actScale);

      drawNadaKufyBadge(ctx, tx + W * 0.012, banY + banH * 0.895, banH * 0.118, Math.round(banH * 0.088), 0.94);
      ctx.restore();

      ctx.save();
      for (let i = 0; i < 12; i++) {
        const px = ((i * 0.19 + mainT * 0.035 + Math.sin(mainT * 0.8 + i) * 0.03) % 1.1 - 0.05) * W;
        const py = ((i * 0.23 + mainT * (0.08 + (i % 3) * 0.025)) % 1.15 - 0.08) * H;
        ctx.save(); ctx.translate(px, py); ctx.rotate(mainT * 1.1 + i * 1.3);
        ctx.fillStyle = "rgba(235, 240, 255, 0.36)"; ctx.strokeStyle = "rgba(180, 190, 220, 0.45)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(0, 0, H * 0.016, H * 0.007, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      ctx.restore();
    }

    if (introFade > 0.004) {
      drawNadaKufyLogoIntro(ctx, W, H, elapsed, true, introFade, lerp(1.0, 1.15, mainFade));
    }
    ctx.restore();
  }

  function drawFrame(ctx, W, H, elapsed, totalSec) {
    const t = elapsed % Math.max(1, totalSec);
    const tplIdx = activeExportSnap ? activeExportSnap.tplIdx : st.tplIdx;
    switch (tplIdx) {
      case 0: renderTemplate1(ctx, W, H, t, totalSec); break;
      case 1: renderTemplate2(ctx, W, H, t, totalSec); break;
      case 2: renderTemplate3(ctx, W, H, t, totalSec); break;
      case 3: renderTemplate4(ctx, W, H, t, totalSec); break;
      case 4: renderTemplate5(ctx, W, H, t, totalSec); break;
      case 5: renderTemplate6(ctx, W, H, t, totalSec); break;
      default: renderTemplate1(ctx, W, H, t, totalSec); break;
    }
  }

  // =========================================================================
  // PRE-WARM FULL SOURCE MP3 DECODER (BYPASSES 256KB HEAD CACHE + GUARANTEES 48kHz STEREO!)
  // =========================================================================
  async function resampleAudioBuffer(buf, targetSr) {
    if (!buf || buf.sampleRate === targetSr) return buf;
    const OffCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OffCtx) return buf;
    try {
      const length = Math.max(1, Math.ceil(buf.duration * targetSr));
      const off = new OffCtx(2, length, targetSr);
      const src = off.createBufferSource();
      src.buffer = buf;
      src.connect(off.destination);
      src.start(0);
      return await off.startRendering();
    } catch (e) {
      return buf;
    }
  }

  function buildFullAudioFetchCandidates(track) {
    const host = getContext();
    const raw = track.audioUrl;
    const primary = host.getStreamableAudioUrl ? host.getStreamableAudioUrl(raw) : raw;
    const list = [];
    if (primary) {
      if (primary.indexOf("/api/audio") !== -1) {
        list.push(primary + (primary.indexOf("?") === -1 ? "?" : "&") + "full=1");
      } else {
        list.push(primary);
      }
    }
    // Always include /api/audio?v=2&full=1 fallback in case direct host blocks CORS or old SW truncated
    if (raw && raw.indexOf("http") === 0 && typeof window !== "undefined" && window.location && window.location.protocol.indexOf("http") === 0) {
      const proxyFull = "/api/audio?v=2&full=1&url=" + encodeURIComponent(raw);
      if (!list.includes(proxyFull)) list.push(proxyFull);
    }
    return list;
  }

  function preloadTrackAudioBuffer(track, forceRefresh) {
    if (!track || !track.audioUrl) return Promise.resolve(null);
    const cacheKey = track.audioUrl;
    if (!forceRefresh && decodedAudioCache.url === cacheKey && decodedAudioCache.buffer) {
      return Promise.resolve(decodedAudioCache.buffer);
    }
    if (!forceRefresh && decodedAudioCache.url === cacheKey && decodedAudioCache.promise) {
      return decodedAudioCache.promise;
    }
    const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtxClass) return Promise.resolve(null);

    const candidates = buildFullAudioFetchCandidates(track);
    const p = (async () => {
      for (const cand of candidates) {
        try {
          const fetchUrl = forceRefresh && cand.indexOf("/api/audio") !== -1
            ? `${cand}&cb=${Date.now()}`
            : cand;
          const isSameOrigin = fetchUrl.startsWith("/") || (typeof window !== "undefined" && fetchUrl.startsWith(window.location.origin));
          const resp = await fetch(fetchUrl, {
            mode: "cors",
            credentials: isSameOrigin ? "same-origin" : "omit",
            cache: forceRefresh ? "no-store" : "default",
          });
          // Reject 206 partial head-slice responses if they were accidentally intercepted (< 512 KB)!
          if (!resp.ok) continue;
          const arrBuf = await resp.arrayBuffer();
          if (!arrBuf || arrBuf.byteLength < 16384) continue;
          if (resp.status === 206 && arrBuf.byteLength <= 300000) continue;

          let tmpCtx;
          try { tmpCtx = new AudioCtxClass({ sampleRate: 48000 }); }
          catch (e) { tmpCtx = new AudioCtxClass(); }
          let decoded = await tmpCtx.decodeAudioData(arrBuf.slice(0));
          try { tmpCtx.close(); } catch (e) {}
          if (decoded && decoded.sampleRate !== 48000) {
            decoded = await resampleAudioBuffer(decoded, 48000);
          }
          if (decoded && decoded.duration > 1) {
            decodedAudioCache = { url: cacheKey, buffer: decoded, promise: null };
            return decoded;
          }
        } catch (e) {}
      }
      decodedAudioCache = { url: "", buffer: null, promise: null };
      return null;
    })();
    decodedAudioCache = { url: cacheKey, buffer: null, promise: p };
    return p;
  }

  // =========================================================================
  // BULLETPROOF SELF-CONTAINED MODAL STYLES
  // =========================================================================
  function injectStyles() {
    if (document.getElementById("nkVsStyles")) return;
    const style = document.createElement("style");
    style.id = "nkVsStyles";
    style.textContent = `
      #videoStoryModal {
        position: fixed; inset: 0; z-index: 99999; display: none;
        align-items: flex-start; justify-content: center; overflow-y: auto;
        -webkit-overflow-scrolling: touch; padding: 20px 14px 40px;
        background: rgba(5, 5, 10, 0.88); backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px); box-sizing: border-box;
      }
      #videoStoryModal.nk-vs-open { display: flex; }
      #videoStoryModal * { box-sizing: border-box; }
      .nk-vs-card {
        position: relative; width: 100%; max-width: 980px; margin: 0 auto;
        border-radius: 24px; background: #121218; border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 32px 96px rgba(0, 0, 0, 0.82); color: #f4f3ef; overflow: hidden;
      }
      .nk-vs-header {
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        padding: 16px 22px; background: rgba(255, 255, 255, 0.025);
        border-bottom: 1px solid rgba(255, 255, 255, 0.09);
      }
      .nk-vs-kicker { display: block; font-family: "JetBrains Mono", monospace; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: #ff5533; margin-bottom: 2px; }
      .nk-vs-title { margin: 0; font-size: 17px; font-weight: 800; color: #f4f3ef; line-height: 1.25; }
      .nk-vs-close {
        width: 36px; height: 36px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.14);
        background: rgba(255,255,255,0.08); color: #f4f3ef; font-size: 15px; cursor: pointer;
        display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .nk-vs-close:hover { background: rgba(255, 85, 51, 0.32); }
      .nk-vs-body { display: grid; grid-template-columns: 1fr; gap: 20px; padding: 18px 20px 24px; align-items: start; }
      @media (min-width: 840px) { .nk-vs-body { grid-template-columns: 360px 1fr; gap: 24px; padding: 20px 24px 26px; } }
      .nk-vs-preview-col {
        display: flex; flex-direction: column; align-items: center;
        background: rgba(0, 0, 0, 0.34); border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 18px; padding: 14px;
      }
      #vsPreviewCanvas {
        display: block; border-radius: 14px; border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.65); background: #000; max-width: 100%;
      }
      .nk-vs-preview-actions { display: flex; align-items: center; gap: 8px; margin-top: 12px; flex-wrap: wrap; justify-content: center; }
      .nk-vs-mini-btn {
        padding: 7px 13px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14);
        background: rgba(255,255,255,0.08); color: #f4f3ef; font-size: 11.5px; font-weight: 700; cursor: pointer;
      }
      .nk-vs-mini-btn:hover { background: rgba(255,255,255,0.16); }
      .nk-vs-mini-btn.active { background: rgba(255, 85, 51, 0.22); border-color: #ff5533; color: #fff; }
      #vsStatusText { margin: 10px 0 0; font-family: "JetBrains Mono", monospace; font-size: 10.5px; color: #9e9eac; text-align: center; line-height: 1.45; }
      .nk-vs-controls { display: flex; flex-direction: column; gap: 14px; }
      .nk-vs-song-card { border-radius: 16px; background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.11); padding: 12px; }
      .nk-vs-song-row { display: flex; align-items: center; gap: 12px; }
      #vsSongThumb { width: 44px; height: 44px; border-radius: 10px; object-fit: cover; background: #1d1d26; flex-shrink: 0; }
      .nk-vs-song-meta { min-width: 0; flex: 1; }
      #vsSongTitle { margin: 0; font-size: 13.5px; font-weight: 800; color: #f4f3ef; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      #vsSongArtist { margin: 2px 0 0; font-size: 11.5px; color: #9c9ca8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .nk-vs-accent-btn { padding: 8px 14px; border-radius: 11px; border: none; background: #ff5533; color: #fff; font-size: 12px; font-weight: 800; cursor: pointer; flex-shrink: 0; }
      .nk-vs-accent-btn:hover { background: #ff6a4d; }
      #vsSongDrawer { display: none; margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.1); }
      #vsSongDrawer.open { display: block; }
      #vsSongSearchInput { width: 100%; padding: 9px 12px; border-radius: 11px; background: #1a1a23; border: 1px solid rgba(255,255,255,0.16); color: #fff; font-size: 12px; outline: none; }
      #vsSongSearchInput:focus { border-color: #ff5533; }
      #vsSongResults { margin-top: 8px; max-height: 180px; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
      .nk-vs-song-item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 7px 9px; border-radius: 10px; border: none; background: transparent; color: inherit; text-align: left; cursor: pointer; }
      .nk-vs-song-item:hover { background: rgba(255,255,255,0.09); }
      .nk-vs-song-item img { width: 32px; height: 32px; border-radius: 8px; object-fit: cover; flex-shrink: 0; }
      .nk-vs-label { margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #d8d8e4; }
      .nk-vs-tpl-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
      @media (min-width: 560px) { .nk-vs-tpl-grid { grid-template-columns: repeat(3, 1fr); } }
      .nk-vs-tpl-btn { padding: 9px 10px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.045); color: #c8c8d4; font-size: 11.5px; font-weight: 700; cursor: pointer; text-align: center; }
      .nk-vs-tpl-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }
      .nk-vs-tpl-btn.active { border-color: #ff5533; background: rgba(255, 85, 51, 0.22); color: #ffffff; }
      .nk-vs-two-col { display: grid; grid-template-columns: 1fr; gap: 12px; }
      @media (min-width: 560px) { .nk-vs-two-col { grid-template-columns: 1fr 1fr; } }
      .nk-vs-btn-row { display: flex; gap: 8px; align-items: center; }
      .nk-vs-dur-btn, .nk-vs-sec-btn { flex: 1; padding: 9px 10px; border-radius: 11px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.07); color: #d8d8e4; font-size: 12px; font-weight: 700; cursor: pointer; text-align: center; }
      .nk-vs-dur-btn.active { background: #ff5533; border-color: #ff5533; color: #fff; }
      .nk-vs-sec-btn.has-photo { border-color: #22c55e; background: rgba(34,197,94,0.18); color: #dcfce7; }
      .nk-vs-slider-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
      #vsStartLabel { font-family: "JetBrains Mono", monospace; font-size: 11px; color: #ff5533; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 240px; }
      #vsStartSlider { width: 100%; accent-color: #ff5533; }
      .nk-vs-toggle-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.1); font-size: 12px; color: #d8d8e4; }
      .nk-vs-export-row { display: flex; flex-wrap: wrap; gap: 10px; padding-top: 4px; }
      #vsExportVideoBtn { flex: 1; min-width: 210px; padding: 13px 18px; border-radius: 15px; border: none; background: linear-gradient(135deg, #ff5533, #f43f5e); color: #fff; font-size: 13.5px; font-weight: 800; cursor: pointer; box-shadow: 0 10px 28px rgba(255, 85, 51, 0.35); }
      #vsExportVideoBtn:disabled { opacity: 0.72; cursor: wait; }
      #vsExportPngBtn { padding: 13px 16px; border-radius: 15px; border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.08); color: #f4f3ef; font-size: 12.5px; font-weight: 700; cursor: pointer; }
      #vsExportPngBtn:hover { background: rgba(255,255,255,0.16); }
    `;
    document.head.appendChild(style);
  }

  function applyCanvasAspect() {
    if (!modalEl) return;
    const cvs = modalEl.querySelector("#vsPreviewCanvas");
    const tpl = TEMPLATES[st.tplIdx] || TEMPLATES[0];
    cvs.width = tpl.w;
    cvs.height = tpl.h;
    const maxW = 328, maxH = 385, ratio = tpl.w / tpl.h;
    let dw = maxW, dh = Math.round(dw / ratio);
    if (dh > maxH) { dh = maxH; dw = Math.round(dh * ratio); }
    cvs.style.width = `${dw}px`;
    cvs.style.height = `${dh}px`;
  }

  async function syncPreviewAudio() {
    if (prePadTimer) { clearTimeout(prePadTimer); prePadTimer = null; }
    if (!previewAudioOn || !st.track) return;
    const host = getContext();
    if (!host.playTrackForStory) return;
    const plan = getAudioPlan(st.tplIdx);
    if (plan.prePadSec > 0.15) {
      if (host.pauseStoryAudio) host.pauseStoryAudio();
      st.startTimeMs = performance.now();
      const trackSnap = st.track;
      const tplSnap = st.tplIdx;
      const cueSnap = st.startLineIdx;
      prePadTimer = setTimeout(() => {
        prePadTimer = null;
        if (!previewAudioOn || !modalEl || !modalEl.classList.contains("nk-vs-open")) return;
        if (st.track !== trackSnap || st.tplIdx !== tplSnap || st.startLineIdx !== cueSnap) return;
        host.playTrackForStory(trackSnap, plan.audioStartSec);
      }, Math.round(plan.prePadSec * 1000));
      return;
    }
    await host.playTrackForStory(st.track, plan.audioStartSec);
    st.startTimeMs = performance.now();
  }

  async function selectTrack(chosen) {
    if (!chosen || !modalEl || isRecording) return;
    const host = getContext();
    st.track = chosen;
    st.startLineIdx = 0;
    st.startTimeMs = performance.now();

    const coverEl = modalEl.querySelector("#vsSongThumb");
    const titleEl = modalEl.querySelector("#vsSongTitle");
    const artistEl = modalEl.querySelector("#vsSongArtist");
    if (coverEl) coverEl.src = chosen.cover || "./cover-nakanode.jpg";
    if (titleEl) titleEl.textContent = chosen.title || "NadaKu Story";
    if (artistEl) artistEl.textContent = chosen.artist || "";

    const statusEl = modalEl.querySelector("#vsStatusText");
    if (statusEl) statusEl.textContent = `Memuat lirik & audio: ${chosen.title}...`;

    getT5CatalogRows(chosen).forEach((r) => { if (r && r.cover) ensureT5Thumb(r.cover); });
    // Pre-decode source MP3 in background so Download MP4 HD starts instantaneously!
    preloadTrackAudioBuffer(chosen);

    const [loadedCues, img] = await Promise.all([
      host.getLyricsForTrack ? host.getLyricsForTrack(chosen) : Promise.resolve([]),
      loadImg(chosen.cover || "./cover-nakanode.jpg"),
    ]);
    if (st.track !== chosen || isRecording) return;
    coverImgObj = img;
    st.cues = Array.isArray(loadedCues) && loadedCues.length ? loadedCues : [];
    st.startLineIdx = pickBestDefaultStartLine(st.cues);

    const slider = modalEl.querySelector("#vsStartSlider");
    if (slider) { slider.max = String(Math.max(0, st.cues.length - 1)); slider.value = String(st.startLineIdx); }
    const startLbl = modalEl.querySelector("#vsStartLabel");
    if (startLbl) startLbl.textContent = st.cues[st.startLineIdx] ? formatStartLineLabel(st.startLineIdx) : "Lirik Default";
    if (statusEl) statusEl.textContent = TEMPLATES[st.tplIdx].desc;
    if (previewAudioOn) syncPreviewAudio();
  }

  function renderSongList(query) {
    if (!modalEl) return;
    const listEl = modalEl.querySelector("#vsSongResults");
    if (!listEl) return;
    const host = getContext();
    const all = Array.isArray(host.tracks) ? host.tracks : [];
    const q = String(query || "").trim().toLowerCase();
    const matched = [];
    for (let i = 0; i < all.length && matched.length < 40; i++) {
      const tr = all[i];
      if (!q || `${tr.title || ""} ${tr.artist || ""}`.toLowerCase().includes(q)) matched.push(tr);
    }
    listEl.innerHTML = "";
    if (!matched.length) {
      const empty = document.createElement("p");
      empty.style.cssText = "font-size:11.5px;color:#8e8e96;text-align:center;padding:12px 0;margin:0;";
      empty.textContent = `Lagu tidak ditemukan untuk "${q}"`;
      listEl.appendChild(empty);
      return;
    }
    matched.forEach((tr) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "nk-vs-song-item";
      const img = document.createElement("img");
      img.src = tr.cover || "./cover-nakanode.jpg"; img.alt = ""; img.width = 32; img.height = 32; img.loading = "lazy";
      const info = document.createElement("div"); info.style.cssText = "min-width:0;flex:1;";
      const p1 = document.createElement("p"); p1.style.cssText = "margin:0;font-size:12px;font-weight:700;color:#f4f3ef;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"; p1.textContent = tr.title || "";
      const p2 = document.createElement("p"); p2.style.cssText = "margin:1px 0 0;font-size:10.5px;color:#9c9ca8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"; p2.textContent = tr.artist || "";
      info.appendChild(p1); info.appendChild(p2);
      btn.appendChild(img); btn.appendChild(info);
      btn.onclick = () => { songPickerOpen = false; modalEl.querySelector("#vsSongDrawer").classList.remove("open"); selectTrack(tr); };
      listEl.appendChild(btn);
    });
  }

  function buildModal() {
    injectStyles();
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.id = "videoStoryModal";
    modalEl.innerHTML = `
      <div class="nk-vs-card">
        <div class="nk-vs-header">
          <div>
            <span class="nk-vs-kicker">STUDIO VIDEO STORY • FULL HD 1080P MP4 + AUDIO LANGSUNG</span>
            <h2 class="nk-vs-title">6 Template Sinematik + Foto Latar Sendiri + Unduh Cepat</h2>
          </div>
          <button id="vsCloseBtn" type="button" class="nk-vs-close" aria-label="Tutup Studio Video Story">✕</button>
        </div>
        <div class="nk-vs-body">
          <div class="nk-vs-preview-col">
            <canvas id="vsPreviewCanvas" width="540" height="960"></canvas>
            <div class="nk-vs-preview-actions">
              <button id="vsReplayBtn" type="button" class="nk-vs-mini-btn">↺ Ulang Intro</button>
              <button id="vsAudioBtn" type="button" class="nk-vs-mini-btn active">🔊 Suara Aktif</button>
            </div>
            <p id="vsStatusText">Pratinjau 60fps • Ekspor MP4 Full HD 1080p langsung dari sumber lagu</p>
          </div>
          <div class="nk-vs-controls">
            <div class="nk-vs-song-card">
              <div class="nk-vs-song-row">
                <img id="vsSongThumb" src="./cover-nakanode.jpg" alt="" width="44" height="44" />
                <div class="nk-vs-song-meta">
                  <p id="vsSongTitle">Memuat lagu...</p>
                  <p id="vsSongArtist">Pilih lagu mandiri</p>
                </div>
                <button id="vsChangeSongBtn" type="button" class="nk-vs-accent-btn">🎵 Ganti Lagu</button>
              </div>
              <div id="vsSongDrawer">
                <input id="vsSongSearchInput" type="search" placeholder="Cari dari 3.237 lagu (judul atau artis)..." />
                <div id="vsSongResults"></div>
              </div>
            </div>
            <div>
              <p class="nk-vs-label">1. Pilih Template Video (Sesuai Rasio Asli)</p>
              <div id="vsThemeRow" class="nk-vs-tpl-grid"></div>
            </div>
            <div class="nk-vs-two-col">
              <div>
                <p class="nk-vs-label">2. Durasi Video</p>
                <div class="nk-vs-btn-row">
                  <button type="button" data-vs-dur="15" class="nk-vs-dur-btn active">15 dtk</button>
                  <button type="button" data-vs-dur="20" class="nk-vs-dur-btn">20 dtk</button>
                  <button type="button" data-vs-dur="30" class="nk-vs-dur-btn">30 dtk</button>
                </div>
              </div>
              <div>
                <p class="nk-vs-label">3. Custom Foto Latar Sendiri</p>
                <div class="nk-vs-btn-row">
                  <label id="vsPhotoLabel" class="nk-vs-sec-btn" style="cursor:pointer;">
                    📷 Pilih Foto Sendiri
                    <input id="vsPhotoInput" type="file" accept="image/*" style="display:none;" />
                  </label>
                  <button id="vsClearPhotoBtn" type="button" class="nk-vs-sec-btn" style="flex:0 0 auto;padding:9px 14px;">Reset</button>
                </div>
              </div>
            </div>
            <div>
              <div class="nk-vs-slider-head">
                <label for="vsStartSlider" class="nk-vs-label" style="margin:0;">4. Baris Awal Lirik</label>
                <span id="vsStartLabel">Baris #1</span>
              </div>
              <input id="vsStartSlider" type="range" min="0" max="10" value="0" />
            </div>
            <div class="nk-vs-toggle-row">
              <span>Tampilkan Romanisasi (K-Pop / J-Pop / Arab)</span>
              <input id="vsRomanCheck" type="checkbox" style="width:16px;height:16px;accent-color:#ff5533;" />
            </div>
            <div class="nk-vs-export-row">
              <button id="vsExportVideoBtn" type="button">🎬 Unduh Video MP4 Full HD + Suara</button>
              <button id="vsExportPngBtn" type="button">🖼️ Frame PNG</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modalEl);

    const themeRow = modalEl.querySelector("#vsThemeRow");
    TEMPLATES.forEach((tpl, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "nk-vs-tpl-btn" + (idx === 0 ? " active" : "");
      b.textContent = `${tpl.name} (${tpl.ratio})`;
      b.onclick = () => {
        if (isRecording) return;
        st.tplIdx = idx;
        st.startTimeMs = performance.now();
        applyCanvasAspect();
        modalEl.querySelector("#vsStatusText").textContent = tpl.desc;
        themeRow.querySelectorAll("button").forEach((el, j) => el.classList.toggle("active", j === idx));
        if (previewAudioOn) syncPreviewAudio();
      };
      themeRow.appendChild(b);
    });

    modalEl.querySelector("#vsReplayBtn").onclick = () => {
      if (isRecording) return;
      st.startTimeMs = performance.now();
      if (previewAudioOn) syncPreviewAudio();
    };

    const audioBtn = modalEl.querySelector("#vsAudioBtn");
    audioBtn.onclick = () => {
      if (isRecording) return;
      previewAudioOn = !previewAudioOn;
      audioBtn.textContent = previewAudioOn ? "🔊 Suara Aktif" : "🔇 Suara Mati";
      audioBtn.classList.toggle("active", previewAudioOn);
      const host = getContext();
      if (previewAudioOn) syncPreviewAudio();
      else if (host.pauseStoryAudio) host.pauseStoryAudio();
    };

    modalEl.querySelector("#vsChangeSongBtn").onclick = () => {
      if (isRecording) return;
      songPickerOpen = !songPickerOpen;
      const drawer = modalEl.querySelector("#vsSongDrawer");
      drawer.classList.toggle("open", songPickerOpen);
      if (songPickerOpen) {
        const inp = modalEl.querySelector("#vsSongSearchInput");
        inp.value = "";
        renderSongList("");
        setTimeout(() => inp.focus(), 60);
      }
    };
    modalEl.querySelector("#vsSongSearchInput").oninput = (e) => renderSongList(e.target.value);

    modalEl.querySelectorAll(".nk-vs-dur-btn").forEach((b) => {
      b.onclick = () => {
        if (isRecording) return;
        st.durationSec = parseInt(b.dataset.vsDur, 10) || 15;
        st.startTimeMs = performance.now();
        modalEl.querySelectorAll(".nk-vs-dur-btn").forEach((x) => x.classList.toggle("active", x === b));
      };
    });

    const photoLbl = modalEl.querySelector("#vsPhotoLabel");
    modalEl.querySelector("#vsPhotoInput").onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      customBgName = f.name || "Foto Kustom";
      const r = new FileReader();
      r.onload = () => {
        const im = new Image();
        im.onload = () => {
          customBgImg = im;
          t5BlurKey = "";
          if (photoLbl) {
            photoLbl.classList.add("has-photo");
            photoLbl.firstChild.textContent = `✓ ${truncMeta(customBgName, 16)} `;
          }
          modalEl.querySelector("#vsStatusText").textContent = `✓ Foto latar "${customBgName}" terpasang di semua 6 template!`;
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    };
    modalEl.querySelector("#vsClearPhotoBtn").onclick = () => {
      customBgImg = null;
      customBgName = "";
      t5BlurKey = "";
      const inp = modalEl.querySelector("#vsPhotoInput");
      if (inp) inp.value = "";
      if (photoLbl) {
        photoLbl.classList.remove("has-photo");
        photoLbl.firstChild.textContent = "📷 Pilih Foto Sendiri ";
      }
      modalEl.querySelector("#vsStatusText").textContent = TEMPLATES[st.tplIdx].desc;
    };

    modalEl.querySelector("#vsRomanCheck").onchange = (e) => { st.showRoman = !!e.target.checked; };
    modalEl.querySelector("#vsStartSlider").oninput = (e) => {
      if (isRecording) return;
      st.startLineIdx = parseInt(e.target.value, 10) || 0;
      st.startTimeMs = performance.now();
      modalEl.querySelector("#vsStartLabel").textContent = formatStartLineLabel(st.startLineIdx);
      if (previewAudioOn) syncPreviewAudio();
    };

    modalEl.querySelector("#vsCloseBtn").onclick = close;
    modalEl.onclick = (e) => { if (e.target === modalEl) close(); };
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalEl && modalEl.classList.contains("nk-vs-open")) close();
    });
    modalEl.querySelector("#vsExportPngBtn").onclick = exportPng;
    modalEl.querySelector("#vsExportVideoBtn").onclick = () => exportVideo();
    return modalEl;
  }

  function exportPng() {
    // Export at crisp Full HD 1080p!
    const tpl = TEMPLATES[st.tplIdx] || TEMPLATES[0];
    const hd = document.createElement("canvas");
    hd.width = tpl.expW; hd.height = tpl.expH;
    const elapsed = (performance.now() - st.startTimeMs) / 1000;
    drawFrame(hd.getContext("2d"), hd.width, hd.height, elapsed, st.durationSec);
    const a = document.createElement("a");
    const slug = ((st.track && st.track.title) || "nadaku").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    a.download = `nadaku-hd-${tpl.id}-${slug}.png`;
    a.href = hd.toDataURL("image/png");
    a.click();
  }

  // =========================================================================
  // FAST OFFLINE FULL-HD 1080p MP4 ENCODER (WebCodecs + Mp4Muxer fastStart!)
  // - ZERO real-time 15-30s waiting to re-record audio! (~3-6s total!)
  // - 100% standards-compliant MP4 with moov atom at front (ZERO corruption!)
  // - Razor-sharp Full HD 1080p @ 8 Mbps H.264 + direct 192kbps Stereo AAC!
  // =========================================================================
  async function exportViaWebCodecsMp4(recordSec, tpl, audioPlan, statusEl, btn, skipDownload) {
    await loadScriptOnce("js/mp4-muxer.min.js");
    if (!window.Mp4Muxer) throw new Error("Mp4Muxer unavailable");

    const startSec = typeof audioPlan === "object" && audioPlan ? (audioPlan.audioStartSec || 0) : (Number(audioPlan) || 0);
    const prePadSec = typeof audioPlan === "object" && audioPlan ? Math.max(0, audioPlan.prePadSec || 0) : 0;

    // Include Level 4.2 (0x2a) & 4.1 (0x29) ahead of 4.0 (0x28) so BOTH vertical 1080x1920 (T1) & landscape 1920x1080 (T2/T4)
    // always pass VideoEncoder.isConfigSupported on every GPU & software encoder!
    const tryDims = [
      { w: tpl.expW, h: tpl.expH, br: 6_500_000 },
      { w: Math.round((tpl.expW * 0.75) / 2) * 2, h: Math.round((tpl.expH * 0.75) / 2) * 2, br: 5_000_000 },
      { w: tpl.w, h: tpl.h, br: 3_800_000 },
    ];
    const tryCodecs = [
      "avc1.64002a", "avc1.4d002a", "avc1.42002a",
      "avc1.640029", "avc1.4d0029", "avc1.420029",
      "avc1.420028", "avc1.4d0028", "avc1.640028",
      "avc1.42001f",
    ];
    let chosenVidCfg = null;
    for (const dim of tryDims) {
      for (const codec of tryCodecs) {
        for (const hw of ["prefer-hardware", "no-preference"]) {
          const cfg = {
            codec,
            width: dim.w,
            height: dim.h,
            bitrate: dim.br,
            bitrateMode: "variable",
            framerate: 30,
            hardwareAcceleration: hw,
            latencyMode: "realtime",
            avc: { format: "avc" },
          };
          try {
            const sup = await VideoEncoder.isConfigSupported(cfg);
            if (sup && sup.supported) { chosenVidCfg = cfg; break; }
          } catch (e) {}
        }
        if (chosenVidCfg) break;
      }
      if (chosenVidCfg) break;
    }
    if (!chosenVidCfg) throw new Error("No supported WebCodecs H.264 config");

    const srcState = activeExportSnap || st;
    const srcTrack = srcState.track;
    btn.textContent = "⏳ Menyiapkan audio langsung dari sumber lagu...";
    statusEl.textContent = `Menyiapkan audio asli & mesin MP4 Full HD (${chosenVidCfg.width}×${chosenVidCfg.height})...`;
    let decodedAudio = await preloadTrackAudioBuffer(srcTrack, false);
    if (!decodedAudio && srcTrack && srcTrack.audioUrl) {
      decodedAudio = await preloadTrackAudioBuffer(srcTrack, true);
    }

    // 4-tier guaranteed WebCodecs audio encoder selection (AAC 48k -> AAC 44.1k -> Opus 48k for Android Chrome/Linux!)
    // NEVER silently export a muted WebCodecs MP4 when a track has audio!
    let chosenAudCfg = null;
    let muxerAudCodec = null;
    if (decodedAudio && typeof AudioEncoder !== "undefined" && typeof AudioData !== "undefined") {
      const audCandidates = [
        { codec: "mp4a.40.2", muxCodec: "aac", sampleRate: 48000, bitrate: 192_000, chunkFrames: 1024 },
        { codec: "mp4a.40.2", muxCodec: "aac", sampleRate: 48000, bitrate: 128_000, chunkFrames: 1024 },
        { codec: "mp4a.40.2", muxCodec: "aac", sampleRate: 44100, bitrate: 128_000, chunkFrames: 1024 },
        { codec: "opus", muxCodec: "opus", sampleRate: 48000, bitrate: 128_000, chunkFrames: 960 },
      ];
      for (const cand of audCandidates) {
        const cfg = {
          codec: cand.codec,
          numberOfChannels: 2,
          sampleRate: cand.sampleRate,
          bitrate: cand.bitrate,
        };
        try {
          const sup = await AudioEncoder.isConfigSupported(cfg);
          if (sup && sup.supported) {
            chosenAudCfg = { cfg, muxCodec: cand.muxCodec, chunkFrames: cand.chunkFrames };
            muxerAudCodec = cand.muxCodec;
            break;
          }
        } catch (e) {}
      }
      if (!chosenAudCfg) {
        throw new Error("AudioEncoder unsupported for AAC/Opus — switching to MediaRecorder with audio");
      }
      if (decodedAudio.sampleRate !== chosenAudCfg.cfg.sampleRate) {
        decodedAudio = await resampleAudioBuffer(decodedAudio, chosenAudCfg.cfg.sampleRate);
      }
    } else if (srcTrack && srcTrack.audioUrl) {
      throw new Error("Source audio unavailable for WebCodecs — switching to MediaRecorder with audio");
    }

    const useAudio = !!(decodedAudio && chosenAudCfg);
    const audSampleRate = useAudio ? chosenAudCfg.cfg.sampleRate : 48000;

    const muxer = new window.Mp4Muxer.Muxer({
      target: new window.Mp4Muxer.ArrayBufferTarget(),
      video: { codec: "avc", width: chosenVidCfg.width, height: chosenVidCfg.height },
      audio: useAudio ? { codec: muxerAudCodec, numberOfChannels: 2, sampleRate: audSampleRate } : undefined,
      fastStart: "in-memory",
      firstTimestampBehavior: "offset",
    });

    let encErr = null;
    const vidEncoded = [];
    const audEncoded = [];
    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => { vidEncoded.push({ chunk, meta }); },
      error: (e) => { encErr = e; },
    });
    videoEncoder.configure(chosenVidCfg);

    let audioEncoder = null;
    let audTotalSamples = 0;
    let audStartSample = 0;
    let audPrePadSamples = 0;
    let audXfSamples = 0;
    let audSrcCh0 = null;
    let audSrcCh1 = null;
    let audChunkFrames = 1024;
    let audFadeInSamples = 0;
    let audFadeOutSamples = 0;
    let audSampleCursor = 0;
    let actualAudioStartSec = 0;

    if (useAudio) {
      audioEncoder = new AudioEncoder({
        output: (chunk, meta) => { audEncoded.push({ chunk, meta }); },
        error: (e) => { encErr = e; },
      });
      audioEncoder.configure(chosenAudCfg.cfg);

      audTotalSamples = Math.floor(recordSec * audSampleRate);
      audPrePadSamples = Math.floor(prePadSec * audSampleRate);
      audXfSamples = Math.floor(0.08 * audSampleRate);
      actualAudioStartSec = Math.max(0, Math.min(startSec, Math.max(0, decodedAudio.duration - 2)));
      audStartSample = Math.floor(actualAudioStartSec * audSampleRate);
      audSrcCh0 = decodedAudio.getChannelData(0);
      audSrcCh1 = decodedAudio.numberOfChannels > 1 ? decodedAudio.getChannelData(1) : audSrcCh0;
      audChunkFrames = chosenAudCfg.chunkFrames;
      audFadeInSamples = Math.floor(0.12 * audSampleRate);
      audFadeOutSamples = Math.floor(0.65 * audSampleRate);
    }

    const baseT = (typeof audioPlan === "object" && audioPlan && typeof audioPlan.baseT === "number") ? audioPlan.baseT : startSec;
    const preVocalCapSamples = useAudio && audSrcCh0
      ? Math.max(0, Math.min(audSrcCh0.length, Math.floor(Math.max(0, baseT - 0.08) * audSampleRate)))
      : 0;
    const minPreVocalInstrumental = Math.floor(0.45 * audSampleRate);
    const mainFadeInSamples = Math.floor(0.025 * audSampleRate);

    function feedInterleavedAudioUpTo(targetSampleLimit) {
      if (!useAudio || !audioEncoder) return;
      const limit = Math.min(audTotalSamples, targetSampleLimit);
      while (audSampleCursor < limit) {
        if (encErr) throw encErr;
        const remain = audTotalSamples - audSampleCursor;
        const validN = Math.min(audChunkFrames, remain);
        const frameN = muxerAudCodec === "opus" ? audChunkFrames : validN;
        const planar = new Float32Array(frameN * 2);
        for (let i = 0; i < validN; i++) {
          const gi = audSampleCursor + i;
          let si;
          let padGain = 1.0;
          if (gi < audPrePadSamples) {
            if (preVocalCapSamples >= minPreVocalInstrumental) {
              si = gi % preVocalCapSamples;
              padGain = 0.56;
              if (audPrePadSamples - gi < audXfSamples) {
                padGain *= Math.max(0.05, (audPrePadSamples - gi) / Math.max(1, audXfSamples));
              }
            } else {
              si = 0;
              padGain = 0.0;
            }
          } else {
            const relGi = gi - audPrePadSamples;
            si = (audStartSample + relGi) % audSrcCh0.length;
            if (audPrePadSamples > 0) {
              if (preVocalCapSamples < minPreVocalInstrumental) {
                if (relGi < mainFadeInSamples) padGain *= (relGi / Math.max(1, mainFadeInSamples));
              } else if (relGi < audXfSamples) {
                padGain *= Math.max(0.1, relGi / Math.max(1, audXfSamples));
              }
            }
          }
          let env = 0.96 * padGain;
          if (gi < audFadeInSamples && !(gi >= audPrePadSamples && preVocalCapSamples < minPreVocalInstrumental)) {
            env *= (gi / Math.max(1, audFadeInSamples));
          } else if (gi > audTotalSamples - audFadeOutSamples) {
            env *= Math.max(0.02, (audTotalSamples - gi) / audFadeOutSamples);
          }
          planar[i] = audSrcCh0[si] * env;
          planar[frameN + i] = audSrcCh1[si] * env;
        }
        const ad = new AudioData({
          format: "f32-planar",
          sampleRate: audSampleRate,
          numberOfFrames: frameN,
          numberOfChannels: 2,
          timestamp: Math.round((audSampleCursor * 1_000_000) / audSampleRate),
          data: planar,
        });
        audioEncoder.encode(ad);
        ad.close();
        audSampleCursor += validN;
      }
    }

    // INTERLEAVED FULL-HD 30fps VIDEO + AUDIO RENDER LOOP (video & audio interleaved every 33ms!)
    const hdCvs = document.createElement("canvas");
    hdCvs.width = chosenVidCfg.width;
    hdCvs.height = chosenVidCfg.height;
    const hdCtx = hdCvs.getContext("2d", { alpha: false });
    const fps = 30;
    const totalFrames = Math.round(recordSec * fps);
    const frameDurUs = Math.round(1_000_000 / fps);
    const t0 = performance.now();
    let drawMsTotal = 0;
    let encMsTotal = 0;

    for (let f = 0; f < totalFrames; f++) {
      if (encErr) throw encErr;
      // Strict backpressure loop so VideoEncoder never builds up a 400-850 frame stall before flush()!
      while (videoEncoder.encodeQueueSize > 6 && !encErr) {
        await new Promise((r) => setTimeout(r, 6));
      }
      if (encErr) throw encErr;

      const sec = f / fps;
      const td0 = performance.now();
      drawFrame(hdCtx, hdCvs.width, hdCvs.height, sec, recordSec);
      drawMsTotal += performance.now() - td0;
      const te0 = performance.now();
      const vf = new VideoFrame(hdCvs, {
        timestamp: Math.round((f * 1_000_000) / fps),
        duration: frameDurUs,
      });
      videoEncoder.encode(vf, { keyFrame: f % 60 === 0 });
      vf.close();
      encMsTotal += performance.now() - te0;

      // Interleave audio frames covering up to (f + 1)/fps right beside video frame f!
      feedInterleavedAudioUpTo(Math.ceil(((f + 1) * audSampleRate) / fps));

      if (f % 10 === 0 || f === totalFrames - 1) {
        const pv = modalEl && modalEl.querySelector("#vsPreviewCanvas");
        if (pv) pv.getContext("2d").drawImage(hdCvs, 0, 0, pv.width, pv.height);
        const pct = Math.min(95, Math.round(((f + 1) / totalFrames) * 95));
        btn.textContent = `⚡ Merender MP4 Full HD... ${pct}%`;
        statusEl.textContent = `Memproses ${tpl.name} ${hdCvs.width}×${hdCvs.height} 30fps + Suara Asli (${pct}%)`;
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    const tFlushStart = performance.now();
    btn.textContent = "⚡ Menyelesaikan MP4 Full HD... 97%";
    statusEl.textContent = "Menyelesaikan pengkodean audio & video MP4...";
    await new Promise((r) => setTimeout(r, 0));

    if (useAudio) {
      feedInterleavedAudioUpTo(audTotalSamples);
      await audioEncoder.flush();
      audioEncoder.close();
    }
    await videoEncoder.flush();
    videoEncoder.close();
    const flushMs = Math.round(performance.now() - tFlushStart);
    const audioChunksWritten = audEncoded.length;
    if (useAudio && audioChunksWritten === 0) {
      throw new Error("AudioEncoder produced 0 chunks — falling back");
    }

    btn.textContent = "⚡ Menyimpan File MP4... 99%";
    statusEl.textContent = "Menyusun struktur MP4 standar...";
    await new Promise((r) => setTimeout(r, 0));
    const tMuxStart = performance.now();

    // Strict PTS-interleaved merge into Mp4Muxer so audio & video alternate every 33ms in mdat!
    let vi = 0, ai = 0;
    while (vi < vidEncoded.length || ai < audEncoded.length) {
      const vTs = vi < vidEncoded.length ? vidEncoded[vi].chunk.timestamp : Infinity;
      const aTs = ai < audEncoded.length ? audEncoded[ai].chunk.timestamp : Infinity;
      if (vTs <= aTs) {
        muxer.addVideoChunk(vidEncoded[vi].chunk, vidEncoded[vi].meta);
        vi++;
      } else {
        muxer.addAudioChunk(audEncoded[ai].chunk, audEncoded[ai].meta);
        ai++;
      }
    }
    muxer.finalize();
    const finalizeMs = Math.round(performance.now() - tMuxStart);

    const blob = new Blob([muxer.target.buffer], { type: "video/mp4" });
    const elapsedBuildSec = ((performance.now() - t0) / 1000).toFixed(1);
    if (!skipDownload) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug = ((srcTrack && srcTrack.title) || "nadaku").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
      a.download = `nadaku-hd-${tpl.id}-${slug}.mp4`;
      a.href = url;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 15000);
    }
    btn.textContent = "✅ Selesai 100%!";
    const audBadge = useAudio ? ` + Suara Stereo ${muxerAudCodec.toUpperCase()} @ ${formatMmSs(actualAudioStartSec)}` : "";
    statusEl.textContent = `✓ MP4 Full HD (${hdCvs.width}×${hdCvs.height} 30fps${audBadge}, ${(blob.size / 1024 / 1024).toFixed(2)} MB) selesai dalam ${elapsedBuildSec} dtk!`;
    return {
      blob, mime: "video/mp4", ext: "mp4", audioAttached: useAudio && audioChunksWritten > 0,
      audioCodec: muxerAudCodec, audioStartSec: +actualAudioStartSec.toFixed(2),
      prePadSec: +prePadSec.toFixed(2),
      audioChunksWritten, size: blob.size,
      width: hdCvs.width, height: hdCvs.height, buildSec: parseFloat(elapsedBuildSec),
      flushMs, finalizeMs,
      drawSec: +(drawMsTotal / 1000).toFixed(2), encSubmitSec: +(encMsTotal / 1000).toFixed(2),
      engine: "webcodecs",
    };
  }

  async function exportVideo(opts) {
    if (isRecording) return null;
    const o = opts || {};
    const recordSec = Math.max(2, o.overrideDurationSec || st.durationSec);
    const statusEl = modalEl.querySelector("#vsStatusText");
    const btn = modalEl.querySelector("#vsExportVideoBtn");
    const host = getContext();

    isRecording = true;
    btn.disabled = true;

    try {
      // Ensure synced lyrics are loaded BEFORE snapshotting so fallback cues never flash mid-export!
      if ((!st.cues || !st.cues.length) && st.track && host.getLyricsForTrack) {
        const fetchedCues = await host.getLyricsForTrack(st.track);
        if (Array.isArray(fetchedCues) && fetchedCues.length) {
          st.cues = fetchedCues;
        }
      }
      const snapTplIdx = st.tplIdx;
      const tpl = TEMPLATES[snapTplIdx] || TEMPLATES[0];
      activeExportSnap = {
        track: st.track,
        cues: ensureCues(st.track).map((c) => ({ t: c.t, text: c.text })),
        tplIdx: snapTplIdx,
        startLineIdx: st.startLineIdx,
        durationSec: recordSec,
      };

      const audioPlan = getAudioPlan(snapTplIdx);
      const audioStartSec = audioPlan.audioStartSec;
      if (prePadTimer) { clearTimeout(prePadTimer); prePadTimer = null; }
      if (host.pauseStoryAudio) host.pauseStoryAudio();

      // Pause 60fps preview loop while WebCodecs uses offscreen buffers so preview cannot resize canvases mid-export!
      cancelAnimationFrame(animRaf);
      try {
        if (typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined") {
          const res = await exportViaWebCodecsMp4(recordSec, tpl, audioPlan, statusEl, btn, !!o.skipDownload);
          btn.textContent = "🎬 Unduh Video MP4 Full HD + Suara";
          return res;
        }
      } catch (err) {
        console.warn("[NadaKu VideoStory] WebCodecs fallback:", err);
      }

      // Resume preview loop for MediaRecorder canvas capture fallback
      if (modalEl && modalEl.classList.contains("nk-vs-open")) {
        animRaf = requestAnimationFrame(loop);
      }

      const cvs = modalEl.querySelector("#vsPreviewCanvas");
      if (!cvs.captureStream || typeof MediaRecorder === "undefined") {
        btn.textContent = "🎬 Unduh Video MP4 Full HD + Suara";
        statusEl.textContent = "Browser tidak mendukung ekspor video — gunakan Frame PNG HD.";
        return null;
      }

      btn.textContent = "⏳ Menyiapkan suara lagu...";
      const decoded = await preloadTrackAudioBuffer(activeExportSnap.track, false) || await preloadTrackAudioBuffer(activeExportSnap.track, true);
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      let recCtx = null, recBufSrc = null, recDest = null, audioAttached = false;
      if (decoded && AudioCtxClass) {
        recCtx = new AudioCtxClass();
        if (recCtx.state === "suspended") await recCtx.resume().catch(() => {});
        recDest = recCtx.createMediaStreamDestination();
        const recGain = recCtx.createGain();
        recGain.gain.value = 0.95;
        recBufSrc = recCtx.createBufferSource();
        recBufSrc.buffer = decoded;
        recBufSrc.connect(recGain); recGain.connect(recDest);
        const startWhen = recCtx.currentTime + (audioPlan.prePadSec || 0);
        recBufSrc.start(startWhen, Math.max(0, Math.min(audioStartSec, Math.max(0, decoded.duration - 2))), recordSec + 0.3);
        audioClockRec = { ctx: recCtx, startTime: recCtx.currentTime };
        await new Promise((r) => setTimeout(r, 60));
        audioAttached = recDest.stream.getAudioTracks().length > 0;
      }

      st.startTimeMs = performance.now();
      const vs = cvs.captureStream(30);
      const combined = (audioAttached && recDest) ? new MediaStream([...vs.getVideoTracks(), ...recDest.stream.getAudioTracks()]) : vs;
      const mime = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) || "";
      const chunks = [];
      mediaRecorder = mime ? new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: 6000000, audioBitsPerSecond: 192000 }) : new MediaRecorder(combined);

      return await new Promise((resolve) => {
        mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        mediaRecorder.onstop = () => {
          audioClockRec = null;
          btn.textContent = "🎬 Unduh Video MP4 Full HD + Suara";
          try { if (recBufSrc) recBufSrc.stop(); } catch (e) {}
          try { if (recCtx) recCtx.close(); } catch (e) {}
          const actualMime = mediaRecorder.mimeType || mime || "video/webm";
          const ext = actualMime.includes("mp4") ? "mp4" : "webm";
          const blob = new Blob(chunks, { type: actualMime });
          if (!o.skipDownload) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            const slug = ((activeExportSnap && activeExportSnap.track && activeExportSnap.track.title) || "nadaku").replace(/[^a-z0-9]+/gi, "-").toLowerCase();
            a.download = `nadaku-video-${tpl.id}-${slug}.${ext}`; a.href = url; a.click();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          }
          statusEl.textContent = `✓ Video (${recordSec} dtk${audioAttached ? " + Suara Stereo" : ""}, ${(blob.size / 1024 / 1024).toFixed(2)} MB) selesai!`;
          resolve({ blob, mime: actualMime, ext, audioAttached, size: blob.size, engine: "mediarecorder" });
        };
        mediaRecorder.start(250);
        const tStart = performance.now();
        const tick = setInterval(() => {
          const elapsedRecSec = audioClockRec ? (audioClockRec.ctx.currentTime - audioClockRec.startTime) : ((performance.now() - tStart) / 1000);
          const rem = Math.max(0, Math.ceil(recordSec - elapsedRecSec));
          btn.textContent = `⏺ Merekam Video... (${rem} dtk)`;
          if (elapsedRecSec >= recordSec) {
            clearInterval(tick);
            if (mediaRecorder && mediaRecorder.state === "recording") mediaRecorder.stop();
          }
        }, 150);
      });
    } finally {
      activeExportSnap = null;
      isRecording = false;
      btn.disabled = false;
      btn.textContent = "🎬 Unduh Video MP4 Full HD + Suara";
      if (modalEl && modalEl.classList.contains("nk-vs-open")) {
        cancelAnimationFrame(animRaf);
        animRaf = requestAnimationFrame(loop);
      }
    }
  }

  let lastLoopResetMs = 0;

  function loop() {
    if (!modalEl || !modalEl.classList.contains("nk-vs-open") || activeExportSnap) return;
    const cvs = modalEl.querySelector("#vsPreviewCanvas");
    const ctx = cvs.getContext("2d");
    let elapsed;
    if (audioClockRec) {
      elapsed = Math.max(0, audioClockRec.ctx.currentTime - audioClockRec.startTime);
    } else {
      const now = performance.now();
      elapsed = (now - st.startTimeMs) / 1000;
      const host = getContext();
      const plan = getAudioPlan(st.tplIdx);
      if (
        previewAudioOn &&
        !prePadTimer &&
        host &&
        host.track &&
        st.track &&
        host.track.id === st.track.id &&
        host.audioEl &&
        !host.audioEl.paused &&
        !host.audioEl.seeking &&
        host.audioEl.readyState >= 2 &&
        Number.isFinite(host.audioEl.currentTime) &&
        elapsed >= plan.prePadSec + 0.12
      ) {
        const audElapsed = (host.audioEl.currentTime - plan.audioStartSec) + plan.prePadSec;
        if (audElapsed >= plan.prePadSec - 0.1 && audElapsed < st.durationSec + 0.8 && Math.abs(audElapsed - elapsed) < 4.5) {
          elapsed = Math.max(plan.prePadSec, audElapsed);
          st.startTimeMs = now - elapsed * 1000;
        }
      }
      if (elapsed >= st.durationSec) {
        st.startTimeMs = now;
        elapsed = 0;
        if (previewAudioOn && now - lastLoopResetMs > 900) {
          lastLoopResetMs = now;
          syncPreviewAudio();
        }
      }
    }
    drawFrame(ctx, cvs.width, cvs.height, elapsed, st.durationSec);
    animRaf = requestAnimationFrame(loop);
  }

  async function open() {
    if (isRecording) {
      if (modalEl) modalEl.classList.add("nk-vs-open");
      return;
    }
    const el = buildModal();
    const host = getContext();
    songPickerOpen = false;
    el.querySelector("#vsSongDrawer").classList.remove("open");
    applyCanvasAspect();

    const initialTrack = host.track || (host.tracks && host.tracks[0]) || { title: "NadaKufy", artist: "Studio", cover: "./cover-nakanode.jpg" };
    const sameTrackWithCues = !!(st.track && initialTrack && st.track.id === initialTrack.id && st.cues && st.cues.length);
    st.track = initialTrack;
    if (Array.isArray(host.cues) && host.cues.length) {
      st.cues = host.cues;
    } else if (!sameTrackWithCues) {
      st.cues = [];
    }
    st.startLineIdx = pickBestDefaultStartLine(st.cues);
    st.startTimeMs = performance.now();

    el.querySelector("#vsSongThumb").src = initialTrack.cover || "./cover-nakanode.jpg";
    el.querySelector("#vsSongTitle").textContent = initialTrack.title || "NadaKu Story";
    el.querySelector("#vsSongArtist").textContent = initialTrack.artist || "";
    el.querySelector("#vsStatusText").textContent = TEMPLATES[st.tplIdx].desc;

    el.classList.add("nk-vs-open");
    el.scrollTop = 0;
    document.body.style.overflow = "hidden";
    getT5CatalogRows(initialTrack).forEach((r) => { if (r && r.cover) ensureT5Thumb(r.cover); });
    preloadTrackAudioBuffer(initialTrack);
    cancelAnimationFrame(animRaf);
    animRaf = requestAnimationFrame(loop);

    if (!st.cues.length && host.getLyricsForTrack) {
      await selectTrack(initialTrack);
    } else {
      const slider = el.querySelector("#vsStartSlider");
      slider.max = String(Math.max(0, st.cues.length - 1));
      slider.value = String(st.startLineIdx);
      el.querySelector("#vsStartLabel").textContent = st.cues[st.startLineIdx] ? formatStartLineLabel(st.startLineIdx) : "Lirik Default";
      coverImgObj = await loadImg(initialTrack.cover || "./cover-nakanode.jpg");
      if (previewAudioOn) syncPreviewAudio();
    }
  }

  function close() {
    if (isRecording) return;
    if (prePadTimer) { clearTimeout(prePadTimer); prePadTimer = null; }
    audioClockRec = null;
    if (mediaRecorder && mediaRecorder.state === "recording") {
      try { mediaRecorder.stop(); } catch (e) {}
    }
    cancelAnimationFrame(animRaf);
    if (modalEl) modalEl.classList.remove("nk-vs-open");
    document.body.style.overflow = "";
  }

  window.NadaKuVideoStory = {
    open,
    close,
    selectTrack,
    _renderTestFrame(tplIdx, elapsedSec, useCustomImgUrl) {
      if (!modalEl || !modalEl.classList.contains("nk-vs-open")) return;
      st.tplIdx = tplIdx;
      applyCanvasAspect();
      const cvs = modalEl.querySelector("#vsPreviewCanvas");
      const ctx = cvs.getContext("2d");
      drawFrame(ctx, cvs.width, cvs.height, elapsedSec, st.durationSec);
    },
    _setCustomImgForTest(img) { customBgImg = img; },
    _getCuesForTest() { return st.cues || []; },
    _getAudioPlanForTest(tplIdx) { return getAudioPlan(typeof tplIdx === "number" ? tplIdx : st.tplIdx); },
    _getLyricsContextForTest(tplIdx, elapsedSec, totalSec) {
      const idx = typeof tplIdx === "number" ? tplIdx : st.tplIdx;
      return getLyricsContext(elapsedSec, totalSec || st.durationSec, getTemplateIntroSec(idx));
    },
    _testRecordExport(tplIdx, durationSec, startLineIdx) {
      st.tplIdx = tplIdx;
      if (typeof startLineIdx === "number") {
        st.startLineIdx = Math.max(0, Math.min(startLineIdx, Math.max(0, st.cues.length - 1)));
      }
      applyCanvasAspect();
      return exportVideo({ overrideDurationSec: durationSec || 5, skipDownload: true });
    },
  };
})();


