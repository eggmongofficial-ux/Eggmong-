/* ============================================================
   EGGMONG · Ice Cream Shop — v3 mission-pack engine
   ------------------------------------------------------------
   Data:
     - theme10_icecream_missions.json : Hana team mission pack
         (4 age bands × 16 = 64 missions: order / sentence /
          tap_picture, common.playNowLabel / changeButton / mic)
     - orders.json                    : flavor / container / topping
         art metadata (and the legacy v2 120-order pack)

   Entry: simple ▶ Play Now (KIDS · 5) + compact Change button
   (age band + length 5/10/15, saved on this device only).

   Mission kinds:
     - order       — build the ice cream (scoops stack live on the
                     centered showcase). KIDS / JUNIOR / EXPLORER.
     - sentence    — pick the right sentence (KIDS? no: JUNIOR /
                     EXPLORER sentence missions).
     - tap_picture — BABY: listen and tap one of two big pictures.

   Every mission has a character demo (demo.steps) that glows the
   right buttons first. Taps always finish the game; the mic is an
   optional helper with a 4-step diagnostic chip:
       1 Permission · 2 Listening · 3 Heard · 4 Matched
   Voice is never recorded, stored or sent anywhere.

   No backend, no accounts, no child data. Only the two UI prefs
   (level + length) are kept in this device's localStorage.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- engine configuration ---------- */
  var DATA_URL = 'theme10_icecream_missions.json';
  var META_URL = 'orders.json';
  var PREFS_KEY = 'eggmong.icecream.v3.prefs';
  var CUSTOMER_COUNTS = [5, 10, 15];
  var DEFAULT_LEVEL = 'kids_4_6';
  var DEFAULT_LENGTH = 5;
  var SPEECH_RATE = 0.9;
  var MAX_SCOOPS = 3;

  /* ---------- EGGMONG buddies (9 local character images) ---------- */
  var BUDDY_ORDER = ['eggmong', 'bemong', 'qumong', 'raramong', 'shumong', 'jjamong', 'byeolsarang', 'tamong', 'rocco'];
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

  /* ---------- fallback art metadata (same as orders.json) ---------- */
  var FALLBACK_META = {
    flavors: [
      { id: 'pink', name: 'Strawberry Pink', short: 'pink', color: '#FF8FB8', shade: '#D95E8C' },
      { id: 'vanilla', name: 'Vanilla Cream', short: 'vanilla', color: '#FFEFC2', shade: '#D9A852' },
      { id: 'chocolate', name: 'Chocolate Brown', short: 'chocolate', color: '#9B6A4A', shade: '#6B432A' },
      { id: 'blueberry', name: 'Blueberry Blue', short: 'blueberry', color: '#7FB2FF', shade: '#3D70D6' },
      { id: 'lemon', name: 'Lemon Yellow', short: 'lemon', color: '#FFE45C', shade: '#C9A200' },
      { id: 'mint', name: 'Mint Green', short: 'mint', color: '#7ED9B5', shade: '#2E9E7A' },
      { id: 'rainbow', name: 'Rainbow Swirl', short: 'rainbow', color: '#C7A6FF', shade: '#8B6CF6' }
    ],
    containers: [
      { id: 'cone', name: 'Cone' },
      { id: 'cup', name: 'Cup' }
    ],
    toppings: [
      { id: 'cherry', name: 'Cherry' },
      { id: 'sprinkles', name: 'Sprinkles' },
      { id: 'star', name: 'Star' },
      { id: 'none', name: 'None' }
    ]
  };

  var LEVEL_ICONS = {
    baby_2_4: ['pink'],
    kids_4_6: ['vanilla', 'chocolate'],
    junior_6_8: ['mint', 'blueberry', 'pink'],
    explorer_8_12: ['blueberry', 'lemon', 'rainbow']
  };
  var LEVEL_BLURBS = {
    baby_2_4: 'Listen & tap the picture',
    kids_4_6: 'One short sentence & a topping',
    junior_6_8: 'Two steps in order · sentence',
    explorer_8_12: 'Listen for clues · put it in order'
  };

  /* ---------- age-matched recommended workbook (finish modal) ----------
     Honest status: Theme 4 is live on Etsy now; Theme 10 is still
     "Coming soon" on eggmong.net (verified on the live homepage). */
  var WORKBOOKS = {
    baby_2_4: {
      title: 'EGGMONG Theme 4 — Colors & Shapes',
      sub: 'Colors, sorting & patterns · 80 pages + 10 songs',
      href: 'https://eggmong.net/#books',
      status: 'Live on Etsy'
    },
    kids_4_6: {
      title: 'EGGMONG Theme 4 — Colors & Shapes',
      sub: 'Colors, sorting & patterns · 80 pages + 10 songs',
      href: 'https://eggmong.net/#books',
      status: 'Live on Etsy'
    },
    junior_6_8: {
      title: 'EGGMONG Theme 10 — Food & Daily Life',
      sub: 'Food words, meals & routines · 80 pages + 10 songs',
      href: 'https://www.etsy.com/listing/4645601661/eggmong-food-and-daily-life-workbook-for',
      status: 'Live on Etsy'
    },
    explorer_8_12: {
      title: 'EGGMONG Theme 10 — Food & Daily Life',
      sub: 'Food words, meals & routines · 80 pages + 10 songs',
      href: 'https://www.etsy.com/listing/4645601661/eggmong-food-and-daily-life-workbook-for',
      status: 'Live on Etsy'
    }
  };

  var CHEER = 'Yummy! Thank you so much!';
  var CONFETTI_COLORS = ['#FFC93C', '#F0508C', '#37C9A8', '#8FB8FF', '#FF9C93', '#B58CFF', '#FFE45C', '#FF7A59'];

  /* ---------- state ---------- */
  var state = {
    data: null,          /* Theme 10 mission pack */
    meta: FALLBACK_META, /* flavors / containers / toppings art */
    dataError: false,
    levels: [],
    rotate: {},          /* per-level mission rotation */
    buddy: 'eggmong',
    levelId: DEFAULT_LEVEL,
    length: DEFAULT_LENGTH,
    missions: [],
    mission: null,
    index: 0,
    happy: 0,
    total: DEFAULT_LENGTH,
    built: { container: null, scoops: [], topping: null },
    lastScoopCount: 0,
    locked: false,
    muted: false,
    phase: 'entry',      /* entry | play | done */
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
  var CHECK_HTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ic-check"/></svg>';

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
      if (CUSTOMER_COUNTS.indexOf(n) !== -1) out.length = n;
      return out;
    } catch (e) { return null; }
  }
  function writePrefs() {
    try {
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({ level: state.levelId, length: state.length }));
    } catch (e) {}
  }

  /* ---------- data helpers ---------- */
  function flavorById(id) {
    var list = state.meta.flavors || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function containerById(id) {
    var list = state.meta.containers || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function toppingById(id) {
    var list = state.meta.toppings || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function numberWord(n) { return ['zero', 'one', 'two', 'three', 'four'][n] || String(n); }
  function toppingPhrase(t) {
    if (t === 'cherry') return 'a cherry';
    if (t === 'sprinkles') return 'sprinkles';
    if (t === 'star') return 'a star';
    if (t === 'none') return 'no topping';
    return '';
  }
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
    var data = state.data;
    var map = (data && data.common && data.common.easierLevelPath) || {};
    var next = map[id];
    return next && getLevel(next) ? getLevel(next) : null;
  }
  function shortBand(lv) {
    if (lv && lv.label) return String(lv.label).split(' ')[0];
    var map = { baby_2_4: 'BABY', kids_4_6: 'KIDS', junior_6_8: 'JUNIOR', explorer_8_12: 'EXPLORER' };
    return map[state.levelId] || 'KIDS';
  }
  function allowedCounts() {
    var list = (state.data && state.data.common && Array.isArray(state.data.common.lengths)) ? state.data.common.lengths : CUSTOMER_COUNTS;
    var out = [];
    list.forEach(function (v) { v = Number(v); if (v > 0 && Math.floor(v) === v && out.indexOf(v) === -1) out.push(v); });
    return out.length ? out : CUSTOMER_COUNTS.slice();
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
     SVG ART — cute inline scoops, cones, cups and toppings
     ============================================================ */
  function scoopSVG(flavor, cls) {
    if (!flavor) return '';
    var fill = flavor.id === 'rainbow' ? 'url(#rainbowGrad)' : flavor.color;
    var shade = flavor.shade || '#1E293B';
    return '<svg class="scoop-svg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 64 58" aria-hidden="true" focusable="false">' +
      '<path d="M5 30 C5 13 17 4 32 4 C47 4 59 13 59 30 C59 39 52 46 41 47 L23 47 C12 46 5 39 5 30 Z" fill="' + fill + '" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M11 33 Q17 40 23 34 Q29 41 35 35 Q41 41 47 34 Q52 40 55 33" fill="none" stroke="' + shade + '" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>' +
      '<ellipse cx="21" cy="16" rx="7" ry="4" fill="#fff" opacity=".55"/>' +
      '<circle cx="45" cy="14" r="2.4" fill="#fff" opacity=".65"/>' +
      '</svg>';
  }
  function containerSVG(id) {
    if (id === 'cup') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
        '<path d="M15 24 H49 L44 58 H20 Z" fill="#CFEAFF" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<rect x="12" y="16" width="40" height="10" rx="5" fill="#EAF7FF" stroke="#1E293B" stroke-width="3"/>' +
        '<path d="M25 37 H39" stroke="#5FA8E8" stroke-width="3" stroke-linecap="round"/>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<path d="M18 22 H46 L32 60 Z" fill="#F2C57C" stroke="#1E293B" stroke-width="3.2" stroke-linejoin="round"/>' +
      '<path d="M23 29 L39 49 M41 29 L25 49 M21 36 H43" stroke="#C98A00" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>';
  }
  function showcaseBaseSVG(id) {
    if (id === 'cup') {
      return '<svg viewBox="0 0 120 86" aria-hidden="true" focusable="false">' +
        '<rect x="8" y="4" width="104" height="16" rx="8" fill="#EAF7FF" stroke="#1E293B" stroke-width="4"/>' +
        '<path d="M16 20 H104 L94 80 Q60 88 26 80 Z" fill="#CFEAFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M36 48 H84" stroke="#5FA8E8" stroke-width="4" stroke-linecap="round"/>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 120 130" aria-hidden="true" focusable="false">' +
      '<path d="M12 8 Q60 22 108 8 L66 124 Q60 132 54 124 Z" fill="#F2C57C" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M28 24 L74 70 M92 24 L46 70 M36 46 L84 94 M84 46 L36 94 M22 12 Q60 20 98 12" stroke="#C98A00" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '</svg>';
  }
  function toppingSVG(id) {
    if (id === 'cherry') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
        '<path d="M32 12 Q38 22 32 34 M32 12 Q26 18 22 20" fill="none" stroke="#2E9E5B" stroke-width="3.4" stroke-linecap="round"/>' +
        '<ellipse cx="39" cy="12" rx="7" ry="4" fill="#5BC97A" stroke="#1E293B" stroke-width="2" transform="rotate(-25 39 12)"/>' +
        '<circle cx="24" cy="42" r="10" fill="#E6395B" stroke="#1E293B" stroke-width="3"/>' +
        '<circle cx="42" cy="44" r="9" fill="#F0508C" stroke="#1E293B" stroke-width="3"/>' +
        '<circle cx="21" cy="38" r="2.6" fill="#fff" opacity=".6"/>' +
        '<circle cx="39" cy="40" r="2.2" fill="#fff" opacity=".55"/>' +
        '</svg>';
    }
    if (id === 'sprinkles') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
        '<g fill="none" stroke-linecap="round" stroke-width="5">' +
        '<path d="M14 22 L25 16" stroke="#F0508C"/>' +
        '<path d="M28 33 L40 27" stroke="#FFC93C"/>' +
        '<path d="M44 18 L53 28" stroke="#37C9A8"/>' +
        '<path d="M13 41 L25 37" stroke="#5FA8E8"/>' +
        '<path d="M34 47 L46 45" stroke="#B58CFF"/>' +
        '<path d="M46 35 L55 43" stroke="#FF9C93"/>' +
        '<path d="M22 52 L31 56" stroke="#FFC93C"/>' +
        '</g></svg>';
    }
    if (id === 'star') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
        '<path d="M32 6 L40 24 L59 26 L45 39 L49 58 L32 48 L15 58 L19 39 L5 26 L24 24 Z" fill="#FFC93C" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M25 27 Q32 22 39 27" fill="none" stroke="#FFF3BF" stroke-width="3" stroke-linecap="round" opacity=".9"/>' +
        '</svg>';
    }
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
      '<circle cx="32" cy="32" r="20" fill="#F1F5F9" stroke="#64748B" stroke-width="3.2"/>' +
      '<path d="M19 45 L45 19" stroke="#64748B" stroke-width="4.2" stroke-linecap="round"/>' +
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
  var AudioFX = {
    tick: function () { tone(880, 0, 0.09, 'triangle', 0.08); },
    plop: function () { tone(520, 0, 0.12, 'sine', 0.09, 760); },
    chime: function () {
      tone(1046.5, 0, 0.16, 'triangle', 0.11);
      tone(1318.5, 0.09, 0.16, 'triangle', 0.11);
      tone(1568, 0.18, 0.3, 'triangle', 0.12);
    },
    boop: function () {
      tone(392, 0, 0.16, 'sine', 0.08, 330);
      tone(294, 0.15, 0.22, 'sine', 0.07, 262);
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
     A compact, toggleable in-flow chip (never an overlay).
     Voice is never recorded, stored or sent.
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
      return 'You are in an app\'s built-in browser, which usually blocks voice. Open eggmong.net in Chrome and allow the microphone — or just tap to play!';
    }
    if (env.isSamsung) {
      return 'Samsung Internet needs the Google app + microphone permission for voice. If it will not start, open this page in Chrome. Taps always work!';
    }
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      return 'The microphone is blocked. Tap the lock icon in the address bar and allow Microphone, then try again — or just tap to play!';
    }
    if (code === 'network') {
      return 'Voice needs an internet connection to recognize speech. Check the connection or try Chrome — taps always work!';
    }
    if (code === 'audio-capture') {
      return 'No microphone was found. Tap to play — the game works 100% without the mic!';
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

  function normalizeSpeech(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var SAY_TAILS = ['ice cream', 'scoop', 'cone', 'cup', 'swirl'];
  function sayVariants(flavor) {
    var bases = [flavor.short, flavor.name.toLowerCase()];
    if (flavor.id === 'pink') bases.push('strawberry');
    var multi = [], single = [];
    bases.forEach(function (b) {
      if (b.indexOf(' ') !== -1) multi.push(b);
      else single.push(b);
      SAY_TAILS.forEach(function (t) { multi.push(b + ' ' + t); });
    });
    return { multi: multi, single: single };
  }
  function hasPhrase(padded, phrase) { return padded.indexOf(' ' + phrase + ' ') !== -1; }
  /* Order-mission matcher: flavor / container / topping / serve.
     Multi-word flavor phrases are matched FIRST. */
  function matchSayIt(transcript) {
    var text = normalizeSpeech(transcript);
    if (!text) return null;
    var padded = ' ' + text + ' ';
    var best = null;
    var flavors = state.meta.flavors || [];
    flavors.forEach(function (f) {
      sayVariants(f).multi.forEach(function (ph) {
        if (hasPhrase(padded, ph) && (!best || ph.length > best.phrase.length)) {
          best = { type: 'flavor', id: f.id, phrase: ph };
        }
      });
    });
    if (best) return best;
    flavors.forEach(function (f) {
      sayVariants(f).single.forEach(function (w) {
        if (hasPhrase(padded, w) && (!best || w.length > best.phrase.length)) {
          best = { type: 'flavor', id: f.id, phrase: w };
        }
      });
    });
    if (best) return best;
    var containers = [
      { id: 'cone', words: ['waffle cone', 'sugar cone', 'ice cream cone', 'cone'] },
      { id: 'cup', words: ['paper cup', 'ice cream cup', 'cup'] }
    ];
    for (var c = 0; c < containers.length; c++) {
      for (var cw = 0; cw < containers[c].words.length; cw++) {
        if (hasPhrase(padded, containers[c].words[cw])) {
          return { type: 'container', id: containers[c].id, phrase: containers[c].words[cw] };
        }
      }
    }
    var tops = [
      { id: 'cherry', words: ['cherry', 'cherries'] },
      { id: 'sprinkles', words: ['sprinkles', 'sprinkle'] },
      { id: 'star', words: ['star', 'stars'] },
      { id: 'none', words: ['no toppings', 'no topping', 'nothing', 'none', 'no top'] }
    ];
    for (var i = 0; i < tops.length; i++) {
      for (var j = 0; j < tops[i].words.length; j++) {
        if (hasPhrase(padded, tops[i].words[j])) {
          return { type: 'topping', id: tops[i].id, phrase: tops[i].words[j] };
        }
      }
    }
    var serves = ['here you go', 'serve it', 'that s it', 'serve', 'done', 'ready'];
    for (var k = 0; k < serves.length; k++) {
      if (hasPhrase(padded, serves[k])) return { type: 'serve', id: 'serve', phrase: serves[k] };
    }
    return null;
  }
  /* Generic word matcher for sentence / tap_picture missions.
     Returns { idx, matched: true } for the best choice, or null. */
  function matchChoiceText(transcript) {
    var m = state.mission;
    if (!m) return null;
    var text = normalizeSpeech(transcript);
    if (!text) return null;
    var padded = ' ' + text + ' ';
    if (m.kind === 'sentence') {
      var best = null;
      (m.choices || []).forEach(function (ch, i) {
        var nc = normalizeSpeech(ch);
        if (!nc) return;
        var hit = hasPhrase(padded, nc) || text === nc;
        if (!hit && nc.length >= 3 && padded.indexOf(' ' + nc.replace(/\.$/, '') + ' ') !== -1) hit = true;
        if (hit && (!best || nc.length > best.len)) best = { idx: i, len: nc.length };
      });
      if (best) return { idx: best.idx };
      /* fallback: sayWords / answer words */
      var ansN = normalizeSpeech(m.answer);
      if (ansN && padded.indexOf(ansN) !== -1) {
        return { idx: (m.choices || []).indexOf(m.answer) };
      }
      return null;
    }
    if (m.kind === 'tap_picture') {
      var best2 = null;
      (m.choices || []).forEach(function (val, i) {
        var words = [String(val)];
        var f = flavorById(String(val));
        if (f) { words.push(f.short); words.push(f.name); }
        if (String(val) === 'none') words.push('no topping');
        words.forEach(function (w) {
          var nw = normalizeSpeech(w);
          if (nw && hasPhrase(padded, nw) && (!best2 || nw.length > best2.len)) best2 = { idx: i, len: nw.length };
        });
      });
      if (best2) return { idx: best2.idx };
      return null;
    }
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
  var SAY_GUIDE = '🎤 Listening… say a flavor, cone, cup, or topping! (e.g. "Pink", "Chocolate", "Cherry")';

  function speakOk(text) {
    var sr = $('srStatus');
    if (sr) sr.textContent = text;
    readAloud(text);
  }

  function poolAllows(type, id) {
    var m = state.mission;
    if (!m || m.kind !== 'order' || !m.choicePool) return true;
    var cp = m.choicePool;
    if (type === 'flavor') return (cp.scoops || []).indexOf(id) !== -1;
    if (type === 'container') return (cp.container || []).indexOf(id) !== -1;
    if (type === 'topping') return (cp.topping || []).indexOf(id) !== -1;
    return true;
  }

  /* "Say it!" result → actually builds the ice cream live. */
  function applySayAction(m) {
    if (!m || state.phase !== 'play' || state.locked) return { ok: false, msg: 'not playing' };
    cancelDemo();
    var mission = state.mission;
    if (m.type === 'serve') { onServe(true); return { ok: true, msg: 'Serve!' }; }
    if (!poolAllows(m.type, m.id)) {
      playFx('boop');
      var noMsg = '“' + m.phrase + '” is not one of this order’s choices. Try another one!';
      setMicNote(noMsg, 'soft');
      return { ok: false, msg: noMsg };
    }
    if (m.type === 'flavor') {
      var f = flavorById(m.id);
      if (!f) return { ok: false, msg: 'unknown flavor' };
      if (state.built.scoops.length >= MAX_SCOOPS) {
        playFx('boop');
        var full = 'The stack is full! Say “Serve” or tap Clear.';
        setMicNote(full, 'soft');
        return { ok: false, msg: full };
      }
      state.built.scoops.push(f.id);
      hideHint();
      playFx('chime');
      var fmsg = 'Yay! Added ' + cap(f.short) + ' scoop!';
      setMicNote(fmsg, 'good');
      renderBuild(true);
      speakOk(fmsg);
      return { ok: true, msg: fmsg };
    }
    if (m.type === 'container') {
      var c = containerById(m.id);
      if (!c) return { ok: false, msg: 'unknown container' };
      state.built.container = c.id;
      hideHint();
      playFx('chime');
      var cmsg = 'You said ' + c.name + '! 🍦';
      setMicNote(cmsg, 'good');
      renderBuild(false);
      speakOk('You said ' + c.name + '!');
      return { ok: true, msg: cmsg };
    }
    if (m.type === 'topping') {
      var t = toppingById(m.id);
      if (!t) return { ok: false, msg: 'unknown topping' };
      state.built.topping = t.id;
      hideHint();
      playFx('chime');
      var tmsg = (t.id === 'none') ? 'Okay! No topping!' : ('Sparkle! Added ' + t.name + '!');
      setMicNote(tmsg, 'good');
      renderBuild(false);
      speakOk((t.id === 'none') ? 'Okay! No topping!' : ('Sparkle! Added ' + t.name + '!'));
      return { ok: true, msg: tmsg };
    }
    return { ok: false, msg: 'no match' };
  }

  function onSayItClick() {
    if (state.phase !== 'play' || state.locked) return;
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
        setMicNote('Voice is not available in this browser. Tap the pictures and buttons — you can still finish everything!', 'soft');
        return;
      }
      if (permState === 'denied') {
        state.micActive = false; setMicButton(false);
        setDiag('listening', 'fail', 'not started — microphone blocked');
        setMicNote('The microphone is blocked. Allow it in the browser settings, or just tap to play — taps always work!', 'soft');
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
      setMicNote('The microphone could not start here. Tap the buttons — taps always work!', 'soft');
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
        setMicNote('I did not catch that. Tap 🎤 and say a flavor, cone, cup, or topping!', 'soft');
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
        setMicNote('The microphone is off or blocked. Allow the mic in the browser settings, or just tap the buttons to build!', 'soft');
      } else if (code === 'no-speech') {
        setDiag('listening', 'ok', wasStarted ? 'started — then silence' : 'ended (no speech)');
        setDiag('heard', 'fail', 'no-speech — I heard nothing');
        setDiag('matched', 'idle', '—');
        setMicNote('I did not hear anything. Tap 🎤 and say a flavor, cone, cup, or topping!', 'soft');
      } else if (code === 'aborted') {
        setDiag('listening', 'warn', 'stopped (aborted)');
        setDiag('heard', 'fail', 'aborted — no result');
        setMicNote('', '');
      } else if (code === 'network') {
        setDiag('listening', 'fail', 'failed — network error');
        setDiag('heard', 'fail', 'network');
        setDiagGuide(micGuideFor(env, code));
        setMicNote('Voice needs the internet here. You can still tap the buttons to build!', 'soft');
      } else if (code === 'audio-capture') {
        setDiag('listening', 'fail', 'failed — no microphone found');
        setDiag('heard', 'fail', 'audio-capture');
        setDiagGuide(micGuideFor(env, code));
        setMicNote('No microphone was found. Tap the buttons to build — everything works with taps!', 'soft');
      } else {
        setDiag('listening', 'fail', 'failed — ' + code);
        setDiag('heard', 'fail', code);
        setDiagGuide(micGuideFor(env, code));
        setMicNote('Oops! I could not hear that. Tap 🎤 to try again, or tap the buttons to build!', 'soft');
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
          setMicNote('I did not hear anything. Tap 🎤 and say a flavor, cone, cup, or topping!', 'soft');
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
        if (state.phase === 'play' && !state.locked) setMicNote('Tap 🎤 to try again, or tap the buttons to build!', 'soft');
      }, 9000);
    } catch (e) {
      stopMic(true);
      setDiag('listening', 'fail', 'could not start (busy?)');
      setMicNote('The microphone is busy. Try again in a second!', 'soft');
    }
  }

  function handleSayTranscript(raw, alts) {
    var m = state.mission;
    if (!m) return { ok: false, msg: 'no mission' };
    if (m.kind === 'order') {
      var best = null;
      (alts && alts.length ? alts : [raw]).forEach(function (t) {
        var mm = matchSayIt(t);
        if (mm && (!best || mm.phrase.length > best.match.phrase.length)) best = { match: mm, heard: t };
      });
      if (!best) {
        var hintWords = (m.sayWords || []).slice(0, 4).join(', ');
        return { ok: false, msg: 'I heard “' + raw + '”. Try a flavor, cone, cup, or topping' + (hintWords ? ' — like ' + hintWords : '') + '!' };
      }
      var r = applySayAction(best.match);
      return { ok: r.ok, msg: r.ok ? ('Matched “' + best.match.phrase + '” → ' + r.msg) : ('Heard “' + best.match.phrase + '” — ' + r.msg) };
    }
    /* sentence / tap_picture: match against the choices */
    var hit = matchChoiceText(raw);
    var choices = m.choices || [];
    if (hit && choices[hit.idx] != null) {
      if (String(choices[hit.idx]) === String(m.answer)) {
        var okMsg = 'Matched “' + raw + '” → correct!';
        if (m.kind === 'sentence') handleCorrect();
        else { applyPictureShowcase(m.answer); handleCorrect(); }
        return { ok: true, msg: okMsg };
      }
      return { ok: false, msg: 'I heard “' + raw + '” → that is not the answer. Listen again and try!' };
    }
    return { ok: false, msg: 'I heard “' + raw + '”. ' + (m.sayTarget ? 'Try saying “' + m.sayTarget + '”.' : 'Try again!') };
  }

  /* ============================================================
     ENTRY · Play Now + Change (level & length, saved on device)
     ============================================================ */
  function updateEntry() {
    var lv = state.levelId ? getLevel(state.levelId) : null;
    var title = $('playNowTitle'), sub = $('playNowSub');
    if (title) title.textContent = '▶ Play Now (' + shortBand(lv) + ' · ' + state.length + ')';
    if (sub && lv) sub.textContent = lv.label + ' · ' + state.length + ' orders · ' + ((lv.missions && lv.missions.length) || 16) + ' missions';
    var say = $('entrySay');
    if (say) {
      if (state.dataError) say.textContent = "Oops! We couldn't load the orders. Please refresh the page and try again.";
      else if (!state.data) say.textContent = 'Getting the ice cream ready…';
      else say.textContent = 'Hi! Tap Play Now and let’s make some ice cream!';
    }
    var pill = $('pickedPill');
    if (pill) pill.hidden = true;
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
      if (blurb) blurb.textContent = LEVEL_BLURBS[lv.id] || 'Listen, tap & play';
      if (icon) {
        var ids = LEVEL_ICONS[lv.id] || [];
        var scoops = ids.map(function (fid) { return flavorById(fid); }).filter(Boolean);
        icon.innerHTML = scoops.length ? scoops.map(function (f) { return scoopSVG(f); }).join('') : '<span class="level-letter">' + esc(String(lv.label || '').charAt(0)) + '</span>';
      }
      var count = lv.missions ? lv.missions.length : 16;
      btn.setAttribute('aria-label', (lv.label || lv.id) + ': ' + (LEVEL_BLURBS[lv.id] || '') + ' · ' + count + ' missions');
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
    if (allowedCounts().indexOf(n) === -1) return;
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
      setSay($('entrySay'), state.dataError ? 'Oops! The orders did not load. Please refresh the page.' : 'One moment — still getting the orders ready!');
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
     PLAY · round & mission rendering
     ============================================================ */
  function startRound() {
    var level = getLevel(state.levelId);
    if (!level) return;
    stopMic(true);
    cancelDemo();
    clearTimeout(state.timer); state.timer = null;
    cancelSpeech();
    state.phase = 'play';
    var n = allowedCounts().indexOf(Number(state.length)) !== -1 ? Number(state.length) : DEFAULT_LENGTH;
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
    state.attempts = 0;
    state.demoKinds = {};

    var helper = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var hImg = $('helperImg');
    if (hImg) { hImg.src = helper.img; hImg.alt = helper.name + ' your helper'; }
    if ($('helperName')) $('helperName').textContent = helper.name;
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

  function buildBadges() {
    var tray = $('badgeTray');
    if (!tray) return;
    tray.innerHTML = '';
    tray.classList.toggle('is-long', state.total > 10);
    for (var i = 0; i < state.total; i++) {
      var slot = el('span', 'badge-slot');
      slot.setAttribute('data-badge', String(i + 1));
      slot.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#ic-star"/></svg>';
      tray.appendChild(slot);
    }
    tray.setAttribute('aria-label', 'Happy customer badges: 0 of ' + state.total);
  }
  function markBadge(i) {
    var tray = $('badgeTray');
    if (!tray) return;
    var slot = tray.querySelector('.badge-slot[data-badge="' + (i + 1) + '"]');
    if (slot) slot.classList.add('is-earned');
    tray.setAttribute('aria-label', 'Happy customer badges: ' + state.happy + ' of ' + state.total);
  }
  function updateScore(bump) {
    var score = $('score');
    if (!score) return;
    score.innerHTML = '<span class="score-star" aria-hidden="true">★</span> ' + state.happy + ' / ' + state.total + ' happy';
    if (bump) {
      score.classList.remove('bump');
      void score.offsetWidth;
      score.classList.add('bump');
    }
  }

  function resetBuild() {
    state.built = { container: null, scoops: [], topping: null };
    state.lastScoopCount = 0;
  }
  /* Showcase geometry (px) — keep in sync with style.css */
  var GEO = { coneTop: 151, cupTop: 103, scoopH: 89, step: 34, rim: 28, toppingOverlap: 36 };

  function buildContainerButtons(list) {
    var row = $('containerRow');
    row.innerHTML = '';
    list.forEach(function (cid) {
      var c = containerById(cid) || { id: cid, name: cap(cid) };
      var btn = el('button', 'pick-btn container-btn');
      btn.type = 'button';
      btn.setAttribute('data-container', c.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', c.name);
      btn.innerHTML =
        '<span class="pb-ic" aria-hidden="true">' + containerSVG(c.id) + '</span>' +
        '<span class="pb-label">' + esc(c.name) + '</span>' +
        '<span class="pb-check" aria-hidden="true">' + CHECK_HTML + '</span>';
      btn.addEventListener('click', function () { onContainerTap(c.id); });
      row.appendChild(btn);
    });
  }
  function buildFlavorButtons(list) {
    var grid = $('flavorGrid');
    grid.innerHTML = '';
    list.forEach(function (fid) {
      var f = flavorById(fid);
      if (!f) return;
      var parts = f.name.split(' ');
      var p2 = parts.length > 1 ? parts[parts.length - 1] : f.name;
      var p1 = parts.length > 1 ? parts.slice(0, -1).join(' ') : '';
      var btn = el('button', 'flavor-btn');
      btn.type = 'button';
      btn.setAttribute('data-flavor', f.id);
      btn.setAttribute('aria-label', f.name + ' scoop');
      btn.innerHTML =
        '<span class="fl-ic" aria-hidden="true">' + scoopSVG(f) + '</span>' +
        '<span class="fl-name"><span class="fl-part1">' + esc(p1) + '</span><span class="fl-part2">' + esc(p2) + '</span></span>' +
        '<span class="fl-check" aria-hidden="true">' + CHECK_HTML + '</span>';
      btn.addEventListener('click', function () { onFlavorTap(f.id); });
      grid.appendChild(btn);
    });
  }
  function buildToppingButtons(list) {
    var row = $('toppingRow');
    row.innerHTML = '';
    list.forEach(function (tid) {
      var t = toppingById(tid) || { id: tid, name: cap(tid) };
      var btn = el('button', 'pick-btn topping-btn');
      btn.type = 'button';
      btn.setAttribute('data-topping', t.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', t.id === 'none' ? 'No topping' : t.name + ' topping');
      btn.innerHTML =
        '<span class="pb-ic" aria-hidden="true">' + toppingSVG(t.id) + '</span>' +
        '<span class="pb-label">' + esc(t.name) + '</span>' +
        '<span class="pb-check" aria-hidden="true">' + CHECK_HTML + '</span>';
      btn.addEventListener('click', function () { onToppingTap(t.id); });
      row.appendChild(btn);
    });
  }
  function buildPictureButtons(m) {
    var grid = $('pictureGrid');
    grid.innerHTML = '';
    (m.choices || []).forEach(function (val, i) {
      var btn = el('button', 'picture-btn');
      btn.type = 'button';
      btn.setAttribute('data-choice', String(val));
      btn.setAttribute('data-idx', String(i));
      var label = (m.choiceLabels && m.choiceLabels[i]) ? m.choiceLabels[i] : String(val);
      btn.setAttribute('aria-label', label);
      var art;
      if (m.choiceType === 'container') art = containerSVG(String(val));
      else art = scoopSVG(flavorById(String(val)) || { id: String(val), color: '#FF8FB8', shade: '#D95E8C' });
      btn.innerHTML = '<span class="pic-ic" aria-hidden="true" style="display:block;width:100%">' + art + '</span>';
      btn.addEventListener('click', function () { onPictureTap(String(val), btn); });
      grid.appendChild(btn);
    });
  }
  function buildSentenceButtons(m) {
    var grid = $('sentenceGrid');
    grid.innerHTML = '';
    (m.choices || []).forEach(function (choice, i) {
      var btn = el('button', 'sentence-btn');
      btn.type = 'button';
      btn.setAttribute('data-choice', String(choice));
      btn.setAttribute('data-idx', String(i));
      btn.innerHTML = '<span class="sb-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5 H20 V16 H11 L6 20 V16 H4 Z" fill="#FFE9A8" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/></svg></span>' +
        '<span class="sb-text">' + esc(choice) + '</span>';
      btn.addEventListener('click', function () { onSentenceTap(String(choice), btn); });
      grid.appendChild(btn);
    });
  }

  function ticketHTML(order) {
    var chips = [];
    if (order.container) {
      chips.push('<span class="tk is-container">' + containerSVG(order.container) + '<span>' + cap(order.container) + '</span></span>');
    }
    order.scoops.forEach(function (fid, i) {
      var f = flavorById(fid);
      if (!f) return;
      chips.push('<span class="tk">' + scoopSVG(f) + '<span>' + esc(f.short) + '</span>' +
        (order.scoops.length > 1 ? '<span class="tk-num" aria-hidden="true">' + (i + 1) + '</span>' : '') + '</span>');
    });
    if (order.topping === 'none') {
      chips.push('<span class="tk is-topping is-none">' + toppingSVG('none') + '<span>no topping</span></span>');
    } else if (order.topping) {
      var t = toppingById(order.topping);
      chips.push('<span class="tk is-topping">' + toppingSVG(order.topping) + '<span>' + esc((t ? t.name : order.topping).toLowerCase()) + '</span></span>');
    }
    return chips.join('');
  }
  function renderTicket(order) {
    var box = $('orderTicket');
    if (!box) return;
    if (!order) { box.innerHTML = ''; box.setAttribute('aria-label', 'Order picture'); return; }
    box.innerHTML = ticketHTML(order);
    var bits = [];
    if (order.container) bits.push('in a ' + order.container);
    order.scoops.forEach(function (fid, i) {
      var f = flavorById(fid);
      bits.push((order.scoops.length > 1 ? 'scoop ' + (i + 1) + ' ' : 'one ') + (f ? f.name : fid));
    });
    if (order.topping === 'none') bits.push('no topping');
    else if (order.topping) bits.push(toppingPhrase(order.topping));
    box.setAttribute('aria-label', 'Order picture: ' + bits.join(', '));
  }

  function customerBuddy(m) {
    var key = m && m.demo && m.demo.buddy ? String(m.demo.buddy).toLowerCase() : '';
    return BUDDIES[key] ? { key: key, b: BUDDIES[key] } : { key: 'bemong', b: BUDDIES.bemong };
  }

  function showMission() {
    var m = state.mission;
    if (!m) return;
    var kind = m.kind;
    var lv = getLevel(state.levelId);
    var cb = customerBuddy(m);

    stopMic(true);
    cancelDemo();
    hideHint();
    setMicNote('', '');
    diagReset();
    toggleDiag(false);
    resetBuild();
    state.locked = false;
    state.attempts = 0;
    var cheerEl = $('cheerLine');
    if (cheerEl) cheerEl.hidden = true;
    if ($('serveRow')) $('serveRow').classList.remove('is-locked');

    /* HUD */
    if ($('extBadge')) $('extBadge').hidden = !m.extension;
    if ($('levelPill')) $('levelPill').textContent = lv ? lv.label : '';
    var unitWord = kind === 'order' ? 'Order' : (kind === 'sentence' ? 'Question' : 'Order');
    $('shopSub').textContent = unitWord + ' ' + (state.index + 1) + ' of ' + state.total + ' · No timers · Take your time!';

    /* pill */
    var img = $('customerImg');
    img.src = cb.b.img; img.alt = cb.b.name + ', your customer'; img.width = cb.b.w; img.height = cb.b.h;
    var pill = document.getElementById('missionPill');
    restartAnim(pill);
    var labelEl = $('missionLabel'), textEl = $('missionText');
    if (m.screenText === false) {
      labelEl.textContent = '';
      textEl.textContent = '🔊';
      textEl.style.fontSize = '22px';
      textEl.setAttribute('aria-label', 'Listen');
    } else {
      textEl.style.fontSize = '';
      labelEl.textContent = kind === 'order' ? ('Order ' + (state.index + 1) + ':') : ('Question ' + (state.index + 1) + ':');
      textEl.textContent = (kind === 'order' ? '“' + m.prompt + '”' : m.prompt);
    }
    renderTicket(kind === 'order' ? m.order : null);

    /* clue card */
    var clue = $('clueCard');
    if (clue) {
      if (m.clueCard) { clue.hidden = false; clue.textContent = 'Clue: ' + String(m.clueCard).replace(/\s+/g, ' ').trim(); }
      else { clue.hidden = true; clue.textContent = ''; }
    }

    /* cards */
    var isOrder = kind === 'order';
    var isPicture = kind === 'tap_picture';
    var isSentence = kind === 'sentence';
    $('builderCard').hidden = !isOrder;
    $('pictureCard').hidden = !isPicture;
    $('sentenceCard').hidden = !isSentence;
    $('showcaseCenter').hidden = isSentence;

    if (isOrder) {
      var cp = m.choicePool || {};
      var contList = cp.container || [];
      var scoopList = cp.scoops || [];
      var topList = cp.topping || [];
      $('containerStep').hidden = contList.length === 0;
      buildContainerButtons(contList);
      buildFlavorButtons(scoopList);
      $('toppingLabel').hidden = topList.length === 0;
      $('toppingRow').hidden = topList.length === 0;
      buildToppingButtons(topList);
      var scHint = $('showcaseHint');
      if (scHint) scHint.textContent = 'Tap a scoop below!';
    } else if (isPicture) {
      buildPictureButtons(m);
      var scHint2 = $('showcaseHint');
      if (scHint2) scHint2.textContent = 'Tap the right picture!';
    } else if (isSentence) {
      buildSentenceButtons(m);
    }
    renderBuild(false);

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

    /* auto read the mission prompt / speech */
    setTimeout(function () {
      if (state.phase === 'play' && state.mission === m && !state.locked && !state.muted) readAloud(m.speech || m.prompt || '');
    }, 320);

    /* auto demo: first mission of a round, every BABY mission, or the first time a kind appears */
    var autoDemo = false;
    if (m.demo && m.demo.steps && m.demo.steps.length) {
      if (state.index === 0 || state.levelId === 'baby_2_4') autoDemo = true;
      else if (!state.demoKinds[kind]) autoDemo = true;
    }
    state.demoKinds[kind] = true;
    if (autoDemo) setTimeout(function () {
      if (state.phase === 'play' && state.mission === m && !state.locked) runDemo();
    }, 650);

    var sr = $('srStatus');
    if (sr) sr.textContent = (kind === 'order' ? 'Order ' : 'Question ') + (state.index + 1) + ' of ' + state.total + ': ' + (m.prompt || m.speech || '');
  }

  function renderBuild(animateNew) {
    var built = state.built;
    qsa('#containerRow .pick-btn').forEach(function (btn) {
      var on = btn.getAttribute('data-container') === built.container;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    qsa('#toppingRow .topping-btn').forEach(function (btn) {
      var on = btn.getAttribute('data-topping') === built.topping;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    qsa('#flavorGrid .flavor-btn').forEach(function (btn) {
      btn.classList.toggle('is-in-stack', built.scoops.indexOf(btn.getAttribute('data-flavor')) !== -1);
    });

    var base = $('stackBase');
    var containerId = built.container;
    if (containerId) {
      base.innerHTML = showcaseBaseSVG(containerId);
      base.className = 'stack-base is-' + containerId;
    } else {
      base.innerHTML = showcaseBaseSVG('cone');
      base.className = 'stack-base is-ghost';
    }
    var baseH = containerId === 'cup' ? GEO.cupTop : GEO.coneTop;
    var firstBottom = baseH - GEO.rim;

    var stack = $('stackScoops');
    stack.innerHTML = '';
    built.scoops.forEach(function (fid, i) {
      var f = flavorById(fid);
      var d = el('div', 'stack-scoop' + (animateNew && i === built.scoops.length - 1 ? ' is-drop' : ''));
      d.style.bottom = (firstBottom + i * GEO.step) + 'px';
      d.style.zIndex = String(10 + i);
      d.innerHTML = scoopSVG(f);
      stack.appendChild(d);
    });
    state.lastScoopCount = built.scoops.length;

    var top = $('stackTopping');
    top.innerHTML = '';
    if (built.topping && built.topping !== 'none') {
      top.innerHTML = toppingSVG(built.topping);
      var n = built.scoops.length;
      top.style.bottom = (n ? (firstBottom + (n - 1) * GEO.step + GEO.scoopH - GEO.toppingOverlap) : (baseH - 24)) + 'px';
      restartAnim(top);
    } else {
      top.style.bottom = '0px';
    }

    var sc = $('showcase');
    sc.setAttribute('data-scoops', String(built.scoops.length));
    sc.setAttribute('data-container', built.container || '');
    var scHint = $('showcaseHint');
    if (scHint) scHint.hidden = built.scoops.length > 0;

    var m = state.mission;
    var parts = [];
    if (built.container) parts.push(containerById(built.container).name);
    else parts.push('No container yet');
    if (built.scoops.length) {
      var names = built.scoops.map(function (fid) { var f = flavorById(fid); return f ? f.name : fid; });
      parts.push(built.scoops.length + (built.scoops.length === 1 ? ' scoop' : ' scoops') + ': ' + names.join(' \u2192 '));
    } else {
      parts.push('0 scoops');
    }
    if (built.topping === 'none') parts.push('no topping');
    else if (built.topping) parts.push(toppingById(built.topping).name + ' on top');
    $('stackCount').textContent = parts.join(' \u00B7 ');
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

  /* ---------- taps on the order builder ---------- */
  function onContainerTap(id) {
    if (state.phase !== 'play' || state.locked) return;
    cancelDemo();
    if (!poolAllows('container', id)) return;
    state.built.container = id;
    playFx('tick');
    hideHint();
    setMicNote('', '');
    renderBuild(false);
  }
  function onFlavorTap(id) {
    if (state.phase !== 'play' || state.locked) return;
    cancelDemo();
    if (!poolAllows('flavor', id)) return;
    if (state.built.scoops.length >= MAX_SCOOPS) {
      playFx('boop');
      showHint('That is the tallest stack! Three scoops is the limit here. Tap Serve! or Clear.');
      flash($('clearBtn'));
      return;
    }
    state.built.scoops.push(id);
    playFx('plop');
    hideHint();
    setMicNote('', '');
    renderBuild(true);
  }
  function onToppingTap(id) {
    if (state.phase !== 'play' || state.locked) return;
    cancelDemo();
    if (!poolAllows('topping', id)) return;
    state.built.topping = id;
    playFx('tick');
    hideHint();
    setMicNote('', '');
    renderBuild(false);
  }
  function onClear() {
    if (state.phase !== 'play' || state.locked) return;
    cancelDemo();
    resetBuild();
    hideHint();
    setMicNote('', '');
    playFx('tick');
    renderBuild(false);
  }

  /* ---------- order checking: gentle, exact hints (same as v2) ---------- */
  function missingFlavors(exp, have) {
    var pool = have.slice();
    return exp.filter(function (f) {
      var i = pool.indexOf(f);
      if (i !== -1) { pool.splice(i, 1); return false; }
      return true;
    });
  }
  function extraFlavors(exp, have) {
    var pool = exp.slice();
    return have.filter(function (f) {
      var i = pool.indexOf(f);
      if (i !== -1) { pool.splice(i, 1); return false; }
      return true;
    });
  }
  function scoopWord(index, total) {
    if (index === 0) return { where: 'the first scoop', cap: 'First' };
    if (index === total - 1) return { where: 'the last scoop (the top)', cap: 'Last' };
    return { where: 'the middle scoop', cap: 'The middle scoop' };
  }
  function fail(type, id, text) {
    return { ok: false, focus: { type: type, id: id || null }, hint: text };
  }
  function checkOrder(order, built) {
    var exp = order.scoops, have = built.scoops;

    if (order.container) {
      if (!built.container) {
        return fail('container', order.container, 'The order comes in a ' + order.container + '. Pick ' + cap(order.container) + ' first!');
      }
      if (built.container !== order.container) {
        return fail('container', order.container, 'The order comes in a ' + order.container + ', not a ' + built.container + '. Tap ' + cap(order.container) + '!');
      }
    }

    if (order.orderMatters) {
      if (have.length === 0) {
        var first = flavorById(exp[0]);
        return fail('flavor', first.id, 'Let\'s build it! This order has ' + numberWord(exp.length) + ' scoops. First comes ' + first.short + ' (' + first.name + '). Tap ' + first.name + '!');
      }
      var minLen = Math.min(exp.length, have.length);
      for (var i = 0; i < minLen; i++) {
        if (have[i] !== exp[i]) {
          var w = scoopWord(i, exp.length);
          var e = flavorById(exp[i]), g = flavorById(have[i]);
          return fail('flavor', e.id, 'Check ' + w.where + '! ' + w.cap + ' comes ' + e.short + ' (' + e.name + '), not ' + g.short + '. Tap Clear, then rebuild!');
        }
      }
      if (have.length < exp.length) {
        var nextF = flavorById(exp[have.length]);
        return fail('flavor', nextF.id, 'Good start! Next comes ' + nextF.short + ' (' + nextF.name + '). Tap ' + nextF.name + '!');
      }
      if (have.length > exp.length) {
        return fail('clear', null, 'That is too many scoops! This order has ' + numberWord(exp.length) + ' scoops. Tap Clear to rebuild.');
      }
    } else {
      if (have.length === 0) {
        var f0 = flavorById(exp[0]);
        if (exp.length === 1) {
          return fail('flavor', f0.id, 'Add the scoop! The customer asked for a ' + f0.short + ' scoop (' + f0.name + '). Tap ' + f0.name + '!');
        }
        return fail('flavor', f0.id, 'Time for two scoops! Start with ' + f0.short + ' (' + f0.name + '). Tap ' + f0.name + '!');
      }
      if (have.length < exp.length) {
        var missing = missingFlavors(exp, have);
        var extra = extraFlavors(exp, have);
        if (extra.length) {
          var m1 = flavorById(missing[0]), x1 = flavorById(extra[0]);
          return fail('flavor', m1.id, 'Check your scoops! One scoop should be ' + m1.short + ' (' + m1.name + '), not ' + x1.short + '. Tap Clear and try again!');
        }
        var mf = flavorById(missing[0]);
        if (exp.length === 1) {
          return fail('flavor', mf.id, 'Look closely! The customer asked for one ' + mf.short + ' scoop (' + mf.name + '). Tap ' + mf.name + '!');
        }
        return fail('flavor', mf.id, 'One more scoop to go! Add ' + mf.short + ' (' + mf.name + ')!');
      }
      if (have.length > exp.length) {
        if (exp.length === 1) {
          return fail('clear', null, 'Whoa, that is a tall stack! This order has just one ' + flavorById(exp[0]).short + ' scoop. Tap Clear to start again.');
        }
        return fail('clear', null, 'That is too many scoops! This order has ' + numberWord(exp.length) + ' scoops. Tap Clear to rebuild.');
      }
      var miss = missingFlavors(exp, have), ext = extraFlavors(exp, have);
      if (miss.length) {
        var mm = flavorById(miss[0]), xx = flavorById(ext[0]);
        return fail('flavor', mm.id, 'Check your scoops! One scoop should be ' + mm.short + ' (' + mm.name + '), not ' + xx.short + '. Tap Clear and try again!');
      }
    }

    if (order.topping) {
      if (order.topping === 'none') {
        if (built.topping && built.topping !== 'none') {
          return fail('topping', 'none', 'The order says no topping. Tap None to take the ' + built.topping + ' off!');
        }
      } else {
        if (!built.topping) {
          return fail('topping', order.topping, 'Almost there! Add the topping: ' + toppingPhrase(order.topping) + ' on top!');
        }
        if (built.topping === 'none') {
          return fail('topping', order.topping, 'The order has ' + toppingPhrase(order.topping) + ', not None. Tap ' + cap(order.topping) + '!');
        }
        if (built.topping !== order.topping) {
          return fail('topping', order.topping, 'Check the topping! The order has ' + toppingPhrase(order.topping) + ', not ' + toppingPhrase(built.topping) + '. Tap ' + cap(order.topping) + '!');
        }
      }
    }
    return { ok: true };
  }
  function stepsText(order) {
    var steps = [];
    if (order.container) steps.push('Tap ' + cap(order.container));
    order.scoops.forEach(function (fid) {
      var f = flavorById(fid);
      if (f) steps.push('Tap ' + f.name);
    });
    if (order.topping === 'none') steps.push('Tap None');
    else if (order.topping) {
      var t = toppingById(order.topping);
      steps.push('Tap ' + (t ? t.name : order.topping));
    }
    steps.push('Tap Serve!');
    return steps.join(' \u2192 ') + '.';
  }
  function findChoiceButton(value) {
    var btns = qsa('#pictureGrid .picture-btn, #sentenceGrid .sentence-btn');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute('data-choice') === String(value)) return btns[i];
    }
    return null;
  }
  function flashFocus(focus) {
    if (!focus) return;
    var target = null;
    if (focus.type === 'container') target = document.querySelector('#containerRow .pick-btn[data-container="' + focus.id + '"]');
    else if (focus.type === 'flavor') target = document.querySelector('#flavorGrid .flavor-btn[data-flavor="' + focus.id + '"]');
    else if (focus.type === 'topping') target = document.querySelector('#toppingRow .topping-btn[data-topping="' + focus.id + '"]');
    else if (focus.type === 'clear') target = $('clearBtn');
    else if (focus.type === 'choice') target = findChoiceButton(focus.id);
    if (!target) return;
    flash(target);
    try { target.scrollIntoView({ block: 'center', behavior: prefersReduced() ? 'auto' : 'smooth' }); } catch (e) {}
  }
  function nextFocus(m) {
    if (!m) return null;
    if (m.kind === 'order') {
      var cp = m.choicePool || {}, o = m.order, b = state.built;
      if ((cp.container || []).length && o.container && b.container !== o.container) return { type: 'container', id: o.container };
      if (b.scoops.length < o.scoops.length) {
        var want;
        if (o.orderMatters) want = o.scoops[b.scoops.length];
        else { var miss = missingFlavors(o.scoops, b.scoops); want = miss[0]; }
        if (want) return { type: 'flavor', id: want };
      }
      if (o.topping && b.topping !== o.topping) {
        return { type: 'topping', id: o.topping };
      }
      return { type: 'choice', id: '__serve__' };
    }
    return { type: 'choice', id: m.answer };
  }

  function onServe(fromMic) {
    if (state.phase !== 'play' || state.locked) return;
    var m = state.mission;
    if (!m || m.kind !== 'order') return;
    cancelDemo();
    stopMic(true);
    setMicNote('', '');
    var res = checkOrder(m.order, state.built);
    if (res.ok) { handleCorrect(); return; }
    state.attempts += 1;
    playFx('boop');
    var text = res.hint;
    if (state.attempts >= 3) text += ' Let\'s build it together: ' + stepsText(m.order);
    showHint(text);
    speak(text);
    if (res.focus && res.focus.type === 'choice') flash($('serveBtn'));
    else flashFocus(res.focus);
  }

  /* ---------- picture / sentence mission taps ---------- */
  function applyPictureShowcase(value) {
    var m = state.mission;
    if (!m) return;
    if (m.choiceType === 'container') {
      state.built.container = String(value);
      renderBuild(false);
    } else {
      state.built.scoops = [String(value)];
      renderBuild(true);
    }
  }
  function wrongChoice(btn, m) {
    state.attempts += 1;
    playFx('boop');
    if (btn) {
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      setTimeout(function () { btn.classList.remove('is-wrong'); }, 520);
    }
    var h = m.hint || 'Listen again and try another one!';
    showHint(h);
    speak(h);
    if (state.attempts >= 2) flashFocus(nextFocus(m));
  }
  function onPictureTap(value, btn) {
    if (state.phase !== 'play' || state.locked) return;
    var m = state.mission;
    if (!m) return;
    cancelDemo();
    if (String(value) === String(m.answer)) {
      applyPictureShowcase(value);
      handleCorrect();
    } else {
      wrongChoice(btn, m);
    }
  }
  function onSentenceTap(value, btn) {
    if (state.phase !== 'play' || state.locked) return;
    var m = state.mission;
    if (!m) return;
    cancelDemo();
    if (String(value) === String(m.answer)) handleCorrect();
    else wrongChoice(btn, m);
  }

  /* ---------- character demo (glows the right controls in order) ---------- */
  function cancelDemo() {
    state.demoToken += 1;
    state.demoActive = false;
    qsa('.demo-glow').forEach(function (n) { n.classList.remove('demo-glow'); });
  }
  function demoNodeFor(step) {
    var m = state.mission;
    if (!m || !step) return null;
    var parts = String(step).split(':');
    if (parts[0] !== 'tap') return null;
    if (parts[1] === 'serve') return $('serveBtn');
    if (m.kind === 'tap_picture') {
      var val = parts[parts.length - 1];
      return findChoiceButton(val);
    }
    if (m.kind === 'sentence') {
      if (parts[1] === 'sentence') return findChoiceButton(m.answer);
      return findChoiceButton(parts.slice(1).join(':'));
    }
    if (parts[1] === 'container') return document.querySelector('#containerRow .pick-btn[data-container="' + parts[2] + '"]');
    if (parts[1] === 'scoop') return document.querySelector('#flavorGrid .flavor-btn[data-flavor="' + parts[2] + '"]');
    if (parts[1] === 'topping') return document.querySelector('#toppingRow .topping-btn[data-topping="' + parts[2] + '"]');
    return null;
  }
  function runDemo() {
    var m = state.mission;
    if (!m || state.phase !== 'play' || state.locked) return;
    cancelDemo();
    var token = state.demoToken;
    var steps = (m.demo && m.demo.steps) || [];
    if (!steps.length) return;
    state.demoActive = true;
    if (m.demo && m.demo.line && !state.muted) speak(m.demo.line);
    var i = 0;
    function tick() {
      if (token !== state.demoToken || state.phase !== 'play' || state.locked) return;
      if (i >= steps.length) { state.demoActive = false; return; }
      var node = demoNodeFor(steps[i]);
      if (node) {
        node.classList.remove('demo-glow');
        void node.offsetWidth;
        node.classList.add('demo-glow');
        setTimeout(function () { if (node) node.classList.remove('demo-glow'); }, 720);
      }
      i += 1;
      setTimeout(tick, 620);
    }
    setTimeout(tick, 200);
  }
  function onDemoAgain() {
    if (state.phase !== 'play' || state.locked) return;
    runDemo();
  }

  /* ---------- mic / hint / hear / mute ---------- */
  function onHear() {
    if (state.phase !== 'play') return;
    var m = state.mission;
    if (!m) return;
    if (state.muted) {
      setMicNote('Sound is off. Tap Sound On to hear the order!', 'soft');
      flash($('muteBtn'));
      return;
    }
    cancelDemo();
    stopMic(true);
    readAloud(m.speech || m.prompt || '');
  }
  function onHint() {
    if (state.phase !== 'play' || state.locked) return;
    var m = state.mission;
    if (!m) return;
    cancelDemo();
    var text = m.hint || 'Tap Hear it and listen again!';
    if (m.kind === 'order' && state.attempts >= 1) text += ' ' + stepsText(m.order);
    showHint(text);
    if (!state.muted) speak(m.hint || text);
    var f = nextFocus(m);
    if (f && f.id === '__serve__') flash($('serveBtn'));
    else flashFocus(f);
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
    if ($('serveRow')) $('serveRow').classList.add('is-locked');
    hideHint();
    playFx('chime');
    popConfetti(30);
    var m = state.mission;
    var cheerText = (m && m.kind === 'sentence') ? 'Great job! That is right!' : CHEER;
    var cheer = $('cheerLine');
    cheer.textContent = cheerText;
    cheer.hidden = false;
    restartAnim(cheer);
    state.happy += 1;
    markBadge(state.index);
    updateScore(true);
    speak(cheerText);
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
     CELEBRATION · Ice Cream Chef!
     ============================================================ */
  function updateWorkbookCard(level) {
    var card = $('workbookCard');
    if (!card || !level) return;
    var wb = WORKBOOKS[level.id] || WORKBOOKS.kids_4_6;
    card.setAttribute('href', wb.href);
    card.setAttribute('data-level', level.id);
    card.setAttribute('data-status', wb.status);
    card.setAttribute('aria-label', 'Recommended workbook for ' + level.label + ': ' + wb.title + '. ' + wb.status + '. Explore English books.');
    if ($('workbookLevel')) $('workbookLevel').textContent = level.label;
    if ($('workbookTitle')) $('workbookTitle').textContent = wb.title;
    if ($('workbookSub')) $('workbookSub').textContent = wb.sub;
    if ($('workbookStatus')) $('workbookStatus').textContent = wb.status;
  }
  function openCelebration() {
    var level = getLevel(state.levelId);
    var b = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var img = $('celebBuddyImg');
    img.src = b.img; img.alt = b.name + ' waving'; img.width = b.w; img.height = b.h;
    $('celebBuddyName').textContent = b.name;
    $('celebStarsText').textContent = state.happy + ' / ' + state.total + ' happy customers!';
    $('celebText').textContent = state.happy >= state.total
      ? 'You made all ' + state.total + ' orders just right!'
      : 'You made ' + state.happy + ' of ' + state.total + ' orders just right!';
    var starsRow = $('celebStars');
    starsRow.innerHTML = '';
    for (var i = 0; i < state.total; i++) {
      var s = el('span', 'bstar');
      s.style.animationDelay = (0.12 + i * 0.1).toFixed(2) + 's';
      s.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#ic-star"/></svg>';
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
    readAloud('You did it! You are an Ice Cream Chef!');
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
  function onPlayAgain() {
    closeCelebration();
    startRound();
  }
  function onNextLevel() {
    closeCelebration();
    var next = getNextLevel(state.levelId);
    state.levelId = next.level.id;
    writePrefs();
    syncLevelCards();
    updateEntry();
    startRound();
  }
  function onEasierLevel() {
    var easier = getEasierLevel(state.levelId);
    if (!easier) return;
    closeCelebration();
    state.levelId = easier.id;
    writePrefs();
    syncLevelCards();
    updateEntry();
    startRound();
  }

  /* ============================================================
     INIT
     ============================================================ */
  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + url);
      return res.json();
    });
  }
  function loadData() {
    Promise.all([
      fetchJson(DATA_URL),
      fetchJson(META_URL).catch(function () { return null; })
    ]).then(function (pair) {
      var data = pair[0], meta = pair[1];
      if (!validateData(data)) throw new Error('Invalid mission pack');
      state.data = data;
      state.levels = data.levels;
      if (meta && Array.isArray(meta.flavors) && meta.flavors.length >= 7 && Array.isArray(meta.containers) && Array.isArray(meta.toppings)) {
        state.meta = { flavors: meta.flavors, containers: meta.containers, toppings: meta.toppings };
      }
      var common = data.common || {};
      if (common.defaultLevel && getLevel(common.defaultLevel) && !getLevel(state.levelId)) state.levelId = common.defaultLevel;
      if (!getLevel(state.levelId)) state.levelId = state.levels[0].id;
      if (allowedCounts().indexOf(Number(state.length)) === -1) state.length = allowedCounts()[0];
      syncLevelCards();
      syncLengthButtons();
      updateEntry();
      renderMicDiag();
      /* apply query deep links after data is ready (?level= &len=) */
      applyQueryParams();
    }).catch(function (err) {
      state.dataError = true;
      try { console.warn('[IceCreamShop] Could not load the mission pack:', err && err.message); } catch (e) {}
      setSay($('entrySay'), "Oops! We couldn't load the orders. Please refresh the page and try again.");
      updateEntry();
      setSay($('entrySay'), "Oops! We couldn't load the orders. Please refresh the page and try again.");
    });
  }
  function applyQueryParams() {
    var params = null;
    try { params = new URLSearchParams(window.location.search || ''); } catch (e) {}
    if (!params) return;
    var qBuddy = (params.get('buddy') || '').toLowerCase();
    var qLevel = (params.get('level') || '').toLowerCase();
    var qLen = Number(params.get('len'));
    if (qBuddy && BUDDIES[qBuddy]) state.buddy = qBuddy;
    var changed = false;
    if (qLevel && getLevel(qLevel) && qLevel !== state.levelId) { state.levelId = qLevel; changed = true; }
    if (qLen === 3) qLen = 5; /* legacy v2 customer count maps to the shortest round */
    if (allowedCounts().indexOf(qLen) !== -1 && qLen !== state.length) { state.length = qLen; changed = true; }
    if (changed) { writePrefs(); }
    syncLevelCards();
    syncLengthButtons();
    updateEntry();
  }
  function init() {
    /* load prefs (level + length) before the data arrives */
    var prefs = readPrefs();
    if (prefs && prefs.level) state.levelId = prefs.level;
    if (prefs && prefs.length) state.length = prefs.length;
    if (allowedCounts().indexOf(Number(state.length)) === -1) state.length = DEFAULT_LENGTH;

    /* wire events */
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
    $('clearBtn').addEventListener('click', onClear);
    $('serveBtn').addEventListener('click', function () { onServe(false); });
    $('changeLevelBtn').addEventListener('click', onChangeLevel);
    $('demoAgainBtn').addEventListener('click', onDemoAgain);
    $('playAgainBtn').addEventListener('click', onPlayAgain);
    $('nextLevelBtn').addEventListener('click', onNextLevel);
    $('easierLevelBtn').addEventListener('click', onEasierLevel);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelSpeech(); cancelDemo(); stopMic(true); }
    });

    /* hide Say it! when the browser has no SpeechRecognition (per mission pack rule) */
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
  window.ICECREAMShopEngine = {
    version: '3.0',
    getState: function () {
      return {
        phase: state.phase, buddy: state.buddy, levelId: state.levelId,
        length: state.length, index: state.index, happy: state.happy, total: state.total,
        muted: state.muted, locked: state.locked, attempts: state.attempts,
        missionKind: state.mission ? state.mission.kind : null,
        missionId: state.mission ? state.mission.id : null,
        built: { container: state.built.container, scoops: state.built.scoops.slice(), topping: state.built.topping },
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
        choices: m.choices ? m.choices.slice() : null, answer: m.answer,
        order: m.order ? { container: m.order.container, scoops: m.order.scoops.slice(), topping: m.order.topping, orderMatters: m.order.orderMatters } : null,
        choicePool: m.choicePool || null, extension: !!m.extension,
        clueCard: m.clueCard || null, demo: m.demo || null
      };
    },
    getWorkbook: function (levelId) {
      var wb = WORKBOOKS[levelId];
      return wb ? { title: wb.title, sub: wb.sub, href: wb.href, status: wb.status } : null;
    },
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
    matchSayIt: matchSayIt,
    matchChoiceText: matchChoiceText,
    getSayTarget: function () {
      var m = state.mission;
      if (!m) return null;
      if (m.kind === 'order') {
        var o = m.order, b = state.built;
        var fid = null;
        if (b.scoops.length < o.scoops.length) {
          fid = o.orderMatters ? o.scoops[b.scoops.length] : missingFlavors(o.scoops, b.scoops)[0];
        }
        var f = fid ? flavorById(fid) : null;
        return { id: fid, name: f ? f.name : null, phrase: f ? (cap(f.short) + ' ice cream!') : (o.topping ? toppingPhrase(o.topping) : 'Serve!') };
      }
      return { id: m.answer, name: m.sayTarget || m.answer, phrase: m.sayTarget || m.answer };
    },
    checkOrder: checkOrder,
    demoNodeFor: demoNodeFor
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
