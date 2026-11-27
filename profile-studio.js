(function () {
  function injectProfileStudioCSS() {
    if (document.getElementById("nkProfStudioCss")) return;
    const st = document.createElement("style");
    st.id = "nkProfStudioCss";
    st.textContent =
      ".nk-prof-modal{width:100%;max-width:960px;max-height:92vh;overflow-y:auto;background:rgba(11,12,17,0.95);background-image:radial-gradient(560px circle at 20% 10%,rgba(255,85,51,0.16),transparent 58%),radial-gradient(480px circle at 85% 90%,rgba(192,132,252,0.12),transparent 58%),linear-gradient(172deg,rgba(255,255,255,0.06) 0%,rgba(0,0,0,0.52) 100%);backdrop-filter:blur(36px) saturate(190%);-webkit-backdrop-filter:blur(36px) saturate(190%);border:1px solid rgba(255,255,255,0.16);border-radius:22px;padding:18px 20px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.24),0 28px 76px rgba(0,0,0,0.92);color:#f4f3ef}" +
      ".nk-prof-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}" +
      "@media(min-width:780px){.nk-prof-grid{grid-template-columns:360px minmax(0,1fr)}}" +
      ".nk-prof-card{background:rgba(20,21,29,0.82);border:1px solid rgba(255,255,255,0.11);border-radius:16px;padding:14px}" +
      ".nk-prof-input{width:100%;padding:8px 11px;border-radius:10px;background:rgba(10,11,16,0.9);border:1px solid rgba(255,255,255,0.15);color:#f4f3ef;font-size:12px;outline:none}.nk-prof-input:focus{border-color:var(--accent-primary,#ff5533)}" +
      ".nk-badge-pill{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;border:1px solid rgba(255,255,255,0.10);background:rgba(255,255,255,0.04);font-size:11px}" +
      ".nk-badge-pill.unlocked{border-color:rgba(255,85,51,0.45);background:rgba(255,85,51,0.12)}" +
      ".nk-pfp-stage{position:relative;width:100%;max-width:340px;aspect-ratio:1/1;margin:0 auto;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,0.16);background:#090a0f;box-shadow:0 18px 46px rgba(0,0,0,0.72);touch-action:none;cursor:grab}" +
      ".nk-pfp-stage:active{cursor:grabbing}" +
      ".nk-pfp-stage canvas{width:100%;height:100%;display:block}" +
      ".nk-pfp-chip{padding:6px 10px;border-radius:11px;border:1px solid rgba(255,255,255,0.13);background:rgba(255,255,255,0.05);color:#e4e4ec;font-size:11px;font-weight:600;cursor:pointer;transition:all .15s}" +
      ".nk-pfp-chip.active{background:var(--accent-primary,#ff5533);color:#0b0c10;border-color:var(--accent-primary,#ff5533)}" +
      ".nk-pfp-slider{width:100%;accent-color:var(--accent-primary,#ff5533);cursor:pointer}";
    document.head.appendChild(st);
  }

  const STORAGE_KEY = "nadaku_profile_studio_v1";

  const PFP_TEMPLATES = [
    { id: "vinyl", label: "💿 Vinyl Halo", desc: "Piringan hitam 3D & kilau studio" },
    { id: "prism", label: "🔮 Cyber Prism", desc: "Ring krom holografik & HUD kaca" },
    { id: "film35", label: "🎞️ Film 35mm", desc: "Analog darkroom, light-leak & grain" },
    { id: "aura", label: "✨ Aura Glass", desc: "Cahaya aura lembut & equalizer bar" },
    { id: "magazine", label: "🖤 Editorial Cover", desc: "Gaya sampul majalah & tipografi bold" },
    { id: "neon", label: "🌙 Neon Ripple", desc: "Gelombang suara neon & bintang senja" }
  ];

  const PFP_GRADES = [
    { id: "natural", label: "Natural HD", filter: "contrast(1.06) saturate(1.08)", tint: null, c1: "#ff5533", c2: "#f59e0b", c3: "#c084fc" },
    { id: "warmfilm", label: "Warm Film", filter: "contrast(1.08) saturate(1.18) sepia(0.16)", tint: "rgba(255,140,66,0.12)", c1: "#ff6b35", c2: "#fbbf24", c3: "#f43f5e" },
    { id: "noir", label: "Neon Noir", filter: "contrast(1.16) saturate(1.22) brightness(0.96)", tint: "rgba(124,58,237,0.14)", c1: "#c084fc", c2: "#38bdf8", c3: "#f472b6" },
    { id: "luxury", label: "Gold Luxury", filter: "contrast(1.10) saturate(1.05) sepia(0.14)", tint: "rgba(234,179,8,0.10)", c1: "#eab308", c2: "#fde047", c3: "#fb923c" },
    { id: "emerald", label: "Emerald Mist", filter: "contrast(1.07) saturate(1.12)", tint: "rgba(16,185,129,0.12)", c1: "#10b981", c2: "#34d399", c3: "#38bdf8" },
    { id: "mono", label: "Mono Editorial", filter: "grayscale(1) contrast(1.24) brightness(1.02)", tint: null, c1: "#f4f3ef", c2: "#9ca3af", c3: "#ff5533" }
  ];

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      name: "Pendengar NadaKu",
      handle: "@nadaku_studio",
      bio: "Menikmati musik favorit tanpa iklan, lirik karaoke & suasana santai.",
      ringColor: "#ff5533",
      theme: "default",
      anthemId: "",
      avatarDataUrl: ""
    };
  }

  function saveProfile(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch (e) {}
  }

  function timeGreeting() {
    const h = new Date().getHours();
    if (h < 11) return "Selamat Pagi";
    if (h < 15) return "Selamat Siang";
    if (h < 19) return "Selamat Sore";
    return "Selamat Malam";
  }

  function applyTheme(themeKey) {
    const html = document.documentElement;
    if (!themeKey || themeKey === "default") {
      html.removeAttribute("data-theme");
    } else {
      html.setAttribute("data-theme", themeKey);
    }
    try { localStorage.setItem("nadaku_theme", themeKey || "default"); } catch (e) {}
  }

  function roundRectPath(c, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr);
    c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr);
    c.arcTo(x, y, x + w, y, rr);
    c.closePath();
  }

  function drawSparkle(c, x, y, r, col) {
    c.save();
    c.translate(x, y);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.4);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.35, col || "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r * 1.4, 0, Math.PI * 2);
    c.fill();

    c.fillStyle = "#ffffff";
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.22;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  let _grainPatternCanvas = null;
  function getGrainCanvas() {
    if (_grainPatternCanvas) return _grainPatternCanvas;
    const gc = document.createElement("canvas");
    gc.width = 128; gc.height = 128;
    const ctx = gc.getContext("2d");
    const img = ctx.createImageData(128, 128);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 24;
    }
    ctx.putImageData(img, 0, 0);
    _grainPatternCanvas = gc;
    return gc;
  }

  function createProfileStudio(ctx) {
    const state = ctx.state;
    const esc = ctx.esc;
    const showToast = ctx.showToast;
    const COVER_NAKANODE = ctx.COVER_NAKANODE || "./cover-nakanode.jpg";

    let _profile = loadProfile();
    if (_profile.theme && _profile.theme !== "default") applyTheme(_profile.theme);

    let _activeTab = "pfp"; // "pfp" | "identity"
    let _pfpState = {
      template: "vinyl",
      grade: "natural",
      zoom: 1.08,
      panX: 0,
      panY: 0,
      rotate: 0,
      flipX: false,
      ringGlow: 82,
      vignette: 34,
      showSongPill: true,
      showSparkles: true,
      showCircleGuide: true,
      headline: ""
    };

    let _photoImg = null;
    let _photoSrcLoaded = "";
    let _anthemImg = null;
    let _anthemSrcLoaded = "";

    function getAnthemTrack() {
      if (_profile.anthemId) {
        const f = state.tracks.find(function (t) { return t.id === _profile.anthemId; });
        if (f) return f;
      }
      return state.currentTrack || state.tracks[0] || null;
    }

    function ensureImagesLoaded(onReady) {
      if (_profile.avatarDataUrl && _photoSrcLoaded !== _profile.avatarDataUrl) {
        _photoSrcLoaded = _profile.avatarDataUrl;
        const im = new Image();
        im.onload = function () { _photoImg = im; if (onReady) onReady(); };
        im.src = _profile.avatarDataUrl;
      } else if (!_profile.avatarDataUrl) {
        _photoImg = null;
        _photoSrcLoaded = "";
      }

      const an = getAnthemTrack();
      const anSrc = (an && an.cover) ? an.cover : COVER_NAKANODE;
      if (anSrc && _anthemSrcLoaded !== anSrc) {
        _anthemSrcLoaded = anSrc;
        const aim = new Image();
        if (/^https?:\/\//i.test(anSrc)) aim.crossOrigin = "anonymous";
        aim.onload = function () { _anthemImg = aim; if (onReady) onReady(); };
        aim.src = anSrc;
      }
    }

    function getStats() {
      const raw = ctx.getStreakStats ? ctx.getStreakStats() : {};
      const favCount = state.favorites ? state.favorites.size : 0;
      const totalPlays = raw.totalPlays || raw.todayPlays || 0;
      const streak = raw.currentStreak != null ? raw.currentStreak : (raw.streak || 1);
      const mins = raw.totalSeconds != null ? Math.floor(raw.totalSeconds / 60) : (raw.totalMins || 0);
      return { streak: Math.max(1, streak), plays: totalPlays, mins: mins, favs: favCount };
    }

    function getBadges(st) {
      return [
        { icon: "🎧", name: "Pendengar Perdana", desc: "Memutar lagu di NadaKu", ok: st.plays >= 1 || !!state.currentTrack },
        { icon: "🔥", name: "Penjaga Streak", desc: "Aktif mendengarkan harian", ok: st.streak >= 1 },
        { icon: "♥", name: "Kurator Koleksi", desc: "Simpan minimal 1 lagu favorit", ok: st.favs >= 1 },
        { icon: "🎤", name: "Bintang Karaoke", desc: "Jelajahi 8.000+ lirik sinkron", ok: true },
        { icon: "🎨", name: "Kreator DP HD", desc: "Studio Foto Profil IG & WA", ok: true },
        { icon: "🌙", name: "Penikmat Senja", desc: "Dengarkan 5+ menit musik", ok: st.mins >= 5 }
      ];
    }

    // =========================================================================
    // RICH 1080x1080 EDITORIAL PROFILE PHOTO RENDERER (IG / WA / TIKTOK / DISCORD)
    // =========================================================================
    function renderPfpCanvas(canvas, forExport) {
      const W = forExport ? 1080 : 680;
      const H = W;
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      const c = canvas.getContext("2d");
      const s = W / 1080;
      const cx = W / 2;
      const cy = H / 2;

      const grade = PFP_GRADES.find(function (g) { return g.id === _pfpState.grade; }) || PFP_GRADES[0];
      const tpl = _pfpState.template;
      const glowAmt = (_pfpState.ringGlow || 0) / 100;
      const vigAmt = (_pfpState.vignette || 0) / 100;
      const anthem = getAnthemTrack();
      const srcImg = (_photoImg && _photoImg.complete && _photoImg.naturalWidth > 0)
        ? _photoImg
        : ((_anthemImg && _anthemImg.complete && _anthemImg.naturalWidth > 0) ? _anthemImg : null);

      // 1. Rich Atmospheric Base Backdrop (never plain black)
      const bg = c.createLinearGradient(0, 0, W, H);
      if (tpl === "film35") {
        bg.addColorStop(0, "#1c1310");
        bg.addColorStop(0.5, "#0d0b0c");
        bg.addColorStop(1, "#181115");
      } else if (tpl === "magazine") {
        bg.addColorStop(0, "#18181f");
        bg.addColorStop(0.5, "#0d0e14");
        bg.addColorStop(1, "#19131a");
      } else if (tpl === "neon") {
        bg.addColorStop(0, "#1a1033");
        bg.addColorStop(0.5, "#0b0d1a");
        bg.addColorStop(1, "#241122");
      } else {
        bg.addColorStop(0, "#151622");
        bg.addColorStop(0.5, "#0a0b10");
        bg.addColorStop(1, "#17121b");
      }
      c.fillStyle = bg;
      c.fillRect(0, 0, W, H);

      // Ambient multi-point aura glow
      const aura1 = c.createRadialGradient(W * 0.22, H * 0.18, 20 * s, W * 0.22, H * 0.18, 620 * s);
      aura1.addColorStop(0, hexAlpha(grade.c1, 0.34 * glowAmt + 0.08));
      aura1.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = aura1;
      c.fillRect(0, 0, W, H);

      const aura2 = c.createRadialGradient(W * 0.80, H * 0.82, 20 * s, W * 0.80, H * 0.82, 580 * s);
      aura2.addColorStop(0, hexAlpha(grade.c3, 0.28 * glowAmt + 0.06));
      aura2.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = aura2;
      c.fillRect(0, 0, W, H);

      // Helper to draw user's graded & panned photo inside any clip region
      function drawSubjectPhoto(targetR, extraZoom) {
        if (srcImg) {
          c.save();
          if (c.filter !== undefined && grade.filter) c.filter = grade.filter;
          const dim = targetR * 2;
          const baseScale = Math.max(dim / srcImg.naturalWidth, dim / srcImg.naturalHeight) * _pfpState.zoom * (extraZoom || 1);
          c.translate(cx + (_pfpState.panX / 100) * W * 0.55, cy + (_pfpState.panY / 100) * H * 0.55);
          if (_pfpState.rotate) c.rotate((_pfpState.rotate * Math.PI) / 180);
          c.scale(_pfpState.flipX ? -baseScale : baseScale, baseScale);
          c.drawImage(srcImg, -srcImg.naturalWidth / 2, -srcImg.naturalHeight / 2);
          c.restore();

          if (grade.tint) {
            c.fillStyle = grade.tint;
            c.fillRect(0, 0, W, H);
          }
        } else {
          // Luxury editorial monogram fallback when user hasn't uploaded a photo yet
          const mg = c.createRadialGradient(cx, cy - 80 * s, 30 * s, cx, cy, targetR);
          mg.addColorStop(0, "#272a3a");
          mg.addColorStop(1, "#11121a");
          c.fillStyle = mg;
          c.fillRect(0, 0, W, H);
          const init = (_profile.name || "NK").trim().slice(0, 2).toUpperCase();
          c.fillStyle = "#f4f3ef";
          c.font = "900 " + Math.round(280 * s) + "px 'Plus Jakarta Sans', system-ui, sans-serif";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(init, cx, cy - 10 * s);
          c.textBaseline = "alphabetic";
          c.textAlign = "left";
        }
      }

      // 2. TEMPLATE-SPECIFIC RICH COMPOSITION
      if (tpl === "vinyl") {
        // --- 💿 VINYL HALO EDITORIAL ---
        // Soft blurred background echo of photo
        if (srcImg) {
          c.save();
          c.globalAlpha = 0.28;
          if (c.filter !== undefined) c.filter = "blur(" + Math.round(22 * s) + "px) saturate(1.4)";
          const bs = Math.max(W / srcImg.naturalWidth, H / srcImg.naturalHeight) * 1.1;
          c.drawImage(srcImg, cx - (srcImg.naturalWidth * bs) / 2, cy - (srcImg.naturalHeight * bs) / 2, srcImg.naturalWidth * bs, srcImg.naturalHeight * bs);
          c.restore();
        }

        // Realistic 3D Grooved Vinyl Disc slightly offset & framing the portrait
        const discR = 468 * s;
        const vg = c.createRadialGradient(cx, cy, 120 * s, cx, cy, discR);
        vg.addColorStop(0, "#191b22");
        vg.addColorStop(0.55, "#090a0e");
        vg.addColorStop(0.76, "#1f212b");
        vg.addColorStop(0.92, "#0c0d12");
        vg.addColorStop(1, "#2a2d3b");
        c.fillStyle = vg;
        c.beginPath();
        c.arc(cx, cy, discR, 0, Math.PI * 2);
        c.fill();

        // Anisotropic vinyl sheen wedges (makes it look like real glossy vinyl!)
        c.save();
        c.beginPath();
        c.arc(cx, cy, discR, 0, Math.PI * 2);
        c.clip();
        const sheen = c.createLinearGradient(cx - discR, cy - discR, cx + discR, cy + discR);
        sheen.addColorStop(0, "rgba(255,255,255,0)");
        sheen.addColorStop(0.42, "rgba(255,255,255,0)");
        sheen.addColorStop(0.50, "rgba(255,255,255,0.16)");
        sheen.addColorStop(0.58, "rgba(255,255,255,0)");
        sheen.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = sheen;
        c.fillRect(0, 0, W, H);
        c.restore();

        // Concentric fine micro-grooves
        c.strokeStyle = "rgba(255,255,255,0.065)";
        c.lineWidth = 1.6 * s;
        for (let r = 368; r <= 454; r += 8) {
          c.beginPath();
          c.arc(cx, cy, r * s, 0, Math.PI * 2);
          c.stroke();
        }

        // Outer metallic rim + accent glow
        c.save();
        c.shadowColor = hexAlpha(grade.c1, 0.55 * glowAmt);
        c.shadowBlur = 32 * s;
        const rimG = c.createLinearGradient(0, 0, W, H);
        rimG.addColorStop(0, grade.c1);
        rimG.addColorStop(0.5, grade.c2);
        rimG.addColorStop(1, grade.c3);
        c.strokeStyle = rimG;
        c.lineWidth = 7 * s;
        c.beginPath();
        c.arc(cx, cy, discR, 0, Math.PI * 2);
        c.stroke();
        c.restore();

        // Center Portrait Label (large 720px diameter so face is crisp & bold!)
        const portR = 354 * s;
        c.save();
        c.beginPath();
        c.arc(cx, cy, portR, 0, Math.PI * 2);
        c.clip();
        drawSubjectPhoto(portR, 1.0);
        c.restore();

        // Inner glass bevel around portrait
        c.strokeStyle = "rgba(255,255,255,0.45)";
        c.lineWidth = 5 * s;
        c.beginPath();
        c.arc(cx, cy, portR, 0, Math.PI * 2);
        c.stroke();

        // Top curved micro-text along vinyl track
        c.fillStyle = "rgba(244,243,239,0.78)";
        c.font = "700 " + Math.round(22 * s) + "px 'JetBrains Mono', monospace";
        c.textAlign = "center";
        c.fillText("SIDE A • 33⅓ RPM • " + ((_pfpState.headline || _profile.handle || "NADAKU").toUpperCase().slice(0, 18)), cx, 114 * s);
        c.textAlign = "left";

      } else if (tpl === "prism") {
        // --- 🔮 CYBER PRISM CHROME ---
        // Full-bleed portrait with subtle chrome depth
        drawSubjectPhoto(W * 0.52, 1.0);

        // Soft studio edge vignette
        const pv = c.createRadialGradient(cx, cy, 240 * s, cx, cy, 560 * s);
        pv.addColorStop(0, "rgba(0,0,0,0)");
        pv.addColorStop(1, "rgba(6,8,15," + (0.45 + vigAmt * 0.45) + ")");
        c.fillStyle = pv;
        c.fillRect(0, 0, W, H);

        // Outer Liquid Iridescent Holographic Bezel
        c.save();
        c.shadowColor = hexAlpha(grade.c1, 0.7 * glowAmt);
        c.shadowBlur = 44 * s;
        const holo = c.createLinearGradient(80 * s, 80 * s, W - 80 * s, H - 80 * s);
        holo.addColorStop(0, "#ff5533");
        holo.addColorStop(0.25, "#fbbf24");
        holo.addColorStop(0.5, "#34d399");
        holo.addColorStop(0.75, "#38bdf8");
        holo.addColorStop(1, "#c084fc");
        c.strokeStyle = holo;
        c.lineWidth = 18 * s;
        c.beginPath();
        c.arc(cx, cy, 462 * s, 0, Math.PI * 2);
        c.stroke();
        c.restore();

        // Inner fine specular chrome ring + broken tech arcs
        c.strokeStyle = "rgba(255,255,255,0.65)";
        c.lineWidth = 3 * s;
        c.beginPath();
        c.arc(cx, cy, 434 * s, -Math.PI * 0.85, -Math.PI * 0.15);
        c.stroke();

        c.strokeStyle = hexAlpha(grade.c2, 0.85);
        c.lineWidth = 5 * s;
        c.beginPath();
        c.arc(cx, cy, 434 * s, Math.PI * 0.12, Math.PI * 0.36);
        c.stroke();

        // Top specular glass highlight lens flare
        const lens = c.createRadialGradient(cx - 210 * s, cy - 310 * s, 4 * s, cx - 210 * s, cy - 310 * s, 210 * s);
        lens.addColorStop(0, "rgba(255,255,255,0.34)");
        lens.addColorStop(0.5, hexAlpha(grade.c3, 0.16));
        lens.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = lens;
        c.fillRect(0, 0, W, H);

        // Top HUD badge
        const hudTxt = (_pfpState.headline || "HI-RES • 96KHZ").toUpperCase().slice(0, 18);
        c.font = "700 " + Math.round(22 * s) + "px 'JetBrains Mono', monospace";
        const hw = c.measureText(hudTxt).width + 44 * s;
        c.fillStyle = "rgba(10,12,20,0.62)";
        roundRectPath(c, cx - hw / 2, 108 * s, hw, 42 * s, 21 * s);
        c.fill();
        c.strokeStyle = "rgba(255,255,255,0.28)";
        c.lineWidth = 2 * s;
        c.stroke();
        c.fillStyle = "#f4f3ef";
        c.textAlign = "center";
        c.fillText(hudTxt, cx, 136 * s);
        c.textAlign = "left";

      } else if (tpl === "film35") {
        // --- 🎞️ ANALOG 35MM DARKROOM ---
        drawSubjectPhoto(W * 0.52, 1.0);

        // Warm orange/amber 35mm light leak from right edge
        const leak = c.createRadialGradient(W * 0.92, H * 0.32, 20 * s, W * 0.88, H * 0.38, 560 * s);
        leak.addColorStop(0, "rgba(255,94,58," + (0.42 * glowAmt) + ")");
        leak.addColorStop(0.45, "rgba(251,191,36," + (0.20 * glowAmt) + ")");
        leak.addColorStop(1, "rgba(0,0,0,0)");
        c.fillStyle = leak;
        c.fillRect(0, 0, W, H);

        // Deep cinematic darkroom vignette
        const fv = c.createRadialGradient(cx, cy, 220 * s, cx, cy, 550 * s);
        fv.addColorStop(0, "rgba(0,0,0,0)");
        fv.addColorStop(1, "rgba(10,7,6," + (0.50 + vigAmt * 0.42) + ")");
        c.fillStyle = fv;
        c.fillRect(0, 0, W, H);

        // Fine double viewfinder hairline circle + reticle ticks
        c.strokeStyle = "rgba(255,244,224,0.34)";
        c.lineWidth = 2.5 * s;
        c.beginPath();
        c.arc(cx, cy, 444 * s, 0, Math.PI * 2);
        c.stroke();

        // Subtle camera corner brackets inside safe circle
        c.strokeStyle = "rgba(255,235,205,0.65)";
        c.lineWidth = 4 * s;
        const br = 285 * s, bl = 38 * s;
        const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
        corners.forEach(function (co) {
          const bx = cx + co[0] * br, by = cy + co[1] * br;
          c.beginPath();
          c.moveTo(bx - co[0] * bl, by);
          c.lineTo(bx, by);
          c.lineTo(bx, by - co[1] * bl);
          c.stroke();
        });

        // Vintage amber LED timestamp at top inside safe circle
        c.fillStyle = "#ff6b35";
        c.beginPath();
        c.arc(cx - 118 * s, 134 * s, 8 * s, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "#fde68a";
        c.font = "700 " + Math.round(24 * s) + "px 'JetBrains Mono', monospace";
        c.fillText((_pfpState.headline || "KODAK 400 • 01").toUpperCase().slice(0, 16), cx - 98 * s, 142 * s);

      } else if (tpl === "aura") {
        // --- ✨ AURA MESH GLASS ---
        // Vivid diffused aura ring around slightly inset glass portrait
        const ag = c.createRadialGradient(cx, cy, 310 * s, cx, cy, 520 * s);
        ag.addColorStop(0, hexAlpha(grade.c1, 0.85 * glowAmt + 0.15));
        ag.addColorStop(0.5, hexAlpha(grade.c3, 0.55 * glowAmt + 0.1));
        ag.addColorStop(1, "rgba(10,11,16,0.95)");
        c.fillStyle = ag;
        c.fillRect(0, 0, W, H);

        // Frosted glass outer ring
        const pR = 420 * s;
        c.save();
        c.beginPath();
        c.arc(cx, cy, pR, 0, Math.PI * 2);
        c.clip();
        drawSubjectPhoto(pR, 1.0);
        // Specular top-left glass arc sheen
        const sheenA = c.createLinearGradient(cx - pR, cy - pR, cx, cy);
        sheenA.addColorStop(0, "rgba(255,255,255,0.22)");
        sheenA.addColorStop(0.45, "rgba(255,255,255,0)");
        c.fillStyle = sheenA;
        c.fillRect(0, 0, W, H);
        c.restore();

        // Crisp double glass border
        c.strokeStyle = "rgba(255,255,255,0.68)";
        c.lineWidth = 6 * s;
        c.beginPath();
        c.arc(cx, cy, pR, 0, Math.PI * 2);
        c.stroke();

        c.strokeStyle = hexAlpha(grade.c2, 0.72 * glowAmt + 0.15);
        c.lineWidth = 3 * s;
        c.beginPath();
        c.arc(cx, cy, 456 * s, 0, Math.PI * 2);
        c.stroke();

        // Floating Mini Equalizer Waveform above bottom pill
        const eqHeights = [18, 36, 52, 28, 62, 40, 24, 48, 32, 18];
        const eqW = 8 * s, eqGap = 8 * s;
        const totalEqW = eqHeights.length * (eqW + eqGap) - eqGap;
        const eqStartX = cx - totalEqW / 2;
        const eqBaseY = _pfpState.showSongPill ? 806 * s : 885 * s;
        eqHeights.forEach(function (eh, idx) {
          c.fillStyle = idx % 2 === 0 ? grade.c1 : "#ffffff";
          roundRectPath(c, eqStartX + idx * (eqW + eqGap), eqBaseY - eh * s, eqW, eh * s, 4 * s);
          c.fill();
        });

      } else if (tpl === "magazine") {
        // --- 🖤 EDITORIAL MAGAZINE COVER ---
        drawSubjectPhoto(W * 0.52, 1.0);

        // Editorial top-to-bottom dramatic studio lighting gradient
        const mgGrad = c.createLinearGradient(0, 0, 0, H);
        mgGrad.addColorStop(0, "rgba(8,9,14," + (0.62 + vigAmt * 0.25) + ")");
        mgGrad.addColorStop(0.32, "rgba(8,9,14,0.06)");
        mgGrad.addColorStop(0.68, "rgba(8,9,14,0.10)");
        mgGrad.addColorStop(1, "rgba(8,9,14," + (0.76 + vigAmt * 0.20) + ")");
        c.fillStyle = mgGrad;
        c.fillRect(0, 0, W, H);

        // Bold high-fashion masthead wordmark across upper arc
        const mast = (_pfpState.headline || (_profile.name || "NADAKU").split(" ")[0] || "NADAKU").toUpperCase().slice(0, 10);
        c.save();
        c.fillStyle = "rgba(244,243,239,0.92)";
        c.font = "900 " + Math.round(112 * s) + "px 'Plus Jakarta Sans', Georgia, serif";
        c.textAlign = "center";
        c.shadowColor = "rgba(0,0,0,0.55)";
        c.shadowBlur = 18 * s;
        c.fillText(mast, cx, 232 * s);
        c.restore();

        // Thin gold/accent editorial hairline circle
        c.strokeStyle = hexAlpha(grade.c1, 0.88);
        c.lineWidth = 4 * s;
        c.beginPath();
        c.arc(cx, cy, 456 * s, 0, Math.PI * 2);
        c.stroke();

        // Issue metadata caption
        c.fillStyle = grade.c2;
        c.font = "700 " + Math.round(21 * s) + "px 'JetBrains Mono', monospace";
        c.textAlign = "center";
        c.fillText("EDITION 2026  •  " + (_profile.handle || "@nadaku_studio").toUpperCase().slice(0, 18), cx, 128 * s);
        c.textAlign = "left";

      } else {
        // --- 🌙 NEON RIPPLE DUSK ---
        // Concentric glowing sound-ripple rings behind inset portrait
        for (let ri = 4; ri >= 1; ri--) {
          const rr = (370 + ri * 28) * s;
          c.strokeStyle = hexAlpha(ri % 2 === 0 ? grade.c1 : grade.c3, (0.48 - ri * 0.08) * glowAmt + 0.10);
          c.lineWidth = (ri === 1 ? 8 : 3.5) * s;
          c.beginPath();
          c.arc(cx, cy, rr, 0, Math.PI * 2);
          c.stroke();
        }

        const nR = 374 * s;
        c.save();
        c.beginPath();
        c.arc(cx, cy, nR, 0, Math.PI * 2);
        c.clip();
        drawSubjectPhoto(nR, 1.0);
        // Subtle sunset duotone rim inside portrait
        const du = c.createLinearGradient(0, cy - nR, 0, cy + nR);
        du.addColorStop(0, hexAlpha(grade.c3, 0.16));
        du.addColorStop(0.55, "rgba(0,0,0,0)");
        du.addColorStop(1, hexAlpha(grade.c1, 0.34));
        c.fillStyle = du;
        c.fillRect(0, 0, W, H);
        c.restore();

        c.save();
        c.shadowColor = hexAlpha(grade.c1, 0.78 * glowAmt);
        c.shadowBlur = 30 * s;
        const nr = c.createLinearGradient(cx - nR, cy - nR, cx + nR, cy + nR);
        nr.addColorStop(0, grade.c3);
        nr.addColorStop(0.5, grade.c1);
        nr.addColorStop(1, grade.c2);
        c.strokeStyle = nr;
        c.lineWidth = 9 * s;
        c.beginPath();
        c.arc(cx, cy, nR, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }

      // 3. Optional Subtle Vignette for non-inset templates
      if (vigAmt > 0.05 && (tpl === "vinyl" || tpl === "aura" || tpl === "neon")) {
        const vv = c.createRadialGradient(cx, cy, 280 * s, cx, cy, 560 * s);
        vv.addColorStop(0, "rgba(0,0,0,0)");
        vv.addColorStop(1, "rgba(5,6,10," + (vigAmt * 0.55) + ")");
        c.fillStyle = vv;
        c.fillRect(0, 0, W, H);
      }

      // 4. Optional Tactile Studio Film Grain & 4-Point Sparkle Glints
      if (_pfpState.showSparkles) {
        c.save();
        c.globalAlpha = tpl === "film35" ? 0.55 : 0.28;
        const pat = c.createPattern(getGrainCanvas(), "repeat");
        if (pat) { c.fillStyle = pat; c.fillRect(0, 0, W, H); }
        c.restore();

        drawSparkle(c, 224 * s, 212 * s, 28 * s, grade.c2);
        drawSparkle(c, 858 * s, 274 * s, 22 * s, grade.c1);
        drawSparkle(c, 198 * s, 774 * s, 18 * s, grade.c3);
        drawSparkle(c, 868 * s, 760 * s, 24 * s, grade.c2);
      }

      // 5. Optional Floating Frosted Glass Music Badge (safely inside IG/WA circle crop!)
      if (_pfpState.showSongPill && anthem) {
        const pillW = 520 * s;
        const pillH = 74 * s;
        const px = cx - pillW / 2;
        const py = 836 * s;

        c.save();
        c.shadowColor = "rgba(0,0,0,0.55)";
        c.shadowBlur = 24 * s;
        c.fillStyle = "rgba(13,14,22,0.78)";
        roundRectPath(c, px, py, pillW, pillH, pillH / 2);
        c.fill();
        c.restore();

        c.strokeStyle = "rgba(255,255,255,0.24)";
        c.lineWidth = 2.5 * s;
        roundRectPath(c, px, py, pillW, pillH, pillH / 2);
        c.stroke();

        // Mini album thumbnail inside pill
        const thumbS = 50 * s;
        const tx = px + 14 * s;
        const ty = py + (pillH - thumbS) / 2;
        if (_anthemImg && _anthemImg.complete && _anthemImg.naturalWidth > 0) {
          c.save();
          c.beginPath();
          c.arc(tx + thumbS / 2, ty + thumbS / 2, thumbS / 2, 0, Math.PI * 2);
          c.clip();
          c.drawImage(_anthemImg, tx, ty, thumbS, thumbS);
          c.restore();
        } else {
          c.fillStyle = grade.c1;
          c.beginPath();
          c.arc(tx + thumbS / 2, ty + thumbS / 2, thumbS / 2, 0, Math.PI * 2);
          c.fill();
        }

        // Song title & artist
        c.fillStyle = "#f4f3ef";
        c.font = "700 " + Math.round(24 * s) + "px 'Plus Jakarta Sans', system-ui, sans-serif";
        c.fillText(String(anthem.title || "").slice(0, 22), tx + thumbS + 16 * s, py + 34 * s);
        c.fillStyle = "rgba(220,222,232,0.78)";
        c.font = "500 " + Math.round(19 * s) + "px 'Plus Jakarta Sans', system-ui, sans-serif";
        c.fillText("♫ " + String(anthem.artist || "").slice(0, 24), tx + thumbS + 16 * s, py + 58 * s);

        // Live 3-bar accent wave on right of pill
        const wx = px + pillW - 48 * s;
        const barH = [16, 28, 20];
        barH.forEach(function (bh, bi) {
          c.fillStyle = grade.c1;
          roundRectPath(c, wx + bi * 10 * s, py + (pillH - bh * s) / 2, 5.5 * s, bh * s, 3 * s);
          c.fill();
        });
      }

      // 6. IG / WA Circular Crop Safe-Zone Preview Overlay (PREVIEW ONLY — NEVER ON EXPORT!)
      if (!forExport && _pfpState.showCircleGuide) {
        c.save();
        c.fillStyle = "rgba(5,6,10,0.52)";
        c.beginPath();
        c.rect(0, 0, W, H);
        c.arc(cx, cy, W * 0.485, 0, Math.PI * 2, true);
        c.fill();

        c.setLineDash([10 * s, 8 * s]);
        c.strokeStyle = "rgba(255,255,255,0.72)";
        c.lineWidth = 3 * s;
        c.beginPath();
        c.arc(cx, cy, W * 0.485, 0, Math.PI * 2);
        c.stroke();
        c.restore();
      }
    }

    function exportPfpPng() {
      const off = document.createElement("canvas");
      renderPfpCanvas(off, true);
      try {
        const a = document.createElement("a");
        a.download = "nadaku-dp-studio-" + _pfpState.template + "-1080x1080.png";
        a.href = off.toDataURL("image/png");
        document.body.appendChild(a);
        a.click();
        a.remove();
        showToast("Foto Profil HD (1080×1080) siap dipakai di IG, WA, TikTok & Discord!");
      } catch (e) {
        showToast("Gagal mengekspor foto profil");
      }
    }

    function exportIdentityCardPng() {
      const st = getStats();
      const anthem = getAnthemTrack();
      const badges = getBadges(st);
      const W = 1080, H = 1350;
      const cvs = document.createElement("canvas");
      cvs.width = W; cvs.height = H;
      const c = cvs.getContext("2d");

      const bgGrad = c.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, "#1d1520");
      bgGrad.addColorStop(0.5, "#0e0f15");
      bgGrad.addColorStop(1, "#090a0f");
      c.fillStyle = bgGrad;
      c.fillRect(0, 0, W, H);

      const accent = _profile.ringColor || "#ff5533";
      const glow = c.createRadialGradient(W * 0.25, H * 0.16, 20, W * 0.25, H * 0.16, 480);
      glow.addColorStop(0, hexAlpha(accent, 0.26));
      glow.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = glow;
      c.fillRect(0, 0, W, H);

      c.fillStyle = "rgba(22,24,34,0.88)";
      roundRectPath(c, 66, 70, W - 132, H - 140, 52);
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.16)";
      c.lineWidth = 3;
      c.stroke();

      c.fillStyle = accent;
      c.font = "700 26px 'JetBrains Mono', monospace";
      c.fillText("NADAKU PROFIL STUDIO • " + timeGreeting().toUpperCase(), 124, 152);

      // Embed rendered 1:1 PFP inside the identity card avatar!
      const miniPfp = document.createElement("canvas");
      renderPfpCanvas(miniPfp, true);
      c.save();
      c.beginPath();
      c.arc(216, 290, 94, 0, Math.PI * 2);
      c.clip();
      c.drawImage(miniPfp, 122, 196, 188, 188);
      c.restore();

      c.fillStyle = "#f4f3ef";
      c.font = "800 50px 'Plus Jakarta Sans', system-ui, sans-serif";
      c.fillText(String(_profile.name || "Pendengar NadaKu").slice(0, 20), 344, 278);
      c.fillStyle = accent;
      c.font = "600 30px 'JetBrains Mono', monospace";
      c.fillText(String(_profile.handle || "@nadaku_studio").slice(0, 24), 344, 328);

      c.fillStyle = "#c4c6d2";
      c.font = "400 28px 'Plus Jakarta Sans', system-ui, sans-serif";
      c.fillText(String(_profile.bio || "").slice(0, 48), 124, 444);

      const statCards = [
        { k: "STREAK", v: st.streak + " Hari" },
        { k: "DIPUTAR", v: st.plays + " Lagu" },
        { k: "FAVORIT", v: st.favs + " Lagu" }
      ];
      const bw = (W - 248 - 40) / 3;
      statCards.forEach(function (sc, i) {
        const bx = 124 + i * (bw + 20);
        c.fillStyle = "#20222e";
        roundRectPath(c, bx, 492, bw, 130, 26);
        c.fill();
        c.fillStyle = "#9c9ca8";
        c.font = "600 21px 'JetBrains Mono', monospace";
        c.fillText(sc.k, bx + 24, 536);
        c.fillStyle = i === 2 ? accent : "#f4f3ef";
        c.font = "800 36px 'Plus Jakarta Sans', system-ui, sans-serif";
        c.fillText(sc.v, bx + 24, 594);
      });

      if (anthem) {
        c.fillStyle = "#1d1f2b";
        roundRectPath(c, 124, 666, W - 248, 210, 32);
        c.fill();
        c.fillStyle = accent;
        c.font = "700 22px 'JetBrains Mono', monospace";
        c.fillText("♫ LAGU KEBANGSAAN PROFIL", 160, 722);
        c.fillStyle = "#f4f3ef";
        c.font = "800 40px 'Plus Jakarta Sans', system-ui, sans-serif";
        c.fillText(String(anthem.title || "").slice(0, 28), 160, 782);
        c.fillStyle = "#a4a6b6";
        c.font = "500 28px 'Plus Jakarta Sans', system-ui, sans-serif";
        c.fillText(String(anthem.artist || "").slice(0, 32), 160, 828);
      }

      const unlocked = badges.filter(function (b) { return b.ok; }).slice(0, 4);
      const bbw = (W - 248 - 36) / 2;
      unlocked.forEach(function (b, i) {
        const bx = 124 + (i % 2) * (bbw + 36);
        const by = 948 + Math.floor(i / 2) * 86;
        c.fillStyle = "rgba(255,85,51,0.16)";
        roundRectPath(c, bx, by, bbw, 68, 22);
        c.fill();
        c.fillStyle = "#f4f3ef";
        c.font = "700 28px 'Plus Jakarta Sans', system-ui, sans-serif";
        c.fillText(b.icon + " " + b.name, bx + 24, by + 44);
      });

      c.fillStyle = "#8e909e";
      c.font = "500 22px 'JetBrains Mono', monospace";
      c.fillText("nadakufy.my.id • Profil Studio HD", 124, H - 110);

      const a = document.createElement("a");
      a.download = "nadaku-kartu-profil.png";
      a.href = cvs.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Kartu Profil HD (1080×1350) berhasil diunduh");
    }

    function hexAlpha(hex, alpha) {
      const h = String(hex || "#ff5533").replace("#", "");
      const r = parseInt(h.slice(0, 2), 16) || 255;
      const g = parseInt(h.slice(2, 4), 16) || 85;
      const b = parseInt(h.slice(4, 6), 16) || 51;
      return "rgba(" + r + "," + g + "," + b + "," + Math.max(0, Math.min(1, alpha)).toFixed(3) + ")";
    }

    function ensureModal() {
      injectProfileStudioCSS();
      let modal = document.getElementById("nkProfileStudioModal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "nkProfileStudioModal";
        modal.className = "nk-modal-backdrop hidden";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "Profil Studio NadaKu");
        modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
        document.body.appendChild(modal);
      }
      return modal;
    }

    function redrawPfpLive() {
      const cvs = document.getElementById("psPfpCanvas");
      if (cvs) renderPfpCanvas(cvs, false);
    }

    function render() {
      const modal = ensureModal();
      const st = getStats();
      const anthem = getAnthemTrack();
      const badges = getBadges(st);
      const rings = [
        { k: "default", col: "#ff5533", label: "Sunset" },
        { k: "gold", col: "#eab308", label: "Gold Vinyl" },
        { k: "violet", col: "#1db954", label: "Emerald" },
        { k: "cyan", col: "#3b82f6", label: "Ocean Blue" }
      ];

      const anthemQuery = (modal.dataset.anthemQ || "").trim().toLowerCase();
      const filteredTracks = anthemQuery
        ? state.tracks.filter(function (t) {
            return (t.title || "").toLowerCase().indexOf(anthemQuery) >= 0 ||
                   (t.artist || "").toLowerCase().indexOf(anthemQuery) >= 0;
          }).slice(0, 100)
        : state.tracks.slice(0, 100);
      if (anthem && !filteredTracks.some(function (t) { return t.id === anthem.id; })) {
        filteredTracks.unshift(anthem);
      }
      const trackOpts = filteredTracks.map(function (t) {
        return '<option value="' + esc(t.id) + '" ' + (anthem && anthem.id === t.id ? "selected" : "") + '>' + esc(t.title + " — " + t.artist) + '</option>';
      }).join("");

      const tplBtns = PFP_TEMPLATES.map(function (t) {
        return '<button type="button" data-pfp-tpl="' + t.id + '" class="nk-pfp-chip ' + (_pfpState.template === t.id ? "active" : "") + '">' + t.label + '</button>';
      }).join("");

      const gradeBtns = PFP_GRADES.map(function (g) {
        return '<button type="button" data-pfp-grade="' + g.id + '" class="nk-pfp-chip ' + (_pfpState.grade === g.id ? "active" : "") + '">' + g.label + '</button>';
      }).join("");

      const pfpBody =
        '<div class="nk-prof-grid">' +
          '<div class="nk-prof-card space-y-3 flex flex-col items-center">' +
            '<div class="text-[11px] text-[#a4a6b6] text-center">👆 Geser foto langsung di kanvas • Cek area lingkaran IG / WA</div>' +
            '<div id="psPfpStage" class="nk-pfp-stage"><canvas id="psPfpCanvas" width="680" height="680"></canvas></div>' +
            '<div class="w-full flex flex-wrap gap-1.5">' +
              '<label class="flex-1 text-center aurora-btn px-3 py-2 rounded-xl text-xs cursor-pointer">📷 Upload Foto Sendiri<input id="psAvatarIn" type="file" accept="image/*" class="hidden" /></label>' +
              '<button id="psGuideToggle" type="button" class="nk-pfp-chip ' + (_pfpState.showCircleGuide ? "active" : "") + '">⭕ Crop IG/WA</button>' +
              (_profile.avatarDataUrl ? '<button id="psClearPhotoBtn" type="button" class="nk-pfp-chip">Hapus</button>' : '') +
            '</div>' +
            '<button id="psExportPfpBtn" type="button" class="w-full aurora-btn py-2.5 rounded-xl text-xs font-bold">💾 Unduh Foto Profil HD (1080×1080 PNG)</button>' +
            '<p class="text-[10px] text-[#8e909e] text-center">Ekspor bersih tanpa garis bantu • Siap untuk Instagram, WhatsApp, TikTok &amp; Discord</p>' +
          '</div>' +
          '<div class="space-y-3">' +
            '<div class="nk-prof-card space-y-2.5">' +
              '<div class="text-xs font-bold text-[#f4f3ef]">1. Pilih Gaya Desain Eksklusif (6 Template)</div>' +
              '<div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5">' + tplBtns + '</div>' +
              '<div class="text-xs font-bold text-[#f4f3ef] pt-1">2. Filter &amp; Color Grade Studio</div>' +
              '<div class="flex flex-wrap gap-1.5">' + gradeBtns + '</div>' +
            '</div>' +
            '<div class="nk-prof-card space-y-2">' +
              '<div class="flex items-center justify-between"><span class="text-xs font-bold text-[#f4f3ef]">3. Atur Foto, Cahaya &amp; Detail</span><button id="psResetPfpBtn" type="button" class="text-[10.5px] text-[#a4a6b6] hover:text-white">↺ Reset Posisi</button></div>' +
              '<div class="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-[#b5b5c0]">' +
                '<label>Zoom <span id="psZoomV" class="font-mono-code text-white">' + Math.round(_pfpState.zoom * 100) + '%</span><input id="psZoomIn" type="range" min="80" max="240" value="' + Math.round(_pfpState.zoom * 100) + '" class="nk-pfp-slider" /></label>' +
                '<label>Putar <span id="psRotV" class="font-mono-code text-white">' + _pfpState.rotate + '°</span><input id="psRotIn" type="range" min="-45" max="45" value="' + _pfpState.rotate + '" class="nk-pfp-slider" /></label>' +
                '<label>Kilau &amp; Glow <span id="psGlowV" class="font-mono-code text-white">' + _pfpState.ringGlow + '%</span><input id="psGlowIn" type="range" min="0" max="100" value="' + _pfpState.ringGlow + '" class="nk-pfp-slider" /></label>' +
                '<label>Vinyet Gelap <span id="psVigV" class="font-mono-code text-white">' + _pfpState.vignette + '%</span><input id="psVigIn" type="range" min="0" max="80" value="' + _pfpState.vignette + '" class="nk-pfp-slider" /></label>' +
              '</div>' +
              '<div class="flex flex-wrap gap-1.5 pt-1">' +
                '<button id="psFlipBtn" type="button" class="nk-pfp-chip ' + (_pfpState.flipX ? "active" : "") + '">⇄ Cermin Foto</button>' +
                '<button id="psSongPillBtn" type="button" class="nk-pfp-chip ' + (_pfpState.showSongPill ? "active" : "") + '">♫ Badge Lagu: ' + (_pfpState.showSongPill ? "ON" : "OFF") + '</button>' +
                '<button id="psSparkleBtn" type="button" class="nk-pfp-chip ' + (_pfpState.showSparkles ? "active" : "") + '">✦ Grain &amp; Kilau: ' + (_pfpState.showSparkles ? "ON" : "OFF") + '</button>' +
              '</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">' +
                '<div><label class="text-[10px] text-[#9c9ca8] block mb-1">Teks Editorial / Tag (Opsional)</label><input id="psHeadlineIn" type="text" maxlength="18" placeholder="mis. VIBES / @nama" value="' + esc(_pfpState.headline) + '" class="nk-prof-input" /></div>' +
                '<div><label class="text-[10px] text-[#9c9ca8] block mb-1">Lagu di Badge Foto Profil</label><select id="psAnthemSelPfp" class="nk-prof-input">' + trackOpts + '</select></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      const badgeHtml = badges.map(function (b) {
        return '<div class="nk-badge-pill ' + (b.ok ? "unlocked" : "") + '">' +
          '<span style="font-size:16px">' + b.icon + '</span>' +
          '<div style="min-width:0"><div style="font-weight:700;color:#f4f3ef">' + esc(b.name) + '</div><div style="font-size:10px;color:#a4a6b6">' + esc(b.desc) + '</div></div>' +
        '</div>';
      }).join("");

      const themeBtns = rings.map(function (r) {
        const on = (_profile.theme || "default") === r.k;
        return '<button type="button" data-ps-theme="' + r.k + '" data-ps-col="' + r.col + '" class="px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition-all" style="background:' + (on ? r.col : "rgba(255,255,255,0.06)") + ';color:' + (on ? "#0a0b0e" : "#f4f3ef") + ';border-color:' + (on ? r.col : "rgba(255,255,255,0.16)") + '">' + r.label + '</button>';
      }).join("");

      const avatarThumb = _profile.avatarDataUrl
        ? '<img src="' + esc(_profile.avatarDataUrl) + '" alt="Avatar Profil" width="68" height="68" style="width:68px;height:68px;border-radius:999px;object-fit:cover;border:3px solid ' + esc(_profile.ringColor || "#ff5533") + '" />'
        : '<div style="width:68px;height:68px;border-radius:999px;background:#1d1f2a;border:3px solid ' + esc(_profile.ringColor || "#ff5533") + ';display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;color:#f4f3ef">' + esc((_profile.name || "NK").slice(0, 2).toUpperCase()) + '</div>';

      const identityBody =
        '<div class="nk-prof-grid">' +
          '<div class="nk-prof-card space-y-3">' +
            '<div class="flex items-center gap-3">' +
              avatarThumb +
              '<div class="min-w-0 flex-1">' +
                '<div class="text-base font-bold text-[#f4f3ef] truncate">' + esc(_profile.name) + '</div>' +
                '<div class="text-xs font-mono-code accent-text truncate">' + esc(_profile.handle) + '</div>' +
              '</div>' +
            '</div>' +
            '<p class="text-xs text-[#b5b5c0] leading-relaxed">' + esc(_profile.bio) + '</p>' +
            '<div class="grid grid-cols-3 gap-2 text-center">' +
              '<div class="p-2 rounded-xl bg-black/30 border border-white/10"><div class="text-sm font-bold text-[#f4f3ef]">' + st.streak + 'h</div><div class="text-[9.5px] font-mono-code text-[#9c9ca8]">STREAK</div></div>' +
              '<div class="p-2 rounded-xl bg-black/30 border border-white/10"><div class="text-sm font-bold text-[#f4f3ef]">' + st.plays + '</div><div class="text-[9.5px] font-mono-code text-[#9c9ca8]">DIPUTAR</div></div>' +
              '<div class="p-2 rounded-xl bg-black/30 border border-white/10"><div class="text-sm font-bold accent-text">' + st.favs + '</div><div class="text-[9.5px] font-mono-code text-[#9c9ca8]">FAVORIT</div></div>' +
            '</div>' +
            '<div class="p-3 rounded-xl bg-black/30 border border-white/10 space-y-2">' +
              '<div class="text-[10px] font-mono-code accent-text">♫ LAGU KEBANGSAAN PROFIL</div>' +
              '<div class="flex items-center gap-2.5">' +
                '<img src="' + esc((anthem && anthem.cover) || COVER_NAKANODE) + '" alt="Anthem" width="40" height="40" class="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0" />' +
                '<div class="min-w-0 flex-1"><div class="text-xs font-bold text-[#f4f3ef] truncate">' + esc(anthem ? anthem.title : "Belum dipilih") + '</div><div class="text-[10.5px] text-[#9c9ca8] truncate">' + esc(anthem ? anthem.artist : "-") + '</div></div>' +
                '<button id="psPlayAnthemBtn" type="button" class="aurora-btn px-2.5 py-1 rounded-full text-[11px] shrink-0">▶ Putar</button>' +
              '</div>' +
            '</div>' +
            '<button id="psExportCardBtn" type="button" class="w-full aurora-btn py-2 rounded-xl text-xs font-bold">💾 Unduh Kartu Profil (1080×1350)</button>' +
            '<div class="flex flex-wrap gap-1.5">' +
              '<button id="psBackupBtn" type="button" class="flex-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-[11px] text-[#f4f3ef]">⬇ Cadangkan JSON</button>' +
              '<label class="flex-1 text-center px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/15 text-[11px] text-[#f4f3ef] cursor-pointer">⬆ Pulihkan<input id="psRestoreIn" type="file" accept="application/json" class="hidden" /></label>' +
            '</div>' +
          '</div>' +
          '<div class="space-y-3">' +
            '<div class="nk-prof-card space-y-2.5">' +
              '<div class="text-xs font-bold text-[#f4f3ef]">Identitas, Anthem &amp; Tema Warna Aplikasi</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' +
                '<div><label class="text-[10px] text-[#9c9ca8] block mb-1">Nama Tampilan</label><input id="psNameIn" type="text" maxlength="28" value="' + esc(_profile.name) + '" class="nk-prof-input" /></div>' +
                '<div><label class="text-[10px] text-[#9c9ca8] block mb-1">Handle / Username</label><input id="psHandleIn" type="text" maxlength="26" value="' + esc(_profile.handle) + '" class="nk-prof-input" /></div>' +
              '</div>' +
              '<div><label class="text-[10px] text-[#9c9ca8] block mb-1">Bio / Status Suasana</label><input id="psBioIn" type="text" maxlength="90" value="' + esc(_profile.bio) + '" class="nk-prof-input" /></div>' +
              '<div><label class="text-[10px] text-[#9c9ca8] block mb-1">Cari Lagu Kebangsaan Profil (' + state.tracks.length + ' lagu)</label>' +
                '<input id="psAnthemSearch" type="text" placeholder="Ketik judul lagu atau artis..." value="' + esc(modal.dataset.anthemQ || "") + '" class="nk-prof-input mb-1.5" />' +
                '<select id="psAnthemSel" class="nk-prof-input">' + trackOpts + '</select></div>' +
              '<div><div class="text-[10px] text-[#9c9ca8] mb-1.5">Tema Warna Aksen Studio</div><div class="flex flex-wrap gap-1.5">' + themeBtns + '</div></div>' +
            '</div>' +
            '<div class="nk-prof-card space-y-2">' +
              '<div class="text-xs font-bold text-[#f4f3ef]">Lencana Pencapaian Studio (' + badges.filter(function (b) { return b.ok; }).length + '/' + badges.length + ')</div>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">' + badgeHtml + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      modal.innerHTML =
        '<div class="nk-prof-modal space-y-3.5">' +
          '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">' +
            '<div><p class="font-mono-code text-[10px] uppercase tracking-wider accent-text">PROFIL STUDIO • ' + timeGreeting().toUpperCase() + '</p><h3 class="text-base sm:text-lg font-bold text-[#f4f3ef]">Studio Foto Profil (DP IG/WA) &amp; Identitas</h3></div>' +
            '<div class="flex items-center gap-2">' +
              '<button id="psDailyMixBtn" type="button" class="px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-[#f4f3ef]">✨ Mix Harian</button>' +
              '<button id="psCloseBtn" type="button" class="px-3 py-1.5 rounded-full bg-white/10 text-xs text-[#f4f3ef]">Tutup ✕</button>' +
            '</div>' +
          '</div>' +
          '<div class="flex gap-2">' +
            '<button id="psTabPfp" type="button" class="flex-1 py-2 rounded-xl text-xs font-bold ' + (_activeTab === "pfp" ? "aurora-btn" : "bg-white/5 border border-white/10 text-[#b5b5c0]") + '">🎨 Studio Foto Profil (DP IG / WA 1:1)</button>' +
            '<button id="psTabId" type="button" class="flex-1 py-2 rounded-xl text-xs font-bold ' + (_activeTab === "identity" ? "aurora-btn" : "bg-white/5 border border-white/10 text-[#b5b5c0]") + '">👤 Identitas, Tema &amp; Lencana</button>' +
          '</div>' +
          (_activeTab === "pfp" ? pfpBody : identityBody) +
        '</div>';

      // Common bindings
      document.getElementById("psCloseBtn").onclick = close;
      document.getElementById("psTabPfp").onclick = function () { _activeTab = "pfp"; render(); };
      document.getElementById("psTabId").onclick = function () { _activeTab = "identity"; render(); };
      document.getElementById("psDailyMixBtn").onclick = function () {
        if (!state.tracks || !state.tracks.length) return;
        const seed = (new Date().getDate() * 31 + new Date().getHours()) % state.tracks.length;
        const pick = state.tracks[seed] || state.tracks[0];
        if (pick && ctx.playTrackById) {
          ctx.playTrackById(pick.id);
          showToast("✨ Mix " + timeGreeting() + ": " + pick.title + " — " + pick.artist);
        }
      };

      if (_activeTab === "pfp") {
        ensureImagesLoaded(redrawPfpLive);
        redrawPfpLive();

        // Direct pointer drag to pan photo smoothly inside 1:1 frame!
        const stage = document.getElementById("psPfpStage");
        if (stage) {
          let dragOn = false, sx = 0, sy = 0, bx = 0, by = 0;
          stage.onpointerdown = function (e) {
            dragOn = true; sx = e.clientX; sy = e.clientY;
            bx = _pfpState.panX; by = _pfpState.panY;
            try { stage.setPointerCapture(e.pointerId); } catch (err) {}
          };
          stage.onpointermove = function (e) {
            if (!dragOn) return;
            const rect = stage.getBoundingClientRect();
            _pfpState.panX = Math.max(-70, Math.min(70, Math.round(bx + ((e.clientX - sx) / rect.width) * 140)));
            _pfpState.panY = Math.max(-70, Math.min(70, Math.round(by + ((e.clientY - sy) / rect.height) * 140)));
            redrawPfpLive();
          };
          stage.onpointerup = stage.onpointercancel = function () { dragOn = false; };
        }

        document.getElementById("psAvatarIn").onchange = function (e) {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = function () {
            _profile.avatarDataUrl = String(reader.result || "");
            _pfpState.panX = 0; _pfpState.panY = 0; _pfpState.zoom = 1.08;
            saveProfile(_profile);
            ensureImagesLoaded(redrawPfpLive);
            render();
            showToast("Foto berhasil dimuat ke Studio Foto Profil!");
          };
          reader.readAsDataURL(f);
        };
        const clrBtn = document.getElementById("psClearPhotoBtn");
        if (clrBtn) clrBtn.onclick = function () {
          _profile.avatarDataUrl = "";
          _photoImg = null; _photoSrcLoaded = "";
          saveProfile(_profile);
          render();
        };
        document.getElementById("psExportPfpBtn").onclick = exportPfpPng;
        document.getElementById("psGuideToggle").onclick = function () {
          _pfpState.showCircleGuide = !_pfpState.showCircleGuide;
          render();
        };
        document.getElementById("psFlipBtn").onclick = function () {
          _pfpState.flipX = !_pfpState.flipX;
          render();
        };
        document.getElementById("psSongPillBtn").onclick = function () {
          _pfpState.showSongPill = !_pfpState.showSongPill;
          render();
        };
        document.getElementById("psSparkleBtn").onclick = function () {
          _pfpState.showSparkles = !_pfpState.showSparkles;
          render();
        };
        document.getElementById("psResetPfpBtn").onclick = function () {
          _pfpState.zoom = 1.08; _pfpState.panX = 0; _pfpState.panY = 0;
          _pfpState.rotate = 0; _pfpState.flipX = false;
          render();
        };
        document.getElementById("psZoomIn").oninput = function () {
          _pfpState.zoom = parseInt(this.value, 10) / 100;
          document.getElementById("psZoomV").textContent = this.value + "%";
          redrawPfpLive();
        };
        document.getElementById("psRotIn").oninput = function () {
          _pfpState.rotate = parseInt(this.value, 10);
          document.getElementById("psRotV").textContent = this.value + "°";
          redrawPfpLive();
        };
        document.getElementById("psGlowIn").oninput = function () {
          _pfpState.ringGlow = parseInt(this.value, 10);
          document.getElementById("psGlowV").textContent = this.value + "%";
          redrawPfpLive();
        };
        document.getElementById("psVigIn").oninput = function () {
          _pfpState.vignette = parseInt(this.value, 10);
          document.getElementById("psVigV").textContent = this.value + "%";
          redrawPfpLive();
        };
        document.getElementById("psHeadlineIn").oninput = function () {
          _pfpState.headline = this.value;
          redrawPfpLive();
        };
        document.getElementById("psAnthemSelPfp").onchange = function () {
          _profile.anthemId = this.value;
          saveProfile(_profile);
          ensureImagesLoaded(redrawPfpLive);
          redrawPfpLive();
        };
        modal.querySelectorAll("[data-pfp-tpl]").forEach(function (b) {
          b.onclick = function () { _pfpState.template = b.getAttribute("data-pfp-tpl"); render(); };
        });
        modal.querySelectorAll("[data-pfp-grade]").forEach(function (b) {
          b.onclick = function () { _pfpState.grade = b.getAttribute("data-pfp-grade"); render(); };
        });
      } else {
        document.getElementById("psExportCardBtn").onclick = exportIdentityCardPng;
        document.getElementById("psPlayAnthemBtn").onclick = function () {
          if (anthem && ctx.playTrackById) {
            ctx.playTrackById(anthem.id);
            showToast("Memutar Lagu Profil: " + anthem.title);
          }
        };
        const searchEl = document.getElementById("psAnthemSearch");
        if (searchEl) {
          searchEl.oninput = function () {
            modal.dataset.anthemQ = this.value;
            const pos = this.selectionStart;
            render();
            const next = document.getElementById("psAnthemSearch");
            if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (e) {} }
          };
        }
        document.getElementById("psNameIn").oninput = function () { _profile.name = this.value || "Pendengar NadaKu"; saveProfile(_profile); };
        document.getElementById("psHandleIn").oninput = function () { _profile.handle = this.value || "@nadaku_studio"; saveProfile(_profile); };
        document.getElementById("psBioIn").oninput = function () { _profile.bio = this.value || ""; saveProfile(_profile); };
        document.getElementById("psAnthemSel").onchange = function () { _profile.anthemId = this.value; saveProfile(_profile); ensureImagesLoaded(); render(); };
        modal.querySelectorAll("[data-ps-theme]").forEach(function (b) {
          b.onclick = function () {
            _profile.theme = b.getAttribute("data-ps-theme");
            _profile.ringColor = b.getAttribute("data-ps-col") || "#ff5533";
            applyTheme(_profile.theme);
            saveProfile(_profile);
            render();
            showToast("Tema warna studio diubah ke " + b.textContent);
          };
        });
        document.getElementById("psBackupBtn").onclick = function () {
          const dump = { version: "1.7", exportedAt: new Date().toISOString(), profile: _profile, favorites: Array.from(state.favorites || []) };
          const blob = new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = "nadaku-profil-backup.json";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          showToast("Backup Profil Studio berhasil diunduh");
        };
        document.getElementById("psRestoreIn").onchange = function (e) {
          const f = e.target.files && e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = function () {
            try {
              const parsed = JSON.parse(String(reader.result || "{}"));
              if (parsed.profile) {
                _profile = Object.assign(_profile, parsed.profile);
                saveProfile(_profile);
                applyTheme(_profile.theme);
                ensureImagesLoaded();
                render();
                showToast("Data Profil Studio berhasil dipulihkan!");
              }
            } catch (err) {
              showToast("Format file backup tidak valid");
            }
          };
          reader.readAsText(f);
        };
      }
    }

    function open() {
      const modal = ensureModal();
      ensureImagesLoaded(redrawPfpLive);
      render();
      modal.classList.remove("hidden");
    }

    function close() {
      const modal = document.getElementById("nkProfileStudioModal");
      if (modal) modal.classList.add("hidden");
    }

    return { open: open, close: close, getProfile: function () { return _profile; } };
  }

  window.NadakuProfileStudio = { create: createProfileStudio };
})();


