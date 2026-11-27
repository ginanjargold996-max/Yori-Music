// NadaKu Rekap — Real-Time Wrapped (5-Slide Interactive Story + Shareable HD PNG)
// Lazy-loaded on demand to maintain PageSpeed 100/100
(function () {
  let modalEl = null;
  let slideIdx = 0;
  let recapData = null;

  function inferGenre(track) {
    const s = ((track.artist || "") + " " + (track.title || "")).toLowerCase();
    if (/bts|blackpink|twice|stray kids|exo|aespa|newjeans|ive|seventeen|nmixx|red velvet|itzy|enhypen|le sserafim|babymonster|illit|2ne1|akmu|taeyeon|jung kook|iu|day6|[\uac00-\ud7af]/.test(s)) return "K-Pop";
    if (/yoasobi|ado|kenshi|radwimps|one ok rock|vaundy|aimer|mrs\. green|back number|utada|lisa|fujii|[\u3040-\u30ff\u4e00-\u9fff]/.test(s)) return "J-Pop & Anime";
    if (/metallica|slipknot|iron maiden|system of a down|avenged|korn|disturbed|slayer|sabaton|nightwish|rammstein|bring me|evanescence|babymetal|megadeth|judas priest/.test(s)) return "Metal & Hard Rock";
    if (/linkin park|queen|coldplay|green day|nirvana|foo fighters|bon jovi|ac\/dc|led zeppelin|pink floyd|radiohead|muse|oasis|paramore|u2|eagles|cranberries/.test(s)) return "Rock & Band";
    if (/amr diab|nancy ajram|fairuz|fairouz|elissa|tamer hosny|maher zain|humood|tarkan|sertab|hadise|saad lamjarred|wael|[\u0600-\u06ff]/.test(s)) return "Timur Tengah & Turki";
    if (/stromae|indila|maneskin|måneskin|eros|bocelli|rosal|enrique|abba|avicii|kygo|mark forster|louane|gims/.test(s)) return "Eropa";
    if (/dewa 19|sheila|noah|peterpan|tulus|bernadya|nadin|juicy luicy|mahalini|tiara|lyodra|slank|ungu|padi|gigi|d'masiv|armada|wali|kangen|rossa|raisa|afgan|denny caknan|hindia|sal priadi/.test(s)) return "Indonesia";
    return "Global Pop & World";
  }

  function computeRecap() {
    const host = window.NadaKuRecapHost ? window.NadaKuRecapHost() : { tracks: [], favorites: [], currentTrack: null };
    const tracks = host.tracks || [];
    const byId = new Map(tracks.map((t) => [t.id, t]));
    let hist = { plays: {}, artists: {}, totalPlays: 0, totalMin: 0 };
    try {
      const raw = JSON.parse(localStorage.getItem("nadaku_play_history_v1") || "null");
      if (raw && typeof raw === "object") hist = raw;
    } catch (e) {}

    // Seed gracefully from favorites & current track if brand-new listener
    const trackCounts = Object.entries(hist.plays || {})
      .map(([id, cnt]) => ({ track: byId.get(id), count: Number(cnt) || 0 }))
      .filter((x) => x.track && x.count > 0)
      .sort((a, b) => b.count - a.count);

    if (trackCounts.length < 5) {
      const fallbacks = [...(host.favorites || []).map((id) => byId.get(id)).filter(Boolean)];
      if (host.currentTrack) fallbacks.unshift(host.currentTrack);
      for (const t of tracks.slice(0, 12)) fallbacks.push(t);
      const seen = new Set(trackCounts.map((x) => x.track.id));
      for (const f of fallbacks) {
        if (trackCounts.length >= 5) break;
        if (!f || seen.has(f.id)) continue;
        seen.add(f.id);
        trackCounts.push({ track: f, count: Math.max(1, 5 - trackCounts.length) });
      }
    }

    const artMap = new Map(Object.entries(hist.artists || {}).map(([k, v]) => [k, Number(v) || 0]));
    if (artMap.size < 5) {
      trackCounts.forEach((x) => artMap.set(x.track.artist, (artMap.get(x.track.artist) || 0) + x.count));
    }
    const topArtists = [...artMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    const genreMap = new Map();
    trackCounts.forEach((x) => {
      const g = inferGenre(x.track);
      genreMap.set(g, (genreMap.get(g) || 0) + x.count);
    });
    const topGenres = [...genreMap.entries()].sort((a, b) => b[1] - a[1]);
    const domGenre = (topGenres[0] && topGenres[0][0]) || "Indonesia";

    const auraMap = {
      "K-Pop": { name: "Neon Seoul Pulse", desc: "Penuh energi koreografi, hook tajam & semangat pantang padam.", color: "#ec4899" },
      "J-Pop & Anime": { name: "Tokyo Midnight Spark", desc: "Dramatis, melodi cepat, dan penuh rasa nostalgia sinematik.", color: "#38bdf8" },
      "Metal & Hard Rock": { name: "Obsidian Thunder", desc: "Berani, intens, dan menyalakan adrenalin lewat riff berat.", color: "#ef4444" },
      "Rock & Band": { name: "Vintage Stage Flame", desc: "Klasik, autentik, dan selalu hidup bersama hentakan gitar.", color: "#f97316" },
      "Timur Tengah & Turki": { name: "Golden Desert Oud", desc: "Hangat, puitis, dan kaya ornamentasi melodi penuh jiwa.", color: "#f59e0b" },
      "Eropa": { name: "Velvet Euro Lights", desc: "Elegan, artistik, dan berkelas lintas bahasa Eropa.", color: "#a855f7" },
      "Indonesia": { name: "Senja Nusantara", desc: "Hangat, dalam, dan paling peka pada cerita di balik lirik.", color: "#ff5533" },
      "Global Pop & World": { name: "Prism Global Nomad", desc: "Bebas menjelajah lintas budaya dan warna suara dunia.", color: "#10b981" },
    };

    const totalPlays = Math.max(hist.totalPlays || 0, trackCounts.reduce((a, b) => a + b.count, 0));
    const totalMin = Math.max(hist.totalMin || 0, Math.round(totalPlays * 3.6));
    const favCount = (host.favorites || []).length;

    return {
      totalPlays,
      totalMin,
      favCount,
      catalogTotal: tracks.length || 3237,
      topTracks: trackCounts.slice(0, 5),
      topArtists,
      topGenres: topGenres.slice(0, 4),
      domGenre,
      aura: auraMap[domGenre] || auraMap["Indonesia"],
    };
  }

  function renderSlide() {
    if (!modalEl || !recapData) return;
    const d = recapData;
    const totalSlides = 5;
    modalEl.querySelectorAll(".rk-prog").forEach((el, i) => {
      el.style.width = i <= slideIdx ? "100%" : "0%";
      el.style.opacity = i === slideIdx ? "1" : (i < slideIdx ? "0.7" : "0.2");
    });

    const stage = modalEl.querySelector("#rkStage");
    const gradients = [
      "linear-gradient(155deg,#19121e 0%,#3a1426 55%,#120d16 100%)",
      "linear-gradient(155deg,#101824 0%,#1f2937 55%,#0c111a 100%)",
      "linear-gradient(155deg,#1a120d 0%,#3b2012 55%,#120d0a 100%)",
      "linear-gradient(155deg,#0d1b18 0%,#11382f 55%,#091311 100%)",
      `linear-gradient(155deg,#14111c 0%,${d.aura.color}55 55%,#0e0d12 100%)`,
    ];
    stage.style.background = gradients[slideIdx];

    if (slideIdx === 0) {
      stage.innerHTML = `
        <span class="font-mono-code text-[11px] uppercase tracking-widest text-[#ff8866]">NADAKU REKAP • REAL-TIME</span>
        <h3 class="text-2xl sm:text-3xl font-extrabold text-white mt-2 leading-tight">Perjalanan Musikmu</h3>
        <div class="my-6 grid grid-cols-2 gap-3 w-full">
          <div class="rounded-2xl bg-black/35 border border-white/15 p-4 text-center">
            <p class="text-3xl font-extrabold text-[#ff5533]">${d.totalMin}</p>
            <p class="text-[11px] text-white/75 mt-1">Menit Dengar</p>
          </div>
          <div class="rounded-2xl bg-black/35 border border-white/15 p-4 text-center">
            <p class="text-3xl font-extrabold text-white">${d.totalPlays}</p>
            <p class="text-[11px] text-white/75 mt-1">Total Putar</p>
          </div>
          <div class="rounded-2xl bg-black/35 border border-white/15 p-4 text-center">
            <p class="text-2xl font-extrabold text-emerald-400">${d.favCount}</p>
            <p class="text-[11px] text-white/75 mt-1">Lagu Favorit</p>
          </div>
          <div class="rounded-2xl bg-black/35 border border-white/15 p-4 text-center">
            <p class="text-2xl font-extrabold text-sky-400">${d.catalogTotal.toLocaleString("id-ID")}</p>
            <p class="text-[11px] text-white/75 mt-1">Katalog Tersedia</p>
          </div>
        </div>
        <p class="text-xs text-white/70">Ketuk panah atau kanan layar untuk lanjut →</p>
      `;
    } else if (slideIdx === 1) {
      stage.innerHTML = `
        <span class="font-mono-code text-[11px] uppercase tracking-widest text-sky-400">TOP 5 LAGU FAVORITMU</span>
        <h3 class="text-2xl font-extrabold text-white mt-1 mb-4">Paling Sering Diputar</h3>
        <div class="w-full space-y-2.5 text-left">
          ${d.topTracks.map((item, i) => `
            <div class="flex items-center gap-3 rounded-2xl bg-black/35 border border-white/10 p-2.5">
              <span class="font-mono-code text-sm font-bold text-[#ff5533] w-5 text-center">#${i + 1}</span>
              <img src="${item.track.cover || "./cover-nakanode.jpg"}" alt="" class="w-10 h-10 rounded-lg object-cover shrink-0" />
              <div class="min-w-0 flex-1">
                <p class="text-xs font-bold text-white truncate">${item.track.title}</p>
                <p class="text-[11px] text-white/65 truncate">${item.track.artist}</p>
              </div>
              <span class="font-mono-code text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/80">${item.count}×</span>
            </div>
          `).join("")}
        </div>
      `;
    } else if (slideIdx === 2) {
      stage.innerHTML = `
        <span class="font-mono-code text-[11px] uppercase tracking-widest text-amber-400">TOP 5 ARTIS ANDALAN</span>
        <h3 class="text-2xl font-extrabold text-white mt-1 mb-4">Suara yang Menemanimu</h3>
        <div class="w-full space-y-2.5 text-left">
          ${d.topArtists.map(([art, cnt], i) => `
            <div class="flex items-center justify-between rounded-2xl bg-black/35 border border-white/10 px-4 py-3">
              <div class="flex items-center gap-3 min-w-0">
                <span class="w-7 h-7 rounded-full bg-[#ff5533]/25 border border-[#ff5533]/50 text-[#ff8866] font-mono-code text-xs font-bold flex items-center justify-center shrink-0">${i + 1}</span>
                <p class="text-sm font-bold text-white truncate">${art}</p>
              </div>
              <span class="font-mono-code text-xs text-amber-300 shrink-0">${cnt} putar</span>
            </div>
          `).join("")}
        </div>
      `;
    } else if (slideIdx === 3) {
      const totalG = d.topGenres.reduce((a, b) => a + b[1], 0) || 1;
      stage.innerHTML = `
        <span class="font-mono-code text-[11px] uppercase tracking-widest text-emerald-400">PETA GENRE & WILAYAH</span>
        <h3 class="text-2xl font-extrabold text-white mt-1 mb-5">Selera Lintas Dunia</h3>
        <div class="w-full space-y-3.5 text-left">
          ${d.topGenres.map(([g, cnt]) => {
            const pct = Math.max(12, Math.round((cnt / totalG) * 100));
            return `
              <div>
                <div class="flex justify-between text-xs font-semibold text-white mb-1">
                  <span>${g}</span><span class="font-mono-code text-emerald-300">${pct}%</span>
                </div>
                <div class="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div class="h-full rounded-full bg-gradient-to-r from-[#ff5533] to-emerald-400" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
        <p class="mt-6 text-xs text-white/75">Genre dominanmu: <strong class="text-white">${d.domGenre}</strong></p>
      `;
    } else {
      stage.innerHTML = `
        <span class="font-mono-code text-[11px] uppercase tracking-widest text-white/80">AURA MUSIK KAMU</span>
        <div class="w-24 h-24 rounded-full my-4 flex items-center justify-center shadow-2xl" style="background:radial-gradient(circle,${d.aura.color},#121216);box-shadow:0 0 42px ${d.aura.color}88">
          <span class="text-3xl">✨</span>
        </div>
        <h3 class="text-2xl font-extrabold text-white">${d.aura.name}</h3>
        <p class="text-xs text-white/80 mt-2 max-w-xs leading-relaxed">${d.aura.desc}</p>
        <div class="mt-5 px-4 py-2 rounded-full bg-black/40 border border-white/15 font-mono-code text-[11px] text-white/90">
          ${d.totalMin} Mnt • ${d.domGenre} • #1 ${(d.topArtists[0] && d.topArtists[0][0]) || "NadaKu"}
        </div>
        <button id="rkExportPngBtn" type="button" class="mt-5 px-5 py-2.5 rounded-2xl aurora-btn text-xs font-bold text-white shadow-lg">🖼️ Unduh Kartu Rekap HD (PNG)</button>
      `;
      const expBtn = stage.querySelector("#rkExportPngBtn");
      if (expBtn) expBtn.onclick = (e) => { e.stopPropagation(); exportRecapPng(); };
    }
  }

  function exportRecapPng() {
    const d = recapData;
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 1920;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 1080, 1920);
    g.addColorStop(0, "#110f1a");
    g.addColorStop(0.5, d.aura.color + "66");
    g.addColorStop(1, "#0b0b0f");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);

    ctx.fillStyle = "#ff8866";
    ctx.font = "700 32px monospace";
    ctx.textAlign = "center";
    ctx.fillText("NADAKU REKAP • REAL-TIME WRAPPED", 540, 170);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 72px Inter, system-ui, sans-serif";
    ctx.fillText(d.aura.name, 540, 290);

    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = "500 34px Inter, system-ui, sans-serif";
    ctx.fillText(`${d.totalMin} Menit Dengar  •  ${d.totalPlays} Putar  •  ${d.domGenre}`, 540, 365);

    ctx.textAlign = "left";
    ctx.fillStyle = "#ff8866";
    ctx.font = "700 30px monospace";
    ctx.fillText("TOP 5 LAGU", 110, 520);
    d.topTracks.forEach((it, i) => {
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 38px Inter, system-ui, sans-serif";
      ctx.fillText(`${i + 1}. ${it.track.title.slice(0, 32)}`, 110, 595 + i * 95);
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      ctx.font = "500 28px Inter, system-ui, sans-serif";
      ctx.fillText(`    ${it.track.artist} (${it.count}×)`, 110, 635 + i * 95);
    });

    ctx.fillStyle = "#34d399";
    ctx.font = "700 30px monospace";
    ctx.fillText("TOP 5 ARTIS", 110, 1140);
    d.topArtists.forEach(([art, cnt], i) => {
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 36px Inter, system-ui, sans-serif";
      ctx.fillText(`${i + 1}. ${art.slice(0, 30)}  —  ${cnt}×`, 110, 1215 + i * 74);
    });

    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "700 32px monospace";
    ctx.fillText("nadakufy.my.id • 3.237 Lagu Tanpa Iklan", 540, 1810);

    const a = document.createElement("a");
    a.download = "nadaku-rekap-hd.png";
    a.href = c.toDataURL("image/png");
    a.click();
  }

  function buildModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.id = "nadakuRecapModal";
    modalEl.className = "fixed inset-0 z-[75] hidden items-center justify-center p-4 bg-black/85 backdrop-blur-md";
    modalEl.innerHTML = `
      <div class="relative w-full max-w-[400px] h-[660px] max-h-[90vh] rounded-[32px] border border-white/15 shadow-2xl overflow-hidden flex flex-col bg-[#121216]">
        <div class="absolute top-3 inset-x-4 z-20 flex gap-1.5">
          ${[0, 1, 2, 3, 4].map(() => `<div class="h-1 flex-1 rounded-full bg-white/20 overflow-hidden"><div class="rk-prog h-full bg-white transition-all duration-300" style="width:0%"></div></div>`).join("")}
        </div>
        <button id="rkCloseBtn" type="button" class="absolute top-7 right-4 z-20 w-8 h-8 rounded-full bg-black/45 text-white text-sm flex items-center justify-center hover:bg-black/70" aria-label="Tutup Rekap">✕</button>
        <div id="rkStage" class="flex-1 px-6 pt-16 pb-16 flex flex-col items-center justify-center text-center select-none"></div>
        <div class="absolute bottom-4 inset-x-5 z-20 flex items-center justify-between">
          <button id="rkPrevBtn" type="button" class="px-4 py-2 rounded-full bg-black/45 hover:bg-black/70 text-xs font-semibold text-white">← Kembali</button>
          <span id="rkPageNum" class="font-mono-code text-[11px] text-white/75">1 / 5</span>
          <button id="rkNextBtn" type="button" class="px-4 py-2 rounded-full bg-[#ff5533] hover:opacity-90 text-xs font-semibold text-white">Lanjut →</button>
        </div>
      </div>
    `;
    document.body.appendChild(modalEl);

    const updateNav = () => {
      modalEl.querySelector("#rkPageNum").textContent = `${slideIdx + 1} / 5`;
      modalEl.querySelector("#rkNextBtn").textContent = slideIdx === 4 ? "Selesai ✓" : "Lanjut →";
      renderSlide();
    };
    modalEl.querySelector("#rkPrevBtn").onclick = () => { slideIdx = Math.max(0, slideIdx - 1); updateNav(); };
    modalEl.querySelector("#rkNextBtn").onclick = () => {
      if (slideIdx >= 4) close();
      else { slideIdx++; updateNav(); }
    };
    modalEl.querySelector("#rkCloseBtn").onclick = close;
    modalEl.onclick = (e) => { if (e.target === modalEl) close(); };
    modalEl._updateNav = updateNav;
    return modalEl;
  }

  function open() {
    const el = buildModal();
    recapData = computeRecap();
    slideIdx = 0;
    el.classList.remove("hidden");
    el.classList.add("flex");
    el._updateNav();
  }

  function close() {
    if (modalEl) {
      modalEl.classList.add("hidden");
      modalEl.classList.remove("flex");
    }
  }

  window.NadaKuRecap = { open, close };
})();

