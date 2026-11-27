(function () {
  function injectPopupCSS() {
    if (document.getElementById("nkPopupCssInjected")) return;
    const st = document.createElement("style");
    st.id = "nkPopupCssInjected";
    st.textContent =
      ".nk-fp-wrap{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:75;pointer-events:auto;max-width:calc(100vw - 20px)}" +
      ".nk-fp-shell{width:min(196px,calc(100vw - 32px));border-radius:999px;padding:4px 10px 4px 5px;background-color:rgba(10,11,16,0.78);background-image:radial-gradient(240px circle at var(--gx,var(--nk-gx,32%)) var(--gy,var(--nk-gy,18%)),rgba(255,255,255,0.20),transparent 54%),linear-gradient(175deg,rgba(255,255,255,0.16) 0%,rgba(255,255,255,0.02) 24%,rgba(0,0,0,0.32) 74%,rgba(var(--np-tint,255,85,51),0.16) 100%);backdrop-filter:blur(36px) saturate(210%) contrast(1.08);-webkit-backdrop-filter:blur(36px) saturate(210%) contrast(1.08);border:1px solid rgba(255,255,255,0.26);box-shadow:0 18px 44px rgba(0,0,0,0.84),inset 0 1px 0 rgba(255,255,255,0.44),inset 0 -1.5px 0 rgba(0,0,0,0.68);color:#f4f3ef;cursor:pointer;transition:width .26s cubic-bezier(.22,1,.36,1),border-radius .22s ease,padding .22s ease,box-shadow .22s ease;overflow:hidden}" +
      ".nk-fp-shell.expanded{width:min(316px,calc(100vw - 24px));border-radius:20px;padding:10px 12px 10px;cursor:default;box-shadow:0 28px 64px -8px rgba(0,0,0,0.90),inset 0 1px 0 rgba(255,255,255,0.46),inset 0 -1.5px 0 rgba(0,0,0,0.72),0 0 0 1px rgba(255,255,255,0.10)}" +
      ".nk-fp-dock{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:4px 8px;border-radius:999px;background-color:rgba(6,7,11,0.68);background-image:linear-gradient(180deg,rgba(255,255,255,0.11) 0%,rgba(255,255,255,0.01) 30%,rgba(0,0,0,0.35) 100%);border:1px solid rgba(255,255,255,0.22);backdrop-filter:blur(20px) saturate(185%);-webkit-backdrop-filter:blur(20px) saturate(185%);box-shadow:inset 0 1px 0 rgba(255,255,255,0.32),inset 0 -1.5px 0 rgba(0,0,0,0.65),0 8px 20px rgba(0,0,0,0.52)}" +
      ".nk-fp-compact-row{display:flex;align-items:center;gap:7px;min-width:0}" +
      ".nk-fp-shell.expanded .nk-fp-compact-row{display:none}" +
      ".nk-fp-expanded-box{display:none;flex-direction:column;gap:6px}" +
      ".nk-fp-shell.expanded .nk-fp-expanded-box{display:flex}" +
      ".nk-fp-range{-webkit-appearance:none;appearance:none;width:100%;height:14px;background:transparent;cursor:pointer;margin:0}" +
      ".nk-fp-range::-webkit-slider-runnable-track{height:3px;border-radius:999px;background:rgba(255,255,255,0.22)}" +
      ".nk-fp-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:10px;height:10px;border-radius:50%;background:#ffffff;margin-top:-3.5px;box-shadow:0 1px 4px rgba(0,0,0,0.45)}" +
      "[data-fp-action] svg{pointer-events:none}";
    document.head.appendChild(st);
  }

  function createFloatingPopup(ctx) {
    const state = ctx.state;
    const formatSeconds = ctx.formatSeconds;
    const esc = ctx.esc;
    const showToast = ctx.showToast;
    const COVER_NAKANODE = ctx.COVER_NAKANODE;

    let _inPage = false;
    let _expanded = false;
    let _dismissed = false;
    let _pipWin = null;
    let _videoEl = null;
    let _canvasEl = null;
    let _canvasTimer = null;
    let _autoPiPArmed = false;
    let _lastSnapshotKey = "";

    const SVG = {
      eq: '<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false"><rect x="1" y="9" width="2.2" height="5" rx="1.1"/><rect x="5" y="6" width="2.2" height="8" rx="1.1"/><rect x="9" y="3" width="2.2" height="11" rx="1.1"/><rect x="13" y="7" width="2.2" height="7" rx="1.1"/></svg>',
      heartOff: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true" focusable="false"><path stroke-linecap="round" stroke-linejoin="round" d="M12 20.5l-1.35-1.23C5.4 14.5 2 11.4 2 7.6 2 4.5 4.42 2.2 7.5 2.2c1.74 0 3.41.82 4.5 2.12C13.09 3.02 14.76 2.2 16.5 2.2 19.58 2.2 22 4.5 22 7.6c0 3.8-3.4 6.9-8.65 11.67L12 20.5z"/></svg>',
      heartOn: '<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 20.5l-1.35-1.23C5.4 14.5 2 11.4 2 7.6 2 4.5 4.42 2.2 7.5 2.2c1.74 0 3.41.82 4.5 2.12C13.09 3.02 14.76 2.2 16.5 2.2 19.58 2.2 22 4.5 22 7.6c0 3.8-3.4 6.9-8.65 11.67L12 20.5z"/></svg>',
      prev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M6 6h2.2v12H6V6zm3.8 6l8.7 6V6l-8.7 6z"/></svg>',
      next: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M15.8 6H18v12h-2.2V6zM5.5 18l8.7-6-8.7-6v12z"/></svg>',
      play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M8 5.2v13.6L19 12 8 5.2z"/></svg>',
      pause: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>',
      lyrics: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" focusable="false"><path stroke-linecap="round" stroke-linejoin="round" d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v9a2.5 2.5 0 01-2.5 2.5H10l-4.2 3.4A.6.6 0 014.8 19.9V17h-.3A2.5 2.5 0 014 14.5v-9z"/><path stroke-linecap="round" d="M8 8.5h8M8 12h5"/></svg>',
      pip: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true" focusable="false"><rect x="3" y="4" width="18" height="15" rx="2.5"/><rect x="11.5" y="10.5" width="7.5" height="5.5" rx="1.2" fill="currentColor" stroke="none"/></svg>'
    };

    function isActive() {
      return Boolean(_inPage || (_pipWin && !_pipWin.closed) || (_videoEl && document.pictureInPictureElement === _videoEl));
    }

    function buildKaraokeLyricHTML(snap, tr) {
      const raw = snap.activeText || (tr ? "Mendengarkan di Nadakufy" : "Pilih lagu");
      const lp = typeof snap.lineProgress === "number" ? snap.lineProgress : 0.45;
      const words = raw.split(/\s+/);
      if (words.length <= 1 || snap.isInstrumental) {
        return '<span style="color:#ffffff;font-weight:700">' + esc(raw) + '</span>';
      }
      const cut = Math.max(1, Math.min(words.length, Math.round(words.length * lp)));
      const sung = words.slice(0, cut).join(" ");
      const rest = words.slice(cut).join(" ");
      return '<span style="color:#ffffff;font-weight:700">' + esc(sung) + '</span>' +
        (rest ? ' <span style="color:rgba(255,255,255,0.58);font-weight:400">' + esc(rest) + '</span>' : '');
    }

    function buildInnerHTML() {
      const tr = state.currentTrack;
      const title = tr ? tr.title : "Belum ada lagu";
      const artist = tr ? tr.artist : "Pilih lagu";
      const cover = tr ? (tr.cover || COVER_NAKANODE) : COVER_NAKANODE;
      const favOn = Boolean(tr && state.favorites.has(tr.id));
      const snap = ctx.getSnapshot();
      const dur = state.duration || (tr && tr.seconds) || 210;
      const cur = Math.min(dur, state.currentTime || 0);
      const rem = Math.max(0, dur - cur);
      const pct = dur > 0 ? Math.min(100, Math.round((cur / dur) * 100)) : 0;

      return '<div class="nk-fp-shell ' + (_expanded ? "expanded" : "") + '" data-fp-shell="1">' +
        '<div class="nk-fp-compact-row" data-fp-expand="1" title="Klik untuk melebarkan pemutar">' +
          '<img class="fp-c-cov" src="' + esc(cover) + '" alt="" width="22" height="22" style="width:22px;height:22px;border-radius:999px;object-fit:cover;flex-shrink:0" />' +
          '<div style="min-width:0;flex:1">' +
            '<div class="fp-c-title" style="font-size:11px;font-weight:600;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(title) + '</div>' +
          '</div>' +
          '<span class="fp-eq-ind" style="display:inline-flex;align-items:center;color:' + (state.isPlaying ? "#f4f3ef" : "#8e8e96") + ';flex-shrink:0">' + SVG.eq + '</span>' +
        '</div>' +
        '<div class="nk-fp-expanded-box">' +
          '<div style="display:flex;align-items:center;gap:10px;min-width:0">' +
            '<img class="fp-e-cov" data-fp-action="collapse" src="' + esc(cover) + '" alt="Cover" width="42" height="42" style="width:42px;height:42px;border-radius:9px;object-fit:cover;flex-shrink:0;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.4)" title="Klik untuk mengecilkan" />' +
            '<div style="min-width:0;flex:1">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px">' +
                '<div class="fp-e-title" style="font-size:12.5px;font-weight:700;letter-spacing:-0.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ffffff">' + esc(title) + '</div>' +
                '<span class="fp-eq-ind" style="display:inline-flex;align-items:center;color:' + (state.isPlaying ? "#ffffff" : "#8e8e96") + ';flex-shrink:0">' + SVG.eq + '</span>' +
              '</div>' +
              '<div class="fp-e-artist" style="font-size:10.5px;color:rgba(255,255,255,0.66);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(artist) + '</div>' +
              '<div class="fp-e-lyric" style="font-size:11px;line-height:1.3;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + buildKaraokeLyricHTML(snap, tr) + '</div>' +
            '</div>' +
          '</div>' +
          '<div>' +
            '<input class="nk-fp-range fp-seek" type="range" min="0" max="100" value="' + pct + '" aria-label="Posisi lagu popup" />' +
            '<div style="display:flex;justify-content:space-between;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:9.5px;color:rgba(255,255,255,0.72);margin-top:1px">' +
              '<span class="fp-cur">' + formatSeconds(cur) + '</span><span class="fp-rem">-' + formatSeconds(rem) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="nk-fp-dock">' +
            '<button type="button" data-fp-action="fav" class="fp-fav" style="background:transparent;border:none;color:' + (favOn ? "#ff5533" : "rgba(255,255,255,0.85)") + ';cursor:pointer;padding:4px;display:inline-flex;align-items:center;justify-content:center" aria-label="Favorit">' + (favOn ? SVG.heartOn : SVG.heartOff) + '</button>' +
            '<div style="display:flex;align-items:center;gap:14px">' +
              '<button type="button" data-fp-action="prev" style="background:transparent;border:none;color:#f4f3ef;cursor:pointer;padding:4px;display:inline-flex" aria-label="Sebelumnya">' + SVG.prev + '</button>' +
              '<button type="button" data-fp-action="pp" class="fp-pp-big" style="width:32px;height:32px;border-radius:50%;background:linear-gradient(180deg,#ffffff 0%,#e6e6ec 100%);color:#121215;border:none;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:inset 0 1px 0 rgba(255,255,255,0.9),0 4px 14px rgba(0,0,0,0.45)" aria-label="Putar atau jeda">' + (state.isPlaying ? SVG.pause : SVG.play) + '</button>' +
              '<button type="button" data-fp-action="next" style="background:transparent;border:none;color:#f4f3ef;cursor:pointer;padding:4px;display:inline-flex" aria-label="Berikutnya">' + SVG.next + '</button>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:2px">' +
              '<button type="button" data-fp-action="pip" style="background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.22);color:#ffffff;cursor:pointer;padding:3px 7px;border-radius:999px;display:inline-flex;align-items:center;gap:3px;font-size:9.5px;font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,0.3)" title="Buka Mengambang di Luar Browser (PiP)" aria-label="Buka jendela mengambang di luar browser">' + SVG.pip + '<span>PiP</span></button>' +
              '<button type="button" data-fp-action="lyrics" style="background:transparent;border:none;color:rgba(255,255,255,0.88);cursor:pointer;padding:4px;display:inline-flex" title="Lirik Lengkap" aria-label="Buka lirik lengkap">' + SVG.lyrics + '</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    function handleAction(action, docRoot) {
      if (action === "pp") ctx.togglePlayPause();
      else if (action === "next") ctx.playNextTrack();
      else if (action === "prev") ctx.playPrevTrack();
      else if (action === "fav" && state.currentTrack) ctx.toggleFavorite(state.currentTrack.id);
      else if (action === "collapse") toggleExpand(false);
      else if (action === "close") close(true);
      else if (action === "pip") openCanvasPiP();
      else if (action === "lyrics") {
        ctx.openFullLyrics();
        try { window.focus(); } catch (e) {}
      }
      if (docRoot) syncRoot(docRoot);
    }

    let _docOutsideWired = false;
    function wireOutsideCollapse() {
      if (_docOutsideWired) return;
      _docOutsideWired = true;
      document.addEventListener("pointerdown", function (e) {
        if (!_inPage || !_expanded) return;
        const box = document.getElementById("nkFloatingPopup");
        if (box && e.target && !box.contains(e.target)) {
          toggleExpand(false);
        }
      }, true);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && _inPage) {
          if (_expanded) toggleExpand(false);
          else close(true);
        }
      });
    }

    function wireRootEvents(rootEl, inPipWindow) {
      rootEl.addEventListener("click", function (e) {
        const actEl = e.target && e.target.closest ? e.target.closest("[data-fp-action]") : null;
        if (actEl) {
          e.stopPropagation();
          handleAction(actEl.getAttribute("data-fp-action"), rootEl);
          return;
        }
        if (!_expanded && e.target && e.target.closest && e.target.closest("[data-fp-expand]")) {
          toggleExpand(true);
        }
      });
      rootEl.addEventListener("input", function (e) {
        if (e.target && e.target.classList && e.target.classList.contains("fp-seek") && state.currentTrack) {
          ctx.seekPercent(parseInt(e.target.value, 10) / 100);
        }
      });
      rootEl.setAttribute("data-fp-wired", inPipWindow ? "pip" : "page");
    }

    function syncRoot(containerEl) {
      if (!containerEl) return;
      const tr = state.currentTrack;
      const shell = containerEl.querySelector(".nk-fp-shell");
      if (!shell) return;
      shell.classList.toggle("expanded", _expanded);
      const snap = ctx.getSnapshot();
      const cov = tr ? (tr.cover || COVER_NAKANODE) : COVER_NAKANODE;
      const title = tr ? tr.title : "Belum ada lagu";
      const artist = tr ? tr.artist : "Pilih lagu";
      const favOn = Boolean(tr && state.favorites.has(tr.id));
      const dur = state.duration || (tr && tr.seconds) || 210;
      const cur = Math.min(dur, state.currentTime || 0);
      const rem = Math.max(0, dur - cur);
      const pct = dur > 0 ? Math.min(100, Math.round((cur / dur) * 100)) : 0;

      const q = function (s) { return containerEl.querySelector(s); };
      const setTxt = function (sel, val) { const el = q(sel); if (el && el.textContent !== val) el.textContent = val; };
      if (q(".fp-c-cov") && q(".fp-c-cov").getAttribute("src") !== cov) q(".fp-c-cov").src = cov;
      if (q(".fp-e-cov") && q(".fp-e-cov").getAttribute("src") !== cov) q(".fp-e-cov").src = cov;
      setTxt(".fp-c-title", title);
      setTxt(".fp-e-title", title);
      setTxt(".fp-e-artist", artist);
      const lyrEl = q(".fp-e-lyric");
      if (lyrEl) {
        const key = (snap.activeText || "") + "|" + Math.round((snap.lineProgress || 0.45) * 10);
        if (key !== _lastSnapshotKey) {
          _lastSnapshotKey = key;
          lyrEl.innerHTML = buildKaraokeLyricHTML(snap, tr);
        }
      }
      setTxt(".fp-cur", formatSeconds(cur));
      setTxt(".fp-rem", "-" + formatSeconds(rem));
      const sk = q(".fp-seek");
      if (sk && parseInt(sk.value, 10) !== pct) sk.value = pct;
      const ppBtn = q(".fp-pp-big");
      if (ppBtn) {
        const wantPause = Boolean(state.isPlaying);
        if (ppBtn.getAttribute("data-state") !== String(wantPause)) {
          ppBtn.setAttribute("data-state", String(wantPause));
          ppBtn.innerHTML = wantPause ? SVG.pause : SVG.play;
        }
      }
      const fv = q(".fp-fav");
      if (fv) {
        fv.style.color = favOn ? "#ff5533" : "rgba(255,255,255,0.85)";
        if (fv.getAttribute("data-fav") !== String(favOn)) {
          fv.setAttribute("data-fav", String(favOn));
          fv.innerHTML = favOn ? SVG.heartOn : SVG.heartOff;
        }
      }
      containerEl.querySelectorAll(".fp-eq-ind").forEach(function (el) {
        el.style.color = state.isPlaying ? "#ffffff" : "#8e8e96";
      });
    }

    function toggleExpand(force) {
      _expanded = typeof force === "boolean" ? force : !_expanded;
      const box = document.getElementById("nkFloatingPopup");
      if (_inPage && box) syncRoot(box);
      if (_pipWin && !_pipWin.closed) {
        try { _pipWin.resizeTo(_expanded ? 404 : 250, _expanded ? 176 : 52); } catch (e) {}
        const pRoot = _pipWin.document.getElementById("pipRoot");
        if (pRoot) syncRoot(pRoot);
      }
      ctx.ensureLyricsPrimed();
    }

    function openInPage(isAuto) {
      if (isAuto && _dismissed) return;
      injectPopupCSS();
      const box = document.getElementById("nkFloatingPopup");
      if (!box) return;
      if (!isAuto) _dismissed = false;
      _inPage = true;
      box.classList.remove("hidden");
      if (!box.getAttribute("data-fp-wired")) {
        box.innerHTML = buildInnerHTML();
        wireRootEvents(box, false);
        wireOutsideCollapse();
      }
      sync(true);
    }

    function loadImageSafe(src, fallbackSrc) {
      return new Promise(function (resolve) {
        if (!src) {
          if (fallbackSrc && fallbackSrc !== src) return loadImageSafe(fallbackSrc, null).then(resolve);
          return resolve(null);
        }
        const img = new Image();
        const isLocal = src.indexOf("blob:") === 0 || src.indexOf("data:") === 0 ||
          (src.indexOf("http://") !== 0 && src.indexOf("https://") !== 0) ||
          src.indexOf(location.origin) === 0;
        if (!isLocal) img.crossOrigin = "anonymous";
        img.onload = function () { resolve(img); };
        img.onerror = function () {
          if (fallbackSrc && fallbackSrc !== src) loadImageSafe(fallbackSrc, null).then(resolve);
          else resolve(null);
        };
        img.src = src;
      });
    }

    function roundRectPath(c2d, x, y, w, h, r) {
      const rad = Math.min(r, w / 2, h / 2);
      c2d.beginPath();
      c2d.moveTo(x + rad, y);
      c2d.arcTo(x + w, y, x + w, y + h, rad);
      c2d.arcTo(x + w, y + h, x, y + h, rad);
      c2d.arcTo(x, y + h, x, y, rad);
      c2d.arcTo(x, y, x + w, y, rad);
      c2d.closePath();
    }

    let _pipStream = null;
    let _pipTrack = null;
    let _covUrlLoaded = "";
    let _covImgCached = null;
    let _frameTick = 0;

    function primeCover(src) {
      const target = src || COVER_NAKANODE;
      if (_covUrlLoaded === target && _covImgCached) return;
      _covUrlLoaded = target;
      loadImageSafe(target, COVER_NAKANODE).then(function (img) {
        if (_covUrlLoaded === target) {
          _covImgCached = img;
          paintCanvasSync();
        }
      });
    }

    function paintCanvasSync() {
      if (!_canvasEl) return;
      const c2d = _canvasEl.getContext("2d");
      if (!c2d) return;
      _frameTick++;
      const W = _canvasEl.width, H = _canvasEl.height;
      const tr = state.currentTrack;
      if (tr) primeCover(tr.cover);

      const grad = c2d.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#261816");
      grad.addColorStop(0.5, "#151417");
      grad.addColorStop(1, "#0f0f13");
      c2d.fillStyle = grad;
      c2d.fillRect(0, 0, W, H);

      if (_covImgCached) {
        c2d.save();
        roundRectPath(c2d, 26, 26, 128, 128, 22);
        c2d.clip();
        c2d.drawImage(_covImgCached, 26, 26, 128, 128);
        c2d.restore();
      } else {
        c2d.fillStyle = "#26262e";
        roundRectPath(c2d, 26, 26, 128, 128, 22);
        c2d.fill();
      }

      // Animated equalizer top-right (changes pixels each tick so Chromium MediaStream stays awake & non-black)
      c2d.fillStyle = "#f4f3ef";
      const phase = _frameTick * 0.55;
      const baseH = state.isPlaying ? [12, 20, 26, 16] : [8, 12, 16, 10];
      for (let i = 0; i < 4; i++) {
        const amp = state.isPlaying ? Math.round(Math.sin(phase + i * 1.4) * 5) : 0;
        const bh = Math.max(5, baseH[i] + amp);
        roundRectPath(c2d, W - 58 + i * 9, 44 - bh, 4, bh, 2);
        c2d.fill();
      }

      c2d.fillStyle = "#ffffff";
      c2d.font = "700 28px Inter, system-ui, sans-serif";
      c2d.fillText(tr ? tr.title : "Nadakufy", 174, 62, W - 245);
      c2d.fillStyle = "rgba(255,255,255,0.72)";
      c2d.font = "500 21px Inter, system-ui, sans-serif";
      c2d.fillText(tr ? tr.artist : "Siap diputar", 174, 96, W - 210);

      // Karaoke lyric highlight line
      const snap = ctx.getSnapshot();
      const lyr = snap.activeText || (state.isPlaying ? "Mendengarkan di Nadakufy" : "Dijeda");
      const lp = typeof snap.lineProgress === "number" ? snap.lineProgress : 0.45;
      const words = lyr.split(/\s+/);
      const cut = Math.max(1, Math.min(words.length, Math.round(words.length * lp)));
      const sungText = words.slice(0, cut).join(" ");
      const restText = words.slice(cut).join(" ");
      c2d.font = "700 22px Inter, system-ui, sans-serif";
      const sungW = c2d.measureText(sungText + " ").width;
      c2d.fillStyle = "#ffffff";
      c2d.fillText(sungText, 174, 138, W - 210);
      if (restText && 174 + sungW < W - 40) {
        c2d.fillStyle = "rgba(255,255,255,0.55)";
        c2d.font = "400 22px Inter, system-ui, sans-serif";
        c2d.fillText(restText, 174 + sungW, 138, W - 196 - sungW);
      }

      // Slim progress bar & timestamps
      const dur = state.duration || 210, cur = Math.min(dur, state.currentTime || 0), pct = dur > 0 ? cur / dur : 0;
      const barW = W - 52;
      c2d.fillStyle = "rgba(255,255,255,0.22)";
      roundRectPath(c2d, 26, 184, barW, 6, 3);
      c2d.fill();
      c2d.fillStyle = "#ffffff";
      roundRectPath(c2d, 26, 184, Math.max(8, barW * pct), 6, 3);
      c2d.fill();

      c2d.fillStyle = "rgba(255,255,255,0.76)";
      c2d.font = "500 17px monospace";
      c2d.fillText(formatSeconds(cur), 26, 218);
      c2d.textAlign = "right";
      c2d.fillText("-" + formatSeconds(Math.max(0, dur - cur)), W - 26, 218);
      c2d.textAlign = "left";

      if (_pipTrack && typeof _pipTrack.requestFrame === "function") {
        try { _pipTrack.requestFrame(); } catch (e) {}
      }
    }

    async function ensureCanvasVideoReady() {
      if (!_canvasEl) {
        _canvasEl = document.createElement("canvas");
        _canvasEl.width = 640; _canvasEl.height = 240;
      }
      if (state.currentTrack) primeCover(state.currentTrack.cover);
      if (!_videoEl) {
        _videoEl = document.createElement("video");
        _videoEl.muted = true;
        _videoEl.playsInline = true;
        _videoEl.autoplay = true;
        // Never display:none — Chromium drops frames for display:none videos, causing black PiP
        _videoEl.style.cssText = "position:fixed;right:2px;bottom:2px;width:4px;height:2px;opacity:0.01;pointer-events:none;z-index:-1;";
        try { _videoEl.autoPictureInPicture = true; } catch (e) {}
        document.body.appendChild(_videoEl);
        _videoEl.addEventListener("enterpictureinpicture", function () {
          paintCanvasSync();
          if (!_canvasTimer) _canvasTimer = setInterval(paintCanvasSync, 160);
          ctx.ensureLyricsPrimed();
        });
        _videoEl.addEventListener("leavepictureinpicture", function () {
          if (_canvasTimer) { clearInterval(_canvasTimer); _canvasTimer = null; }
        });
        // Wire Chrome PiP window's native Play/Pause overlay buttons directly to audio playback
        _videoEl.addEventListener("pause", function () {
          if (_videoEl._internalSync) return;
          if (document.pictureInPictureElement === _videoEl && state.isPlaying) {
            ctx.togglePlayPause();
          }
        });
        _videoEl.addEventListener("play", function () {
          if (_videoEl._internalSync) return;
          if (document.pictureInPictureElement === _videoEl && !state.isPlaying) {
            ctx.togglePlayPause();
          }
        });
      }

      paintCanvasSync();
      if (_canvasEl.captureStream && !_pipStream) {
        _pipStream = _canvasEl.captureStream(15);
        _pipTrack = _pipStream.getVideoTracks()[0] || null;
        _videoEl.srcObject = _pipStream;
      }

      // Push initial frames right after captureStream attaches so MediaStream encodes real pixels before PiP
      if (!_canvasTimer) _canvasTimer = setInterval(paintCanvasSync, 160);
      paintCanvasSync();
      await new Promise(function (resolve) {
        if (_videoEl.readyState >= 2 && _videoEl.videoWidth > 0) return resolve();
        let done = false;
        const fin = function () { if (!done) { done = true; resolve(); } };
        _videoEl.addEventListener("loadeddata", fin, { once: true });
        _videoEl.addEventListener("canplay", fin, { once: true });
        setTimeout(fin, 450);
      });
      if (_videoEl.paused) {
        try { await _videoEl.play(); } catch (e) {}
      }
      paintCanvasSync();
      _autoPiPArmed = true;
    }

    // Borderless external floating PiP (live painted canvas stream)
    async function openCanvasPiP() {
      try {
        await ensureCanvasVideoReady();
        if (_videoEl && _videoEl.requestPictureInPicture && document.pictureInPictureElement !== _videoEl) {
          paintCanvasSync();
          await _videoEl.requestPictureInPicture();
          ctx.ensureLyricsPrimed();
          return true;
        }
      } catch (e) {
        if ("documentPictureInPicture" in window) return openExternal();
        showToast("Gunakan pill di bagian atas layar");
        openInPage(false);
      }
      return false;
    }

    async function openExternal() {
      if (!("documentPictureInPicture" in window)) {
        return openCanvasPiP();
      }
      try {
        if (_pipWin && !_pipWin.closed) { _pipWin.focus(); return true; }
        const pipWin = await window.documentPictureInPicture.requestWindow({ width: _expanded ? 404 : 250, height: _expanded ? 176 : 52 });
        _pipWin = pipWin;
        pipWin.document.title = "Nadakufy";
        const st = pipWin.document.createElement("style");
        st.textContent =
          "*{box-sizing:border-box;font-family:Inter,system-ui,sans-serif;user-select:none}html,body{margin:0;padding:2px;background:#0e0e10;color:#f4f3ef;overflow:hidden}" +
          ".nk-fp-shell{width:100%;border-radius:999px;padding:5px 12px 5px 6px;background:rgba(16,16,20,0.96);border:1px solid rgba(255,255,255,0.14);cursor:pointer}" +
          ".nk-fp-shell.expanded{border-radius:20px;padding:12px 14px;cursor:default}" +
          ".nk-fp-compact-row{display:flex;align-items:center;gap:8px}.nk-fp-shell.expanded .nk-fp-compact-row{display:none}" +
          ".nk-fp-expanded-box{display:none;flex-direction:column;gap:8px}.nk-fp-shell.expanded .nk-fp-expanded-box{display:flex}" +
          ".nk-fp-range{width:100%;accent-color:#ffffff;cursor:pointer;height:14px;margin:0}";
        pipWin.document.head.appendChild(st);
        const root = pipWin.document.createElement("div");
        root.id = "pipRoot";
        root.innerHTML = buildInnerHTML();
        pipWin.document.body.appendChild(root);
        wireRootEvents(root, true);
        pipWin.addEventListener("pagehide", function () { _pipWin = null; });
        ctx.ensureLyricsPrimed();
        syncRoot(root);
        return true;
      } catch (e) {
        return openCanvasPiP();
      }
    }

    function updateMediaSession() {
      if (!state.currentTrack) return;
      const tr = state.currentTrack;
      const covUrl = tr.cover ? (new URL(tr.cover, location.href)).href : (new URL(COVER_NAKANODE, location.href)).href;
      const playAct = function () { if (!state.isPlaying) ctx.togglePlayPause(); };
      const pauseAct = function () { if (state.isPlaying) ctx.togglePlayPause(); };
      if (window.__nkSyncNativeMedia) {
        window.__nkSyncNativeMedia({
          title: tr.title, artist: tr.artist, album: tr.album || "Nadakufy", covUrl: covUrl,
          playbackState: state.isPlaying ? "playing" : "paused",
          duration: state.duration || 0, position: state.currentTime || 0,
          actions: { play: playAct, pause: pauseAct, previoustrack: ctx.playPrevTrack, nexttrack: ctx.playNextTrack }
        });
      }
      if (!("mediaSession" in navigator)) return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: tr.title, artist: tr.artist, album: tr.album || "Nadakufy",
          artwork: [{ src: covUrl, sizes: "512x512", type: "image/jpeg" }]
        });
        navigator.mediaSession.playbackState = state.isPlaying ? "playing" : "paused";
        navigator.mediaSession.setActionHandler("play", playAct);
        navigator.mediaSession.setActionHandler("pause", pauseAct);
        navigator.mediaSession.setActionHandler("previoustrack", ctx.playPrevTrack);
        navigator.mediaSession.setActionHandler("nexttrack", ctx.playNextTrack);
        try {
          navigator.mediaSession.setActionHandler("enterpictureinpicture", function () { openCanvasPiP(); });
        } catch (er) {}
        try {
          if (navigator.mediaSession.setPositionState && state.duration > 0) {
            navigator.mediaSession.setPositionState({ duration: state.duration, playbackRate: 1, position: Math.min(state.duration, state.currentTime || 0) });
          }
        } catch (er) {}
      } catch (e) {}
    }

    function sync(forceLyrics) {
      if (forceLyrics) ctx.ensureLyricsPrimed();
      if (state.currentTrack) primeCover(state.currentTrack.cover);
      if (state.isPlaying && !_autoPiPArmed) ensureCanvasVideoReady();
      if (_videoEl && document.pictureInPictureElement === _videoEl) {
        if (state.isPlaying && _videoEl.paused) {
          _videoEl._internalSync = true;
          Promise.resolve(_videoEl.play()).catch(function () {}).finally(function () {
            setTimeout(function () { if (_videoEl) _videoEl._internalSync = false; }, 120);
          });
        } else if (!state.isPlaying && !_videoEl.paused) {
          _videoEl._internalSync = true;
          try { _videoEl.pause(); } catch (e) {}
          setTimeout(function () { if (_videoEl) _videoEl._internalSync = false; }, 120);
        }
      }
      tick();
      updateMediaSession();
    }

    function tick() {
      const box = document.getElementById("nkFloatingPopup");
      if (_inPage && box) syncRoot(box);
      if (_videoEl && document.pictureInPictureElement === _videoEl) paintCanvasSync();
      if (_pipWin && !_pipWin.closed) {
        const pRoot = _pipWin.document.getElementById("pipRoot");
        if (pRoot) syncRoot(pRoot);
      }
    }

    function toggle() {
      if (isActive()) { close(true); return; }
      openInPage(false);
    }

    function close(byUser) {
      if (byUser) _dismissed = true;
      _inPage = false;
      _expanded = false;
      const box = document.getElementById("nkFloatingPopup");
      if (box) box.classList.add("hidden");
      if (_pipWin && !_pipWin.closed) { try { _pipWin.close(); } catch (e) {} }
      _pipWin = null;
      if (_canvasTimer) { clearInterval(_canvasTimer); _canvasTimer = null; }
      if (document.pictureInPictureElement) { try { document.exitPictureInPicture(); } catch (e) {} }
    }

    // Prime borderless Auto-PiP & MediaSession quietly once loaded
    if (state.isPlaying) ensureCanvasVideoReady();

    return {
      open: openInPage, openExternal: openExternal, openCanvasPiP: openCanvasPiP,
      close: close, toggle: toggle, toggleExpand: toggleExpand,
      sync: sync, tick: tick, updateMediaSession: updateMediaSession, isActive: isActive
    };
  }

  window.__NkPopupCreate = createFloatingPopup;
  if (window.NadaKuPopupCtx) {
    window.__NkPopupImpl = createFloatingPopup(window.NadaKuPopupCtx);
  }
})();
