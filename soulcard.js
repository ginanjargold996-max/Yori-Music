(function () {
  function injectSoulCSS() {
    if (document.getElementById("nkSoulCss")) return;
    const st = document.createElement("style");
    st.id = "nkSoulCss";
    st.textContent =
      ".nk-soul-modal{width:100%;max-width:980px;max-height:92vh;overflow-y:auto;background:rgba(11,12,17,0.90);background-image:radial-gradient(520px circle at var(--gx,var(--nk-gx,32%)) var(--gy,var(--nk-gy,18%)),rgba(255,255,255,0.10),transparent 56%),linear-gradient(172deg,rgba(255,255,255,0.08) 0%,rgba(0,0,0,0.44) 100%);backdrop-filter:blur(36px) saturate(195%) contrast(1.06);-webkit-backdrop-filter:blur(36px) saturate(195%) contrast(1.06);border:1px solid rgba(255,255,255,0.18);border-radius:22px;padding:18px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.28),0 28px 72px rgba(0,0,0,0.90);color:#f4f3ef}" +
      ".nk-soul-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}" +
      "@media(min-width:780px){.nk-soul-grid{grid-template-columns:360px minmax(0,1fr)}}" +
      ".nk-holo-stage{display:flex;align-items:center;justify-content:center;perspective:1200px;padding:14px;border-radius:20px;background:radial-gradient(circle at 50% 28%,rgba(255,255,255,0.05),rgba(4,5,8,0.88));border:1px solid rgba(255,255,255,0.10);min-height:476px}" +
      ".nk-holo-card{position:relative;width:100%;max-width:316px;border-radius:22px;padding:15px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;transform-style:preserve-3d;transition:transform .16s ease-out;box-shadow:inset 0 1px 0 rgba(255,255,255,0.48),inset 0 -1.5px 0 rgba(0,0,0,0.68),0 32px 68px -10px rgba(0,0,0,0.90);border:1px solid rgba(255,255,255,0.26);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}" +
      ".nk-holo-bgcover{position:absolute;inset:-28px;width:calc(100% + 56px);height:calc(100% + 56px);object-fit:cover;filter:blur(36px) saturate(1.65) brightness(0.42);transform:scale(1.14);pointer-events:none;z-index:0}" +
      ".nk-holo-sheen{position:absolute;inset:-35%;pointer-events:none;z-index:2;background:radial-gradient(circle at var(--hx,48%) var(--hy,24%),rgba(255,255,255,0.24),rgba(255,140,95,0.09) 24%,rgba(125,211,252,0.08) 46%,transparent 68%);mix-blend-mode:screen}" +
      ".nk-holo-rim{position:relative;z-index:3}" +
      ".nk-sc-glass{position:relative;border-radius:16px;padding:10px 12px;backdrop-filter:blur(22px) saturate(185%);-webkit-backdrop-filter:blur(22px) saturate(185%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.34),0 14px 32px rgba(0,0,0,0.36)}" +
      ".nk-sc-glass-hero{position:relative;border-radius:18px;padding:14px;backdrop-filter:blur(26px) saturate(190%);-webkit-backdrop-filter:blur(26px) saturate(190%);box-shadow:inset 0 1.5px 0 rgba(255,255,255,0.42),inset 0 -1px 0 rgba(0,0,0,0.35),0 20px 44px rgba(0,0,0,0.50)}" +
      ".nk-quote-chip{text-align:left;width:100%;padding:7px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.10);background:rgba(255,255,255,0.04);font-size:11px;color:#d4d4df;cursor:pointer;transition:all .14s}" +
      ".nk-quote-chip.on{background:rgba(255,85,51,0.22);border-color:#ff5533;color:#ffffff;font-weight:600}" +
      ".nk-soul-input{width:100%;padding:8px 12px;border-radius:12px;background:rgba(10,11,16,0.86);border:1px solid rgba(255,255,255,0.18);color:#f4f3ef;font-size:12px;outline:none}.nk-soul-input:focus{border-color:#ff5533}";
    document.head.appendChild(st);
  }

  function createSoulCard(ctx) {
    const state = ctx.state;
    const esc = ctx.esc;
    const showToast = ctx.showToast;
    const COVER_NAKANODE = ctx.COVER_NAKANODE || "./cover-nakanode.jpg";

    let _tab = "dna";
    let _skin = "glass";
    let _posterStyle = "glass"; // "glass" | "editorial" | "open"
    let _userName = "Pendengar NadaKu";
    let _selectedCues = [];
    let _customQuote = "";
    let _rx = 0;
    let _ry = 0;

    // User custom background photo state (shared across Kartu Jiwa 3D & Poster Lirik)
    let _bgUrl = "";
    let _bgNatW = 0;
    let _bgNatH = 0;
    let _bgScale = 1;
    let _bgX = 0;
    let _bgY = 0;
    let _bgFlipX = false;
    let _bgBlur = 0;
    let _bgDim = 34;
    let _bgDrag = null;

    const SKINS = {
      glass: {
        label: "Kaca Album",
        isPaper: false,
        useCoverBg: true,
        bg: "#0b0c12",
        panelBg: "linear-gradient(155deg,rgba(22,24,34,0.62) 0%,rgba(9,10,16,0.74) 100%)",
        ink: "#f8f7f4",
        sub: "rgba(244,243,239,0.74)",
        rule: "rgba(255,255,255,0.20)",
        accent: "#ff6b4a",
        border: "rgba(255,255,255,0.30)"
      },
      titanium: {
        label: "Obsidian Gelap",
        isPaper: false,
        useCoverBg: false,
        bg: "linear-gradient(155deg,#1d1f29 0%,#0a0b10 54%,#171319 100%)",
        panelBg: "linear-gradient(155deg,rgba(255,255,255,0.09) 0%,rgba(255,255,255,0.03) 100%)",
        ink: "#f4f3ef",
        sub: "rgba(244,243,239,0.68)",
        rule: "rgba(255,255,255,0.17)",
        accent: "#ff7856",
        border: "rgba(255,255,255,0.24)"
      },
      paper: {
        label: "Kertas Arsip",
        isPaper: true,
        useCoverBg: false,
        bg: "linear-gradient(170deg,#f5f1e7 0%,#eae3d4 100%)",
        panelBg: "linear-gradient(155deg,rgba(255,253,248,0.76) 0%,rgba(239,232,218,0.82) 100%)",
        ink: "#151518",
        sub: "rgba(21,21,24,0.64)",
        rule: "rgba(21,21,24,0.16)",
        accent: "#d93b1a",
        border: "rgba(21,21,24,0.20)"
      }
    };

    const POSTER_STYLES = {
      glass: { label: "Kaca Melayang" },
      editorial: { label: "Vinyl Editorial" },
      open: { label: "Foto Bebas" }
    };

    function formatPlayStat(stat) {
      if (!stat || (!stat.plays && !stat.secs)) return "";
      const playsStr = stat.plays ? (stat.plays + "×") : "";
      const s = stat.secs || 0;
      const durStr = s >= 60 ? (Math.floor(s / 60) + "m") : (s > 0 ? (s + "d") : "");
      if (playsStr && durStr) return playsStr + " • " + durStr;
      return playsStr || durStr;
    }

    function computeDNA() {
      const raw = ctx.getStreakStats ? ctx.getStreakStats() : {};
      const stats = {
        streak: raw.currentStreak != null ? raw.currentStreak : (raw.streak || 1),
        todayPlays: raw.todayPlays || 0,
        totalPlays: raw.totalPlays || 0,
        totalMins: raw.totalSeconds != null ? Math.floor(raw.totalSeconds / 60) : (raw.totalMins || 0)
      };

      const trackMap = ctx.getTrackStats ? (ctx.getTrackStats() || {}) : {};
      const rankedEntries = Object.keys(trackMap).map(function (id) {
        const entry = trackMap[id] || {};
        const tr = state.tracks.find(function (t) { return t.id === id; });
        if (!tr) return null;
        const plays = entry.plays || 0;
        const secs = entry.secs || 0;
        return { track: tr, plays: plays, secs: secs, score: secs + plays * 45 };
      }).filter(Boolean).sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        if (b.secs !== a.secs) return b.secs - a.secs;
        return b.plays - a.plays;
      });

      const topEntries = rankedEntries.slice(0, 3);
      const hasTrack = function (id) { return topEntries.some(function (e) { return e.track.id === id; }); };
      const pushFallback = function (tr) {
        if (!tr || topEntries.length >= 3 || hasTrack(tr.id)) return;
        const st = trackMap[tr.id] || { plays: 0, secs: 0 };
        topEntries.push({ track: tr, plays: st.plays || 0, secs: st.secs || 0, score: 0 });
      };

      if (topEntries.length < 3 && state.currentTrack) pushFallback(state.currentTrack);
      const recs = (ctx.getRecent && ctx.getRecent()) || [];
      for (let i = 0; i < recs.length && topEntries.length < 3; i++) pushFallback(recs[i]);
      const favIds = Array.from(state.favorites || []);
      for (let j = 0; j < favIds.length && topEntries.length < 3; j++) {
        const found = state.tracks.find(function (t) { return t.id === favIds[j]; });
        if (found) pushFallback(found);
      }
      for (let k = 0; k < state.tracks.length && topEntries.length < 3; k++) pushFallback(state.tracks[k]);

      const topTracks = topEntries.map(function (e) {
        return Object.assign({}, e.track, { _statLabel: formatPlayStat(e) });
      });

      const seedStr = topTracks.map(function (t) { return t.id; }).join("|") + "|" + stats.totalPlays;
      let hash = 2166136261;
      for (let i = 0; i < seedStr.length; i++) {
        hash ^= seedStr.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      const n = function (s) { return Math.abs((hash >>> s) % 36) + 60; };
      const radar = { Melankoli: n(1), Energi: n(5), Akustik: n(9), Eksplorasi: n(13) };

      const archetypes = [
        { title: "Pujangga Senja", tag: "EDISI 01", sub: "Lirik puitis & frekuensi reflektif" },
        { title: "Kurator Malam", tag: "EDISI 02", sub: "Selalu tepat menjaga suasana hati" },
        { title: "Arsitek Nostalgia", tag: "EDISI 03", sub: "Mengunci kenangan di tiap putaran" },
        { title: "Penjelajah Frekuensi", tag: "EDISI 04", sub: "Lintas nuansa & kepekaan ritme" }
      ];
      const arch = archetypes[Math.abs(hash) % archetypes.length];
      return { stats: stats, topTracks: topTracks, radar: radar, archetype: arch, hash: Math.abs(hash) };
    }

    function getAvailableCues() {
      const cues = (ctx.getLyricsCues && ctx.getLyricsCues()) || [];
      return cues.filter(function (c) { return c.text && c.text.indexOf("♪") !== 0; }).slice(0, 60);
    }

    function buildWaveBarcodeSVG(seed, color, width) {
      const w = width || 94;
      const count = 20;
      const step = w / count;
      let bars = "";
      for (let i = 0; i < count; i++) {
        const v = Math.abs(Math.sin(seed * 0.17 + i * 1.43));
        const h = Math.round(4 + v * 14);
        const y = Math.round((18 - h) / 2);
        bars += '<rect x="' + (i * step).toFixed(1) + '" y="' + y + '" width="2" height="' + h + '" rx="1" fill="' + color + '"/>';
      }
      return '<svg width="' + w + '" height="18" viewBox="0 0 ' + w + ' 18" aria-hidden="true">' + bars + '</svg>';
    }

    function buildRadarDiamondSVG(radar, sk) {
      const cx = 68, cy = 48, R = 31;
      const m = (radar.Melankoli / 100) * R;
      const e = (radar.Energi / 100) * R;
      const a = (radar.Akustik / 100) * R;
      const x = (radar.Eksplorasi / 100) * R;
      const pts = [
        cx + "," + (cy - m).toFixed(1),
        (cx + e).toFixed(1) + "," + cy,
        cx + "," + (cy + a).toFixed(1),
        (cx - x).toFixed(1) + "," + cy
      ].join(" ");
      const rings = [0.45, 0.75, 1.0].map(function (f) {
        const r = (R * f).toFixed(1);
        return '<polygon points="' + cx + ',' + (cy - r) + ' ' + (cx + Number(r)) + ',' + cy + ' ' + cx + ',' + (cy + Number(r)) + ' ' + (cx - Number(r)) + ',' + cy + '" fill="none" stroke="' + sk.rule + '" stroke-width="0.9"/>';
      }).join("");
      const dots = [[cx, cy - m], [cx + e, cy], [cx, cy + a], [cx - x, cy]].map(function (p) {
        return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.4" fill="' + sk.accent + '" fill-opacity="0.28"/>' +
          '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.1" fill="#ffffff" stroke="' + sk.accent + '" stroke-width="1.2"/>';
      }).join("");

      return '<svg width="136" height="96" viewBox="0 0 136 96" style="display:block;flex-shrink:0" aria-hidden="true">' +
        rings +
        '<line x1="' + cx + '" y1="' + (cy - R) + '" x2="' + cx + '" y2="' + (cy + R) + '" stroke="' + sk.rule + '" stroke-width="0.8"/>' +
        '<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="' + sk.rule + '" stroke-width="0.8"/>' +
        '<polygon points="' + pts + '" fill="' + sk.accent + '" fill-opacity="0.28" stroke="' + sk.accent + '" stroke-width="1.8"/>' +
        dots +
        '<text x="' + cx + '" y="10" text-anchor="middle" fill="' + sk.sub + '" font-size="6.8" font-family="ui-monospace,monospace">MEL</text>' +
        '<text x="' + (cx + R + 4) + '" y="' + (cy + 2.5) + '" text-anchor="start" fill="' + sk.sub + '" font-size="6.8" font-family="ui-monospace,monospace">NRG</text>' +
        '<text x="' + cx + '" y="91" text-anchor="middle" fill="' + sk.sub + '" font-size="6.8" font-family="ui-monospace,monospace">ACU</text>' +
        '<text x="' + (cx - R - 4) + '" y="' + (cy + 2.5) + '" text-anchor="end" fill="' + sk.sub + '" font-size="6.8" font-family="ui-monospace,monospace">EXP</text>' +
      '</svg>';
    }

    function buildCoverWithVinylHtml(covUrl, size, accent, borderCol) {
      const s = size || 52;
      const rad = Math.round(s * 0.22);
      const disc = Math.round(s * 0.86);
      const totalW = s + Math.round(s * 0.34);
      const safeFb = esc(COVER_NAKANODE);
      return '<div style="position:relative;width:' + totalW + 'px;height:' + s + 'px;flex-shrink:0">' +
        '<div style="position:absolute;right:0;top:' + Math.round((s - disc) / 2) + 'px;width:' + disc + 'px;height:' + disc + 'px;border-radius:999px;background:radial-gradient(circle at 50% 50%,' + accent + ' 0%,' + accent + ' 17%,#0a0b10 18%,#1a1d28 45%,#0b0c12 72%,#242736 100%);border:1px solid rgba(255,255,255,0.24);box-shadow:0 8px 18px rgba(0,0,0,0.45)"></div>' +
        '<img src="' + esc(covUrl) + '" onerror="if(this.dataset.fb)return;this.dataset.fb=1;this.src=\'' + safeFb + '\'" alt="Cover" width="' + s + '" height="' + s + '" style="position:relative;z-index:1;width:' + s + 'px;height:' + s + 'px;border-radius:' + rad + 'px;object-fit:cover;border:1px solid ' + borderCol + ';box-shadow:0 12px 26px rgba(0,0,0,0.52)" />' +
      '</div>';
    }

    function computeUserBgCss() {
      const ar = _tab === "dna" ? 318 / 506 : 324 / 432;
      let wPct = 100, hPct = 100;
      if (_bgNatW > 0 && _bgNatH > 0) {
        const iar = _bgNatW / _bgNatH;
        if (iar > ar) { hPct = 100; wPct = Math.round((iar / ar) * 10000) / 100; }
        else { wPct = 100; hPct = Math.round((ar / iar) * 10000) / 100; }
      }
      const sx = (_bgFlipX ? -1 : 1) * _bgScale;
      return {
        left: (50 + _bgX) + "%",
        top: (50 + _bgY) + "%",
        width: wPct + "%",
        height: hPct + "%",
        transform: "translate(-50%,-50%) scale(" + sx + "," + _bgScale + ")"
      };
    }

    function syncUserBgDom() {
      const img = document.getElementById("scUserBgImg");
      if (img) {
        const st = computeUserBgCss();
        img.style.left = st.left; img.style.top = st.top;
        img.style.width = st.width; img.style.height = st.height;
        img.style.transform = st.transform;
        img.style.filter = "blur(" + _bgBlur + "px)";
      }
      const scrim = document.getElementById("scUserBgScrim");
      if (scrim) {
        scrim.style.background = "linear-gradient(180deg,rgba(6,7,11," + (_bgDim / 100) + ") 0%,rgba(6,7,11," + Math.min(0.86, (_bgDim + 20) / 100) + ") 100%)";
      }
      const z = document.getElementById("scBgZoomVal"); if (z) z.textContent = Math.round(_bgScale * 100) + "%";
      const b = document.getElementById("scBgBlurVal"); if (b) b.textContent = _bgBlur + "px";
      const d = document.getElementById("scBgDimVal"); if (d) d.textContent = _bgDim + "%";
      const fb = document.getElementById("scBgFlipBtn");
      if (fb) {
        fb.textContent = _bgFlipX ? "⇄ Cermin: AKTIF" : "⇄ Cermin";
        fb.className = _bgFlipX
          ? "px-2.5 py-1 rounded-full bg-[#ff5533] text-black border border-[#ff5533] text-[10.5px] font-bold"
          : "px-2.5 py-1 rounded-full bg-white/5 text-[#e4e4ec] border border-white/15 text-[10.5px]";
      }
    }

    function buildCardBgLayerHtml(sk, covUrl) {
      if (_bgUrl) {
        const bs = computeUserBgCss();
        return '<img id="scUserBgImg" src="' + esc(_bgUrl) + '" alt="Latar Pilihanmu" width="' + (_bgNatW || 318) + '" height="' + (_bgNatH || 506) + '" style="position:absolute;max-width:none;max-height:none;object-fit:cover;pointer-events:none;z-index:0;left:' + bs.left + ';top:' + bs.top + ';width:' + bs.width + ';height:' + bs.height + ';transform:' + bs.transform + ';filter:blur(' + _bgBlur + 'px)" />' +
          '<div id="scUserBgScrim" style="position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(6,7,11,' + (_bgDim / 100) + ') 0%,rgba(6,7,11,' + Math.min(0.86, (_bgDim + 20) / 100) + ') 100%)"></div>';
      }
      if (sk.useCoverBg) {
        return '<img src="' + esc(covUrl) + '" onerror="if(this.dataset.fb)return;this.dataset.fb=1;this.src=\'' + esc(COVER_NAKANODE) + '\'" alt="" class="nk-holo-bgcover" />';
      }
      return '';
    }

    function activePalette(sk) {
      if (_bgUrl) {
        return {
          isPaper: false,
          bg: "#090a0f",
          panelBg: "linear-gradient(155deg,rgba(18,20,30,0.58) 0%,rgba(8,9,14,0.72) 100%)",
          ink: "#ffffff",
          sub: "rgba(248,247,244,0.78)",
          rule: "rgba(255,255,255,0.22)",
          accent: "#ff6b4a",
          border: "rgba(255,255,255,0.34)"
        };
      }
      return sk;
    }

    function renderStage() {
      const box = document.getElementById("soulStageBox");
      if (!box) return;
      const baseSk = SKINS[_skin] || SKINS.glass;
      const sk = activePalette(baseSk);

      if (_tab === "dna") {
        const dna = computeDNA();
        const lead = dna.topTracks[0] || {};
        const covUrl = lead.cover || COVER_NAKANODE;
        const safeFb = esc(COVER_NAKANODE);

        const barSpec = [
          { k: "MEL", v: dna.radar.Melankoli },
          { k: "NRG", v: dna.radar.Energi },
          { k: "ACU", v: dna.radar.Akustik },
          { k: "EXP", v: dna.radar.Eksplorasi }
        ].map(function (b) {
          return '<div><div style="display:flex;justify-content:space-between;font-family:ui-monospace,monospace;font-size:8.5px;color:' + sk.ink + ';margin-bottom:2px"><span style="color:' + sk.sub + '">' + b.k + '</span><b>' + b.v + '</b></div>' +
            '<div style="height:3.5px;border-radius:99px;background:' + sk.rule + ';overflow:hidden"><div style="width:' + b.v + '%;height:100%;border-radius:99px;background:linear-gradient(90deg,' + sk.accent + ',#ffb38a)"></div></div></div>';
        }).join("");

        const tracksRow = dna.topTracks.map(function (t, i) {
          return '<div style="display:flex;align-items:center;gap:8px;padding:5.5px 0;' + (i < 2 ? 'border-bottom:1px solid ' + sk.rule : '') + '">' +
            '<span style="font-family:ui-monospace,monospace;font-size:8.5px;font-weight:700;padding:2px 5px;border-radius:6px;background:' + (i === 0 ? sk.accent : 'rgba(255,255,255,0.08)') + ';color:' + (i === 0 ? '#090a0e' : sk.ink) + '">0' + (i + 1) + '</span>' +
            '<img src="' + esc(t.cover || COVER_NAKANODE) + '" onerror="if(this.dataset.fb)return;this.dataset.fb=1;this.src=\'' + safeFb + '\'" alt="" width="28" height="28" style="width:28px;height:28px;border-radius:7px;object-fit:cover;flex-shrink:0;border:1px solid ' + sk.border + ';box-shadow:0 4px 10px rgba(0,0,0,0.35)" />' +
            '<div style="min-width:0;flex:1"><div style="font-size:10.5px;font-weight:700;color:' + sk.ink + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(t.title) + '</div>' +
            '<div style="font-size:8.5px;color:' + sk.sub + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(t.artist) + '</div></div>' +
            (t._statLabel ? '<span style="font-family:ui-monospace,monospace;font-size:7.8px;padding:2px 6px;border-radius:99px;background:rgba(255,85,51,0.16);border:1px solid rgba(255,107,74,0.34);color:' + (sk.isPaper ? sk.accent : '#ffd1c2') + ';flex-shrink:0">' + esc(t._statLabel) + '</span>' : '') +
          '</div>';
        }).join("");

        box.innerHTML =
          '<div id="scHoloCard" class="nk-holo-card" style="min-height:476px;background:' + sk.bg + ';border-color:' + sk.border + ';transform:rotateX(' + _rx + 'deg) rotateY(' + _ry + 'deg)">' +
            buildCardBgLayerHtml(baseSk, covUrl) +
            '<div class="nk-holo-sheen" style="' + (sk.isPaper ? 'opacity:0.22;' : '') + '"></div>' +
            '<div class="nk-holo-rim" style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
              '<div style="min-width:0">' +
                '<div style="display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:99px;background:' + sk.panelBg + ';border:1px solid ' + sk.rule + ';font-family:ui-monospace,monospace;font-size:8px;letter-spacing:0.12em;color:' + sk.accent + ';font-weight:700;margin-bottom:5px"><span style="width:5px;height:5px;border-radius:99px;background:' + sk.accent + '"></span>SONIC PASSPORT • ' + dna.archetype.tag + '</div>' +
                '<div style="font-size:15px;font-weight:800;color:' + sk.ink + ';letter-spacing:-0.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:190px;text-shadow:0 2px 10px rgba(0,0,0,0.35)">' + esc(_userName || "Pendengar NadaKu") + '</div>' +
              '</div>' +
              buildCoverWithVinylHtml(covUrl, 48, sk.accent, sk.border) +
            '</div>' +
            '<div class="nk-holo-rim" style="padding:8px 0 6px">' +
              '<div style="font-size:21px;font-weight:800;line-height:1.08;letter-spacing:-0.03em;color:' + sk.ink + ';text-shadow:0 2px 14px rgba(0,0,0,0.40)">' + esc(dna.archetype.title) + '</div>' +
              '<div style="font-family:Georgia,serif;font-style:italic;font-size:11px;color:' + sk.sub + ';margin-top:2px">' + esc(dna.archetype.sub) + '</div>' +
            '</div>' +
            '<div class="nk-holo-rim nk-sc-glass" style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:' + sk.panelBg + ';border:1px solid ' + sk.rule + '">' +
              buildRadarDiamondSVG(dna.radar, sk) +
              '<div style="display:flex;flex-direction:column;gap:5px;flex:1;min-width:86px">' + barSpec + '</div>' +
            '</div>' +
            '<div class="nk-holo-rim nk-sc-glass" style="background:' + sk.panelBg + ';border:1px solid ' + sk.rule + ';margin-top:8px">' +
              '<div style="font-family:ui-monospace,monospace;font-size:7.8px;letter-spacing:0.12em;color:' + sk.sub + ';margin-bottom:3px">TERSERING &amp; TERLAMA DIPUTAR</div>' +
              tracksRow +
            '</div>' +
            '<div class="nk-holo-rim" style="display:flex;align-items:center;justify-content:space-between;padding-top:8px">' +
              '<div style="font-family:ui-monospace,monospace;font-size:8px;line-height:1.35;color:' + sk.ink + '">' +
                '<div style="font-weight:700">STREAK ' + dna.stats.streak + 'H • ' + dna.stats.totalMins + ' MENIT</div>' +
                '<div style="color:' + sk.sub + '">nadakufy.my.id</div>' +
              '</div>' +
              buildWaveBarcodeSVG(dna.hash, sk.ink, 90) +
            '</div>' +
          '</div>';
      } else {
        const tr = state.currentTrack || state.tracks[0];
        const covUrl = tr.cover || COVER_NAKANODE;
        const lines = _customQuote.trim()
          ? _customQuote.trim().split("\n").slice(0, 4)
          : (_selectedCues.length > 0 ? _selectedCues : ["Waktu pertama kali", "Kulihat dirimu hadir"]);
        const quoteLinesHtml = lines.map(function (ln, idx) {
          const fs = lines.length <= 2 ? 19 : 15.5;
          return '<div style="font-size:' + fs + 'px;font-weight:' + (idx === 0 ? 800 : 600) + ';line-height:1.30;letter-spacing:-0.02em;color:' + sk.ink + ';opacity:' + (idx === 0 ? "1" : "0.90") + ';margin-bottom:5px;text-shadow:0 2px 12px rgba(0,0,0,0.45)">' + esc(ln) + '</div>';
        }).join("");

        let innerPoster = "";
        if (_posterStyle === "open") {
          innerPoster =
            '<div class="nk-holo-rim" style="display:flex;align-items:center;justify-content:space-between">' +
              '<div class="nk-sc-glass" style="display:flex;align-items:center;gap:8px;padding:6px 10px 6px 6px;border-radius:99px;background:' + sk.panelBg + ';border:1px solid ' + sk.border + ';max-width:236px">' +
                '<img src="' + esc(covUrl) + '" onerror="if(this.dataset.fb)return;this.dataset.fb=1;this.src=\'' + esc(COVER_NAKANODE) + '\'" alt="" width="30" height="30" style="width:30px;height:30px;border-radius:99px;object-fit:cover;flex-shrink:0;border:1px solid ' + sk.border + '" />' +
                '<div style="min-width:0"><div style="font-size:10.5px;font-weight:700;color:' + sk.ink + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(tr.title) + '</div>' +
                '<div style="font-size:8.5px;color:' + sk.sub + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(tr.artist) + '</div></div>' +
              '</div>' +
              '<span style="font-family:ui-monospace,monospace;font-size:8px;color:' + sk.accent + ';font-weight:700;padding:3px 7px;border-radius:99px;background:' + sk.panelBg + ';border:1px solid ' + sk.rule + '">HD 2026</span>' +
            '</div>' +
            '<div class="nk-holo-rim" style="margin-top:auto;padding-top:110px">' +
              '<div style="font-family:Georgia,serif;font-size:28px;line-height:0.6;color:' + sk.accent + ';margin-bottom:6px">“</div>' +
              quoteLinesHtml +
              '<div style="display:flex;align-items:center;justify-content:space-between;padding-top:10px;margin-top:8px;border-top:1px solid ' + sk.rule + '">' +
                '<span style="font-family:ui-monospace,monospace;font-size:8px;letter-spacing:0.12em;color:' + sk.sub + '">NADAKUFY • LYRIC FILM</span>' +
                buildWaveBarcodeSVG(tr.id.length * 97 + lines.join("").length, sk.ink, 82) +
              '</div>' +
            '</div>';
        } else if (_posterStyle === "editorial") {
          innerPoster =
            '<div class="nk-holo-rim" style="display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;border-bottom:1px solid ' + sk.rule + '">' +
              '<span style="font-family:ui-monospace,monospace;font-size:8px;letter-spacing:0.14em;color:' + sk.accent + ';font-weight:700">SIDE A // ARCHIVE</span>' +
              '<span style="font-family:ui-monospace,monospace;font-size:8px;color:' + sk.sub + '">EDISI 2026</span>' +
            '</div>' +
            '<div class="nk-holo-rim" style="display:flex;align-items:center;gap:12px;padding:12px 0">' +
              buildCoverWithVinylHtml(covUrl, 66, sk.accent, sk.border) +
              '<div style="min-width:0;flex:1">' +
                '<div style="font-size:15.5px;font-weight:800;letter-spacing:-0.02em;color:' + sk.ink + ';line-height:1.18">' + esc(tr.title) + '</div>' +
                '<div style="font-family:Georgia,serif;font-style:italic;font-size:11.5px;color:' + sk.sub + ';margin-top:3px">' + esc(tr.artist) + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="nk-holo-rim nk-sc-glass-hero" style="margin-top:auto;background:' + sk.panelBg + ';border:1px solid ' + sk.border + '">' +
              '<div style="font-family:Georgia,serif;font-size:26px;line-height:0.65;color:' + sk.accent + ';margin-bottom:6px">“</div>' +
              quoteLinesHtml +
              '<div style="display:flex;align-items:center;justify-content:space-between;padding-top:9px;margin-top:8px;border-top:1px solid ' + sk.rule + '">' +
                '<span style="font-family:ui-monospace,monospace;font-size:8px;color:' + sk.sub + '">NADAKU STUDIO • HD</span>' +
                buildWaveBarcodeSVG(tr.id.length * 97 + lines.join("").length, sk.ink, 82) +
              '</div>' +
            '</div>';
        } else {
          // Default: "glass" — Kaca Melayang player card over breathing photo
          innerPoster =
            '<div class="nk-holo-rim" style="display:flex;align-items:center;justify-content:space-between">' +
              '<span style="font-family:ui-monospace,monospace;font-size:8px;letter-spacing:0.14em;color:' + sk.ink + ';padding:3px 9px;border-radius:99px;background:' + sk.panelBg + ';border:1px solid ' + sk.rule + ';backdrop-filter:blur(12px)">● NOW PLAYING</span>' +
              '<span style="font-family:ui-monospace,monospace;font-size:8px;color:' + sk.sub + ';text-shadow:0 1px 6px rgba(0,0,0,0.6)">2026</span>' +
            '</div>' +
            '<div class="nk-holo-rim nk-sc-glass-hero" style="margin-top:auto;background:' + sk.panelBg + ';border:1px solid ' + sk.border + '">' +
              '<div style="display:flex;align-items:center;gap:10px;padding-bottom:10px;border-bottom:1px solid ' + sk.rule + '">' +
                buildCoverWithVinylHtml(covUrl, 54, sk.accent, sk.border) +
                '<div style="min-width:0;flex:1">' +
                  '<div style="font-family:ui-monospace,monospace;font-size:7.8px;letter-spacing:0.12em;color:' + sk.accent + ';font-weight:700">LYRIC EDITION</div>' +
                  '<div style="font-size:13.5px;font-weight:800;letter-spacing:-0.02em;color:' + sk.ink + ';line-height:1.2;margin-top:1px">' + esc(tr.title) + '</div>' +
                  '<div style="font-size:10px;color:' + sk.sub + ';margin-top:1px">' + esc(tr.artist) + '</div>' +
                '</div>' +
              '</div>' +
              '<div style="padding:12px 0 8px">' +
                '<div style="font-family:Georgia,serif;font-size:24px;line-height:0.6;color:' + sk.accent + ';margin-bottom:5px">“</div>' +
                quoteLinesHtml +
              '</div>' +
              '<div style="margin-top:4px">' +
                '<div style="height:3px;border-radius:99px;background:' + sk.rule + ';position:relative;margin-bottom:8px"><div style="width:42%;height:100%;border-radius:99px;background:linear-gradient(90deg,' + sk.accent + ',#ffb38a)"></div></div>' +
                '<div style="display:flex;align-items:center;justify-content:space-between">' +
                  '<span style="font-family:ui-monospace,monospace;font-size:7.8px;letter-spacing:0.1em;color:' + sk.sub + '">nadakufy.my.id</span>' +
                  buildWaveBarcodeSVG(tr.id.length * 97 + lines.join("").length, sk.ink, 76) +
                '</div>' +
              '</div>' +
            '</div>';
        }

        box.innerHTML =
          '<div id="scHoloCard" class="nk-holo-card" style="min-height:432px;max-width:324px;background:' + sk.bg + ';border-color:' + sk.border + ';transform:rotateX(' + _rx + 'deg) rotateY(' + _ry + 'deg)">' +
            buildCardBgLayerHtml(baseSk, covUrl) +
            '<div class="nk-holo-sheen" style="' + (sk.isPaper ? 'opacity:0.20;' : '') + '"></div>' +
            innerPoster +
          '</div>';
      }

      const bgImgEl = document.getElementById("scUserBgImg");
      if (bgImgEl) {
        const applyNat = function () {
          if (bgImgEl.naturalWidth > 0 && bgImgEl.naturalHeight > 0 && (_bgNatW !== bgImgEl.naturalWidth || _bgNatH !== bgImgEl.naturalHeight)) {
            _bgNatW = bgImgEl.naturalWidth;
            _bgNatH = bgImgEl.naturalHeight;
            syncUserBgDom();
          }
        };
        if (bgImgEl.complete) applyNat();
        else bgImgEl.onload = applyNat;
      }

      const cardEl = document.getElementById("scHoloCard");
      if (cardEl) {
        cardEl.onpointerdown = function (e) {
          if (!_bgUrl) return;
          const r = cardEl.getBoundingClientRect();
          _bgDrag = { startX: e.clientX, startY: e.clientY, origX: _bgX, origY: _bgY, w: r.width || 318, h: r.height || 506 };
        };
        cardEl.onpointermove = function (e) {
          const r = cardEl.getBoundingClientRect();
          if (_bgDrag && e.buttons === 1) {
            const dx = ((e.clientX - _bgDrag.startX) / _bgDrag.w) * 100;
            const dy = ((e.clientY - _bgDrag.startY) / _bgDrag.h) * 100;
            _bgX = Math.max(-50, Math.min(50, Math.round((_bgDrag.origX + dx) * 10) / 10));
            _bgY = Math.max(-50, Math.min(50, Math.round((_bgDrag.origY + dy) * 10) / 10));
            syncUserBgDom();
            return;
          }
          const nx = (e.clientX - r.left) / Math.max(1, r.width);
          const ny = (e.clientY - r.top) / Math.max(1, r.height);
          _ry = Math.round((nx - 0.5) * 15);
          _rx = Math.round((0.5 - ny) * 15);
          cardEl.style.transform = "rotateX(" + _rx + "deg) rotateY(" + _ry + "deg)";
          cardEl.style.setProperty("--hx", Math.round(nx * 100) + "%");
          cardEl.style.setProperty("--hy", Math.round(ny * 100) + "%");
        };
        cardEl.onpointerup = function () { _bgDrag = null; };
        cardEl.onpointerleave = function () {
          _bgDrag = null; _rx = 0; _ry = 0;
          cardEl.style.transform = "rotateX(0deg) rotateY(0deg)";
        };
        cardEl.onwheel = function (e) {
          if (!_bgUrl) return;
          e.preventDefault();
          _bgScale = Math.max(0.6, Math.min(2.2, Math.round((_bgScale + (e.deltaY < 0 ? 0.06 : -0.06)) * 100) / 100));
          syncUserBgDom();
          const zi = document.getElementById("scBgZoomIn"); if (zi) zi.value = Math.round(_bgScale * 100);
        };
      }
    }

    function buildBgUploadSectionHtml() {
      return '<div class="space-y-2 pb-3 border-b border-white/10">' +
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<span class="text-[11px] font-semibold text-[#f4f3ef]">Foto Background Sendiri</span>' +
          '<div class="flex flex-wrap items-center gap-1.5">' +
            '<label class="aurora-btn px-3 py-1 rounded-full text-[11px] cursor-pointer">Upload Foto Latar<input id="scBgInput" type="file" accept="image/*" aria-label="Unggah foto background kartu" class="hidden" /></label>' +
            (_bgUrl ? '<button id="scBgClearBtn" type="button" class="px-2.5 py-1 rounded-full bg-white/5 border border-white/15 text-[10.5px] text-[#cfcfd8]">Pakai Latar Tema</button>' : '') +
          '</div>' +
        '</div>' +
        (_bgUrl
          ? '<div class="space-y-1.5 pt-1">' +
              '<div class="grid grid-cols-3 gap-2">' +
                '<div><div class="flex justify-between text-[9.5px] text-[#a1a1ad]"><span>Zoom</span><span id="scBgZoomVal" class="font-mono-code">' + Math.round(_bgScale * 100) + '%</span></div><input id="scBgZoomIn" type="range" min="60" max="220" step="2" value="' + Math.round(_bgScale * 100) + '" aria-label="Zoom foto latar" class="w-full" /></div>' +
                '<div><div class="flex justify-between text-[9.5px] text-[#a1a1ad]"><span>Blur</span><span id="scBgBlurVal" class="font-mono-code">' + _bgBlur + 'px</span></div><input id="scBgBlurIn" type="range" min="0" max="16" step="1" value="' + _bgBlur + '" aria-label="Blur foto latar" class="w-full" /></div>' +
                '<div><div class="flex justify-between text-[9.5px] text-[#a1a1ad]"><span>Gelapkan</span><span id="scBgDimVal" class="font-mono-code">' + _bgDim + '%</span></div><input id="scBgDimIn" type="range" min="0" max="68" step="2" value="' + _bgDim + '" aria-label="Gelapkan foto latar" class="w-full" /></div>' +
              '</div>' +
              '<div class="flex items-center gap-1.5">' +
                '<button id="scBgFlipBtn" type="button" class="px-2.5 py-1 rounded-full ' + (_bgFlipX ? 'bg-[#ff5533] text-black border-[#ff5533] font-bold' : 'bg-white/5 text-[#e4e4ec] border-white/15') + ' border text-[10.5px]">' + (_bgFlipX ? '⇄ Cermin: AKTIF' : '⇄ Cermin') + '</button>' +
                '<span class="text-[10px] text-[#9c9ca8]">Seret/scroll langsung di kartu untuk atur posisi foto</span>' +
              '</div>' +
            '</div>'
          : '<p class="text-[10.5px] text-[#9c9ca8]">Upload fotomu sebagai latar — panel kaca smoked & vinyl otomatis menyesuaikan di atasnya.</p>') +
      '</div>';
    }

    function wireBgUploadControls() {
      const bi = document.getElementById("scBgInput");
      if (bi) bi.onchange = function (e) {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        if (_bgUrl && _bgUrl.indexOf("blob:") === 0) try { URL.revokeObjectURL(_bgUrl); } catch (er) {}
        _bgUrl = URL.createObjectURL(f);
        _bgNatW = 0; _bgNatH = 0; _bgScale = 1; _bgX = 0; _bgY = 0; _bgFlipX = false;
        renderControls(); renderStage();
      };
      const clr = document.getElementById("scBgClearBtn");
      if (clr) clr.onclick = function () {
        if (_bgUrl && _bgUrl.indexOf("blob:") === 0) try { URL.revokeObjectURL(_bgUrl); } catch (er) {}
        _bgUrl = ""; _bgNatW = 0; _bgNatH = 0;
        renderControls(); renderStage();
      };
      const zi = document.getElementById("scBgZoomIn");
      if (zi) zi.oninput = function () { _bgScale = (parseInt(this.value, 10) || 100) / 100; syncUserBgDom(); };
      const bli = document.getElementById("scBgBlurIn");
      if (bli) bli.oninput = function () { _bgBlur = parseInt(this.value, 10) || 0; syncUserBgDom(); };
      const dmi = document.getElementById("scBgDimIn");
      if (dmi) dmi.oninput = function () { _bgDim = parseInt(this.value, 10) || 0; syncUserBgDom(); };
      const flp = document.getElementById("scBgFlipBtn");
      if (flp) flp.onclick = function () { _bgFlipX = !_bgFlipX; syncUserBgDom(); };
    }

    function renderControls() {
      const pane = document.getElementById("soulControlPane");
      if (!pane) return;
      const skinBtns = Object.keys(SKINS).map(function (k) {
        const on = k === _skin && !_bgUrl;
        return '<button type="button" data-sc-skin="' + k + '" class="px-3 py-1 rounded-full text-[11px] border transition-all ' +
          (on ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "bg-white/5 text-[#e4e4ec] border-white/15 hover:border-white/30") + '">' + SKINS[k].label + '</button>';
      }).join("");

      const bgHtml = buildBgUploadSectionHtml();

      if (_tab === "dna") {
        pane.innerHTML =
          '<div class="space-y-3">' +
            bgHtml +
            '<div><label for="scNameIn" class="text-[10.5px] text-[#a1a1ad] block mb-1">Nama di Kartu</label>' +
            '<input id="scNameIn" type="text" maxlength="28" value="' + esc(_userName) + '" class="nk-soul-input" /></div>' +
            '<div><p class="text-[10.5px] text-[#a1a1ad] mb-1.5">Tema Desain (jika tanpa foto)</p><div class="flex flex-wrap gap-1.5">' + skinBtns + '</div></div>' +
            '<p class="text-[10px] text-[#9c9ca8]">Top 3 lagu diambil otomatis dari lagu yang paling sering dan paling lama kamu putar.</p>' +
          '</div>';
        const ni = document.getElementById("scNameIn");
        if (ni) ni.oninput = function () { _userName = this.value; renderStage(); };
      } else {
        const styleBtns = Object.keys(POSTER_STYLES).map(function (k) {
          const on = k === _posterStyle;
          return '<button type="button" data-sc-pstyle="' + k + '" class="px-3 py-1 rounded-full text-[11px] border transition-all ' +
            (on ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "bg-white/5 text-[#e4e4ec] border-white/15 hover:border-white/30") + '">' + POSTER_STYLES[k].label + '</button>';
        }).join("");
        const cues = getAvailableCues();
        const cueHtml = cues.length > 0
          ? cues.map(function (c, i) {
            const on = _selectedCues.indexOf(c.text) !== -1;
            return '<button type="button" data-sc-cue="' + i + '" class="nk-quote-chip ' + (on ? "on" : "") + '">' + esc(c.text) + '</button>';
          }).join("")
          : '<p class="text-[11px] text-[#9c9ca8]">Putar lagu berlirik atau ketik kutipan lirik sendiri di bawah.</p>';
        pane.innerHTML =
          '<div class="space-y-3">' +
            bgHtml +
            '<div><p class="text-[10.5px] text-[#a1a1ad] mb-1.5">Tata Letak Poster Lirik</p><div class="flex flex-wrap gap-1.5">' + styleBtns + '</div></div>' +
            '<div><p class="text-[10.5px] text-[#a1a1ad] mb-1.5">Tema Desain (jika tanpa foto)</p><div class="flex flex-wrap gap-1.5">' + skinBtns + '</div></div>' +
            '<div><p class="text-[10.5px] text-[#a1a1ad] mb-1">Pilih Maks. 4 Baris Lirik Lagu Aktif</p>' +
            '<div class="space-y-1 max-h-36 overflow-y-auto pr-1">' + cueHtml + '</div></div>' +
            '<div><label for="scQuoteIn" class="text-[10.5px] text-[#a1a1ad] block mb-1">Atau Ketik Kutipan Sendiri</label>' +
            '<textarea id="scQuoteIn" rows="2" placeholder="Ketik bait lirik favoritmu..." class="nk-soul-input">' + esc(_customQuote) + '</textarea></div>' +
          '</div>';
        pane.querySelectorAll("[data-sc-pstyle]").forEach(function (b) {
          b.onclick = function () { _posterStyle = b.getAttribute("data-sc-pstyle"); renderControls(); renderStage(); };
        });
        pane.querySelectorAll("[data-sc-cue]").forEach(function (b) {
          b.onclick = function () {
            const txt = cues[parseInt(b.getAttribute("data-sc-cue"), 10)].text;
            const idx = _selectedCues.indexOf(txt);
            if (idx !== -1) _selectedCues.splice(idx, 1);
            else {
              if (_selectedCues.length >= 4) _selectedCues.shift();
              _selectedCues.push(txt);
            }
            _customQuote = "";
            renderControls(); renderStage();
          };
        });
        const qi = document.getElementById("scQuoteIn");
        if (qi) qi.oninput = function () { _customQuote = this.value; renderStage(); };
      }

      wireBgUploadControls();
      pane.querySelectorAll("[data-sc-skin]").forEach(function (b) {
        b.onclick = function () {
          _skin = b.getAttribute("data-sc-skin");
          if (_bgUrl) {
            if (_bgUrl.indexOf("blob:") === 0) try { URL.revokeObjectURL(_bgUrl); } catch (er) {}
            _bgUrl = ""; _bgNatW = 0; _bgNatH = 0;
          }
          renderControls(); renderStage();
        };
      });
    }

    function resolveAbsUrl(u) {
      const fb = COVER_NAKANODE || "./cover-nakanode.jpg";
      if (!u) {
        try { return new URL(fb, location.href).href; } catch (e) { return fb; }
      }
      if (u.indexOf("blob:") === 0 || u.indexOf("data:") === 0) return u;
      try { return new URL(u, location.href).href; } catch (e) { return u; }
    }

    function loadImgOnce(url, useCors) {
      return new Promise(function (resolve) {
        const img = new Image();
        if (useCors) img.crossOrigin = "anonymous";
        let settled = false;
        const done = function (res) { if (!settled) { settled = true; resolve(res); } };
        const timer = setTimeout(function () { done(null); }, 10000);
        img.onload = function () {
          clearTimeout(timer);
          done(img.naturalWidth > 0 ? img : null);
        };
        img.onerror = function () {
          clearTimeout(timer);
          done(null);
        };
        img.src = url;
      });
    }

    async function loadImg(src) {
      const abs = resolveAbsUrl(src);
      const isInline = abs.indexOf("blob:") === 0 || abs.indexOf("data:") === 0;
      if (isInline) {
        const res = await loadImgOnce(abs, false);
        if (res) return res;
      } else if (abs.indexOf(location.origin) === 0) {
        const res = await loadImgOnce(abs, false);
        if (res) return res;
      } else {
        // Route cross-origin external art (e.g. archive.org/services/img/...) through Node cover proxy /api/cover?url=
        // so Canvas export gets genuine cover pixels without CORS tainting or Edge 400 errors!
        const proxied = "/api/cover?url=" + encodeURIComponent(abs);
        const viaProxy = await loadImgOnce(proxied, false);
        if (viaProxy) return viaProxy;
        const direct = await loadImgOnce(abs, true);
        if (direct) return direct;
      }
      const fbAbs = resolveAbsUrl(COVER_NAKANODE);
      if (abs !== fbAbs) {
        const fbImg = await loadImgOnce(fbAbs, false);
        if (fbImg) return fbImg;
      }
      return null;
    }

    function roundedRectPath(g, x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      g.beginPath();
      g.moveTo(x + rad, y);
      g.arcTo(x + w, y, x + w, y + h, rad);
      g.arcTo(x + w, y + h, x, y + h, rad);
      g.arcTo(x, y + h, x, y, rad);
      g.arcTo(x, y, x + w, y, rad);
      g.closePath();
    }

    function drawRoundImage(g, img, x, y, w, h, r, accent) {
      g.save();
      roundedRectPath(g, x, y, w, h, r);
      g.clip();
      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        const iw = img.naturalWidth, ih = img.naturalHeight;
        const sc = Math.max(w / iw, h / ih);
        const dw = iw * sc, dh = ih * sc;
        g.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
      } else {
        const gr = g.createLinearGradient(x, y, x + w, y + h);
        gr.addColorStop(0, "#242736"); gr.addColorStop(1, "#0b0c12");
        g.fillStyle = gr; g.fillRect(x, y, w, h);
        g.strokeStyle = accent || "#ff6b4a";
        g.lineWidth = Math.max(2, w * 0.035);
        g.beginPath(); g.arc(x + w / 2, y + h / 2, w * 0.28, 0, Math.PI * 2); g.stroke();
      }
      g.restore();
    }

    function drawCoverWithVinylCanvas(g, img, x, y, size, rad, accent, borderCol) {
      const vx = x + size * 0.86;
      const vy = y + size * 0.5;
      const vr = size * 0.43;

      g.save();
      g.shadowColor = "rgba(0,0,0,0.48)";
      g.shadowBlur = 24;
      g.shadowOffsetY = 8;
      g.beginPath(); g.arc(vx, vy, vr, 0, Math.PI * 2);
      const vg = g.createRadialGradient(vx, vy, vr * 0.15, vx, vy, vr);
      vg.addColorStop(0, "#1d202b"); vg.addColorStop(0.6, "#0c0d12"); vg.addColorStop(1, "#222534");
      g.fillStyle = vg; g.fill();
      g.restore();

      g.save();
      g.strokeStyle = "rgba(255,255,255,0.16)"; g.lineWidth = 1.5;
      g.beginPath(); g.arc(vx, vy, vr, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(vx, vy, vr * 0.65, 0, Math.PI * 2); g.stroke();
      g.fillStyle = accent;
      g.beginPath(); g.arc(vx, vy, vr * 0.30, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#090a0e";
      g.beginPath(); g.arc(vx, vy, vr * 0.09, 0, Math.PI * 2); g.fill();
      g.restore();

      g.save();
      g.shadowColor = "rgba(0,0,0,0.55)";
      g.shadowBlur = 28;
      g.shadowOffsetY = 12;
      roundedRectPath(g, x, y, size, size, rad);
      g.fillStyle = "#11131a"; g.fill();
      g.restore();

      drawRoundImage(g, img, x, y, size, size, rad, accent);

      g.save();
      roundedRectPath(g, x, y, size, size, rad);
      g.strokeStyle = borderCol; g.lineWidth = 2; g.stroke();
      g.restore();
    }

    function createBlurredGlassSource(srcCanvas, W, H) {
      try {
        const bw = Math.round(W / 4), bh = Math.round(H / 4);
        const bc = document.createElement("canvas");
        bc.width = bw; bc.height = bh;
        const bg = bc.getContext("2d");
        bg.filter = "blur(16px) saturate(1.45) contrast(1.06)";
        bg.drawImage(srcCanvas, 0, 0, bw, bh);
        return bc;
      } catch (e) { return null; }
    }

    function drawGlassPanelCanvas(g, glassBg, W, H, x, y, w, h, r, sk) {
      g.save();
      g.shadowColor = "rgba(0,0,0,0.45)";
      g.shadowBlur = 40;
      g.shadowOffsetY = 16;
      roundedRectPath(g, x, y, w, h, r);
      g.fillStyle = sk.isPaper ? "rgba(255,253,248,0.60)" : "rgba(10,12,18,0.45)";
      g.fill();
      g.restore();

      g.save();
      roundedRectPath(g, x, y, w, h, r);
      g.clip();
      if (glassBg && !sk.isPaper) {
        g.drawImage(glassBg, 0, 0, W, H);
      }
      const tint = g.createLinearGradient(x, y, x, y + h);
      if (sk.isPaper) {
        tint.addColorStop(0, "rgba(255,253,248,0.82)");
        tint.addColorStop(1, "rgba(241,234,221,0.88)");
      } else {
        tint.addColorStop(0, "rgba(22,25,36,0.58)");
        tint.addColorStop(1, "rgba(8,10,15,0.74)");
      }
      g.fillStyle = tint; g.fillRect(x, y, w, h);

      const spec = g.createRadialGradient(x + w * 0.22, y, 0, x + w * 0.22, y, w * 0.72);
      spec.addColorStop(0, sk.isPaper ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.14)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = spec; g.fillRect(x, y, w, h);
      g.restore();

      g.save();
      roundedRectPath(g, x, y, w, h, r);
      g.strokeStyle = sk.border; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.moveTo(x + r, y + 1.5); g.lineTo(x + w - r, y + 1.5);
      const lip = g.createLinearGradient(x + r, y, x + w - r, y);
      lip.addColorStop(0, "rgba(255,255,255,0.06)");
      lip.addColorStop(0.5, sk.isPaper ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.48)");
      lip.addColorStop(1, "rgba(255,255,255,0.06)");
      g.strokeStyle = lip; g.lineWidth = 2.5; g.stroke();
      g.restore();
    }

    function drawBarcodeCanvas(g, seed, x, y, color) {
      g.save();
      g.fillStyle = color;
      for (let i = 0; i < 20; i++) {
        const v = Math.abs(Math.sin(seed * 0.17 + i * 1.43));
        const h = Math.round(12 + v * 38);
        const yy = y + Math.round((50 - h) / 2);
        g.fillRect(x + i * 13, yy, 6, h);
      }
      g.restore();
    }

    function wrapLinesCanvas(g, text, maxW, maxLines) {
      const words = String(text || "").split(/\s+/);
      const out = [];
      let cur = "";
      for (let i = 0; i < words.length; i++) {
        const test = cur ? (cur + " " + words[i]) : words[i];
        if (g.measureText(test).width > maxW && cur) {
          out.push(cur);
          cur = words[i];
          if (out.length >= maxLines - 1) break;
        } else {
          cur = test;
        }
      }
      if (cur && out.length < maxLines) out.push(cur);
      return out.length ? out : [String(text || "")];
    }

    async function exportPng() {
      const baseSk = SKINS[_skin] || SKINS.glass;
      const sk = activePalette(baseSk);
      const W = 1080;
      const H = _tab === "dna" ? 1920 : 1350;
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const g = c.getContext("2d");

      const leadTrack = _tab === "dna" ? (computeDNA().topTracks[0] || state.tracks[0]) : (state.currentTrack || state.tracks[0]);
      const mainCov = await loadImg(leadTrack.cover || COVER_NAKANODE);

      if (_bgUrl) {
        g.fillStyle = "#090a0f"; g.fillRect(0, 0, W, H);
        const uImg = await loadImg(_bgUrl);
        if (uImg) {
          g.save();
          if (_bgBlur > 0) g.filter = "blur(" + (_bgBlur * 2.2) + "px)";
          const baseSc = Math.max(W / uImg.width, H / uImg.height);
          g.translate(W / 2 + (_bgX / 100) * W, H / 2 + (_bgY / 100) * H);
          g.scale((_bgFlipX ? -1 : 1) * _bgScale * baseSc, _bgScale * baseSc);
          g.drawImage(uImg, -uImg.width / 2, -uImg.height / 2);
          g.restore();
        }
        const scrimG = g.createLinearGradient(0, 0, 0, H);
        scrimG.addColorStop(0, "rgba(6,7,11," + (_bgDim / 100) + ")");
        scrimG.addColorStop(1, "rgba(6,7,11," + Math.min(0.86, (_bgDim + 20) / 100) + ")");
        g.fillStyle = scrimG; g.fillRect(0, 0, W, H);
      } else if (baseSk.isPaper) {
        const bgGrad = g.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, "#f5f1e7"); bgGrad.addColorStop(1, "#eae3d4");
        g.fillStyle = bgGrad; g.fillRect(0, 0, W, H);
      } else {
        const bgGrad = g.createLinearGradient(0, 0, W, H);
        bgGrad.addColorStop(0, "#1d1f29"); bgGrad.addColorStop(1, "#0a0b10");
        g.fillStyle = bgGrad; g.fillRect(0, 0, W, H);
        if (baseSk.useCoverBg && mainCov) {
          g.save();
          g.filter = "blur(90px) saturate(1.75) brightness(0.42)";
          const sc = Math.max((W + 180) / mainCov.width, (H + 180) / mainCov.height);
          g.drawImage(mainCov, W / 2 - (mainCov.width * sc) / 2, H / 2 - (mainCov.height * sc) / 2, mainCov.width * sc, mainCov.height * sc);
          g.restore();
        }
      }

      const glassBg = createBlurredGlassSource(c, W, H);

      if (_tab === "dna") {
        const dna = computeDNA();
        const miniCovs = await Promise.all(dna.topTracks.map(function (t) { return loadImg(t.cover || COVER_NAKANODE); }));

        // Top badge pill & Header
        drawGlassPanelCanvas(g, glassBg, W, H, 76, 86, 430, 52, 26, sk);
        g.fillStyle = sk.accent;
        g.beginPath(); g.arc(106, 112, 8, 0, Math.PI * 2); g.fill();
        g.font = "bold 24px monospace";
        g.fillText("SONIC PASSPORT • " + dna.archetype.tag, 128, 121);

        g.fillStyle = sk.ink; g.font = "bold 52px sans-serif";
        g.fillText((_userName || "Pendengar NadaKu").slice(0, 22), 76, 206);
        drawCoverWithVinylCanvas(g, mainCov, W - 294, 86, 166, 30, sk.accent, sk.border);

        // Archetype Heading + Serif italic sub
        g.fillStyle = sk.ink; g.font = "bold 76px sans-serif";
        g.fillText(dna.archetype.title, 76, 356);
        g.fillStyle = sk.sub; g.font = "italic 34px Georgia, serif";
        g.fillText(dna.archetype.sub, 76, 412);

        // Glass Pod 1: Radar + Micro Progress Bars
        drawGlassPanelCanvas(g, glassBg, W, H, 76, 476, W - 152, 460, 40, sk);
        const rcx = 300, rcy = 706, R = 148;
        const dm = (dna.radar.Melankoli / 100) * R, de = (dna.radar.Energi / 100) * R, da = (dna.radar.Akustik / 100) * R, dx = (dna.radar.Eksplorasi / 100) * R;
        [0.45, 0.75, 1.0].forEach(function (f) {
          g.beginPath(); g.moveTo(rcx, rcy - R * f); g.lineTo(rcx + R * f, rcy); g.lineTo(rcx, rcy + R * f); g.lineTo(rcx - R * f, rcy); g.closePath();
          g.strokeStyle = sk.rule; g.lineWidth = 2; g.stroke();
        });
        g.beginPath(); g.moveTo(rcx, rcy - R); g.lineTo(rcx, rcy + R);
        g.moveTo(rcx - R, rcy); g.lineTo(rcx + R, rcy); g.stroke();
        g.beginPath(); g.moveTo(rcx, rcy - dm); g.lineTo(rcx + de, rcy); g.lineTo(rcx, rcy + da); g.lineTo(rcx - dx, rcy); g.closePath();
        g.fillStyle = sk.accent + "47"; g.fill();
        g.strokeStyle = sk.accent; g.lineWidth = 4.5; g.stroke();

        const barRows = [
          { k: "MELANKOLI", v: dna.radar.Melankoli, y: 552 },
          { k: "ENERGI", v: dna.radar.Energi, y: 638 },
          { k: "AKUSTIK", v: dna.radar.Akustik, y: 724 },
          { k: "EKSPLORASI", v: dna.radar.Eksplorasi, y: 810 }
        ];
        barRows.forEach(function (br) {
          g.fillStyle = sk.sub; g.font = "bold 24px monospace";
          g.fillText(br.k, 540, br.y);
          g.fillStyle = sk.ink; g.textAlign = "right";
          g.fillText(String(br.v), W - 122, br.y);
          g.textAlign = "left";
          roundedRectPath(g, 540, br.y + 16, W - 662, 12, 6);
          g.fillStyle = sk.rule; g.fill();
          roundedRectPath(g, 540, br.y + 16, Math.round((W - 662) * (br.v / 100)), 12, 6);
          const bg = g.createLinearGradient(540, 0, W - 122, 0);
          bg.addColorStop(0, sk.accent); bg.addColorStop(1, "#ffb38a");
          g.fillStyle = bg; g.fill();
        });

        // Glass Pod 2: Top 3 Ranked Tracks
        drawGlassPanelCanvas(g, glassBg, W, H, 76, 978, W - 152, 636, 40, sk);
        g.fillStyle = sk.sub; g.font = "bold 25px monospace";
        g.fillText("TERSERING & TERLAMA DIPUTAR", 122, 1044);

        let ty = 1094;
        dna.topTracks.forEach(function (t, i) {
          roundedRectPath(g, 122, ty + 32, 48, 38, 12);
          g.fillStyle = i === 0 ? sk.accent : sk.rule; g.fill();
          g.fillStyle = i === 0 ? "#090a0e" : sk.ink;
          g.font = "bold 24px monospace"; g.textAlign = "center";
          g.fillText("0" + (i + 1), 146, ty + 60);
          g.textAlign = "left";

          drawRoundImage(g, miniCovs[i], 192, ty + 4, 96, 96, 18, sk.accent);
          g.fillStyle = sk.ink; g.font = "bold 36px sans-serif";
          g.fillText(t.title.slice(0, 24), 314, ty + 46);
          g.fillStyle = sk.sub; g.font = "27px sans-serif";
          g.fillText(t.artist.slice(0, 26), 314, ty + 88);

          if (t._statLabel) {
            g.font = "bold 23px monospace";
            const tw = g.measureText(t._statLabel).width + 32;
            roundedRectPath(g, W - 122 - tw, ty + 30, tw, 44, 22);
            g.fillStyle = "rgba(255,85,51,0.18)"; g.fill();
            g.strokeStyle = "rgba(255,107,74,0.38)"; g.lineWidth = 2; g.stroke();
            g.fillStyle = sk.isPaper ? sk.accent : "#ffd1c2";
            g.textAlign = "center";
            g.fillText(t._statLabel, W - 122 - tw / 2, ty + 59);
            g.textAlign = "left";
          }
          if (i < 2) { g.fillStyle = sk.rule; g.fillRect(122, ty + 132, W - 244, 2); }
          ty += 164;
        });

        // Footer
        g.fillStyle = sk.ink; g.font = "bold 30px monospace";
        g.fillText("STREAK " + dna.stats.streak + "H  •  " + dna.stats.totalMins + " MENIT", 76, H - 134);
        g.fillStyle = sk.sub; g.font = "26px monospace";
        g.fillText("nadakufy.my.id", 76, H - 88);
        drawBarcodeCanvas(g, dna.hash, W - 344, H - 144, sk.ink);
      } else {
        const lines = _customQuote.trim()
          ? _customQuote.trim().split("\n").slice(0, 4)
          : (_selectedCues.length > 0 ? _selectedCues : ["Waktu pertama kali", "Kulihat dirimu hadir"]);
        const seed = leadTrack.id.length * 97 + lines.join("").length;

        if (_posterStyle === "open") {
          drawGlassPanelCanvas(g, glassBg, W, H, 68, 68, 620, 118, 59, sk);
          drawRoundImage(g, mainCov, 86, 86, 82, 82, 41, sk.accent);
          g.fillStyle = sk.ink; g.font = "bold 32px sans-serif";
          g.fillText((leadTrack.title || "").slice(0, 22), 188, 124);
          g.fillStyle = sk.sub; g.font = "25px sans-serif";
          g.fillText((leadTrack.artist || "").slice(0, 26), 188, 160);

          const vg = g.createLinearGradient(0, H * 0.45, 0, H);
          vg.addColorStop(0, "rgba(6,7,11,0)");
          vg.addColorStop(1, "rgba(6,7,11,0.82)");
          g.fillStyle = vg; g.fillRect(0, H * 0.45, W, H * 0.55);

          g.fillStyle = sk.accent; g.font = "bold 88px Georgia, serif";
          g.fillText("“", 68, H - 560);
          let qy = H - 480;
          g.font = "bold " + (lines.length <= 2 ? 64 : 52) + "px sans-serif";
          lines.forEach(function (ln, idx) {
            g.save();
            g.shadowColor = "rgba(0,0,0,0.72)"; g.shadowBlur = 24;
            g.fillStyle = idx === 0 ? sk.ink : sk.sub;
            const wrapped = wrapLinesCanvas(g, ln, W - 150, 2);
            wrapped.forEach(function (wln) {
              g.fillText(wln, 68, qy);
              qy += lines.length <= 2 ? 84 : 70;
            });
            g.restore();
          });

          g.fillStyle = sk.rule; g.fillRect(68, H - 156, W - 136, 2);
          g.fillStyle = sk.sub; g.font = "bold 25px monospace";
          g.fillText("NADAKUFY  •  LYRIC FILM", 68, H - 92);
          drawBarcodeCanvas(g, seed, W - 336, H - 122, sk.ink);
        } else if (_posterStyle === "editorial") {
          g.fillStyle = sk.accent; g.font = "bold 26px monospace";
          g.fillText("SIDE A // ARCHIVE", 76, 118);
          g.fillStyle = sk.sub; g.textAlign = "right";
          g.fillText("EDISI 2026", W - 76, 118);
          g.textAlign = "left";
          g.fillStyle = sk.rule; g.fillRect(76, 148, W - 152, 2);

          drawCoverWithVinylCanvas(g, mainCov, 76, 198, 224, 34, sk.accent, sk.border);
          g.fillStyle = sk.ink; g.font = "bold 52px sans-serif";
          g.fillText((leadTrack.title || "").slice(0, 20), 392, 286);
          g.fillStyle = sk.sub; g.font = "italic 38px Georgia, serif";
          g.fillText((leadTrack.artist || "").slice(0, 24), 392, 348);

          drawGlassPanelCanvas(g, glassBg, W, H, 76, 492, W - 152, 782, 42, sk);
          g.fillStyle = sk.accent; g.font = "bold 92px Georgia, serif";
          g.fillText("“", 128, 608);

          let qy = 696;
          g.font = "bold " + (lines.length <= 2 ? 62 : 52) + "px sans-serif";
          lines.forEach(function (ln, idx) {
            g.fillStyle = idx === 0 ? sk.ink : sk.sub;
            const wrapped = wrapLinesCanvas(g, ln, W - 260, 2);
            wrapped.forEach(function (wln) {
              g.fillText(wln, 128, qy);
              qy += lines.length <= 2 ? 82 : 70;
            });
          });

          g.fillStyle = sk.rule; g.fillRect(128, 1138, W - 256, 2);
          g.fillStyle = sk.sub; g.font = "bold 25px monospace";
          g.fillText("NADAKU STUDIO  •  HD", 128, 1212);
          drawBarcodeCanvas(g, seed, W - 392, 1180, sk.ink);
        } else {
          // "glass": Kaca Melayang player poster
          drawGlassPanelCanvas(g, glassBg, W, H, 76, 76, 280, 50, 25, sk);
          g.fillStyle = sk.accent; g.beginPath(); g.arc(106, 101, 7, 0, Math.PI * 2); g.fill();
          g.fillStyle = sk.ink; g.font = "bold 22px monospace";
          g.fillText("NOW PLAYING", 126, 109);
          g.fillStyle = sk.sub; g.font = "bold 24px monospace"; g.textAlign = "right";
          g.fillText("2026", W - 76, 109); g.textAlign = "left";

          const cardTop = 442;
          drawGlassPanelCanvas(g, glassBg, W, H, 76, cardTop, W - 152, H - cardTop - 76, 44, sk);
          drawCoverWithVinylCanvas(g, mainCov, 126, cardTop + 48, 184, 28, sk.accent, sk.border);

          g.fillStyle = sk.accent; g.font = "bold 24px monospace";
          g.fillText("LYRIC EDITION", 392, cardTop + 98);
          g.fillStyle = sk.ink; g.font = "bold 46px sans-serif";
          g.fillText((leadTrack.title || "").slice(0, 20), 392, cardTop + 158);
          g.fillStyle = sk.sub; g.font = "34px sans-serif";
          g.fillText((leadTrack.artist || "").slice(0, 24), 392, cardTop + 206);

          g.fillStyle = sk.rule; g.fillRect(126, cardTop + 266, W - 252, 2);

          g.fillStyle = sk.accent; g.font = "bold 86px Georgia, serif";
          g.fillText("“", 126, cardTop + 362);

          let qy = cardTop + 436;
          g.font = "bold " + (lines.length <= 2 ? 58 : 48) + "px sans-serif";
          lines.forEach(function (ln, idx) {
            g.fillStyle = idx === 0 ? sk.ink : sk.sub;
            const wrapped = wrapLinesCanvas(g, ln, W - 252, 2);
            wrapped.forEach(function (wln) {
              g.fillText(wln, 126, qy);
              qy += lines.length <= 2 ? 78 : 66;
            });
          });

          // Scrubber bar & footer inside floating glass card
          roundedRectPath(g, 126, H - 208, W - 252, 10, 5);
          g.fillStyle = sk.rule; g.fill();
          roundedRectPath(g, 126, H - 208, Math.round((W - 252) * 0.42), 10, 5);
          const sGrad = g.createLinearGradient(126, 0, W - 126, 0);
          sGrad.addColorStop(0, sk.accent); sGrad.addColorStop(1, "#ffb38a");
          g.fillStyle = sGrad; g.fill();

          g.fillStyle = sk.sub; g.font = "bold 24px monospace";
          g.fillText("nadakufy.my.id", 126, H - 134);
          drawBarcodeCanvas(g, seed, W - 392, H - 166, sk.ink);
        }
      }

      const filename = _tab === "dna" ? "nadakufy-kartu-jiwa-3d.png" : "nadakufy-poster-lirik.png";
      await new Promise(function (resolve) {
        if (c.toBlob) {
          c.toBlob(function (blob) {
            if (!blob) {
              const a = document.createElement("a");
              a.href = c.toDataURL("image/png");
              a.download = filename;
              document.body.appendChild(a); a.click(); a.remove();
              return resolve();
            }
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = filename;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(function () { try { URL.revokeObjectURL(url); } catch (er) {} }, 5000);
            resolve();
          }, "image/png");
        } else {
          const a = document.createElement("a");
          a.href = c.toDataURL("image/png");
          a.download = filename;
          document.body.appendChild(a); a.click(); a.remove();
          resolve();
        }
      });
      showToast("PNG HD berhasil diunduh");
      return { filename: filename, width: W, height: H, canvas: c };
    }

    function ensureModal() {
      injectSoulCSS();
      let modal = document.getElementById("soulCardModal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "soulCardModal";
        modal.className = "nk-modal-backdrop hidden";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "Kartu Jiwa Musik & Poster Lirik");
        document.body.appendChild(modal);
      }
      if (!modal.getAttribute("data-built")) {
        modal.setAttribute("data-built", "1");
        modal.innerHTML =
          '<div class="nk-soul-modal space-y-4">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">' +
              '<div class="flex items-center gap-2 nk-glass-dock rounded-full p-1">' +
                '<button type="button" data-sc-tab="dna" class="px-3 py-1 rounded-full text-xs font-semibold">Kartu Jiwa 3D</button>' +
                '<button type="button" data-sc-tab="lyric" class="px-3 py-1 rounded-full text-xs font-semibold">Poster Lirik</button>' +
              '</div>' +
              '<div class="flex items-center gap-2">' +
                '<button id="scExportBtn" type="button" class="aurora-btn px-3.5 py-1.5 rounded-full text-xs">Unduh PNG HD</button>' +
                '<button id="scCloseBtn" type="button" class="nk-glass-pill px-3 py-1.5 rounded-full text-xs text-[#f4f3ef]">Tutup</button>' +
              '</div>' +
            '</div>' +
            '<div class="nk-soul-grid">' +
              '<div id="soulStageBox" class="nk-holo-stage"></div>' +
              '<div id="soulControlPane" class="p-4 rounded-2xl bg-black/45 border border-white/15"></div>' +
            '</div>' +
          '</div>';
        document.getElementById("scCloseBtn").onclick = close;
        document.getElementById("scExportBtn").onclick = function () { exportPng(); };
        modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
        modal.querySelectorAll("[data-sc-tab]").forEach(function (b) {
          b.onclick = function () { switchTab(b.getAttribute("data-sc-tab")); };
        });
      }
      return modal;
    }

    function switchTab(t) {
      _tab = t === "lyric" ? "lyric" : "dna";
      const modal = ensureModal();
      modal.querySelectorAll("[data-sc-tab]").forEach(function (b) {
        const on = b.getAttribute("data-sc-tab") === _tab;
        b.className = "px-3 py-1 rounded-full text-xs font-semibold transition-all " + (on ? "nk-nav-active" : "text-[#b5b5c0]");
      });
      if (_tab === "lyric" && ctx.loadLyricsForCurrent && getAvailableCues().length === 0) {
        Promise.resolve(ctx.loadLyricsForCurrent()).then(function () {
          let tries = 0;
          const poll = setInterval(function () {
            tries++;
            if (_tab !== "lyric" || tries > 20 || getAvailableCues().length > 0) {
              clearInterval(poll);
              if (_tab === "lyric" && getAvailableCues().length > 0) { renderControls(); renderStage(); }
            }
          }, 150);
        });
      }
      renderControls();
      renderStage();
    }

    function open(defaultTab) {
      ensureModal().classList.remove("hidden");
      switchTab(defaultTab || _tab);
    }

    function close() {
      const modal = document.getElementById("soulCardModal");
      if (modal) modal.classList.add("hidden");
    }

    return { open: open, close: close, switchTab: switchTab, exportPng: exportPng, computeDNA: computeDNA };
  }

  window.__NkSoulCreate = createSoulCard;
  if (window.NadaKuSoulCtx) {
    window.__NkSoulImpl = createSoulCard(window.NadaKuSoulCtx);
  }
})();

