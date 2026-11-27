(function () {
  function injectFocusCSS() {
    if (document.getElementById("nkFocusCss")) return;
    const st = document.createElement("style");
    st.id = "nkFocusCss";
    st.textContent =
      ".nk-focus-modal{width:100%;max-width:760px;max-height:92vh;overflow-y:auto;background:rgba(10,11,16,0.92);background-image:radial-gradient(500px circle at 18% 15%,rgba(16,185,129,0.12),transparent 54%),radial-gradient(480px circle at 85% 85%,rgba(255,85,51,0.10),transparent 55%),linear-gradient(172deg,rgba(255,255,255,0.08) 0%,rgba(0,0,0,0.46) 100%);backdrop-filter:blur(36px) saturate(195%);-webkit-backdrop-filter:blur(36px) saturate(195%);border:1px solid rgba(255,255,255,0.18);border-radius:24px;padding:20px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.28),0 30px 80px rgba(0,0,0,0.92);color:#f4f3ef}" +
      ".nk-mood-card{text-align:left;padding:14px;border-radius:16px;border:1px solid rgba(255,255,255,0.13);background:linear-gradient(160deg,rgba(255,255,255,0.07),rgba(10,11,16,0.68));cursor:pointer;transition:transform .14s ease,border-color .14s ease,background .14s ease}" +
      ".nk-mood-card:hover{border-color:rgba(255,107,74,0.6);background:rgba(255,85,51,0.13);transform:translateY(-2px)}" +
      ".nk-mood-card.active{border-color:#ff5533;background:rgba(255,85,51,0.18);box-shadow:0 0 24px rgba(255,85,51,0.18)}" +
      ".nk-pomo-float{position:fixed;top:14px;right:16px;z-index:90;display:flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:rgba(12,14,20,0.86);backdrop-filter:blur(22px) saturate(185%);-webkit-backdrop-filter:blur(22px) saturate(185%);border:1px solid rgba(255,255,255,0.22);box-shadow:0 12px 32px rgba(0,0,0,0.65);color:#f4f3ef;font-size:11.5px;font-weight:600;cursor:pointer}";
    document.head.appendChild(st);
  }

  function createFocusStudio(ctx) {
    const state = ctx.state;
    const esc = ctx.esc;
    const showToast = ctx.showToast;

    const POMO_KEY = "nadaku_pomo_stats_v1";
    const MOODS = [
      {
        id: "focus",
        title: "Fokus & Belajar",
        tag: "TENANG • AKUSTIK",
        desc: "Alunan ringan untuk kerja mendalam, koding, atau baca buku.",
        color: "#38bdf8",
        re: /banda neira|feby putri|payung teduh|fourtwnty|nadin|pamungkas|fiersa|sal priadi|coldplay|billie|laufey|acoustic|akustik|lullaby|senja|hujan|teduh/i
      },
      {
        id: "galau",
        title: "Galau Larut Malam",
        tag: "BALADA • REFLEKTIF",
        desc: "Lirik dalam dan melodi hangat pengantar malam sunyi.",
        color: "#f472b6",
        re: /hindia|tulus|andmesh|bernadya|mahalini|tiara|lyodra|idgitaf|anggis|juicy luicy|for revenge|last child|virgoun|budi doremi|raisa|rossa|judika|adele|sza|d4vd|olivia|sam smith|lewis capaldi/i
      },
      {
        id: "nostalgia",
        title: "Nostalgia 2000an",
        tag: "KLASIK • SING-ALONG",
        desc: "Koleksi band legendaris Indonesia & hits emas penuh kenangan.",
        color: "#fbbf24",
        re: /dewa 19|sheila|peterpan|noah|samsons|kahitna|yovie|ungu|ada band|kerispatih|st12|wali|nidji|d'masiv|geisha|armada|padi|slank|naff|letto|drive|vierra|kangen band|seventeen/i
      },
      {
        id: "senja",
        title: "Senja & Kopi",
        tag: "INDIE • FOLK",
        desc: "Vibe kafe sore santai dengan petikan gitar hangat.",
        color: "#fb923c",
        re: /payung teduh|fourtwnty|banda neira|fiersa|pamungkas|maliq|ran|hivi|reality club|danilla|efek rumah kaca|barasuara|endah|dialog dini hari|adhitia|john mayer|jason mraz|ed sheeran/i
      },
      {
        id: "upbeat",
        title: "Semangat & Produktif",
        tag: "ENERGI • UPBEAT",
        desc: "Tempo cepat & ritme ceria untuk dorong mood sepanjang hari.",
        color: "#34d399",
        re: /taylor swift|bruno mars|dua lipa|weeknd|maroon 5|justin bieber|imagine dragons|onerepublic|jennifer lopez|katy perry|lady gaga|rihanna|bts|blackpink|newjeans|stray kids|avicii|calvin harris|chainsmokers/i
      }
    ];

    let _tab = "mood"; // "mood" | "pomodoro" | "abloop"
    let _activeMood = "";
    let _lastMoodTracks = [];

    // Pomodoro state
    let _pomoWorkMins = 25;
    let _pomoBreakMins = 5;
    let _pomoPhase = "work"; // "work" | "break"
    let _pomoTotalSec = 25 * 60;
    let _pomoLeftSec = 25 * 60;
    let _pomoRunning = false;
    let _pomoAutoPause = true;
    let _pomoInterval = null;

    // A-B Loop state
    let _loopA = null;
    let _loopB = null;
    let _loopActive = false;
    let _loopTrackId = null;
    let _loopInterval = null;
    let _loopRate = 1.0;

    function fmtSec(s) {
      if (s == null || !isFinite(s) || s < 0) return "--:--";
      const m = Math.floor(s / 60);
      const r = Math.floor(s % 60);
      return m + ":" + (r < 10 ? "0" : "") + r;
    }

    function loadPomoStats() {
      const today = new Date().toISOString().slice(0, 10);
      try {
        const d = JSON.parse(localStorage.getItem(POMO_KEY) || "{}");
        if (d.date === today) return d;
      } catch (e) {}
      return { date: today, sessions: 0, mins: 0 };
    }

    function recordPomoSession(mins) {
      const st = loadPomoStats();
      st.sessions += 1;
      st.mins += mins;
      try { localStorage.setItem(POMO_KEY, JSON.stringify(st)); } catch (e) {}
      return st;
    }

    function playChimeBowl() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ac = new AC();
        const now = ac.currentTime;
        [432, 648, 864].forEach(function (freq, idx) {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.14 : 0.05, now + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(now);
          osc.stop(now + 2.7);
        });
        setTimeout(function () { try { ac.close(); } catch (e) {} }, 3200);
      } catch (e) {}
    }

    function softFadeOutMainAudio() {
      const au = ctx.getAudioEl ? ctx.getAudioEl() : null;
      if (!au || au.paused) return;
      const origVol = au.volume;
      let step = 0;
      const fader = setInterval(function () {
        step += 1;
        au.volume = Math.max(0.02, origVol * (1 - step / 15));
        if (step >= 15) {
          clearInterval(fader);
          try { au.pause(); } catch (e) {}
          setTimeout(function () { au.volume = origVol; }, 250);
        }
      }, 100);
    }

    function syncFloatingPomoPill() {
      let pill = document.getElementById("nkPomoFloatPill");
      const modal = document.getElementById("nkFocusModal");
      const isModalOpen = modal && !modal.classList.contains("hidden");
      if (!_pomoRunning || isModalOpen) {
        if (pill) pill.remove();
        return;
      }
      if (!pill) {
        pill = document.createElement("button");
        pill.id = "nkPomoFloatPill";
        pill.type = "button";
        pill.className = "nk-pomo-float";
        pill.setAttribute("aria-label", "Buka Timer Pomodoro NadaKu");
        pill.onclick = function () { open("pomodoro"); };
        document.body.appendChild(pill);
      }
      pill.innerHTML =
        '<span style="width:7px;height:7px;border-radius:99px;background:' + (_pomoPhase === "work" ? "#ff5533" : "#34d399") + '"></span>' +
        '<span class="font-mono-code">' + fmtSec(_pomoLeftSec) + '</span>' +
        '<span style="color:#a1a1ad;font-size:10px">' + (_pomoPhase === "work" ? "Fokus" : "Rehat") + '</span>';
    }

    function stopPomoTimer() {
      _pomoRunning = false;
      if (_pomoInterval) { clearInterval(_pomoInterval); _pomoInterval = null; }
      syncFloatingPomoPill();
    }

    function togglePomoTimer() {
      if (_pomoRunning) {
        stopPomoTimer();
        render();
        return;
      }
      _pomoRunning = true;
      _pomoInterval = setInterval(function () {
        _pomoLeftSec -= 1;
        if (_pomoLeftSec <= 0) {
          stopPomoTimer();
          playChimeBowl();
          if (_pomoPhase === "work") {
            recordPomoSession(_pomoWorkMins);
            if (_pomoAutoPause) softFadeOutMainAudio();
            showToast("Sesi fokus " + _pomoWorkMins + " menit selesai! Waktunya rehat " + _pomoBreakMins + " menit.");
            _pomoPhase = "break";
            _pomoTotalSec = _pomoBreakMins * 60;
            _pomoLeftSec = _pomoTotalSec;
          } else {
            showToast("Waktu rehat selesai! Siap masuk sesi fokus baru.");
            _pomoPhase = "work";
            _pomoTotalSec = _pomoWorkMins * 60;
            _pomoLeftSec = _pomoTotalSec;
          }
          render();
          return;
        }
        const tEl = document.getElementById("nkPomoClockText");
        if (tEl) tEl.textContent = fmtSec(_pomoLeftSec);
        const ring = document.getElementById("nkPomoRing");
        if (ring) {
          const circ = 2 * Math.PI * 66;
          const ratio = _pomoLeftSec / Math.max(1, _pomoTotalSec);
          ring.style.strokeDashoffset = String((circ * (1 - ratio)).toFixed(1));
        }
        syncFloatingPomoPill();
      }, 1000);
      syncFloatingPomoPill();
      render();
    }

    function setPomoPreset(workM, breakM) {
      stopPomoTimer();
      _pomoWorkMins = workM;
      _pomoBreakMins = breakM;
      _pomoPhase = "work";
      _pomoTotalSec = workM * 60;
      _pomoLeftSec = _pomoTotalSec;
      render();
    }

    function startMoodRadio(moodId) {
      const m = MOODS.find(function (x) { return x.id === moodId; });
      if (!m) return;
      _activeMood = moodId;
      const all = (state.tracks || []).filter(function (t) { return t && t.audioUrl && t.id && t.id.indexOf("cc-") !== 0; });
      const matched = all.filter(function (t) { return m.re.test(t.artist + " " + t.title); });
      const pool = matched.length >= 10 ? matched : all;
      const shuffled = pool.slice().sort(function () { return Math.random() - 0.5; });
      const seenTitles = new Set();
      const picks = [];
      for (let i = 0; i < shuffled.length && picks.length < 18; i++) {
        const key = (shuffled[i].title || "").toLowerCase();
        if (seenTitles.has(key)) continue;
        seenTitles.add(key);
        picks.push(shuffled[i]);
      }
      _lastMoodTracks = picks;
      if (picks.length > 0) {
        state.queue = picks.slice(1);
        if (ctx.updateQueueBadges) ctx.updateQueueBadges();
        if (ctx.playTrackById) ctx.playTrackById(picks[0].id);
        showToast("Auto-DJ \"" + m.title + "\" memuat " + picks.length + " lagu terkurasi!");
      }
      render();
    }

    function ensureLoopWatcher() {
      if (_loopInterval) return;
      _loopInterval = setInterval(function () {
        const au = ctx.getAudioEl ? ctx.getAudioEl() : null;
        const tr = state.currentTrack;
        if (!au || !tr) return;

        // Auto-clear loop if user switched to another song
        if (_loopActive && _loopTrackId && tr.id !== _loopTrackId) {
          _loopActive = false;
          _loopA = null;
          _loopB = null;
          _loopTrackId = null;
        }

        if (_loopActive && _loopA != null && _loopB != null && _loopB > _loopA + 0.5) {
          if (au.currentTime >= _loopB || au.currentTime < _loopA - 0.5) {
            au.currentTime = _loopA;
          }
        }

        // Update live timeline indicator if A-B tab is open
        const modal = document.getElementById("nkFocusModal");
        if (modal && !modal.classList.contains("hidden") && _tab === "abloop") {
          const curEl = document.getElementById("nkAbCurTime");
          const durEl = document.getElementById("nkAbDurTime");
          const head = document.getElementById("nkAbPlayhead");
          const dur = au.duration && isFinite(au.duration) ? au.duration : 0;
          if (curEl) curEl.textContent = fmtSec(au.currentTime || 0);
          if (durEl) durEl.textContent = fmtSec(dur);
          if (head && dur > 0) head.style.left = Math.min(100, Math.max(0, (au.currentTime / dur) * 100)).toFixed(1) + "%";
        }
      }, 150);
    }

    function setLoopRate(rate) {
      _loopRate = rate;
      const au = ctx.getAudioEl ? ctx.getAudioEl() : null;
      if (au) {
        try {
          au.preservesPitch = true;
          au.playbackRate = rate;
        } catch (e) {}
      }
      render();
    }

    function loopCurrentLyricPhrase() {
      const au = ctx.getAudioEl ? ctx.getAudioEl() : null;
      const tr = state.currentTrack;
      if (!au || !tr) {
        showToast("Putar lagu terlebih dahulu untuk menandai bait lirik");
        return;
      }
      const cues = (ctx.getLyricsCues && ctx.getLyricsCues()) || [];
      if (cues.length < 2) {
        showToast("Lirik sinkron lagu ini belum dimuat — gunakan tombol Set A & B");
        return;
      }
      const cur = au.currentTime || 0;
      let idx = 0;
      for (let i = 0; i < cues.length; i++) {
        if (cues[i].t <= cur + 0.3) idx = i;
      }
      const start = Math.max(0, cues[idx].t - 0.3);
      const endCue = cues[Math.min(cues.length - 1, idx + 2)];
      const end = endCue && endCue.t > start + 2 ? endCue.t + 1.5 : start + 10;
      _loopA = Math.round(start * 10) / 10;
      _loopB = Math.round(end * 10) / 10;
      _loopTrackId = tr.id;
      _loopActive = true;
      au.currentTime = _loopA;
      ensureLoopWatcher();
      showToast("Loop bait lirik aktif (" + fmtSec(_loopA) + " – " + fmtSec(_loopB) + ")");
      render();
    }

    function render() {
      const body = document.getElementById("nkFocusBody");
      if (!body) return;

      const headerHtml =
        '<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">' +
          '<div class="flex items-center gap-1 nk-glass-dock rounded-full p-1">' +
            '<button type="button" data-fc-tab="mood" class="px-3 py-1 rounded-full text-xs font-semibold transition-all ' + (_tab === "mood" ? "nk-nav-active" : "text-[#b5b5c0]") + '">Auto-DJ Suasana</button>' +
            '<button type="button" data-fc-tab="pomodoro" class="px-3 py-1 rounded-full text-xs font-semibold transition-all ' + (_tab === "pomodoro" ? "nk-nav-active" : "text-[#b5b5c0]") + '">Pomodoro Fokus</button>' +
            '<button type="button" data-fc-tab="abloop" class="px-3 py-1 rounded-full text-xs font-semibold transition-all ' + (_tab === "abloop" ? "nk-nav-active" : "text-[#b5b5c0]") + '">Loop A-B Reff</button>' +
          '</div>' +
          '<button id="nkFocusCloseBtn" type="button" class="nk-glass-pill px-3 py-1.5 rounded-full text-xs text-[#f4f3ef]">Tutup</button>' +
        '</div>';

      let tabContent = "";

      if (_tab === "mood") {
        const cardsHtml = MOODS.map(function (m) {
          const on = _activeMood === m.id;
          return '<button type="button" data-fc-mood="' + m.id + '" class="nk-mood-card ' + (on ? "active" : "") + '">' +
            '<div class="flex items-center justify-between gap-2 mb-1">' +
              '<span class="font-mono-code text-[9.5px] uppercase tracking-wider font-bold" style="color:' + m.color + '">' + m.tag + '</span>' +
              (on ? '<span class="text-[10px] font-mono-code text-[#ff6b4a] font-bold">● AKTIF</span>' : '') +
            '</div>' +
            '<p class="text-sm font-bold text-[#f4f3ef]">' + m.title + '</p>' +
            '<p class="text-[11px] text-[#9c9ca8] mt-1 leading-snug">' + m.desc + '</p>' +
          '</button>';
        }).join("");

        const previewList = _lastMoodTracks.length > 0
          ? '<div class="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">' +
              '<p class="font-mono-code text-[10px] uppercase tracking-wider text-[#9c9ca8]">Antrean Racikan Auto-DJ (' + _lastMoodTracks.length + ' Lagu)</p>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">' +
                _lastMoodTracks.slice(0, 6).map(function (t, i) {
                  return '<div class="flex items-center gap-2 text-xs text-[#d4d4df] truncate"><span class="font-mono-code text-[10px] text-[#ff6b4a]">0' + (i + 1) + '</span><span class="truncate">' + esc(t.title) + ' — <span class="text-[#8e8e96]">' + esc(t.artist) + '</span></span></div>';
                }).join("") +
              '</div>' +
            '</div>'
          : '';

        tabContent =
          '<div class="space-y-4 pt-2">' +
            '<p class="text-xs text-[#b5b5c0]">Pilih suasana hatimu — Auto-DJ langsung meracik 18 lagu cocok dari 2.694 katalog NadaKu ke antrean dan memutarnya tanpa ribet.</p>' +
            '<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">' + cardsHtml + '</div>' +
            previewList +
          '</div>';
      } else if (_tab === "pomodoro") {
        const stats = loadPomoStats();
        const circ = 2 * Math.PI * 66;
        const ratio = _pomoLeftSec / Math.max(1, _pomoTotalSec);
        const offset = (circ * (1 - ratio)).toFixed(1);
        const ringColor = _pomoPhase === "work" ? "#ff5533" : "#34d399";

        tabContent =
          '<div class="py-3 grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">' +
            '<div class="flex flex-col items-center justify-center space-y-3">' +
              '<div class="relative w-44 h-44 flex items-center justify-center">' +
                '<svg width="160" height="160" viewBox="0 0 160 160" style="transform:rotate(-90deg)" aria-hidden="true">' +
                  '<circle cx="80" cy="80" r="66" fill="none" stroke="rgba(255,255,255,0.10)" stroke-width="8"/>' +
                  '<circle id="nkPomoRing" cx="80" cy="80" r="66" fill="none" stroke="' + ringColor + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + offset + '" style="transition:stroke-dashoffset .4s linear"/>' +
                '</svg>' +
                '<div class="absolute inset-0 flex flex-col items-center justify-center">' +
                  '<span class="font-mono-code text-[10px] uppercase tracking-widest" style="color:' + ringColor + '">' + (_pomoPhase === "work" ? "SESI FOKUS" : "WAKTU REHAT") + '</span>' +
                  '<span id="nkPomoClockText" class="font-mono-code text-3xl font-extrabold text-[#f4f3ef]">' + fmtSec(_pomoLeftSec) + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="flex items-center gap-2">' +
                '<button id="nkPomoToggleBtn" type="button" class="aurora-btn px-5 py-2 rounded-full text-xs font-bold">' + (_pomoRunning ? "Jeda Timer" : "Mulai Fokus") + '</button>' +
                '<button id="nkPomoResetBtn" type="button" class="nk-glass-pill px-3.5 py-2 rounded-full text-xs text-[#f4f3ef]">Reset</button>' +
              '</div>' +
            '</div>' +
            '<div class="space-y-3.5">' +
              '<div class="space-y-1.5">' +
                '<p class="text-[11px] font-mono-code uppercase tracking-wider text-[#9c9ca8]">Preset Durasi</p>' +
                '<div class="flex flex-wrap gap-1.5">' +
                  '<button type="button" data-fc-pomo="15,3" class="px-3 py-1.5 rounded-full text-xs border ' + (_pomoWorkMins === 15 ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "bg-white/5 text-[#e4e4ec] border-white/15") + '">15m Sprint</button>' +
                  '<button type="button" data-fc-pomo="25,5" class="px-3 py-1.5 rounded-full text-xs border ' + (_pomoWorkMins === 25 ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "bg-white/5 text-[#e4e4ec] border-white/15") + '">25m Klasik</button>' +
                  '<button type="button" data-fc-pomo="50,10" class="px-3 py-1.5 rounded-full text-xs border ' + (_pomoWorkMins === 50 ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "bg-white/5 text-[#e4e4ec] border-white/15") + '">50m Deep Work</button>' +
                '</div>' +
              '</div>' +
              '<label class="flex items-center gap-2.5 p-3 rounded-xl bg-white/5 border border-white/12 cursor-pointer">' +
                '<input id="nkPomoAutoPauseIn" type="checkbox" ' + (_pomoAutoPause ? "checked" : "") + ' class="accent-[#ff5533]" />' +
                '<span class="text-xs text-[#e4e4ec]">Fade-out &amp; jeda musik lembut saat sesi fokus selesai (plus lonceng harmonik)</span>' +
              '</label>' +
              '<div class="grid grid-cols-2 gap-2">' +
                '<div class="p-3 rounded-xl bg-white/5 border border-white/10"><p class="text-[10px] font-mono-code text-[#9c9ca8]">SESI HARI INI</p><p class="text-base font-bold text-[#f4f3ef]">' + stats.sessions + ' Sesi</p></div>' +
                '<div class="p-3 rounded-xl bg-white/5 border border-white/10"><p class="text-[10px] font-mono-code text-[#9c9ca8]">MENIT FOKUS</p><p class="text-base font-bold text-[#34d399]">' + stats.mins + ' Mnt</p></div>' +
              '</div>' +
              '<p class="text-[10.5px] text-[#9c9ca8]">Tutup jendela ini kapan saja — pil mini countdown akan muncul otomatis di sudut atas layar.</p>' +
            '</div>' +
          '</div>';
      } else {
        const au = ctx.getAudioEl ? ctx.getAudioEl() : null;
        const tr = state.currentTrack;
        const dur = au && au.duration && isFinite(au.duration) ? au.duration : 0;
        const cur = au ? (au.currentTime || 0) : 0;
        const aPct = dur > 0 && _loopA != null ? Math.min(100, (_loopA / dur) * 100) : 0;
        const bPct = dur > 0 && _loopB != null ? Math.min(100, (_loopB / dur) * 100) : 0;

        const rateBtns = [0.75, 0.85, 0.95, 1.0, 1.15].map(function (r) {
          const on = Math.abs(_loopRate - r) < 0.01;
          return '<button type="button" data-fc-rate="' + r + '" class="px-2.5 py-1 rounded-full text-xs font-mono-code border ' +
            (on ? "bg-[#ff5533] text-black border-[#ff5533] font-bold" : "bg-white/5 text-[#e4e4ec] border-white/15") + '">' + r.toFixed(2).replace(/\.00$/, ".0") + '×</button>';
        }).join("");

        tabContent =
          '<div class="space-y-4 pt-2">' +
            '<div class="p-4 rounded-2xl bg-white/[0.04] border border-white/12 space-y-3">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<div class="min-w-0">' +
                  '<p class="font-mono-code text-[10px] uppercase tracking-wider text-[#ff6b4a]">LAGU AKTIF UNTUK LOOP A-B</p>' +
                  '<p class="text-sm font-bold text-[#f4f3ef] truncate">' + (tr ? esc(tr.title) + ' — ' + esc(tr.artist) : "Belum ada lagu diputar") + '</p>' +
                '</div>' +
                '<span class="font-mono-code text-xs text-[#b5b5c0] shrink-0"><span id="nkAbCurTime">' + fmtSec(cur) + '</span> / <span id="nkAbDurTime">' + fmtSec(dur) + '</span></span>' +
              '</div>' +
              '<div class="relative h-3 rounded-full bg-white/10 overflow-hidden">' +
                (_loopA != null && _loopB != null && bPct > aPct
                  ? '<div style="position:absolute;top:0;bottom:0;left:' + aPct.toFixed(1) + '%;width:' + (bPct - aPct).toFixed(1) + '%;background:linear-gradient(90deg,rgba(255,85,51,0.55),rgba(255,179,138,0.65));border-left:2px solid #ff5533;border-right:2px solid #ffb38a"></div>'
                  : '') +
                '<div id="nkAbPlayhead" style="position:absolute;top:0;bottom:0;width:3px;background:#ffffff;left:' + (dur > 0 ? Math.min(100, (cur / dur) * 100).toFixed(1) : "0") + '%"></div>' +
              '</div>' +
              '<div class="flex flex-wrap items-center gap-2">' +
                '<button id="nkAbSetABtn" type="button" class="nk-glass-pill px-3.5 py-1.5 rounded-full text-xs text-[#f4f3ef]">Set Titik A (' + fmtSec(_loopA) + ')</button>' +
                '<button id="nkAbSetBBtn" type="button" class="nk-glass-pill px-3.5 py-1.5 rounded-full text-xs text-[#f4f3ef]">Set Titik B (' + fmtSec(_loopB) + ')</button>' +
                '<button id="nkAbToggleBtn" type="button" class="' + (_loopActive ? "aurora-btn" : "nk-glass-pill text-[#f4f3ef]") + ' px-4 py-1.5 rounded-full text-xs font-bold">' + (_loopActive ? "● Loop A-B AKTIF" : "Aktifkan Loop") + '</button>' +
                '<button id="nkAbClearBtn" type="button" class="px-3 py-1.5 rounded-full bg-white/5 border border-white/12 text-xs text-[#b5b5c0]">Hapus Loop</button>' +
              '</div>' +
            '</div>' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<button id="nkAbLast15Btn" type="button" class="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-[#e4e4ec]">↻ Ulangi 15 Detik Terakhir</button>' +
              '<button id="nkAbLyricPhraseBtn" type="button" class="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-[#e4e4ec]">🎤 Ulangi Bait Lirik Aktif</button>' +
            '</div>' +
            '<div class="space-y-1.5">' +
              '<p class="text-[11px] font-mono-code uppercase tracking-wider text-[#9c9ca8]">Kecepatan Latihan Vokal / Instrumen (Pitch Terjaga)</p>' +
              '<div class="flex flex-wrap gap-1.5">' + rateBtns + '</div>' +
            '</div>' +
          '</div>';
      }

      body.innerHTML = headerHtml + tabContent;

      const cb = document.getElementById("nkFocusCloseBtn"); if (cb) cb.onclick = close;
      body.querySelectorAll("[data-fc-tab]").forEach(function (b) {
        b.onclick = function () { _tab = b.getAttribute("data-fc-tab"); if (_tab === "abloop") ensureLoopWatcher(); render(); };
      });
      body.querySelectorAll("[data-fc-mood]").forEach(function (b) {
        b.onclick = function () { startMoodRadio(b.getAttribute("data-fc-mood")); };
      });
      body.querySelectorAll("[data-fc-pomo]").forEach(function (b) {
        b.onclick = function () {
          const parts = b.getAttribute("data-fc-pomo").split(",");
          setPomoPreset(parseInt(parts[0], 10), parseInt(parts[1], 10));
        };
      });
      const pt = document.getElementById("nkPomoToggleBtn"); if (pt) pt.onclick = togglePomoTimer;
      const pr = document.getElementById("nkPomoResetBtn"); if (pr) pr.onclick = function () { setPomoPreset(_pomoWorkMins, _pomoBreakMins); };
      const pa = document.getElementById("nkPomoAutoPauseIn"); if (pa) pa.onchange = function () { _pomoAutoPause = this.checked; };

      const sA = document.getElementById("nkAbSetABtn");
      if (sA) sA.onclick = function () {
        const au = ctx.getAudioEl ? ctx.getAudioEl() : null;
        if (!au || !state.currentTrack) return showToast("Putar lagu terlebih dahulu");
        _loopA = Math.round((au.currentTime || 0) * 10) / 10;
        _loopTrackId = state.currentTrack.id;
        if (_loopB != null && _loopB <= _loopA + 0.5) _loopB = null;
        ensureLoopWatcher();
        render();
      };
      const sB = document.getElementById("nkAbSetBBtn");
      if (sB) sB.onclick = function () {
        const au = ctx.getAudioEl ? ctx.getAudioEl() : null;
        if (!au || !state.currentTrack) return showToast("Putar lagu terlebih dahulu");
        const now = Math.round((au.currentTime || 0) * 10) / 10;
        if (_loopA == null || now <= _loopA + 0.5) {
          _loopA = Math.max(0, Math.round((now - 8) * 10) / 10);
        }
        _loopB = now;
        _loopTrackId = state.currentTrack.id;
        _loopActive = true;
        ensureLoopWatcher();
        showToast("Loop A-B aktif (" + fmtSec(_loopA) + " – " + fmtSec(_loopB) + ")");
        render();
      };
      const abT = document.getElementById("nkAbToggleBtn");
      if (abT) abT.onclick = function () {
        if (_loopA == null || _loopB == null || _loopB <= _loopA + 0.5) {
          return showToast("Tentukan Titik A dan Titik B terlebih dahulu");
        }
        _loopActive = !_loopActive;
        ensureLoopWatcher();
        render();
      };
      const abC = document.getElementById("nkAbClearBtn");
      if (abC) abC.onclick = function () {
        _loopActive = false; _loopA = null; _loopB = null; _loopTrackId = null;
        setLoopRate(1.0);
        showToast("Loop A-B dibersihkan");
      };
      const ab15 = document.getElementById("nkAbLast15Btn");
      if (ab15) ab15.onclick = function () {
        const au = ctx.getAudioEl ? ctx.getAudioEl() : null;
        if (!au || !state.currentTrack) return showToast("Putar lagu terlebih dahulu");
        const cur = au.currentTime || 0;
        _loopB = Math.max(5, Math.round(cur * 10) / 10);
        _loopA = Math.max(0, Math.round((_loopB - 15) * 10) / 10);
        _loopTrackId = state.currentTrack.id;
        _loopActive = true;
        au.currentTime = _loopA;
        ensureLoopWatcher();
        showToast("Mengulang 15 detik (" + fmtSec(_loopA) + " – " + fmtSec(_loopB) + ")");
        render();
      };
      const abLyr = document.getElementById("nkAbLyricPhraseBtn");
      if (abLyr) abLyr.onclick = loopCurrentLyricPhrase;
      body.querySelectorAll("[data-fc-rate]").forEach(function (b) {
        b.onclick = function () { setLoopRate(parseFloat(b.getAttribute("data-fc-rate")) || 1.0); };
      });
    }

    function ensureModal() {
      injectFocusCSS();
      let modal = document.getElementById("nkFocusModal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "nkFocusModal";
        modal.className = "nk-modal-backdrop hidden";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "NadaFocus Auto-DJ Pomodoro dan A-B Loop");
        modal.innerHTML = '<div id="nkFocusBody" class="nk-focus-modal space-y-3"></div>';
        modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
        document.body.appendChild(modal);
      }
      return modal;
    }

    function open(defaultTab) {
      if (defaultTab === "mood" || defaultTab === "pomodoro" || defaultTab === "abloop") _tab = defaultTab;
      ensureModal().classList.remove("hidden");
      syncFloatingPomoPill();
      if (_tab === "abloop") ensureLoopWatcher();
      render();
    }

    function close() {
      const modal = document.getElementById("nkFocusModal");
      if (modal) modal.classList.add("hidden");
      syncFloatingPomoPill();
    }

    return {
      open: open,
      close: close,
      startMoodRadio: startMoodRadio,
      setPomoPreset: setPomoPreset,
      togglePomoTimer: togglePomoTimer
    };
  }

  window.__NkFocusCreate = createFocusStudio;
  if (window.NadaKuFocusCtx) {
    window.__NkFocusImpl = createFocusStudio(window.NadaKuFocusCtx);
  }
})();
