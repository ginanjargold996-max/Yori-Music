(function () {
  function injectAmbienceCSS() {
    if (document.getElementById("nkAmbienceCss")) return;
    const st = document.createElement("style");
    st.id = "nkAmbienceCss";
    st.textContent =
      ".nk-amb-card{width:100%;max-width:620px;max-height:88vh;overflow-y:auto;background:rgba(12,13,18,0.82);background-image:radial-gradient(460px circle at var(--gx,var(--nk-gx,32%)) var(--gy,var(--nk-gy,18%)),rgba(255,255,255,0.12),transparent 55%),linear-gradient(172deg,rgba(255,255,255,0.10) 0%,rgba(255,255,255,0.01) 28%,rgba(0,0,0,0.34) 100%);backdrop-filter:blur(32px) saturate(195%) contrast(1.06);-webkit-backdrop-filter:blur(32px) saturate(195%) contrast(1.06);border:1px solid rgba(255,255,255,0.20);border-radius:22px;padding:18px;box-shadow:inset 0 1px 0 rgba(255,255,255,0.34),inset 0 -1.5px 0 rgba(0,0,0,0.68),0 28px 72px rgba(0,0,0,0.86);color:#f4f3ef}" +
      ".nk-amb-slot{padding:12px;border-radius:16px;background:rgba(8,9,13,0.64);border:1px solid rgba(255,255,255,0.12);box-shadow:inset 0 1px 0 rgba(255,255,255,0.14),inset 0 -1px 0 rgba(0,0,0,0.55)}" +
      ".nk-amb-slot.live{border-color:rgba(255,85,51,0.55);box-shadow:inset 0 1px 0 rgba(255,255,255,0.22),0 0 22px rgba(255,85,51,0.16)}";
    document.head.appendChild(st);
  }

  function createAmbienceFX(ctx) {
    const showToast = ctx.showToast;
    function getAudioEl() {
      return (ctx.getAudioEl ? ctx.getAudioEl() : null) || ctx.htmlAudioElement || null;
    }

    let _ac = null;
    let _master = null;
    let _noiseBuf = null;
    let _channels = { rain: 0, vinyl: 0, fire: 0, breeze: 0 };
    let _nodes = {};
    let _timers = [];
    let _vibe = "normal";

    const CHANNELS = [
      { id: "rain", name: "Hujan Rintik", sub: "Tetes & gemericik hangat", color: "#38bdf8" },
      { id: "vinyl", name: "Vinil Klasik", sub: "Desis piringan hitam retro", color: "#f59e0b" },
      { id: "fire", name: "Api Unggun", sub: "Bara hangat & letupan kayu", color: "#ff5533" },
      { id: "breeze", name: "Angin Malam", sub: "Alunan ombak & angin lembut", color: "#818cf8" }
    ];

    const VIBES = [
      { id: "normal", label: "Normal", rate: 1.0, preserve: true, desc: "Asli 1.0x" },
      { id: "slowed", label: "Slowed + Warm", rate: 0.85, preserve: false, desc: "0.85x nada berat" },
      { id: "lofi", label: "Lo-Fi Vinil", rate: 0.94, preserve: false, desc: "0.94x + desis" },
      { id: "nightcore", label: "Speed Up", rate: 1.15, preserve: false, desc: "1.15x upbeat" }
    ];

    function ensureAc() {
      if (!_ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        _ac = new AC();
        _master = _ac.createGain();
        _master.gain.value = 0.85;
        _master.connect(_ac.destination);
      }
      if (_ac.state === "suspended") _ac.resume().catch(function () {});
      if (!_noiseBuf) {
        const len = _ac.sampleRate * 3;
        _noiseBuf = _ac.createBuffer(1, len, _ac.sampleRate);
        const out = _noiseBuf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + w * 0.029;
          b1 = 0.985 * b1 + w * 0.032;
          b2 = 0.950 * b2 + w * 0.048;
          out[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.08) * 1.4));
        }
      }
      return _ac;
    }

    function teardownChannel(id) {
      if (_nodes[id]) {
        try { _nodes[id].src.stop(); } catch (e) {}
        try { _nodes[id].gain.disconnect(); } catch (e) {}
        if (_nodes[id].lfo) try { _nodes[id].lfo.stop(); } catch (e) {}
        delete _nodes[id];
      }
    }

    function startChannel(id) {
      const ac = ensureAc();
      if (!ac) return null;
      if (_nodes[id]) return _nodes[id];
      const src = ac.createBufferSource();
      src.buffer = _noiseBuf;
      src.loop = true;
      const filt = ac.createBiquadFilter();
      const gain = ac.createGain();
      gain.gain.value = 0.0001;
      let lfo = null;

      if (id === "rain") {
        filt.type = "bandpass";
        filt.frequency.value = 920;
        filt.Q.value = 0.55;
      } else if (id === "vinyl") {
        filt.type = "highpass";
        filt.frequency.value = 1800;
        filt.Q.value = 0.7;
      } else if (id === "fire") {
        filt.type = "lowpass";
        filt.frequency.value = 340;
      } else {
        filt.type = "lowpass";
        filt.frequency.value = 380;
        lfo = ac.createOscillator();
        const lfoGain = ac.createGain();
        lfo.frequency.value = 0.12;
        lfoGain.gain.value = 210;
        lfo.connect(lfoGain);
        lfoGain.connect(filt.frequency);
        lfo.start();
      }
      src.connect(filt);
      filt.connect(gain);
      gain.connect(_master);
      src.start();
      _nodes[id] = { src: src, filt: filt, gain: gain, lfo: lfo };
      ensurePulseLoop();
      return _nodes[id];
    }

    function spawnMicroBurst(kind) {
      if (!_ac || _ac.state !== "running") return;
      const now = _ac.currentTime;
      const osc = _ac.createOscillator();
      const g = _ac.createGain();
      if (kind === "vinyl") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1400 + Math.random() * 2400, now);
        g.gain.setValueAtTime(0.015 * (_channels.vinyl / 100), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
        osc.connect(g); g.connect(_master);
        osc.start(now); osc.stop(now + 0.014);
      } else if (kind === "fire") {
        osc.type = "square";
        osc.frequency.setValueAtTime(900 + Math.random() * 1600, now);
        g.gain.setValueAtTime(0.018 * (_channels.fire / 100), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
        osc.connect(g); g.connect(_master);
        osc.start(now); osc.stop(now + 0.025);
      } else if (kind === "rain") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(650 + Math.random() * 900, now);
        g.gain.setValueAtTime(0.012 * (_channels.rain / 100), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(g); g.connect(_master);
        osc.start(now); osc.stop(now + 0.05);
      }
    }

    function ensurePulseLoop() {
      if (_timers.length > 0) return;
      const id = setInterval(function () {
        if (!_ac || (!(_channels.rain || _channels.vinyl || _channels.fire))) return;
        if (_channels.vinyl > 5 && Math.random() < 0.55) spawnMicroBurst("vinyl");
        if (_channels.fire > 5 && Math.random() < 0.42) spawnMicroBurst("fire");
        if (_channels.rain > 12 && Math.random() < 0.5) spawnMicroBurst("rain");
      }, 220);
      _timers.push(id);
    }

    function setChannelLevel(id, pct) {
      const val = Math.max(0, Math.min(100, parseInt(pct, 10) || 0));
      _channels[id] = val;
      if (val <= 0) {
        teardownChannel(id);
      } else {
        const ch = startChannel(id);
        if (ch && _ac) {
          const maxGain = id === "vinyl" ? 0.14 : (id === "breeze" ? 0.34 : 0.32);
          ch.gain.gain.setTargetAtTime((val / 100) * maxGain, _ac.currentTime, 0.08);
        }
      }
      updateBadges();
      syncModalUI();
    }

    function applyVibeToAudio(cfg) {
      const el = getAudioEl();
      if (!el || !cfg) return;
      try {
        el.preservesPitch = cfg.preserve;
        if ("mozPreservesPitch" in el) el.mozPreservesPitch = cfg.preserve;
        if ("webkitPreservesPitch" in el) el.webkitPreservesPitch = cfg.preserve;
        el.playbackRate = cfg.rate;
      } catch (e) {}
    }

    function reapplyVibe() {
      const cfg = VIBES.find(function (v) { return v.id === _vibe; }) || VIBES[0];
      applyVibeToAudio(cfg);
    }

    function setVibe(vibeId) {
      const cfg = VIBES.find(function (v) { return v.id === vibeId; }) || VIBES[0];
      _vibe = cfg.id;
      applyVibeToAudio(cfg);
      if (_vibe === "lofi" && _channels.vinyl < 20) setChannelLevel("vinyl", 28);
      else if (_vibe === "normal" && _channels.vinyl === 28) setChannelLevel("vinyl", 0);
      showToast("Efek Vibe: " + cfg.label + " (" + cfg.rate + "x)");
      updateBadges();
      syncModalUI();
    }

    function applyRecipe(name) {
      if (name === "midnight") {
        setChannelLevel("rain", 52); setChannelLevel("vinyl", 22); setChannelLevel("fire", 0); setChannelLevel("breeze", 25);
        setVibe("slowed");
      } else if (name === "cozy") {
        setChannelLevel("rain", 35); setChannelLevel("vinyl", 0); setChannelLevel("fire", 55); setChannelLevel("breeze", 0);
        setVibe("normal");
      } else {
        Object.keys(_channels).forEach(function (k) { setChannelLevel(k, 0); });
        setVibe("normal");
      }
    }

    function hasActiveFX() {
      return _vibe !== "normal" || Object.keys(_channels).some(function (k) { return _channels[k] > 0; });
    }

    function updateBadges() {
      const active = hasActiveFX();
      ["btnAmbienceFx", "npAmbienceBtn"].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.classList.toggle("active", active);
      });
    }

    function ensureModal() {
      injectAmbienceCSS();
      let modal = document.getElementById("ambienceFxModal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "ambienceFxModal";
        modal.className = "nk-modal-backdrop hidden";
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-modal", "true");
        modal.setAttribute("aria-label", "Lab Suasana & Efek Audio");
        document.body.appendChild(modal);
      }
      if (!modal.getAttribute("data-built")) {
        modal.setAttribute("data-built", "1");
        const vibeBtns = VIBES.map(function (v) {
          return '<button type="button" data-amb-vibe="' + v.id + '" class="px-3 py-2 rounded-xl text-left border border-white/15 bg-black/40 hover:border-white/30 transition-all">' +
            '<div class="text-xs font-semibold text-[#f4f3ef]">' + v.label + '</div>' +
            '<div class="text-[10px] font-mono-code text-[#a1a1ad]">' + v.desc + '</div>' +
          '</button>';
        }).join("");
        const chRows = CHANNELS.map(function (c) {
          return '<div class="nk-amb-slot" data-amb-slot="' + c.id + '">' +
            '<div class="flex items-center justify-between mb-1.5">' +
              '<div><span class="text-xs font-semibold text-[#f4f3ef]">' + c.name + '</span><p class="text-[10px] text-[#9c9ca8]">' + c.sub + '</p></div>' +
              '<span id="ambVal_' + c.id + '" class="font-mono-code text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-[#f4f3ef]">0%</span>' +
            '</div>' +
            '<input id="ambIn_' + c.id + '" data-amb-range="' + c.id + '" type="range" min="0" max="100" step="2" value="0" aria-label="Volume ' + c.name + '" class="w-full" />' +
          '</div>';
        }).join("");

        modal.innerHTML =
          '<div class="nk-amb-card space-y-4">' +
            '<div class="flex items-center justify-between gap-2 pb-3 border-b border-white/10">' +
              '<div><p class="font-mono-code text-[10px] uppercase tracking-wider accent-text">LAB SUASANA &amp; VIBE AUDIO</p><h3 class="text-sm sm:text-base font-bold text-[#f4f3ef]">Campur Suara Alam di Atas Lagu</h3></div>' +
              '<button id="ambCloseBtn" type="button" class="nk-glass-pill px-3 py-1 rounded-full text-xs text-[#f4f3ef]" aria-label="Tutup Lab Suasana">Tutup</button>' +
            '</div>' +
            '<div class="space-y-2">' +
              '<div class="flex items-center justify-between"><span class="text-[11px] font-semibold text-[#f4f3ef]">Preset Instan</span><button id="ambResetBtn" type="button" class="text-[11px] text-[#a1a1ad] hover:text-white underline">Matikan Semua</button></div>' +
              '<div class="flex flex-wrap gap-1.5">' +
                '<button type="button" data-amb-rec="midnight" class="nk-pill-btn">Hujan + Slowed Malam</button>' +
                '<button type="button" data-amb-rec="cozy" class="nk-pill-btn">Api Unggun + Gerimis</button>' +
                '<button type="button" data-amb-rec="clear" class="nk-pill-btn">Reset Normal</button>' +
              '</div>' +
            '</div>' +
            '<div class="space-y-2">' +
              '<p class="text-[11px] font-semibold text-[#f4f3ef]">1. Mode Vibe Pemutar Lagu (Sinkron Lirik Otomatis)</p>' +
              '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">' + vibeBtns + '</div>' +
            '</div>' +
            '<div class="space-y-2">' +
              '<p class="text-[11px] font-semibold text-[#f4f3ef]">2. Mixer Lapisan Suara (Bebas Kuota — Synth Langsung)</p>' +
              '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' + chRows + '</div>' +
            '</div>' +
          '</div>';

        document.getElementById("ambCloseBtn").onclick = close;
        document.getElementById("ambResetBtn").onclick = function () { applyRecipe("clear"); };
        modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
        modal.querySelectorAll("[data-amb-vibe]").forEach(function (b) {
          b.onclick = function () { setVibe(b.getAttribute("data-amb-vibe")); };
        });
        modal.querySelectorAll("[data-amb-rec]").forEach(function (b) {
          b.onclick = function () { applyRecipe(b.getAttribute("data-amb-rec")); };
        });
        modal.querySelectorAll("[data-amb-range]").forEach(function (inp) {
          inp.oninput = function () { setChannelLevel(inp.getAttribute("data-amb-range"), inp.value); };
        });
      }
      return modal;
    }

    function syncModalUI() {
      const modal = document.getElementById("ambienceFxModal");
      if (!modal || !modal.getAttribute("data-built")) return;
      modal.querySelectorAll("[data-amb-vibe]").forEach(function (b) {
        const on = b.getAttribute("data-amb-vibe") === _vibe;
        b.className = "px-3 py-2 rounded-xl text-left transition-all border " +
          (on ? "bg-[#ff5533]/20 border-[#ff5533] shadow-[0_0_18px_rgba(255,85,51,0.22)]" : "border-white/15 bg-black/40 hover:border-white/30");
      });
      CHANNELS.forEach(function (c) {
        const val = _channels[c.id] || 0;
        const vEl = document.getElementById("ambVal_" + c.id);
        if (vEl) vEl.textContent = val + "%";
        const iEl = document.getElementById("ambIn_" + c.id);
        if (iEl && parseInt(iEl.value, 10) !== val) iEl.value = val;
        const sl = modal.querySelector('[data-amb-slot="' + c.id + '"]');
        if (sl) sl.classList.toggle("live", val > 0);
      });
    }

    function open() {
      const modal = ensureModal();
      modal.classList.remove("hidden");
      syncModalUI();
    }

    function close() {
      const modal = document.getElementById("ambienceFxModal");
      if (modal) modal.classList.add("hidden");
    }

    return {
      open: open, close: close, setChannelLevel: setChannelLevel, setVibe: setVibe, reapplyVibe: reapplyVibe,
      applyRecipe: applyRecipe, hasActiveFX: hasActiveFX,
      getState: function () {
        const el = getAudioEl();
        return { vibe: _vibe, rate: el ? el.playbackRate : 1, channels: Object.assign({}, _channels) };
      }
    };
  }

  window.__NkAmbienceCreate = createAmbienceFX;
  if (window.NadaKuAmbienceCtx) {
    window.__NkAmbienceImpl = createAmbienceFX(window.NadaKuAmbienceCtx);
  }
})();
