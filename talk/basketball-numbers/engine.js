/* ============================================================
   EGGMONG · Basketball Numbers — Theme 03 mission-pack engine
   ------------------------------------------------------------
   Data: questions.json = Hana team theme03_basketball_numbers.json
         (4 age bands × 16 = 64 questions: count / add / take away /
          compare / number patterns / sentence_build + visuals)

   Entry: simple ▶ Play Now (KIDS · 5) + compact Change button
   (age band + length 5/10/15, saved on this device only).

   Play: inline SVG basketball court, numbered hoops as big tap
   targets. Tap a hoop → the ball arcs into it (swoosh + gentle
   confetti on a correct shot; encouraging bounce-back + soft hint
   on a miss). Every question has a character demo first.

   Optional mic ("Say it!") with the same 4-step diagnostic chip:
       1 Permission · 2 Listening · 3 Heard · 4 Matched
   "five" / "5" / "hoop five" match the numbered answer;
   sentence choices match spoken sentences. Voice is never
   recorded, stored or sent anywhere. Taps always finish the game.

   No backend, no accounts, no child data. Only the two UI prefs
   (level + length) are kept in this device's localStorage.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- engine configuration ---------- */
  var DATA_URL = 'questions.json';
  var PREFS_KEY = 'eggmong.basketball.v1.prefs';
  var LENGTHS = [5, 10, 15];
  var DEFAULT_LEVEL = 'kids_4_6';
  var DEFAULT_LENGTH = 5;
  var SPEECH_RATE = 0.9;
  var CHEER = 'Swish! Great shot!';

  /* ---------- EGGMONG buddies (9 local character images) ---------- */
  var BUDDIES = {
    eggmong:     { name: 'Eggmong',     img: '../../img/char-eggmong.jpg',     w: 480, h: 526 },
    bemong:      { name: 'Bemong',      img: '../../img/char-bemong.jpg',      w: 480, h: 491 },
    qumong:      { name: 'Qumong',      img: '../../img/char-qumong.jpg',      w: 480, h: 644 },
    raramong:    { name: 'Raramong',    img: '../../img/char-raramong.jpg',    w: 480, h: 509 },
    shumong:     { name: 'Shumong',     img: '../../img/char-shumong.jpg',     w: 480, h: 482 },
    jjamong:     { name: 'Jjamong',     img: '../../img/char-jjamong.jpg',     w: 480, h: 482 },
    byeolsarang: { name: 'Byeolsarang', img: '../../img/char-byeolsarang.jpg', w: 480, h: 686 },
    tamong:      { name: 'Tamong',      img: '../../img/char-tamong.jpg',      w: 480, h: 480 },
    rocco:       { name: 'Rocco',       img: '../../img/char-rocco.jpg',       w: 480, h: 656 }
  };

  var LEVEL_BALLS = { baby_2_4: 1, kids_4_6: 2, junior_6_8: 3, explorer_8_12: 3 };
  var LEVEL_BLURBS = {
    baby_2_4: 'Count & tap a hoop (0–5)',
    kids_4_6: 'Count, add & take away to 10',
    junior_6_8: 'Math to 20 · order & skip count',
    explorer_8_12: 'Word problems & patterns to 100'
  };

  /* Theme 03 workbook — live on Etsy; anchor verified on eggmong.net */
  var WORKBOOK = {
    title: 'EGGMONG Theme 3 — Numbers & Counting',
    sub: 'My First Numbers · 0 to 100, counting & first math · 80 pages + 10 songs',
    href: 'https://eggmong.net/#books',
    status: 'Live on Etsy'
  };

  var CONFETTI_COLORS = ['#FFC93C', '#F58B2E', '#37C9A8', '#8FB8FF', '#FF9C93', '#B58CFF', '#FFE45C', '#FF7A59'];

  /* ---------- state ---------- */
  var state = {
    data: null,
    dataError: false,
    levels: [],
    rotate: {},
    coach: 'eggmong',
    levelId: DEFAULT_LEVEL,
    length: DEFAULT_LENGTH,
    missions: [],
    mission: null,
    index: 0,
    happy: 0,
    total: DEFAULT_LENGTH,
    locked: false,
    shooting: false,
    muted: false,
    phase: 'entry',       /* entry | play | done */
    attempts: 0,
    timer: null,
    confettiTimer: null,
    micActive: false,
    demoActive: false,
    demoToken: 0,
    demoKinds: {}
  };

  /* ---------- tiny DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function qsa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function cap(s) { s = String(s || ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function prefersReduced() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }
  function restartAnim(node) {
    if (!node) return;
    node.style.animation = 'none';
    void node.offsetWidth;
    node.style.animation = '';
  }
  function flash(target) {
    if (!target) return;
    target.classList.remove('attention');
    void target.offsetWidth;
    target.classList.add('attention');
    setTimeout(function () { target.classList.remove('attention'); }, 2000);
  }
  function setSay(target, text) {
    if (!target) return;
    target.textContent = text;
    target.classList.remove('pop');
    void target.offsetWidth;
    target.classList.add('pop');
  }

  /* ---------- prefs (level + length only, this device only) ---------- */
  function readPrefs() {
    try {
      var raw = window.localStorage.getItem(PREFS_KEY);
      if (!raw) return null;
      var p = JSON.parse(raw);
      if (!p || typeof p !== 'object') return null;
      var out = {};
      if (typeof p.level === 'string') out.level = p.level;
      var n = Number(p.length);
      if (LENGTHS.indexOf(n) !== -1) out.length = n;
      return out;
    } catch (e) { return null; }
  }
  function writePrefs() {
    try { window.localStorage.setItem(PREFS_KEY, JSON.stringify({ level: state.levelId, length: state.length })); } catch (e) {}
  }

  /* ---------- data helpers ---------- */
  function getLevel(id) {
    for (var i = 0; i < state.levels.length; i++) if (state.levels[i].id === id) return state.levels[i];
    return null;
  }
  function getNextLevel(id) {
    var list = state.levels;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return { level: list[(i + 1) % list.length], wraps: i === list.length - 1 };
    }
    return { level: list[0], wraps: true };
  }
  function getEasierLevel(id) {
    var map = (state.data && state.data.common && state.data.common.easierLevelPath) || {};
    var next = map[id];
    return next && getLevel(next) ? getLevel(next) : null;
  }
  function shortBand(lv) {
    if (lv && lv.label) return String(lv.label).split(' ')[0];
    var map = { baby_2_4: 'BABY', kids_4_6: 'KIDS', junior_6_8: 'JUNIOR', explorer_8_12: 'EXPLORER' };
    return map[state.levelId] || 'KIDS';
  }
  function validateData(data) {
    if (!data || !Array.isArray(data.levels) || !data.levels.length) return false;
    var ok = true;
    data.levels.forEach(function (lv) {
      if (!lv || typeof lv.id !== 'string' || !Array.isArray(lv.missions) || !lv.missions.length) ok = false;
    });
    return ok;
  }

  /* ============================================================
     SVG ART — basketballs, hoops and court
     ============================================================ */
  function ballSVG(cls) {
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<circle cx="32" cy="32" r="27" fill="#F58B2E" stroke="#1E293B" stroke-width="3.6"/>' +
      '<path d="M5 32 H59 M32 5 V59 M12 13 Q32 32 12 51 M52 13 Q32 32 52 51" fill="none" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>' +
      '</svg>';
  }
  function hoopButtonSVG(num) {
    var fs = String(num).length >= 2 ? 28 : 34;
    return '<svg viewBox="0 0 100 112" aria-hidden="true" focusable="false">' +
      '<rect x="12" y="4" width="76" height="52" rx="11" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>' +
      '<rect x="19" y="11" width="62" height="38" rx="7" fill="#FFF4DE"/>' +
      '<text x="50" y="43" text-anchor="middle" font-family="JuaWeb, Jua, Trebuchet MS, sans-serif" font-size="' + fs + '" fill="#1E293B">' + esc(String(num)) + '</text>' +
      '<path d="M28 60 H72" stroke="#F0508C" stroke-width="6" stroke-linecap="round"/>' +
      '<g class="hoop-net" fill="none" stroke="#5FA8E8" stroke-width="3" stroke-linecap="round">' +
      '<path d="M32 62 L36 92 M42 62 L44 96 M50 62 V98 M58 62 L56 96 M68 62 L64 92 M34 92 Q50 102 66 92"/>' +
      '</g>' +
      '</svg>';
  }

  /* ============================================================
     AUDIO — Web Audio API effects + speech synthesis
     ============================================================ */
  var audioCtx = null;
  function getAudioCtx() {
    if (state.muted) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended' && audioCtx.resume) { try { audioCtx.resume(); } catch (e) {} }
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, start, dur, type, gain, slideTo) {
    var c = getAudioCtx();
    if (!c) return;
    try {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'sine';
      var t0 = c.currentTime + (start || 0);
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.1, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.06);
    } catch (e) {}
  }
  function noiseBurst(dur, freq, gain) {
    var c = getAudioCtx();
    if (!c) return;
    try {
      var len = Math.floor(c.sampleRate * dur);
      var buf = c.createBuffer(1, len, c.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = c.createBufferSource();
      src.buffer = buf;
      var f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq || 2200;
      f.Q.value = 0.8;
      var g = c.createGain();
      g.gain.setValueAtTime(gain || 0.12, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
      src.connect(f); f.connect(g); g.connect(c.destination);
      src.start();
    } catch (e) {}
  }
  var AudioFX = {
    tick: function () { tone(880, 0, 0.09, 'triangle', 0.08); },
    chime: function () {
      tone(1046.5, 0, 0.16, 'triangle', 0.11);
      tone(1318.5, 0.09, 0.16, 'triangle', 0.11);
      tone(1568, 0.18, 0.3, 'triangle', 0.12);
    },
    boop: function () {
      tone(392, 0, 0.16, 'sine', 0.08, 330);
      tone(294, 0.15, 0.22, 'sine', 0.07, 262);
    },
    bounce: function () {
      tone(200, 0, 0.1, 'sine', 0.1, 150);
      tone(270, 0.13, 0.1, 'sine', 0.07, 180);
    },
    swoosh: function () {
      noiseBurst(0.3, 2600, 0.14);
      tone(988, 0.02, 0.12, 'triangle', 0.06);
      tone(1318.5, 0.12, 0.22, 'triangle', 0.09);
    },
    fanfare: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        tone(f, i * 0.13, i === 4 ? 0.5 : 0.22, 'triangle', 0.12);
      });
      tone(1568, 0.62, 0.55, 'sine', 0.08);
    }
  };
  function playFx(name) {
    if (state.muted) return;
    try { if (AudioFX[name]) AudioFX[name](); } catch (e) {}
  }
  function cancelSpeech() {
    try { if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function speak(text) {
    if (!text || state.muted) return;
    try {
      if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance === 'undefined') return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = SPEECH_RATE;
      u.pitch = 1.06;
      u.volume = 1;
      if (window.speechSynthesis.getVoices) {
        var voices = window.speechSynthesis.getVoices() || [];
        for (var i = 0; i < voices.length; i++) {
          if (voices[i] && /^en[-_]US/i.test(voices[i].lang || '')) { u.voice = voices[i]; break; }
        }
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function readAloud(text) {
    if (state.muted) return;
    cancelSpeech();
    speak(text);
  }

  /* ============================================================
     4-STEP MIC DIAGNOSTICS — Permission · Listening · Heard · Matched
     ============================================================ */
  var mic = { rec: null, timer: null };
  var micDiag = {
    permission: { st: 'idle', text: 'not checked yet' },
    listening: { st: 'idle', text: 'not started' },
    heard: { st: 'idle', text: '—' },
    matched: { st: 'idle', text: '—' },
    guide: ''
  };
  var ST_FORCE = { ok: 'ok', fail: 'fail', busy: 'busy', warn: 'warn', idle: 'idle' };
  var ST_MARK = { ok: '✓', fail: '✗', busy: '…', warn: '!', idle: '—' };

  function getSpeechRecognition() {
    try { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
    catch (e) { return null; }
  }
  function micEnv() {
    var ua = '';
    try { ua = navigator.userAgent || ''; } catch (e) {}
    var isSamsung = /SamsungBrowser/i.test(ua);
    var isAndroid = /Android/i.test(ua);
    var inApp = /; wv\)/i.test(ua) || /KAKAOTALK|NAVER|Daum|Instagram|FBAN|FBAV|Line\/|Twitter|Snapchat|WhatsApp|MicroMessenger|musical_ly|BytedanceWebview|Pickle/i.test(ua);
    var isIOS = /iPhone|iPad|iPod/i.test(ua);
    return { isSamsung: isSamsung, isAndroid: isAndroid, inApp: inApp, isIOS: isIOS, hasSR: !!getSpeechRecognition() };
  }
  function diagReset() {
    micDiag.permission = { st: 'idle', text: 'not checked yet' };
    micDiag.listening = { st: 'idle', text: 'not started' };
    micDiag.heard = { st: 'idle', text: '—' };
    micDiag.matched = { st: 'idle', text: '—' };
    micDiag.guide = '';
    var env0 = micEnv();
    if (!env0.hasSR) {
      micDiag.permission = { st: 'fail', text: 'unsupported — this browser has no voice recognition' };
      micDiag.guide = micGuideFor(env0);
    }
    renderMicDiag();
  }
  function setDiag(step, st, text) {
    micDiag[step] = { st: st || 'idle', text: text == null ? '—' : String(text) };
    renderMicDiag();
  }
  function setDiagGuide(text) {
    micDiag.guide = text || '';
    renderMicDiag();
  }
  function renderMicDiag() {
    var map = { permission: 'diagPermission', listening: 'diagListening', heard: 'diagHeard', matched: 'diagMatched' };
    var steps = ['permission', 'listening', 'heard', 'matched'];
    steps.forEach(function (k) {
      var box = $(map[k]);
      if (box) box.textContent = micDiag[k].text;
      var li = document.querySelector('.diag-step[data-step="' + k + '"]');
      if (li) {
        li.classList.remove('is-ok', 'is-fail', 'is-busy', 'is-warn');
        if (micDiag[k].st && micDiag[k].st !== 'idle') li.classList.add('is-' + (ST_FORCE[micDiag[k].st] || 'idle'));
      }
    });
    var guide = $('diagGuide');
    if (guide) {
      if (micDiag.guide) { guide.hidden = false; guide.textContent = micDiag.guide; }
      else { guide.hidden = true; guide.textContent = ''; }
    }
    var sum = $('micChipSum');
    if (sum) {
      var any = steps.some(function (k) { return micDiag[k].st !== 'idle'; });
      var env = micEnv();
      if (!env.hasSR) {
        sum.textContent = env.inApp ? 'in-app browser: voice not supported · taps work!' : 'voice not supported here · taps work!';
      } else if (!any) {
        sum.textContent = 'not used yet · 4 steps';
      } else {
        var heardShort = micDiag.heard.st === 'ok' ? micDiag.heard.text.split(' (not saved)')[0] : ST_MARK[micDiag.heard.st] || '—';
        sum.textContent = '1' + (ST_MARK[micDiag.permission.st] || '—') + ' 2' + (ST_MARK[micDiag.listening.st] || '—') +
          ' 3' + heardShort + ' 4' + (ST_MARK[micDiag.matched.st] || '—');
      }
    }
  }
  function toggleDiag(force) {
    var btn = $('micChipBtn'), panel = $('micDiagPanel');
    if (!btn || !panel) return;
    var open = typeof force === 'boolean' ? force : panel.hidden;
    if (open && micDiag.permission.st === 'idle') {
      var env1 = micEnv();
      if (!env1.hasSR) {
        setDiag('permission', 'fail', 'unsupported — this browser has no voice recognition');
        setDiagGuide(micGuideFor(env1));
      } else if (env1.inApp || env1.isSamsung) {
        setDiagGuide(micGuideFor(env1));
      }
    }
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function micGuideFor(env, code) {
    if (env.inApp) {
      return 'You are in an app\'s built-in browser, which usually blocks voice. Open eggmong.net in Chrome and allow the microphone — or just tap the hoops to play!';
    }
    if (env.isSamsung) {
      return 'Samsung Internet needs the Google app + microphone permission for voice. If it will not start, open this page in Chrome. Taps always work!';
    }
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      return 'The microphone is blocked. Tap the lock icon in the address bar and allow Microphone, then try again — or just tap the hoops to play!';
    }
    if (code === 'network') {
      return 'Voice needs an internet connection to recognize speech. Check the connection or try Chrome — taps always work!';
    }
    if (code === 'audio-capture') {
      return 'No microphone was found. Tap the hoops to play — the game works 100% without the mic!';
    }
    if (env.isIOS) {
      return 'On iPhone/iPad, allow Microphone for this site in Settings. Taps always work!';
    }
    return '';
  }
  function checkMicPermission() {
    var env = micEnv();
    if (!env.hasSR) {
      setDiag('permission', 'fail', 'unsupported — this browser has no voice recognition');
      setDiagGuide(micGuideFor(env));
      return Promise.resolve('unsupported');
    }
    try {
      if (navigator.permissions && navigator.permissions.query) {
        return navigator.permissions.query({ name: 'microphone' })
          .then(function (perm) {
            var s = perm.state || 'prompt';
            if (s === 'granted') setDiag('permission', 'ok', 'granted');
            else if (s === 'denied') { setDiag('permission', 'fail', 'denied — microphone is blocked'); setDiagGuide(micGuideFor(env, 'not-allowed')); }
            else setDiag('permission', 'warn', 'prompt — the browser will ask');
            try {
              perm.onchange = function () {
                var now = perm.state;
                if (now === 'granted') setDiag('permission', 'ok', 'granted');
                else if (now === 'denied') { setDiag('permission', 'fail', 'denied — microphone is blocked'); setDiagGuide(micGuideFor(env, 'not-allowed')); }
                else setDiag('permission', 'warn', 'prompt — the browser will ask');
              };
            } catch (e2) {}
            return s;
          })
          .catch(function () {
            setDiag('permission', 'warn', 'unknown — the browser will ask');
            return 'unknown';
          });
      }
    } catch (e) {}
    setDiag('permission', 'warn', 'unknown — the browser will ask');
    return Promise.resolve('unknown');
  }

  /* ---------- number words & transcript matching ---------- */
  var NUM_WORDS = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
    ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
    seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
    sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100
  };
  function normalizeSpeech(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function parseNumbers(text) {
    var tokens = normalizeSpeech(text).split(' ').filter(Boolean);
    var out = [];
    var i = 0;
    while (i < tokens.length) {
      var tk = tokens[i];
      if (/^\d+$/.test(tk)) { out.push(Number(tk)); i += 1; continue; }
      var w = NUM_WORDS[tk];
      if (w != null) {
        if (w >= 20 && w <= 90 && w % 10 === 0 && i + 1 < tokens.length) {
          var nx = tokens[i + 1];
          var nv = NUM_WORDS[nx];
          if (nv != null && nv >= 1 && nv <= 9) { out.push(w + nv); i += 2; continue; }
        }
        if (w < 100 && i + 1 < tokens.length && tokens[i + 1] === 'hundred') {
          out.push(w * 100); i += 2; continue;
        }
        out.push(w);
        i += 1;
        continue;
      }
      if (tk === 'hundred') { out.push(100); i += 1; continue; }
      i += 1;
    }
    return out;
  }
  function matchSayIt(transcript) {
    var m = state.mission;
    if (!m) return null;
    var text = normalizeSpeech(transcript);
    if (!text) return null;
    if (m.kind === 'sentence_build') {
      var tWords = text.split(' ').filter(Boolean);
      var best = null;
      (m.choices || []).forEach(function (ch, i) {
        var words = normalizeSpeech(ch).split(' ').filter(Boolean);
        if (!words.length) return;
        var hit = 0;
        words.forEach(function (w) { if (tWords.indexOf(w) !== -1) hit += 1; });
        var score = hit / words.length;
        if (tWords.length === words.length && text === normalizeSpeech(ch)) score = 1;
        if (score >= 0.55 && (!best || score > best.score)) best = { idx: i, score: score };
      });
      if (best) return { type: 'choice', idx: best.idx, value: m.choices[best.idx] };
      return null;
    }
    var nums = parseNumbers(text);
    var found = null;
    (m.choices || []).forEach(function (val, i) {
      if (nums.indexOf(Number(val)) !== -1 && found == null) found = { idx: i, value: val };
    });
    if (found) return { type: 'choice', idx: found.idx, value: found.value };
    return null;
  }

  /* ---------- mic status UI ---------- */
  function setMicNote(text, tone) {
    var note = $('micNote');
    if (!note) return;
    if (!text) { note.hidden = true; note.textContent = ''; note.className = 'mic-note'; return; }
    note.hidden = false;
    note.textContent = text;
    note.className = 'mic-note' + (tone ? ' is-' + tone : '');
  }
  function setMicButton(listening) {
    var btn = $('micBtn');
    if (!btn) return;
    btn.classList.toggle('is-listening', !!listening);
    btn.setAttribute('aria-pressed', listening ? 'true' : 'false');
    btn.setAttribute('aria-label', listening ? 'Listening. Tap to stop.' : 'Say it! Use your voice (optional)');
    var lbl = $('micLabel');
    if (lbl) lbl.textContent = listening ? 'Listening…' : 'Say it!';
  }
  function stopMic(silent) {
    clearTimeout(mic.timer); mic.timer = null;
    var rec = mic.rec;
    mic.rec = null; state.micActive = false;
    if (rec) {
      try { rec.onresult = null; rec.onerror = null; rec.onend = null; rec.onstart = null; rec.onaudiostart = null; } catch (e) {}
      try { if (rec.abort) rec.abort(); else if (rec.stop) rec.stop(); } catch (e) {}
    }
    setMicButton(false);
    if (!silent) setMicNote('', '');
  }
  var SAY_GUIDE = '🎤 Listening… say the number or answer! (e.g. "five")';

  function speakOk(text) {
    var sr = $('srStatus');
    if (sr) sr.textContent = text;
    readAloud(text);
  }

  function handleSayTranscript(raw, alts) {
    var m = state.mission;
    if (!m) return { ok: false, msg: 'no question' };
    var best = null;
    (alts && alts.length ? alts : [raw]).forEach(function (t) {
      var mm = matchSayIt(t);
      if (mm && !best) best = { match: mm, heard: t };
    });
    if (!best) {
      var target = m.sayWord || (m.kind === 'sentence_build' ? m.answer : ('hoop ' + m.answer));
      return { ok: false, msg: 'I heard “' + raw + '”. Try saying “' + target + '”.' };
    }
    var idx = best.match.idx;
    var val = best.match.value;
    if (String(val) === String(m.answer)) {
      fireCorrectShot(best.heard);
      return { ok: true, msg: 'Matched “' + raw + '” → hoop ' + m.answer + '! Correct!' };
    }
    return { ok: false, msg: 'I heard “' + raw + '” → that is ' + (m.kind === 'sentence_build' ? 'not the right sentence' : ('hoop ' + val)) + '. Try again!' };
  }

  function onSayItClick() {
    if (state.phase !== 'play' || state.locked || state.shooting) return;
    if (state.micActive) { stopMic(false); setDiag('listening', 'warn', 'stopped by tap'); return; }
    cancelDemo();
    cancelSpeech();
    var env = micEnv();
    diagReset();
    toggleDiag(true);
    setDiag('permission', 'busy', 'checking…');
    setMicButton(true);
    state.micActive = true;
    setMicNote(SAY_GUIDE, 'listen');

    checkMicPermission().then(function (permState) {
      if (!state.micActive) return;
      if (permState === 'unsupported') {
        state.micActive = false; setMicButton(false);
        setDiag('listening', 'fail', 'not started — no SpeechRecognition');
        setMicNote('Voice is not available in this browser. Just tap a hoop — you can still finish everything!', 'soft');
        return;
      }
      if (permState === 'denied') {
        state.micActive = false; setMicButton(false);
        setDiag('listening', 'fail', 'not started — microphone blocked');
        setMicNote('The microphone is blocked. Allow it in the browser settings, or just tap a hoop — taps always work!', 'soft');
        return;
      }
      startRecognition(env);
    });
  }

  function startRecognition(env) {
    var SR = getSpeechRecognition();
    if (!SR) {
      state.micActive = false; setMicButton(false);
      setDiag('listening', 'fail', 'not started — no SpeechRecognition');
      return;
    }
    var rec;
    try { rec = new SR(); }
    catch (e) {
      state.micActive = false; setMicButton(false);
      setDiag('listening', 'fail', 'could not create SpeechRecognition');
      setMicNote('The microphone could not start here. Tap the hoops — taps always work!', 'soft');
      return;
    }
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    mic.rec = rec;
    setDiag('listening', 'busy', 'starting…');
    var gotStart = false;
    rec.onstart = function () {
      gotStart = true;
      if (mic.rec !== rec) return;
      setDiag('listening', 'ok', 'started (onstart fired)');
    };
    rec.onaudiostart = function () {
      if (mic.rec !== rec) return;
      setDiag('listening', 'ok', 'started — hearing you…');
    };
    rec.onresult = function (ev) {
      var alts = [];
      try {
        var res = ev.results[ev.results.length - 1];
        for (var i = 0; i < res.length; i++) alts.push(res[i].transcript || '');
      } catch (e) {}
      stopMic(true);
      if (state.locked) return;
      var raw = (alts[0] || '').trim();
      setDiag('listening', 'ok', 'started — result received');
      setDiag('heard', raw ? 'ok' : 'fail', raw ? '“' + raw + '” (not saved)' : 'empty transcript');
      if (!raw) {
        playFx('boop');
        setDiag('matched', 'fail', 'nothing heard — tap Say it! and try again');
        setMicNote('I did not catch that. Tap 🎤 and say a number!', 'soft');
        return;
      }
      var res2 = handleSayTranscript(raw, alts);
      if (res2.ok) {
        setDiag('matched', 'ok', res2.msg);
        setMicNote(res2.msg, 'good');
      } else {
        playFx('boop');
        setDiag('matched', 'fail', res2.msg);
        setMicNote(res2.msg, 'soft');
      }
    };
    rec.onerror = function (ev) {
      var code = (ev && ev.error) ? ev.error : 'unknown';
      var wasStarted = gotStart;
      stopMic(true);
      try { playFx('boop'); } catch (e) {}
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        setDiag('permission', 'fail', 'denied — microphone is blocked');
        setDiag('listening', 'fail', 'failed — ' + code + (wasStarted ? '' : ' (never started)'));
        setDiag('heard', 'fail', code);
        setDiag('matched', 'idle', '—');
        setDiagGuide(micGuideFor(env, code));
        setMicNote('The microphone is off or blocked. Allow the mic in the browser settings, or just tap the hoops!', 'soft');
      } else if (code === 'no-speech') {
        setDiag('listening', 'ok', wasStarted ? 'started — then silence' : 'ended (no speech)');
        setDiag('heard', 'fail', 'no-speech — I heard nothing');
        setDiag('matched', 'idle', '—');
        setMicNote('I did not hear anything. Tap 🎤 and say a number!', 'soft');
      } else if (code === 'aborted') {
        setDiag('listening', 'warn', 'stopped (aborted)');
        setDiag('heard', 'fail', 'aborted — no result');
        setMicNote('', '');
      } else if (code === 'network') {
        setDiag('listening', 'fail', 'failed — network error');
        setDiag('heard', 'fail', 'network');
        setDiagGuide(micGuideFor(env, code));
        setMicNote('Voice needs the internet here. You can still tap the hoops to play!', 'soft');
      } else if (code === 'audio-capture') {
        setDiag('listening', 'fail', 'failed — no microphone found');
        setDiag('heard', 'fail', 'audio-capture');
        setDiagGuide(micGuideFor(env, code));
        setMicNote('No microphone was found. Tap the hoops — everything works with taps!', 'soft');
      } else {
        setDiag('listening', 'fail', 'failed — ' + code);
        setDiag('heard', 'fail', code);
        setDiagGuide(micGuideFor(env, code));
        setMicNote('Oops! I could not hear that. Tap 🎤 to try again, or just tap a hoop!', 'soft');
      }
    };
    rec.onend = function () {
      if (mic.rec !== rec) return;
      if (state.micActive) {
        stopMic(true);
        if (state.phase === 'play' && !state.locked) {
          if (micDiag.heard.st === 'idle') {
            setDiag('listening', gotStart ? 'ok' : 'fail', gotStart ? 'started — ended' : 'ended before starting');
            setDiag('heard', 'fail', 'no-speech — ended with no result');
            setDiag('matched', 'idle', '—');
          }
          setMicNote('I did not hear anything. Tap 🎤 and say a number!', 'soft');
        }
      }
    };
    try {
      rec.start();
      clearTimeout(mic.timer);
      mic.timer = setTimeout(function () {
        if (mic.rec !== rec) return;
        stopMic(true);
        setDiag('listening', 'fail', 'timed out (9s)');
        setDiag('heard', 'fail', 'timeout — no result');
        setDiag('matched', 'idle', '—');
        if (state.phase === 'play' && !state.locked) setMicNote('Tap 🎤 to try again, or just tap a hoop!', 'soft');
      }, 9000);
    } catch (e) {
      stopMic(true);
      setDiag('listening', 'fail', 'could not start (busy?)');
      setMicNote('The microphone is busy. Try again in a second!', 'soft');
    }
  }

  /* ============================================================
     ENTRY · Play Now + Change (level & length, saved on device)
     ============================================================ */
  function updateEntry() {
    var lv = state.levelId ? getLevel(state.levelId) : null;
    var title = $('playNowTitle'), sub = $('playNowSub');
    if (title) title.textContent = '▶ Play Now (' + shortBand(lv) + ' · ' + state.length + ')';
    if (sub && lv) sub.textContent = lv.label + ' · ' + state.length + ' problems · ' + ((lv.missions && lv.missions.length) || 16) + ' questions';
    var say = $('entrySay');
    if (say) {
      if (state.dataError) say.textContent = "Oops! We couldn't load the questions. Please refresh the page and try again.";
      else if (!state.data) say.textContent = 'Getting the basketballs ready…';
      else say.textContent = 'Hi! Tap Play Now and let’s shoot some numbers!';
    }
  }
  function syncLevelCards() {
    state.levels.forEach(function (lv) {
      var btn = document.querySelector('.level-card[data-level="' + lv.id + '"]');
      if (!btn) return;
      var on = lv.id === state.levelId;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = btn.querySelector('.level-label');
      var blurb = btn.querySelector('.level-blurb');
      var icon = btn.querySelector('.level-icon');
      if (label && lv.label) label.textContent = lv.label;
      if (blurb) blurb.textContent = LEVEL_BLURBS[lv.id] || 'Count & tap a hoop';
      if (icon) {
        var n = LEVEL_BALLS[lv.id] || 1;
        var s = '';
        for (var i = 0; i < n; i++) s += ballSVG('ball-ico');
        icon.innerHTML = s;
      }
      var count = lv.missions ? lv.missions.length : 16;
      btn.setAttribute('aria-label', (lv.label || lv.id) + ': ' + (LEVEL_BLURBS[lv.id] || '') + ' · ' + count + ' questions');
    });
  }
  function syncLengthButtons() {
    qsa('.length-btn[data-length]').forEach(function (btn) {
      var on = Number(btn.getAttribute('data-length')) === Number(state.length);
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function selectLevel(id, opts) {
    if (!getLevel(id)) return;
    state.levelId = id;
    syncLevelCards();
    updateEntry();
    if (!(opts && opts.silent)) { writePrefs(); playFx('tick'); }
  }
  function selectLength(n, opts) {
    n = Number(n);
    if (LENGTHS.indexOf(n) === -1) return;
    state.length = n;
    syncLengthButtons();
    updateEntry();
    if (!(opts && opts.silent)) { writePrefs(); playFx('tick'); }
  }
  function toggleChange(force) {
    var panel = $('changePanel'), btn = $('changeBtn');
    if (!panel || !btn) return;
    var open = typeof force === 'boolean' ? force : panel.hidden;
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      try {
        var y = panel.getBoundingClientRect().top + window.pageYOffset - 70;
        window.scrollTo({ top: Math.max(0, y), behavior: prefersReduced() ? 'auto' : 'smooth' });
      } catch (e) {}
    }
  }
  function onPlayNow() {
    if (!state.data) {
      setSay($('entrySay'), state.dataError ? 'Oops! The questions did not load. Please refresh the page.' : 'One moment — still getting the questions ready!');
      return;
    }
    toggleChange(false);
    startRound();
  }
  function onChangeLevel() {
    stopMic(true);
    clearTimeout(state.timer); state.timer = null;
    cancelDemo();
    cancelSpeech();
    state.phase = 'entry';
    state.locked = false;
    setMicNote('', '');
    $('play').hidden = true;
    $('entry').hidden = false;
    updateEntry();
    toggleChange(true);
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  /* ============================================================
     PLAY · round & question rendering
     ============================================================ */
  function buildBadges() {
    var tray = $('badgeTray');
    if (!tray) return;
    tray.innerHTML = '';
    tray.classList.toggle('is-long', state.total > 10);
    for (var i = 0; i < state.total; i++) {
      var slot = el('span', 'badge-slot');
      slot.setAttribute('data-badge', String(i + 1));
      slot.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#ic-basketball"/></svg>';
      tray.appendChild(slot);
    }
    tray.setAttribute('aria-label', 'Basket badges: 0 of ' + state.total);
  }
  function markBadge(i) {
    var tray = $('badgeTray');
    if (!tray) return;
    var slot = tray.querySelector('.badge-slot[data-badge="' + (i + 1) + '"]');
    if (slot) slot.classList.add('is-earned');
    tray.setAttribute('aria-label', 'Basket badges: ' + state.happy + ' of ' + state.total);
  }
  function updateScore(bump) {
    var score = $('score');
    if (!score) return;
    score.innerHTML = '<span class="score-star" aria-hidden="true">★</span> ' + state.happy + ' / ' + state.total + ' baskets';
    if (bump) {
      score.classList.remove('bump');
      void score.offsetWidth;
      score.classList.add('bump');
    }
  }
  function startRound() {
    var level = getLevel(state.levelId);
    if (!level) return;
    stopMic(true);
    cancelDemo();
    clearTimeout(state.timer); state.timer = null;
    cancelSpeech();
    state.phase = 'play';
    var n = LENGTHS.indexOf(Number(state.length)) !== -1 ? Number(state.length) : DEFAULT_LENGTH;
    state.length = n;
    state.total = n;
    var offset = state.rotate[level.id] || 0;
    var round = [];
    for (var i = 0; i < n; i++) round.push(level.missions[(offset + i) % level.missions.length]);
    state.rotate[level.id] = (offset + n) % level.missions.length;
    state.missions = round;
    state.index = 0;
    state.happy = 0;
    state.locked = false;
    state.shooting = false;
    state.attempts = 0;
    state.demoKinds = {};

    if ($('levelPill')) $('levelPill').textContent = level.label;
    buildBadges();
    updateScore(false);
    $('entry').hidden = true;
    $('play').hidden = false;
    renderMission();
    try { window.scrollTo(0, 0); } catch (e) {}
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function customerBuddy(m) {
    var key = m && m.demo && m.demo.buddy ? String(m.demo.buddy).toLowerCase() : '';
    return BUDDIES[key] ? { key: key, b: BUDDIES[key] } : { key: 'bemong', b: BUDDIES.bemong };
  }

  /* ---------- visual area (balls / numbers) ---------- */
  function ballsHTML(n, cls) {
    var s = '';
    for (var i = 0; i < n; i++) s += '<span class="ball' + (cls ? ' ' + cls : '') + '">' + ballSVG() + '</span>';
    return s;
  }
  function renderVisual(m) {
    var host = $('visualArea');
    host.innerHTML = '';
    var court = $('court');
    var v = m.visual || {};
    court.setAttribute('data-kind', v.type || (m.kind === 'sentence_build' ? 'sentence' : ''));
    var html = '';
    if (v.type === 'basketballs') {
      var n = Number(v.count) || 0;
      if (n === 0) html = '<div class="empty-zone"><span class="empty-zero">0</span></div>';
      else html = '<div class="ball-grid' + (n > 10 ? ' is-many' : '') + '">' + ballsHTML(n) + '</div>';
    } else if (v.type === 'add') {
      var gs = v.groups || [];
      html = '<div class="visual-row">' +
        '<div class="ball-group">' + ballsHTML(gs[0] || 0) + '</div>' +
        '<span class="op-sign" aria-hidden="true">+</span>' +
        '<div class="ball-group">' + ballsHTML(gs[1] || 0) + '</div></div>';
    } else if (v.type === 'take_away') {
      var total = Number(v.total) || 0, away = Number(v.away) || 0;
      var h = '';
      for (var i = 0; i < total; i++) {
        h += '<span class="ball' + (i >= total - away ? ' is-away' : '') + '">' + ballSVG() + '</span>';
      }
      html = '<div class="ball-grid' + (total > 10 ? ' is-many' : '') + '">' + h + '</div>';
    } else if (v.type === 'compare') {
      var cg = v.groups || [];
      html = '<div class="visual-col"><span class="ask-tag">' + esc(String(v.ask || 'more').toUpperCase()) + '</span>' +
        '<div class="visual-row">' +
        '<div class="ball-group">' + ballsHTML(cg[0] || 0) + '</div>' +
        '<span class="op-sign" aria-hidden="true">?</span>' +
        '<div class="ball-group">' + ballsHTML(cg[1] || 0) + '</div></div></div>';
    } else if (v.type === 'number_compare') {
      var nn = v.numbers || [];
      html = '<div class="visual-col"><span class="ask-tag">' + esc(String(v.ask || 'bigger').toUpperCase()) + '</span>' +
        '<div class="num-row"><span class="num-tile is-big" data-num="' + esc(String(nn[0])) + '">' + esc(String(nn[0])) + '</span>' +
        '<span class="op-sign" aria-hidden="true">?</span>' +
        '<span class="num-tile is-big" data-num="' + esc(String(nn[1])) + '">' + esc(String(nn[1])) + '</span></div></div>';
    } else if (v.type === 'order') {
      var on = v.numbers || [];
      html = '<div class="visual-col"><span class="ask-tag">' + esc(String(v.ask || 'smallest').toUpperCase()) + '</span><div class="num-row">';
      on.forEach(function (num) { html += '<span class="num-tile is-big" data-num="' + esc(String(num)) + '">' + esc(String(num)) + '</span>'; });
      html += '</div></div>';
    } else if (v.type === 'sequence') {
      var sn = (v.numbers || []).slice();
      var blankTile = '<span class="num-tile is-big is-blank" aria-label="blank">?</span>';
      var parts = [];
      if (v.blank === 'before') { parts.push(blankTile); sn.forEach(function (x) { parts.push(tileHTML(x, true)); }); }
      else if (v.blank === 'between') { parts.push(tileHTML(sn[0], true)); parts.push(blankTile); for (var k = 1; k < sn.length; k++) parts.push(tileHTML(sn[k], true)); }
      else { sn.forEach(function (x) { parts.push(tileHTML(x, true)); }); parts.push(blankTile); }
      html = '<div class="num-row">' + parts.join('') + '</div>';
    } else if (v.type === 'skip_count') {
      var shown = (v.shown || []).slice();
      var hasBlank = shown.some(function (x) { return x == null; });
      var row = shown.map(function (x) { return x == null ? '<span class="num-tile is-big is-blank" aria-label="blank">?</span>' : tileHTML(x, true); });
      if (!hasBlank) row.push('<span class="num-tile is-big is-blank" aria-label="blank">?</span>');
      html = '<div class="num-row">' + row.join('') + '</div>';
    } else if (v.type === 'rows') {
      html = '<div class="ball-rows">';
      for (var r = 0; r < (v.rows || 0); r++) html += '<div class="ball-row">' + ballsHTML(v.per || 0, (v.per || 0) >= 5 ? 'is-small' : '') + '</div>';
      html += '</div>';
    } else if (v.type === 'rows_plus') {
      html = '<div class="visual-row"><div class="ball-rows">';
      for (var r2 = 0; r2 < (v.rows || 0); r2++) html += '<div class="ball-row">' + ballsHTML(v.per || 0, 'is-small') + '</div>';
      html += '</div><span class="op-sign" aria-hidden="true">+</span><div class="ball-group">' + ballsHTML(v.more || 0) + '</div></div>';
    } else if (v.type === 'word_add' || v.type === 'word_take_away') {
      var sign = v.type === 'word_add' ? '+' : '−';
      html = '<div class="num-row"><span class="num-tile is-big" data-num="' + esc(String(v.a)) + '">' + esc(String(v.a)) + '</span>' +
        '<span class="op-sign" aria-hidden="true">' + sign + '</span>' +
        '<span class="num-tile is-big" data-num="' + esc(String(v.b)) + '">' + esc(String(v.b)) + '</span></div>';
    } else if (v.type === 'points') {
      var bk = Number(v.baskets) || 0, pt = Number(v.points) || 0;
      var hh = '';
      for (var b = 0; b < bk; b++) {
        hh += '<span class="ball has-badge">' + ballSVG() + '<span class="ball-badge">' + esc(String(pt)) + '</span></span>';
      }
      html = '<div class="ball-grid' + (bk > 8 ? ' is-many' : '') + '">' + hh + '</div>';
    }
    host.innerHTML = html;
  }
  function tileHTML(num, big) {
    return '<span class="num-tile' + (big ? ' is-big' : '') + '" data-num="' + esc(String(num)) + '">' + esc(String(num)) + '</span>';
  }

  /* ---------- hoops / sentence choices ---------- */
  function findHoopButton(value) {
    var btns = qsa('#hoopRow .hoop-btn');
    for (var i = 0; i < btns.length; i++) if (btns[i].getAttribute('data-choice') === String(value)) return btns[i];
    return null;
  }
  function findSentenceButton(value) {
    var btns = qsa('#sentenceRow .sentence-btn');
    for (var i = 0; i < btns.length; i++) if (btns[i].getAttribute('data-choice') === String(value)) return btns[i];
    return null;
  }
  function buildChoices(m) {
    var hoopRow = $('hoopRow'), sRow = $('sentenceRow');
    hoopRow.innerHTML = '';
    sRow.innerHTML = '';
    var isSentence = m.kind === 'sentence_build';
    hoopRow.hidden = isSentence;
    sRow.hidden = !isSentence;
    if (isSentence) {
      (m.choices || []).forEach(function (choice, i) {
        var btn = el('button', 'sentence-btn');
        btn.type = 'button';
        btn.setAttribute('data-choice', String(choice));
        btn.setAttribute('data-idx', String(i));
        btn.innerHTML = '<span class="sb-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5 H20 V16 H11 L6 20 V16 H4 Z" fill="#FFE9A8" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/></svg></span>' +
          '<span class="sb-text">' + esc(choice) + '</span>';
        btn.addEventListener('click', function () { onChoiceTap(choice, btn); });
        sRow.appendChild(btn);
      });
      return;
    }
    var n = (m.choices || []).length;
    hoopRow.classList.toggle('two', n === 2);
    hoopRow.style.setProperty('--hoops', String(n || 3));
    (m.choices || []).forEach(function (val, i) {
      var btn = el('button', 'hoop-btn');
      btn.type = 'button';
      btn.setAttribute('data-choice', String(val));
      btn.setAttribute('data-idx', String(i));
      btn.setAttribute('aria-label', 'Hoop ' + val);
      btn.innerHTML = hoopButtonSVG(val);
      btn.addEventListener('click', function () { onChoiceTap(val, btn); });
      hoopRow.appendChild(btn);
    });
  }

  function showMission() {
    var m = state.mission;
    if (!m) return;
    var lv = getLevel(state.levelId);
    var cb = customerBuddy(m);

    stopMic(true);
    cancelDemo();
    hideHint();
    setMicNote('', '');
    diagReset();
    toggleDiag(false);
    state.locked = false;
    state.shooting = false;
    state.attempts = 0;
    var sb = $('shootBall'); if (sb) { sb.hidden = true; sb.style.transform = ''; }
    var cn = $('courtNet'); if (cn) cn.classList.remove('is-swish');
    if ($('cheerLine')) $('cheerLine').hidden = true;

    if ($('extBadge')) $('extBadge').hidden = !m.extension;
    if ($('levelPill')) $('levelPill').textContent = lv ? lv.label : '';
    $('shopSub').textContent = 'Problem ' + (state.index + 1) + ' of ' + state.total + ' · No timers · Take your time!';

    var img = $('coachImg');
    img.src = cb.b.img; img.alt = cb.b.name + ', your coach'; img.width = cb.b.w; img.height = cb.b.h;
    restartAnim($('questionPill'));
    var qLabel = $('questionLabel'), qText = $('questionText'), frame = $('frameLine');
    if (m.screenText === false) {
      qLabel.textContent = '';
      qText.textContent = '🔊';
      qText.style.fontSize = '22px';
      qText.setAttribute('aria-label', 'Listen');
      frame.hidden = true; frame.textContent = '';
    } else {
      qText.style.fontSize = '';
      qLabel.textContent = 'Question ' + (state.index + 1) + ':';
      qText.textContent = '“' + m.prompt + '”';
      if (m.sentenceFrame) { frame.hidden = false; frame.textContent = m.sentenceFrame; }
      else { frame.hidden = true; frame.textContent = ''; }
    }

    renderVisual(m);
    buildChoices(m);

    /* demo banner */
    var db = $('demoBanner');
    if (db) {
      db.hidden = !(m.demo && m.demo.line);
      var dimg = $('demoBuddyImg');
      if (dimg) { dimg.src = cb.b.img; dimg.alt = cb.b.name; dimg.width = cb.b.w; dimg.height = cb.b.h; }
      var dt = $('demoText');
      if (dt) {
        var dline = (m.demo && m.demo.line) ? String(m.demo.line) : '';
        dt.textContent = dline.replace(/^watch me!?\s*/i, '');
      }
    }

    setTimeout(function () {
      if (state.phase === 'play' && state.mission === m && !state.locked && !state.muted) readAloud(m.speech || m.prompt || '');
    }, 320);

    var autoDemo = false;
    if (m.demo && m.demo.steps && m.demo.steps.length) {
      if (state.index === 0 || state.levelId === 'baby_2_4' || !state.demoKinds[m.kind]) autoDemo = true;
    }
    state.demoKinds[m.kind] = true;
    if (autoDemo) setTimeout(function () {
      if (state.phase === 'play' && state.mission === m && !state.locked && !state.shooting) runDemo();
    }, 650);

    var sr = $('srStatus');
    if (sr) sr.textContent = 'Question ' + (state.index + 1) + ' of ' + state.total + ': ' + (m.prompt || m.speech || '');
  }

  function hideHint() {
    var h = $('hintBox');
    if (h) { h.hidden = true; h.classList.remove('bump'); }
  }
  function showHint(text) {
    var h = $('hintBox');
    var t = $('hintText');
    if (!h || !t) return;
    t.textContent = text;
    h.hidden = false;
    h.classList.remove('bump');
    void h.offsetWidth;
    h.classList.add('bump');
    var sr = $('srStatus'); if (sr) sr.textContent = text;
  }
  function nextFocusNode(m) {
    if (!m) return null;
    if (m.kind === 'sentence_build') return findSentenceButton(m.answer);
    return findHoopButton(m.answer);
  }

  /* ---------- shooting animation ---------- */
  function onChoiceTap(value, btn) {
    if (state.phase !== 'play' || state.locked || state.shooting) return;
    var m = state.mission;
    if (!m) return;
    cancelDemo();
    stopMic(true);
    setMicNote('', '');
    var ok = String(value) === String(m.answer);
    shootTo(btn, ok, value);
  }
  function shootTo(targetEl, ok, value) {
    var stage = $('stage'), ball = $('shootBall');
    if (!stage || !ball) { finishShot(ok, targetEl); return; }
    var sr = stage.getBoundingClientRect();
    var startX = sr.width / 2 - 17;
    var startY = sr.height - 34;
    var endX, endY;
    if (targetEl) {
      var tr = targetEl.getBoundingClientRect();
      endX = tr.left + tr.width / 2 - sr.left - 17;
      endY = tr.top + tr.height * 0.55 - sr.top - 17;
    } else {
      var cr = $('court').getBoundingClientRect();
      endX = cr.left + cr.width * 0.86 - sr.left - 17;
      endY = cr.top + cr.height * 0.46 - sr.top - 17;
    }
    var dx = endX - startX, dy = endY - startY;
    ball.innerHTML = ballSVG();
    ball.hidden = false;
    ball.style.left = startX + 'px';
    ball.style.top = startY + 'px';
    ball.style.transform = 'translate(0px, 0px) scale(.82) rotate(0deg)';
    state.shooting = true;

    if (prefersReduced() || !ball.animate) {
      ball.hidden = true; state.shooting = false;
      finishShot(ok, targetEl);
      return;
    }
    var peak = -Math.max(80, Math.min(170, Math.abs(dy) * 0.5 + 64));
    var anim = ball.animate([
      { transform: 'translate(0px, 0px) scale(.82) rotate(0deg)' },
      { transform: 'translate(' + (dx * 0.52) + 'px,' + (dy * 0.42 + peak) + 'px) scale(1.08) rotate(210deg)', offset: 0.5 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.78) rotate(420deg)' }
    ], { duration: 620, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'forwards' });

    var finished = false;
    function onLanded() {
      if (finished) return;
      finished = true;
      if (ok) {
        ball.hidden = true;
        state.shooting = false;
        finishShot(true, targetEl);
        return;
      }
      /* wrong answer → encouraging bounce-back */
      var bounce = ball.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.78) rotate(420deg)' },
        { transform: 'translate(' + (dx + 26) + 'px,' + (dy - 30) + 'px) scale(.92) rotate(320deg)', offset: 0.4 },
        { transform: 'translate(' + (dx + 52) + 'px,' + (dy + 26) + 'px) scale(.7) rotate(220deg)', offset: 0.75 },
        { transform: 'translate(' + (dx + 74) + 'px,' + (dy + 64) + 'px) scale(.5) rotate(160deg)' }
      ], { duration: 520, easing: 'ease-in', fill: 'forwards' });
      var done2 = false;
      function end2() {
        if (done2) return;
        done2 = true;
        ball.hidden = true;
        state.shooting = false;
        finishShot(false, targetEl);
      }
      bounce.onfinish = end2;
      setTimeout(end2, 800);
    }
    anim.onfinish = onLanded;
    setTimeout(onLanded, 950);
  }
  function finishShot(ok, targetEl) {
    var m = state.mission;
    if (!m) return;
    if (ok) {
      if (targetEl && targetEl.classList) { targetEl.classList.remove('is-swish'); void targetEl.offsetWidth; targetEl.classList.add('is-swish'); }
      var cn = $('courtNet');
      if (cn) { cn.classList.remove('is-swish'); void cn.getBoundingClientRect(); cn.classList.add('is-swish'); }
      playFx('swoosh');
      handleCorrect();
    } else {
      if (targetEl && targetEl.classList) {
        targetEl.classList.remove('is-wrong');
        void targetEl.offsetWidth;
        targetEl.classList.add('is-wrong');
        setTimeout(function () { targetEl.classList.remove('is-wrong'); }, 520);
      }
      playFx('bounce');
      wrongChoice(m);
    }
  }
  function wrongChoice(m) {
    state.attempts += 1;
    playFx('boop');
    var h = m.hint || 'Listen again and try another hoop!';
    showHint(h);
    if (!state.muted) speak(h);
    if (state.attempts >= 2) {
      var node = nextFocusNode(m);
      if (node) { flash(node); try { node.scrollIntoView({ block: 'center', behavior: prefersReduced() ? 'auto' : 'smooth' }); } catch (e) {} }
    }
  }
  /* Called by the mic when the spoken answer is right: same shot animation. */
  function fireCorrectShot(spoken) {
    var m = state.mission;
    if (!m || state.locked || state.shooting) return;
    var target = null;
    if (m.kind !== 'sentence_build') target = findHoopButton(m.answer);
    shootTo(target, true, m.answer);
  }

  /* ---------- character demo (glows the right controls in order) ---------- */
  function cancelDemo() {
    state.demoToken += 1;
    state.demoActive = false;
    qsa('.demo-glow').forEach(function (n) { n.classList.remove('demo-glow'); });
  }
  function demoNodesFor(step, pointer) {
    var m = state.mission;
    if (!m || !step) return [];
    var parts = String(step).split(':');
    if (parts[0] === 'count') {
      var n = Number(parts[1]) || 0;
      var tiles = qsa('#visualArea .num-tile[data-num="' + n + '"]');
      if (tiles.length && !qsa('#visualArea .ball').length) return tiles;
      var all = qsa('#visualArea .ball:not(.is-away)');
      var out = [];
      for (var i = 0; i < n && pointer.balls < all.length; i++) out.push(all[pointer.balls++]);
      return out;
    }
    if (parts[0] === 'cross') {
      var n2 = Number(parts[1]) || 0;
      var away = qsa('#visualArea .ball.is-away');
      var out2 = [];
      for (var j = 0; j < n2 && pointer.away < away.length; j++) out2.push(away[pointer.away++]);
      return out2;
    }
    if (parts[0] === 'show') {
      var v = parts[1];
      var tile = document.querySelector('#visualArea .num-tile[data-num="' + v + '"]');
      if (tile) return [tile];
      var anyTile = qsa('#visualArea .num-tile')[0];
      return anyTile ? [anyTile] : [];
    }
    if (parts[0] === 'tap' && parts[1] === 'hoop') {
      var b = findHoopButton(parts[2]);
      return b ? [b] : [];
    }
    if (parts[0] === 'tap' && parts[1] === 'sentence') {
      var sb = findSentenceButton(m.answer);
      return sb ? [sb] : [];
    }
    return [];
  }
  function runDemo() {
    var m = state.mission;
    if (!m || state.phase !== 'play' || state.locked || state.shooting) return;
    cancelDemo();
    var token = state.demoToken;
    var steps = (m.demo && m.demo.steps) || [];
    if (!steps.length) return;
    state.demoActive = true;
    if (m.demo && m.demo.line && !state.muted) speak(m.demo.line);
    var pointer = { balls: 0, away: 0 };
    var plan = steps.map(function (s) { return demoNodesFor(s, pointer); });
    var i = 0;
    function tick() {
      if (token !== state.demoToken || state.phase !== 'play' || state.locked || state.shooting) return;
      if (i >= plan.length) { state.demoActive = false; return; }
      var nodes = plan[i];
      nodes.forEach(function (node, k) {
        setTimeout(function () {
          if (token !== state.demoToken || !node) return;
          node.classList.remove('demo-glow');
          void node.offsetWidth;
          node.classList.add('demo-glow');
          setTimeout(function () { if (node) node.classList.remove('demo-glow'); }, 460);
        }, k * 190);
      });
      i += 1;
      setTimeout(tick, Math.max(700, nodes.length * 190 + 380));
    }
    setTimeout(tick, 220);
  }
  function onDemoAgain() {
    if (state.phase !== 'play' || state.locked || state.shooting) return;
    runDemo();
  }

  /* ---------- mic / hint / hear / mute ---------- */
  function onHear() {
    if (state.phase !== 'play') return;
    var m = state.mission;
    if (!m) return;
    if (state.muted) {
      setMicNote('Sound is off. Tap Sound On to hear the question!', 'soft');
      flash($('muteBtn'));
      return;
    }
    cancelDemo();
    stopMic(true);
    readAloud(m.speech || m.prompt || '');
  }
  function onHint() {
    if (state.phase !== 'play' || state.locked || state.shooting) return;
    var m = state.mission;
    if (!m) return;
    cancelDemo();
    showHint(m.hint || 'Tap Hear it and listen again!');
    if (!state.muted) speak(m.hint || '');
    var node = nextFocusNode(m);
    if (node) { flash(node); try { node.scrollIntoView({ block: 'center', behavior: prefersReduced() ? 'auto' : 'smooth' }); } catch (e) {} }
  }
  function onMuteToggle() {
    state.muted = !state.muted;
    var btn = $('muteBtn');
    btn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    btn.setAttribute('aria-label', state.muted ? 'Muted. Tap to turn sound on.' : 'Sound on. Tap to mute.');
    $('muteLabel').textContent = state.muted ? 'Muted' : 'Sound On';
    if (state.muted) {
      cancelSpeech();
      stopMic(true);
    } else {
      playFx('tick');
      if (state.phase === 'play' && state.mission && !state.locked) readAloud(state.mission.speech || state.mission.prompt || '');
    }
  }

  /* ---------- correct → cheer → next ---------- */
  function handleCorrect() {
    if (state.locked) return;
    state.locked = true;
    state.attempts = 0;
    cancelDemo();
    stopMic(true);
    hideHint();
    playFx('chime');
    popConfetti(30);
    var m = state.mission;
    var cheerText = (m && m.kind === 'sentence_build') ? 'Great job! Right sentence!' : CHEER;
    var cheer = $('cheerLine');
    cheer.textContent = cheerText;
    cheer.hidden = false;
    restartAnim(cheer);
    state.happy += 1;
    markBadge(state.index);
    updateScore(true);
    if (!state.muted) speak(cheerText);
    var sr = $('srStatus'); if (sr) sr.textContent = cheerText + ' ' + (state.index + 1) + ' of ' + state.total + ' done!';
    clearTimeout(state.timer);
    state.timer = setTimeout(nextMission, 1750);
  }
  function nextMission() {
    state.timer = null;
    if (state.index + 1 >= state.total) { finishRound(); return; }
    state.index += 1;
    renderMission();
  }
  function renderMission() {
    state.mission = state.missions[state.index] || null;
    if (!state.mission) { finishRound(); return; }
    showMission();
  }
  function finishRound() {
    state.phase = 'done';
    stopMic(true);
    cancelDemo();
    setMicNote('', '');
    openCelebration();
  }

  /* ============================================================
     CONFETTI
     ============================================================ */
  function popConfetti(count) {
    var layer = $('confettiLayer');
    if (!layer || prefersReduced()) return;
    for (var i = 0; i < count; i++) {
      var c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = (Math.random() * 100).toFixed(2) + '%';
      c.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      c.style.width = (6 + Math.random() * 7).toFixed(1) + 'px';
      c.style.height = (10 + Math.random() * 9).toFixed(1) + 'px';
      c.style.borderRadius = Math.random() < 0.4 ? '50%' : '3px';
      c.style.animationDelay = (Math.random() * 0.55).toFixed(2) + 's';
      c.style.animationDuration = (1.9 + Math.random() * 1.3).toFixed(2) + 's';
      layer.appendChild(c);
    }
    clearTimeout(state.confettiTimer);
    state.confettiTimer = setTimeout(function () { layer.innerHTML = ''; }, 4400);
  }

  /* ============================================================
     CELEBRATION · Basketball Star!
     ============================================================ */
  function updateWorkbookCard(level) {
    var card = $('workbookCard');
    if (!card || !level) return;
    card.setAttribute('href', WORKBOOK.href);
    card.setAttribute('data-level', level.id);
    card.setAttribute('data-status', WORKBOOK.status);
    card.setAttribute('aria-label', 'Recommended workbook for ' + level.label + ': ' + WORKBOOK.title + '. ' + WORKBOOK.status + '. Explore English books.');
    if ($('workbookLevel')) $('workbookLevel').textContent = level.label;
    if ($('workbookTitle')) $('workbookTitle').textContent = WORKBOOK.title;
    if ($('workbookSub')) $('workbookSub').textContent = WORKBOOK.sub;
    if ($('workbookStatus')) $('workbookStatus').textContent = WORKBOOK.status;
  }
  function openCelebration() {
    var level = getLevel(state.levelId);
    var b = BUDDIES[state.coach] || BUDDIES.eggmong;
    var img = $('celebBuddyImg');
    img.src = b.img; img.alt = b.name + ' waving'; img.width = b.w; img.height = b.h;
    $('celebBuddyName').textContent = b.name;
    $('celebStarsText').textContent = state.happy + ' / ' + state.total + ' baskets!';
    $('celebText').textContent = state.happy >= state.total
      ? 'You made all ' + state.total + ' shots!'
      : 'You made ' + state.happy + ' of ' + state.total + ' shots!';
    var starsRow = $('celebStars');
    starsRow.innerHTML = '';
    for (var i = 0; i < state.total; i++) {
      var s = el('span', 'bstar');
      s.style.animationDelay = (0.12 + i * 0.1).toFixed(2) + 's';
      s.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#ic-basketball"/></svg>';
      starsRow.appendChild(s);
    }
    var next = getNextLevel(level.id);
    var nextBtn = $('nextLevelBtn');
    nextBtn.setAttribute('data-next-level', next.level.id);
    nextBtn.textContent = 'Try Next Level';
    nextBtn.setAttribute('aria-label', 'Try next level: ' + next.level.label);
    var easier = getEasierLevel(level.id);
    var eBtn = $('easierLevelBtn');
    if (eBtn) {
      eBtn.hidden = !easier;
      if (easier) {
        eBtn.setAttribute('data-easier-level', easier.id);
        eBtn.setAttribute('aria-label', 'Try easier level: ' + easier.label);
      }
    }
    updateWorkbookCard(level);
    popConfetti(48);
    $('celebration').hidden = false;
    document.body.classList.add('modal-open');
    playFx('fanfare');
    readAloud('You did it! You are a Basketball Star!');
    setTimeout(function () { try { $('playAgainBtn').focus(); } catch (e) {} }, 60);
  }
  function closeCelebration() {
    $('celebration').hidden = true;
    document.body.classList.remove('modal-open');
    var layer = $('confettiLayer');
    if (layer) layer.innerHTML = '';
    clearTimeout(state.confettiTimer);
    state.confettiTimer = null;
    cancelSpeech();
  }
  function onPlayAgain() { closeCelebration(); startRound(); }
  function onNextLevel() {
    closeCelebration();
    var next = getNextLevel(state.levelId);
    state.levelId = next.level.id;
    writePrefs(); syncLevelCards(); updateEntry();
    startRound();
  }
  function onEasierLevel() {
    var easier = getEasierLevel(state.levelId);
    if (!easier) return;
    closeCelebration();
    state.levelId = easier.id;
    writePrefs(); syncLevelCards(); updateEntry();
    startRound();
  }

  /* ============================================================
     INIT
     ============================================================ */
  function loadData() {
    fetch(DATA_URL, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!validateData(data)) throw new Error('Invalid question pack');
        state.data = data;
        state.levels = data.levels;
        var common = data.common || {};
        if (common.defaultLevel && getLevel(common.defaultLevel) && !getLevel(state.levelId)) state.levelId = common.defaultLevel;
        if (!getLevel(state.levelId)) state.levelId = state.levels[0].id;
        if (LENGTHS.indexOf(Number(state.length)) === -1) state.length = DEFAULT_LENGTH;
        syncLevelCards();
        syncLengthButtons();
        updateEntry();
        renderMicDiag();
        applyQueryParams();
      })
      .catch(function (err) {
        state.dataError = true;
        try { console.warn('[BasketballNumbers] Could not load questions.json:', err && err.message); } catch (e) {}
        updateEntry();
        setSay($('entrySay'), "Oops! We couldn't load the questions. Please refresh the page and try again.");
      });
  }
  function applyQueryParams() {
    var params = null;
    try { params = new URLSearchParams(window.location.search || ''); } catch (e) {}
    if (!params) return;
    var qCoach = (params.get('buddy') || '').toLowerCase();
    var qLevel = (params.get('level') || '').toLowerCase();
    var qLen = Number(params.get('len'));
    if (qCoach && BUDDIES[qCoach]) state.coach = qCoach;
    var changed = false;
    if (qLevel && getLevel(qLevel) && qLevel !== state.levelId) { state.levelId = qLevel; changed = true; }
    if (qLen === 3) qLen = 5;
    if (LENGTHS.indexOf(qLen) !== -1 && qLen !== state.length) { state.length = qLen; changed = true; }
    if (changed) writePrefs();
    syncLevelCards();
    syncLengthButtons();
    updateEntry();
  }
  function init() {
    var prefs = readPrefs();
    if (prefs && prefs.level) state.levelId = prefs.level;
    if (prefs && prefs.length) state.length = prefs.length;

    $('playNowBtn').addEventListener('click', onPlayNow);
    $('changeBtn').addEventListener('click', function () { toggleChange(); });
    $('changeDoneBtn').addEventListener('click', function () { toggleChange(false); });
    qsa('.level-card[data-level]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectLevel(btn.getAttribute('data-level')); });
    });
    qsa('.length-btn[data-length]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectLength(btn.getAttribute('data-length')); });
    });
    $('micChipBtn').addEventListener('click', function () { toggleDiag(); });
    $('micBtn').addEventListener('click', onSayItClick);
    $('hearBtn').addEventListener('click', onHear);
    $('hintBtn').addEventListener('click', onHint);
    $('muteBtn').addEventListener('click', onMuteToggle);
    $('changeLevelBtn').addEventListener('click', onChangeLevel);
    $('demoAgainBtn').addEventListener('click', onDemoAgain);
    $('playAgainBtn').addEventListener('click', onPlayAgain);
    $('nextLevelBtn').addEventListener('click', onNextLevel);
    $('easierLevelBtn').addEventListener('click', onEasierLevel);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelSpeech(); cancelDemo(); stopMic(true); }
    });

    if (!getSpeechRecognition()) {
      var mb = $('micBtn');
      if (mb) mb.hidden = true;
    }
    syncLengthButtons();
    updateEntry();
    renderMicDiag();
    loadData();
  }

  /* small read-only API for QA tools and future worlds */
  window.BasketballNumbersEngine = {
    version: '1.0',
    getState: function () {
      return {
        phase: state.phase, coach: state.coach, levelId: state.levelId,
        length: state.length, index: state.index, happy: state.happy, total: state.total,
        muted: state.muted, locked: state.locked, shooting: state.shooting, attempts: state.attempts,
        missionKind: state.mission ? state.mission.kind : null,
        missionId: state.mission ? state.mission.id : null,
        micActive: state.micActive, demoActive: state.demoActive
      };
    },
    getPrefs: function () { return { level: state.levelId, length: state.length }; },
    getLevels: function () {
      return state.levels.map(function (lv) {
        return { id: lv.id, label: lv.label, age: lv.age, count: lv.missions.length };
      });
    },
    getMissionCount: function () {
      return state.levels.reduce(function (n, lv) { return n + lv.missions.length; }, 0);
    },
    getCurrentMission: function () {
      var m = state.mission;
      if (!m) return null;
      return {
        id: m.id, level: m.level, kind: m.kind, prompt: m.prompt, speech: m.speech,
        choices: m.choices ? m.choices.slice() : null, answer: m.answer, answerValue: m.answerValue,
        sayWord: m.sayWord, visual: m.visual || null, extension: !!m.extension, demo: m.demo || null
      };
    },
    getWorkbook: function () { return { title: WORKBOOK.title, sub: WORKBOOK.sub, href: WORKBOOK.href, status: WORKBOOK.status }; },
    hasSpeechRecognition: function () { return !!getSpeechRecognition(); },
    getMicSupport: function () { return micEnv(); },
    getMicDiag: function () {
      return {
        permission: { st: micDiag.permission.st, text: micDiag.permission.text },
        listening: { st: micDiag.listening.st, text: micDiag.listening.text },
        heard: { st: micDiag.heard.st, text: micDiag.heard.text },
        matched: { st: micDiag.matched.st, text: micDiag.matched.text },
        guide: micDiag.guide,
        panelOpen: !!($('micDiagPanel') && !$('micDiagPanel').hidden)
      };
    },
    parseNumbers: parseNumbers,
    matchSayIt: matchSayIt,
    getSayTarget: function () {
      var m = state.mission;
      if (!m) return null;
      return { id: m.answer, word: m.sayWord || String(m.answer), phrase: m.sayWord || String(m.answer) };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
