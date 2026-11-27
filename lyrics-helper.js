// NadaKu Lyrics Romanizer & Indonesian Translator (Lazy-loaded on demand)
// - Offline zero-latency Romanizer for Korean (Hangul), Japanese (Hiragana/Katakana), & Arabic
// - On-demand Indonesian translation via /api/translate with localStorage caching
(function () {
  const TR_CACHE_PREFIX = "nadaku_tr_id_v1_";

  // 1. Complete Korean Hangul -> Revised Romanization (Unicode Jamo decomposition)
  const KO_LEAD = ["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"];
  const KO_VOWEL = ["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
  const KO_TAIL = ["","k","k","k","n","n","n","t","l","l","l","l","l","l","l","l","m","p","p","t","t","ng","t","t","k","t","p","t"];

  function romanizeKorean(str) {
    let out = "";
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        const sIdx = code - 0xAC00;
        const l = Math.floor(sIdx / 588);
        const v = Math.floor((sIdx % 588) / 28);
        const t = sIdx % 28;
        out += KO_LEAD[l] + KO_VOWEL[v] + KO_TAIL[t];
      } else {
        out += str[i];
      }
    }
    return out.replace(/\s+/g, " ").trim();
  }

  // 2. Japanese Hiragana & Katakana -> Hepburn Romaji
  const KANA_MAP = {
    "きゃ":"kya","きゅ":"kyu","きょ":"kyo","しゃ":"sha","しゅ":"shu","しょ":"sho",
    "ちゃ":"cha","ちゅ":"chu","ちょ":"cho","にゃ":"nya","にゅ":"nyu","にょ":"nyo",
    "ひゃ":"hya","ひゅ":"hyu","ひょ":"hyo","みゃ":"mya","みゅ":"myu","みょ":"myo",
    "りゃ":"rya","りゅ":"ryu","りょ":"ryo","ぎゃ":"gya","ぎゅ":"gyu","ぎょ":"gyo",
    "じゃ":"ja","じゅ":"ju","じょ":"jo","びゃ":"bya","びゅ":"byu","びょ":"byo",
    "ぴゃ":"pya","ぴゅ":"pyu","ぴょ":"pyo","ふぁ":"fa","ふぃ":"fi","ふぇ":"fe","ふぉ":"fo",
    "てぃ":"ti","でぃ":"di","うぃ":"wi","うぇ":"we","ヴぁ":"va","ヴぃ":"vi","ヴぇ":"ve","ヴぉ":"vo",
    "あ":"a","い":"i","う":"u","え":"e","お":"o","か":"ka","き":"ki","く":"ku","け":"ke","こ":"ko",
    "さ":"sa","し":"shi","す":"su","せ":"se","そ":"so","た":"ta","ち":"chi","つ":"tsu","て":"te","と":"to",
    "な":"na","に":"ni","ぬ":"nu","ね":"ne","の":"no","は":"ha","ひ":"hi","ふ":"fu","へ":"he","ほ":"ho",
    "ま":"ma","み":"mi","む":"mu","め":"me","も":"mo","や":"ya","ゆ":"yu","よ":"yo",
    "ら":"ra","り":"ri","る":"ru","れ":"re","ろ":"ro","わ":"wa","を":"o","ん":"n",
    "が":"ga","ぎ":"gi","ぐ":"gu","げ":"ge","ご":"go","ざ":"za","じ":"ji","ず":"zu","ぜ":"ze","ぞ":"zo",
    "だ":"da","ぢ":"ji","づ":"zu","で":"de","ど":"do","ば":"ba","び":"bi","ぶ":"bu","べ":"be","ぼ":"bo",
    "ぱ":"pa","ぴ":"pi","ぷ":"pu","ぺ":"pe","ぽ":"po","ぁ":"a","ぃ":"i","ぅ":"u","ぇ":"e","ぉ":"o",
    "ゃ":"ya","ゅ":"yu","ょ":"yo","ヴ":"vu"
  };

  function katakanaToHiragana(s) {
    let r = "";
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      r += (c >= 0x30A1 && c <= 0x30F6) ? String.fromCharCode(c - 0x60) : s[i];
    }
    return r;
  }

  function romanizeJapanese(str) {
    const hira = katakanaToHiragana(str);
    let out = "";
    for (let i = 0; i < hira.length; i++) {
      const ch = hira[i];
      if (ch === "っ" && i + 1 < hira.length) {
        const nxt = KANA_MAP[hira.slice(i + 1, i + 3)] || KANA_MAP[hira[i + 1]] || "";
        if (nxt) out += nxt[0];
        continue;
      }
      if (ch === "ー") {
        if (out.length) out += out[out.length - 1];
        continue;
      }
      const di = hira.slice(i, i + 2);
      if (KANA_MAP[di]) {
        out += KANA_MAP[di];
        i++;
      } else if (KANA_MAP[ch]) {
        out += KANA_MAP[ch];
      } else {
        out += ch;
      }
    }
    return out.replace(/\s+/g, " ").trim();
  }

  // 3. Arabic -> Latin phonetic transliteration
  const AR_MAP = {
    "ا":"a","أ":"a","إ":"i","آ":"aa","ب":"b","ت":"t","ث":"th","ج":"j","ح":"h","خ":"kh",
    "د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z",
    "ع":"'a","غ":"gh","ف":"f","ق":"q","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","ة":"a",
    "و":"w","ي":"y","ى":"a","ئ":"'","ؤ":"'","ء":"'","َ":"a","ِ":"i","ُ":"u","ً":"an","ٍ":"in","ٌ":"un","ْ":""
  };

  function romanizeArabic(str) {
    let out = "";
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "ّ" && out.length) {
        out += out[out.length - 1];
      } else if (AR_MAP[ch] !== undefined) {
        out += AR_MAP[ch];
      } else {
        out += ch;
      }
    }
    return out.replace(/\s+/g, " ").trim();
  }

  function hasNonLatinScript(text) {
    return /[\uAC00-\uD7AF\u3040-\u30FF\u4E00-\u9FFF\u0600-\u06FF\u0900-\u097F\u0E00-\u0E7F]/.test(text || "");
  }

  function romanizeLine(line) {
    if (!line || !hasNonLatinScript(line)) return "";
    let s = line;
    if (/[\uAC00-\uD7AF]/.test(s)) s = romanizeKorean(s);
    if (/[\u3040-\u30FF]/.test(s)) s = romanizeJapanese(s);
    if (/[\u0600-\u06FF]/.test(s)) s = romanizeArabic(s);
    return s === line ? "" : s;
  }

  async function translateTrackLines(trackId, lines) {
    const key = TR_CACHE_PREFIX + String(trackId || "unknown");
    try {
      const cached = localStorage.getItem(key);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length === lines.length) {
          return parsed;
        }
      }
    } catch (e) {}

    const res = await fetch((location.hostname === "nadakufy.my.id" ? "/api/translate" : "https://nadakufy.my.id/api/translate"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: lines, target: "id" }),
    });
    if (!res.ok) throw new Error("Translate HTTP " + res.status);
    const data = await res.json();
    if (!data || !Array.isArray(data.translations)) {
      throw new Error("Invalid translate response");
    }
    try {
      localStorage.setItem(key, JSON.stringify(data.translations));
    } catch (e) {}
    return data.translations;
  }

  window.NadaKuLyricsHelper = {
    hasNonLatinScript,
    romanizeLine,
    translateTrackLines,
  };
})();

