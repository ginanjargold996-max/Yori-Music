(function () {
  function injectQuizCSS() {
    if (document.getElementById("nkQuizCss")) return;
    const st = document.createElement("style");
    st.id = "nkQuizCss";
    st.textContent =
      ".nk-quiz-modal{width:100%;max-width:740px;max-height:92vh;overflow-y:auto;background:rgba(10,11,16,0.92);background-image:radial-gradient(520px circle at 24% 12%,rgba(255,85,51,0.12),transparent 54%),radial-gradient(480px circle at 82% 88%,rgba(56,189,248,0.10),transparent 55%),linear-gradient(172deg,rgba(255,255,255,0.08) 0%,rgba(0,0,0,0.46) 100%);backdrop-filter:blur(36px) saturate(195%);-webkit-backdrop-filter:blur(36px) saturate(195%);border:1px solid rgba(255,255,255,0.18);border-radius:24px;padding:20px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.28),0 30px 80px rgba(0,0,0,0.92);color:#f4f3ef}" +
      ".nk-quiz-opt{width:100%;text-align:left;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,0.14);background:linear-gradient(160deg,rgba(255,255,255,0.07),rgba(12,13,18,0.65));color:#f4f3ef;cursor:pointer;transition:transform .12s ease,border-color .14s ease,background .14s ease;display:flex;align-items:center;gap:10px}" +
      ".nk-quiz-opt:hover:not(:disabled){border-color:rgba(255,107,74,0.65);background:rgba(255,85,51,0.14);transform:translateY(-1px)}" +
      ".nk-quiz-opt:disabled{cursor:default}" +
      ".nk-quiz-opt.is-correct{border-color:#22c55e!important;background:rgba(34,197,94,0.20)!important;box-shadow:0 0 24px rgba(34,197,94,0.22)}" +
      ".nk-quiz-opt.is-wrong{border-color:#ef4444!important;background:rgba(239,68,68,0.20)!important}" +
      ".nk-quiz-bars{display:inline-flex;align-items:flex-end;gap:3px;height:20px}" +
      ".nk-quiz-bars span{width:3px;border-radius:99px;background:linear-gradient(180deg,#ff6b4a,#ffb38a);animation:nkQuizEq 0.85s ease-in-out infinite alternate}" +
      ".nk-quiz-bars span:nth-child(2){animation-delay:.14s}.nk-quiz-bars span:nth-child(3){animation-delay:.28s}.nk-quiz-bars span:nth-child(4){animation-delay:.42s}.nk-quiz-bars span:nth-child(5){animation-delay:.56s}" +
      ".nk-quiz-bars.paused span{animation-play-state:paused;height:4px!important}" +
      "@keyframes nkQuizEq{0%{height:4px}100%{height:19px}}" +
      ".nk-quiz-blur-art{filter:blur(18px) saturate(1.3);transform:scale(1.12);transition:filter .38s ease,transform .38s ease}" +
      ".nk-quiz-blur-art.revealed{filter:blur(0px) saturate(1);transform:scale(1)}";
    document.head.appendChild(st);
  }

  function createQuiz(ctx) {
    const state = ctx.state;
    const esc = ctx.esc;
    const showToast = ctx.showToast;
    const COVER_NAKANODE = ctx.COVER_NAKANODE || "./cover-nakanode.jpg";

    const BEST_KEY = "nadaku_quiz_best_v1";
    const INDO_ARTISTS = /tulus|hindia|banda neira|andmesh|armada|dewa 19|sheila|samsons|kahitna|yovie|feby putri|nadin|mahalini|tiara|lyodra|rizky|idgitaf|anggis|pamungkas|payung teduh|fourtwnty|noah|peterpan|ungu|st12|rossa|raisa|afgan|judika|denny caknan|virgoun|budi doremi|fiersa|sal priadi|bernadya|juicy luicy|for revenge|last child|wali|nidji|d'masiv|geisha|kerispatih|ran|maliq/i;

    let _mode = "intro"; // "intro" | "lyric"
    let _filter = "all"; // "all" | "indo" | "west"
    let _phase = "menu"; // "menu" | "loading" | "play" | "summary"
    let _rounds = [];
    let _idx = 0;
    let _score = 0;
    let _combo = 0;
    let _maxCombo = 0;
    let _correctCount = 0;
    let _answered = false;
    let _chosenIdx = -1;
    let _timeLeft = 12;
    let _tickTimer = null;
    let _previewEl = null;
    let _isNewBest = false;
    let _keyBound = false;

    function loadBest() {
      try {
        const v = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
        return { intro: v.intro || 0, lyric: v.lyric || 0 };
      } catch (e) {
        return { intro: 0, lyric: 0 };
      }
    }

    function saveBest(mode, val) {
      const b = loadBest();
      if (val > (b[mode] || 0)) {
        b[mode] = val;
        try { localStorage.setItem(BEST_KEY, JSON.stringify(b)); } catch (e) {}
        return true;
      }
      return false;
    }

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
      }
      return a;
    }

    function stopPreviewAudio() {
      if (_tickTimer) { clearInterval(_tickTimer); _tickTimer = null; }
      if (_previewEl) {
        try {
          _previewEl.pause();
          _previewEl.removeAttribute("src");
          _previewEl.load();
        } catch (e) {}
      }
    }

    function getPreviewAudio() {
      if (!_previewEl) {
        _previewEl = document.createElement("audio");
        _previewEl.preload = "auto";
        if (location.hostname === "nadakufy.my.id") _previewEl.crossOrigin = "anonymous";
        _previewEl.volume = 0.82;
      }
      return _previewEl;
    }

    function filterPool(tracks) {
      const valid = tracks.filter(function (t) { return t && t.title && t.artist && t.audioUrl && t.id && t.id.indexOf("cc-") !== 0; });
      if (_filter === "indo") {
        const f = valid.filter(function (t) { return INDO_ARTISTS.test(t.artist); });
        return f.length >= 12 ? f : valid;
      }
      if (_filter === "west") {
        const f = valid.filter(function (t) { return !INDO_ARTISTS.test(t.artist); });
        return f.length >= 12 ? f : valid;
      }
      return valid;
    }

    function buildIntroRounds(count) {
      const pool = filterPool(state.tracks || []);
      const picks = shuffle(pool).slice(0, count);
      return picks.map(function (tr) {
        const distractors = shuffle(pool.filter(function (x) {
          return x.id !== tr.id && x.title.toLowerCase() !== tr.title.toLowerCase();
        })).slice(0, 3);
        const options = shuffle([tr].concat(distractors)).map(function (o) {
          return { id: o.id, title: o.title, artist: o.artist, isAnswer: o.id === tr.id };
        });
        return { type: "intro", track: tr, options: options };
      });
    }

    async function buildLyricRounds(count) {
      const db = (ctx.loadLyricsDatabase ? await ctx.loadLyricsDatabase() : window.NADAKU_LIRIK) || {};
      const parseLrc = ctx.parseLrc || (window.NadakuLyricParser && window.NadakuLyricParser.parseLrc);
      const pool = shuffle(filterPool(state.tracks || []));
      const candidates = [];
      const distractorLines = [];

      for (let i = 0; i < pool.length && candidates.length < count * 3; i++) {
        const tr = pool[i];
        const raw = ctx.resolveLrc
          ? ctx.resolveLrc(db, tr)
          : (db[tr.artist + "|" + tr.title] || db[(tr.artist + "|" + tr.title).toLowerCase()]);
        if (!raw || typeof raw !== "string") continue;
        const parsed = parseLrc ? parseLrc(raw) : [];
        const clean = parsed
          .map(function (c) { return (c.text || "").trim(); })
          .filter(function (ln) {
            return ln.length >= 14 && ln.length <= 66 && ln.indexOf("♪") !== 0 && !/^\[|^instrumental|^\(/i.test(ln);
          });
        if (clean.length < 5) continue;
        // Pick a strong lyric triplet (2 prompt lines + 1 answer line)
        const startIdx = Math.min(clean.length - 3, Math.max(1, Math.floor(clean.length * 0.28)));
        const p1 = clean[startIdx];
        const p2 = clean[startIdx + 1];
        const ans = clean[startIdx + 2];
        if (!p1 || !p2 || !ans || ans.toLowerCase() === p2.toLowerCase()) continue;
        candidates.push({ track: tr, prompt: [p1, p2], answer: ans });
        for (let k = 0; k < clean.length; k++) {
          if (clean[k] !== ans) distractorLines.push(clean[k]);
        }
      }

      const uniqueDistractors = Array.from(new Set(distractorLines));
      return candidates.slice(0, count).map(function (c) {
        const ansLen = c.answer.length;
        const near = shuffle(uniqueDistractors.filter(function (ln) {
          return ln.toLowerCase() !== c.answer.toLowerCase() &&
            ln.toLowerCase() !== c.prompt[0].toLowerCase() &&
            ln.toLowerCase() !== c.prompt[1].toLowerCase() &&
            Math.abs(ln.length - ansLen) <= 20;
        }));
        const picks = near.slice(0, 3);
        while (picks.length < 3) picks.push("Dan waktu pun terus berlalu tenang");
        const options = shuffle([{ text: c.answer, isAnswer: true }].concat(
          picks.map(function (t) { return { text: t, isAnswer: false }; })
        ));
        return { type: "lyric", track: c.track, prompt: c.prompt, options: options };
      });
    }

    function playCurrentSnippet() {
      const round = _rounds[_idx];
      if (!round || round.type !== "intro") return;
      if (ctx.pauseMainAudio) ctx.pauseMainAudio();
      const au = getPreviewAudio();
      const url = ctx.getStreamableAudioUrl ? ctx.getStreamableAudioUrl(round.track.audioUrl) : round.track.audioUrl;
      au.src = url;
      const seekToMid = function () {
        if (au.duration && isFinite(au.duration) && au.duration > 40) {
          au.currentTime = Math.min(au.duration - 16, Math.max(18, Math.floor(au.duration * 0.30)));
        }
        au.play().catch(function () {});
      };
      au.onloadedmetadata = seekToMid;
      au.play().catch(function () {});
    }

    function startRoundTimer() {
      if (_tickTimer) clearInterval(_tickTimer);
      _timeLeft = _mode === "intro" ? 12 : 15;
      const maxT = _timeLeft;
      _tickTimer = setInterval(function () {
        _timeLeft = Math.max(0, Math.round((_timeLeft - 0.1) * 10) / 10);
        const bar = document.getElementById("nkQuizTimerBar");
        const num = document.getElementById("nkQuizTimerNum");
        if (bar) bar.style.width = ((_timeLeft / maxT) * 100).toFixed(1) + "%";
        if (num) num.textContent = Math.ceil(_timeLeft) + "d";
        if (_timeLeft <= 0) {
          clearInterval(_tickTimer);
          _tickTimer = null;
          if (!_answered) chooseOption(-1);
        }
      }, 100);
    }

    function chooseOption(optIdx) {
      if (_answered || _phase !== "play") return;
      _answered = true;
      _chosenIdx = optIdx;
      if (_tickTimer) { clearInterval(_tickTimer); _tickTimer = null; }

      const round = _rounds[_idx];
      const chosen = optIdx >= 0 ? round.options[optIdx] : null;
      const isRight = Boolean(chosen && chosen.isAnswer);

      if (isRight) {
        _combo += 1;
        if (_combo > _maxCombo) _maxCombo = _combo;
        _correctCount += 1;
        const mult = Math.min(4, _combo);
        const pts = Math.round((100 + Math.ceil(_timeLeft) * 10) * mult);
        _score += pts;
        showToast("Benar! +" + pts + " poin" + (mult > 1 ? " (Combo ×" + mult + ")" : ""));
      } else {
        _combo = 0;
        if (optIdx === -1) showToast("Waktu habis!");
      }
      render();
    }

    function nextRound() {
      stopPreviewAudio();
      if (_idx + 1 >= _rounds.length) {
        _phase = "summary";
        _isNewBest = saveBest(_mode, _score);
        render();
        return;
      }
      _idx += 1;
      _answered = false;
      _chosenIdx = -1;
      render();
      startRoundTimer();
      if (_mode === "intro") playCurrentSnippet();
    }

    async function startGame(mode) {
      stopPreviewAudio();
      if (mode) _mode = mode;
      _score = 0; _combo = 0; _maxCombo = 0; _correctCount = 0;
      _idx = 0; _answered = false; _chosenIdx = -1; _isNewBest = false;

      if (_mode === "lyric") {
        _phase = "loading";
        render();
        _rounds = await buildLyricRounds(8);
        if (_rounds.length < 3) {
          showToast("Database lirik belum tersedia, beralih ke Tebak Intro");
          _mode = "intro";
          _rounds = buildIntroRounds(8);
        }
      } else {
        _rounds = buildIntroRounds(8);
      }
      _phase = "play";
      render();
      startRoundTimer();
      if (_mode === "intro") playCurrentSnippet();
    }

    function render() {
      const body = document.getElementById("nkQuizBody");
      if (!body) return;
      const best = loadBest();

      const modeBar =
        '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">' +
          '<div class="flex items-center gap-1.5 nk-glass-dock rounded-full p-1">' +
            '<button type="button" data-qz-mode="intro" class="px-3 py-1 rounded-full text-xs font-semibold transition-all ' + (_mode === "intro" ? "nk-nav-active" : "text-[#b5b5c0]") + '">Tebak Intro</button>' +
            '<button type="button" data-qz-mode="lyric" class="px-3 py-1 rounded-full text-xs font-semibold transition-all ' + (_mode === "lyric" ? "nk-nav-active" : "text-[#b5b5c0]") + '">Sambung Lirik</button>' +
          '</div>' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-mono-code text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-white/12 text-[#ffb38a]">Rekor: ' + (best[_mode] || 0) + '</span>' +
            '<button id="nkQuizCloseBtn" type="button" class="nk-glass-pill px-3 py-1.5 rounded-full text-xs text-[#f4f3ef]">Tutup</button>' +
          '</div>' +
        '</div>';

      let content = "";

      if (_phase === "loading") {
        content =
          '<div class="py-16 text-center space-y-3">' +
            '<div class="nk-quiz-bars mx-auto"><span></span><span></span><span></span><span></span><span></span></div>' +
            '<p class="text-sm font-semibold text-[#f4f3ef]">Menyiapkan tantangan lirik dari 2.644 lagu...</p>' +
          '</div>';
      } else if (_phase === "menu") {
        const filterBtns = [
          { k: "all", label: "Semua Katalog" },
          { k: "indo", label: "Pop Indonesia" },
          { k: "west", label: "Barat & Global" }
        ].map(function (f) {
          const on = _filter === f.k;
          return '<button type="button" data-qz-filter="' + f.k + '" class="px-3 py-1.5 rounded-full text-xs border transition-all ' +
            (on ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "bg-white/5 text-[#e4e4ec] border-white/15 hover:border-white/30") + '">' + f.label + '</button>';
        }).join("");

        content =
          '<div class="py-5 space-y-5">' +
            '<div class="p-5 rounded-2xl bg-white/[0.04] border border-white/12 space-y-2">' +
              '<span class="font-mono-code text-[10px] uppercase tracking-widest text-[#ff6b4a]">NADAQUIZ ARENA • 8 RONDE</span>' +
              '<h3 class="text-xl font-bold text-[#f4f3ef]">' + (_mode === "intro" ? "Tebak Lagu dari Cuplikan Audio" : "Sambung Bait Lirik Asli") + '</h3>' +
              '<p class="text-xs text-[#b5b5c0] leading-relaxed">' +
                (_mode === "intro"
                  ? "Dengarkan cuplikan acak 12 detik dari katalog NadaKu dan tebak judulnya secepat mungkin. Cover lagu terbuka saat kamu menjawab!"
                  : "Baca 2 baris lirik asli yang tersinkronisasi dan pilih lanjutan bait yang paling tepat sebelum waktu habis. Kumpulkan combo hingga ×4!") +
              '</p>' +
            '</div>' +
            '<div class="space-y-2">' +
              '<p class="text-[11px] font-mono-code uppercase tracking-wider text-[#9c9ca8]">Filter Katalog Soal</p>' +
              '<div class="flex flex-wrap gap-2">' + filterBtns + '</div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center justify-between gap-3 pt-2">' +
              '<span class="text-[11px] text-[#9c9ca8]">Tips: Tekan tombol angka <b class="text-[#f4f3ef]">1–4</b> di keyboard untuk menjawab super cepat.</span>' +
              '<button id="nkQuizStartBtn" type="button" class="aurora-btn px-6 py-2.5 rounded-full text-sm font-bold">Mulai Tantangan →</button>' +
            '</div>' +
          '</div>';
      } else if (_phase === "play") {
        const round = _rounds[_idx];
        const tr = round.track;
        const safeFb = esc(COVER_NAKANODE);
        const covSrc = esc(tr.cover || COVER_NAKANODE);

        const headerStats =
          '<div class="flex items-center justify-between gap-2 text-xs">' +
            '<div class="flex items-center gap-2">' +
              '<span class="font-mono-code px-2.5 py-0.5 rounded-full bg-white/10 text-[#f4f3ef]">Ronde ' + (_idx + 1) + '/' + _rounds.length + '</span>' +
              (_combo >= 2 ? '<span class="font-mono-code px-2.5 py-0.5 rounded-full bg-[#ff5533]/25 border border-[#ff5533]/50 text-[#ffb38a] font-bold">Combo ×' + Math.min(4, _combo) + '</span>' : '') +
            '</div>' +
            '<div class="flex items-center gap-3 font-mono-code">' +
              '<span class="text-[#f4f3ef] font-bold">Skor ' + _score + '</span>' +
              '<span id="nkQuizTimerNum" class="text-[#ff6b4a] font-bold w-8 text-right">' + Math.ceil(_timeLeft) + 'd</span>' +
            '</div>' +
          '</div>' +
          '<div class="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">' +
            '<div id="nkQuizTimerBar" class="h-full rounded-full transition-all duration-100" style="width:100%;background:linear-gradient(90deg,#ff5533,#ffb38a)"></div>' +
          '</div>';

        let promptBlock = "";
        if (round.type === "intro") {
          promptBlock =
            '<div class="p-4 rounded-2xl bg-white/[0.04] border border-white/12 flex flex-col sm:flex-row items-center gap-4">' +
              '<div class="w-24 h-24 rounded-2xl overflow-hidden border border-white/20 shrink-0 shadow-xl">' +
                '<img src="' + covSrc + '" onerror="if(this.dataset.fb)return;this.dataset.fb=1;this.src=\'' + safeFb + '\'" alt="Sampul kuis" width="96" height="96" class="w-full h-full object-cover nk-quiz-blur-art ' + (_answered ? "revealed" : "") + '" />' +
              '</div>' +
              '<div class="flex-1 text-center sm:text-left space-y-2">' +
                '<div class="flex items-center justify-center sm:justify-start gap-2.5">' +
                  '<div class="nk-quiz-bars ' + (_answered ? "paused" : "") + '"><span></span><span></span><span></span><span></span><span></span></div>' +
                  '<span class="font-mono-code text-[11px] uppercase tracking-wider text-[#ff6b4a]">' + (_answered ? "JAWABAN TERBUKA" : "SEDANG MEMUTAR CUPLIKAN...") + '</span>' +
                '</div>' +
                '<p class="text-sm font-bold text-[#f4f3ef]">' + (_answered ? esc(tr.title) + ' — ' + esc(tr.artist) : "Lagu apakah yang sedang diputar ini?") + '</p>' +
                '<button id="nkQuizReplayBtn" type="button" class="px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] text-[#f4f3ef]">↻ Putar Ulang Cuplikan</button>' +
              '</div>' +
            '</div>';
        } else {
          promptBlock =
            '<div class="p-5 rounded-2xl bg-white/[0.04] border border-white/14 space-y-3">' +
              '<div class="flex items-center gap-2.5">' +
                '<img src="' + covSrc + '" onerror="if(this.dataset.fb)return;this.dataset.fb=1;this.src=\'' + safeFb + '\'" alt="Cover" width="38" height="38" class="w-9 h-9 rounded-lg object-cover border border-white/20 shrink-0" />' +
                '<div class="min-w-0"><p class="text-xs font-bold text-[#f4f3ef] truncate">' + esc(tr.title) + '</p><p class="text-[10.5px] text-[#a1a1ad] truncate">' + esc(tr.artist) + '</p></div>' +
              '</div>' +
              '<div class="space-y-1.5 pt-1">' +
                '<p class="text-base sm:text-lg font-semibold text-[#e4e4ec] leading-snug">“' + esc(round.prompt[0]) + '</p>' +
                '<p class="text-base sm:text-lg font-bold text-[#ffffff] leading-snug">' + esc(round.prompt[1]) + '</p>' +
                '<div class="mt-2 px-3.5 py-2 rounded-xl border border-dashed border-[#ff6b4a]/60 bg-[#ff5533]/10 text-xs font-mono-code text-[#ffb38a]">' +
                  (_answered ? esc(round.options.find(function (o) { return o.isAnswer; }).text) : "[ Pilih sambungan bait berikutnya... ]") +
                '</div>' +
              '</div>' +
            '</div>';
        }

        const optsHtml = round.options.map(function (o, i) {
          let cls = "";
          if (_answered) {
            if (o.isAnswer) cls = " is-correct";
            else if (i === _chosenIdx) cls = " is-wrong";
          }
          const labelHtml = round.type === "intro"
            ? '<div class="min-w-0 flex-1"><div class="text-xs sm:text-sm font-bold truncate">' + esc(o.title) + '</div><div class="text-[11px] text-[#a1a1ad] truncate">' + esc(o.artist) + '</div></div>'
            : '<div class="min-w-0 flex-1 text-xs sm:text-sm font-medium leading-snug">' + esc(o.text) + '</div>';
          return '<button type="button" data-qz-opt="' + i + '" ' + (_answered ? "disabled" : "") + ' class="nk-quiz-opt' + cls + '">' +
            '<span class="w-6 h-6 rounded-lg bg-white/10 font-mono-code text-[11px] font-bold flex items-center justify-center shrink-0">' + (i + 1) + '</span>' +
            labelHtml +
          '</button>';
        }).join("");

        const afterRow = _answered
          ? '<div class="flex flex-wrap items-center justify-between gap-2 pt-2">' +
              '<button id="nkQuizPlayFullBtn" type="button" class="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-[#f4f3ef]">▶ Putar Lagu Ini Penuh</button>' +
              '<button id="nkQuizNextBtn" type="button" class="aurora-btn px-5 py-2 rounded-full text-xs font-bold">' + (_idx + 1 >= _rounds.length ? "Lihat Hasil Akhir →" : "Ronde Berikutnya →") + '</button>' +
            '</div>'
          : '';

        content = '<div class="space-y-3.5 pt-2">' + headerStats + promptBlock + '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' + optsHtml + '</div>' + afterRow + '</div>';
      } else {
        const pct = Math.round((_correctCount / Math.max(1, _rounds.length)) * 100);
        const rank = pct >= 88 ? "Maestro Nada" : pct >= 62 ? "Kurator Telinga Tajam" : pct >= 38 ? "Penikmat Musik Santai" : "Penjelajah Awal";
        content =
          '<div class="py-6 text-center space-y-4">' +
            (_isNewBest ? '<span class="inline-block px-3 py-1 rounded-full bg-[#ff5533]/25 border border-[#ff5533] text-[#ffb38a] font-mono-code text-[11px] font-bold">REKOR BARU TERCAPAI!</span>' : '') +
            '<h3 class="text-2xl font-extrabold text-[#f4f3ef]">' + rank + '</h3>' +
            '<div class="text-4xl font-black font-mono-code text-[#ff6b4a]">' + _score + ' <span class="text-sm text-[#9c9ca8] font-normal">POIN</span></div>' +
            '<div class="grid grid-cols-3 gap-2.5 max-w-md mx-auto">' +
              '<div class="p-3 rounded-xl bg-white/5 border border-white/10"><p class="text-[10px] font-mono-code text-[#9c9ca8]">AKURASI</p><p class="text-sm font-bold">' + _correctCount + '/' + _rounds.length + ' (' + pct + '%)</p></div>' +
              '<div class="p-3 rounded-xl bg-white/5 border border-white/10"><p class="text-[10px] font-mono-code text-[#9c9ca8]">COMBO MAKS</p><p class="text-sm font-bold">×' + Math.max(1, _maxCombo) + '</p></div>' +
              '<div class="p-3 rounded-xl bg-white/5 border border-white/10"><p class="text-[10px] font-mono-code text-[#9c9ca8]">REKOR</p><p class="text-sm font-bold">' + (best[_mode] || _score) + '</p></div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center justify-center gap-2.5 pt-2">' +
              '<button id="nkQuizShareBtn" type="button" class="nk-glass-pill px-4 py-2 rounded-full text-xs text-[#f4f3ef]">Salin Hasil Skor</button>' +
              '<button id="nkQuizAgainBtn" type="button" class="aurora-btn px-5 py-2 rounded-full text-xs font-bold">Main Lagi ↻</button>' +
            '</div>' +
          '</div>';
      }

      body.innerHTML = modeBar + content;

      const cb = document.getElementById("nkQuizCloseBtn"); if (cb) cb.onclick = close;
      body.querySelectorAll("[data-qz-mode]").forEach(function (b) {
        b.onclick = function () {
          stopPreviewAudio();
          _mode = b.getAttribute("data-qz-mode");
          _phase = "menu";
          render();
        };
      });
      body.querySelectorAll("[data-qz-filter]").forEach(function (b) {
        b.onclick = function () { _filter = b.getAttribute("data-qz-filter"); render(); };
      });
      const sb = document.getElementById("nkQuizStartBtn"); if (sb) sb.onclick = function () { startGame(_mode); };
      const rb = document.getElementById("nkQuizReplayBtn"); if (rb) rb.onclick = playCurrentSnippet;
      body.querySelectorAll("[data-qz-opt]").forEach(function (b) {
        b.onclick = function () { chooseOption(parseInt(b.getAttribute("data-qz-opt"), 10)); };
      });
      const nb = document.getElementById("nkQuizNextBtn"); if (nb) nb.onclick = nextRound;
      const pf = document.getElementById("nkQuizPlayFullBtn");
      if (pf) pf.onclick = function () {
        const round = _rounds[_idx];
        if (round && round.track && ctx.playTrackById) {
          close();
          ctx.playTrackById(round.track.id);
        }
      };
      const ag = document.getElementById("nkQuizAgainBtn"); if (ag) ag.onclick = function () { startGame(_mode); };
      const sh = document.getElementById("nkQuizShareBtn");
      if (sh) sh.onclick = function () {
        const txt = "NadaQuiz (" + (_mode === "intro" ? "Tebak Intro" : "Sambung Lirik") + "): Skor " + _score + " • Benar " + _correctCount + "/" + _rounds.length + " di https://nadakufy.my.id/";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { showToast("Hasil skor disalin ke clipboard"); }).catch(function () { showToast(txt); });
        } else {
          showToast(txt);
        }
      };
    }

    function onKeyDown(e) {
      const modal = document.getElementById("nkQuizModal");
      if (!modal || modal.classList.contains("hidden")) return;
      if (e.key === "Escape") { close(); return; }
      if (_phase === "play" && !_answered && ["1", "2", "3", "4"].indexOf(e.key) !== -1) {
        e.preventDefault();
        chooseOption(parseInt(e.key, 10) - 1);
      } else if (_phase === "play" && _answered && e.key === "Enter") {
        e.preventDefault();
        nextRound();
      }
    }

    function ensureModal() {
      injectQuizCSS();
      let modal = document.getElementById("nkQuizModal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "nkQuizModal";
        modal.className = "nk-modal-backdrop hidden";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "NadaQuiz Tebak Lagu dan Sambung Lirik");
        modal.innerHTML = '<div id="nkQuizBody" class="nk-quiz-modal space-y-3"></div>';
        modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
        document.body.appendChild(modal);
      }
      if (!_keyBound) {
        _keyBound = true;
        document.addEventListener("keydown", onKeyDown);
      }
      return modal;
    }

    function open(defaultMode) {
      if (defaultMode === "intro" || defaultMode === "lyric") _mode = defaultMode;
      _phase = "menu";
      ensureModal().classList.remove("hidden");
      render();
    }

    function close() {
      stopPreviewAudio();
      const modal = document.getElementById("nkQuizModal");
      if (modal) modal.classList.add("hidden");
    }

    return { open: open, close: close, startGame: startGame };
  }

  window.__NkQuizCreate = createQuiz;
  if (window.NadaKuQuizCtx) {
    window.__NkQuizImpl = createQuiz(window.NadaKuQuizCtx);
  }
})();


