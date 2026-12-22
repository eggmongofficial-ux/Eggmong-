/* ============================================================
   EGGMONG · Ice Cream Shop — JSON-driven order engine (v1.0)
   ------------------------------------------------------------
   Everything that lives in orders.json is data:
     - flavors[]     (id, name, short, color, shade)
     - containers[]  (cone, cup)
     - toppings[]    (cherry, sprinkles, star, none)
     - levels[]      (4 age bands: id, label, blurb, iconScoops,
                      iconTopping, rules, orders[])
     - order         (id, say, container, scoops[] bottom->top,
                      topping, orderMatters)
   null container / topping = not part of that band's order.
   "none" topping           = the customer explicitly asks for no topping.

   Audio: crisp Web Audio API sound effects + window.speechSynthesis
   read-aloud (customer orders + encouraging hints).

   Optional mic ("Say it!"): the clean
   window.SpeechRecognition || window.webkitSpeechRecognition pattern.
   Speaking ACTUALLY BUILDS the ice cream live: a flavor stacks that scoop,
   "cone"/"cup" selects the container, a topping word puts it on top, and
   "serve"/"done"/"ready" serves the order. Multi-word phrases are matched
   first ("pink ice cream", "vanilla cone", "chocolate scoop") before single
   flavor, container, topping and serve words. It never records, stores, or
   sends anything anywhere, and gameplay never depends on it.

   No backend, no accounts, no storage of any child data.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- engine configuration ---------- */
  var DATA_URL = 'orders.json';
  var CUSTOMER_COUNTS = [3, 5];
  var DEFAULT_COUNT = 3;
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
      href: 'https://eggmong.net/#books',
      status: 'Coming soon on Etsy'
    },
    explorer_8_12: {
      title: 'EGGMONG Theme 10 — Food & Daily Life',
      sub: 'Food words, meals & routines · 80 pages + 10 songs',
      href: 'https://eggmong.net/#books',
      status: 'Coming soon on Etsy'
    }
  };

  var CHEER = 'Yummy! Thank you so much!';
  var CONFETTI_COLORS = ['#FFC93C', '#F0508C', '#37C9A8', '#8FB8FF', '#FF9C93', '#B58CFF', '#FFE45C', '#FF7A59'];

  /* ---------- state ---------- */
  var state = {
    data: null,
    dataError: false,
    levels: [],
    rotate: {},          /* per-level order rotation so every order gets a turn */
    buddy: null,
    levelId: null,
    total: DEFAULT_COUNT,
    countChosen: false,
    orders: [],
    customers: [],
    customerOffset: 0,
    index: 0,
    happy: 0,
    built: { container: null, scoops: [], topping: null },
    lastScoopCount: 0,
    locked: false,
    muted: false,
    phase: 'pick',       /* pick | shop | done */
    attempts: 0,
    timer: null,
    confettiTimer: null,
    micActive: false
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
  var STAR_HTML = '<svg viewBox="0 48 48 48" aria-hidden="true"><use href="#ic-star"/></svg>';

  /* ---------- data helpers ---------- */
  function flavorById(id) {
    var list = (state.data && state.data.flavors) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function containerById(id) {
    var list = (state.data && state.data.containers) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function toppingById(id) {
    var list = (state.data && state.data.toppings) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function numberWord(n) { return ['zero', 'one', 'two', 'three'][n] || String(n); }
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
  function allowedCounts() {
    var list = (state.data && Array.isArray(state.data.customerCounts)) ? state.data.customerCounts : CUSTOMER_COUNTS;
    var out = [];
    list.forEach(function (v) { v = Number(v); if (v > 0 && Math.floor(v) === v && out.indexOf(v) === -1) out.push(v); });
    return out.length ? out : CUSTOMER_COUNTS.slice();
  }
  function defaultCount() {
    var d = Number(state.data && state.data.defaultCustomerCount);
    return allowedCounts().indexOf(d) !== -1 ? d : DEFAULT_COUNT;
  }
  function validateData(data) {
    if (!data || !Array.isArray(data.levels) || !Array.isArray(data.flavors)) return false;
    if (!Array.isArray(data.containers) || !Array.isArray(data.toppings)) return false;
    data.levels = data.levels.filter(function (lv) {
      return lv && typeof lv.id === 'string' && lv.id && Array.isArray(lv.orders) && lv.orders.length > 0;
    });
    data.levels.forEach(function (lv) {
      lv.orders = lv.orders.filter(function (o) {
        return o && typeof o.say === 'string' && Array.isArray(o.scoops) && o.scoops.length > 0 &&
          typeof o.orderMatters === 'boolean';
      });
    });
    return data.flavors.length >= 7 && data.levels.length > 0 && data.levels.every(function (lv) { return lv.orders.length > 0; });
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
     OPTIONAL MIC — "Say it!" (clean Web Speech API pattern)
     Multi-word phrases are matched BEFORE single flavor words:
     "pink ice cream", "vanilla cone", "chocolate scoop" are checked
     first, then "blueberry", "lemon", "mint", "rainbow", "cherry".
     Nothing is recorded, stored or sent anywhere.
     ============================================================ */
  var mic = { rec: null, timer: null };

  function getSpeechRecognition() {
    try { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
    catch (e) { return null; }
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
      if (b.indexOf(' ') !== -1) multi.push(b);         /* full names: "chocolate brown" */
      else single.push(b);                              /* single words: "blueberry", "mint" */
      SAY_TAILS.forEach(function (t) { multi.push(b + ' ' + t); });
    });
    return { multi: multi, single: single };
  }
  function hasPhrase(padded, phrase) { return padded.indexOf(' ' + phrase + ' ') !== -1; }
  /* Returns { type: 'flavor'|'container'|'topping'|'serve', id, phrase } or null.
     Multi-word flavor phrases are matched FIRST ("pink ice cream", "chocolate scoop",
     "vanilla cone", ...), then single flavor words, then container ("cone"/"cup"),
     topping ("cherry"/"sprinkles"/"star"/"none") and serve ("serve"/"done"/"ready"/
     "here you go") words. */
  function matchSayIt(transcript) {
    var text = normalizeSpeech(transcript);
    if (!text) return null;
    var padded = ' ' + text + ' ';
    var best = null;
    var flavors = (state.data && state.data.flavors) || [];
    /* Pass 1: multi-word phrases (flavor + ice cream / scoop / cone / cup / swirl, or a full name) */
    flavors.forEach(function (f) {
      sayVariants(f).multi.forEach(function (ph) {
        if (hasPhrase(padded, ph) && (!best || ph.length > best.phrase.length)) {
          best = { type: 'flavor', id: f.id, phrase: ph };
        }
      });
    });
    if (best) return best;
    /* Pass 2: single flavor words ("pink", "strawberry", "vanilla", "blueberry", "lemon", "mint", "rainbow") */
    flavors.forEach(function (f) {
      sayVariants(f).single.forEach(function (w) {
        if (hasPhrase(padded, w) && (!best || w.length > best.phrase.length)) {
          best = { type: 'flavor', id: f.id, phrase: w };
        }
      });
    });
    if (best) return best;
    /* Pass 3: container words ("cone", "cup") */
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
    /* Pass 4: topping words ("cherry", "sprinkles", "star", "none") */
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
    /* Pass 5: serve triggers ("serve", "done", "ready", "here you go") */
    var serves = ['here you go', 'serve it', 'that s it', 'serve', 'done', 'ready'];
    for (var k = 0; k < serves.length; k++) {
      if (hasPhrase(padded, serves[k])) return { type: 'serve', id: 'serve', phrase: serves[k] };
    }
    return null;
  }
  function sayTargetFlavor() {
    if (state.built.scoops.length) {
      return flavorById(state.built.scoops[state.built.scoops.length - 1]);
    }
    var order = state.orders[state.index];
    if (order && order.scoops.length) return flavorById(order.scoops[0]);
    return null;
  }
  function sayTargetPhrase() {
    var f = sayTargetFlavor();
    return f ? cap(f.short) + ' ice cream!' : 'Pink ice cream!';
  }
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
    btn.setAttribute('aria-label', listening ? 'Listening. Tap to stop.' : 'Say it! Optional microphone');
    var lbl = $('micLabel');
    if (lbl) lbl.textContent = listening ? 'Listening…' : 'Say it!';
  }
  function stopMic(silent) {
    clearTimeout(mic.timer); mic.timer = null;
    var rec = mic.rec;
    mic.rec = null; state.micActive = false;
    if (rec) {
      try { rec.onresult = null; rec.onerror = null; rec.onend = null; } catch (e) {}
      try { if (rec.abort) rec.abort(); else if (rec.stop) rec.stop(); } catch (e) {}
    }
    setMicButton(false);
    if (!silent) setMicNote('', '');
  }
  var SAY_GUIDE = '🎤 Listening... say a flavor, cone, cup, or topping! (e.g. "Pink", "Chocolate", "Cherry")';

  function speakOk(text) {
    var sr = $('srStatus');
    if (sr) sr.textContent = text;
    readAloud(text);
  }

  /* "Say it!" result → actually builds the ice cream live. */
  function applySayAction(m) {
    if (!m || state.phase !== 'shop' || state.locked) return;
    if (m.type === 'flavor') {
      var f = flavorById(m.id);
      if (!f) return;
      if (state.built.scoops.length >= MAX_SCOOPS) {
        playFx('boop');
        setMicNote('The stack is full! Say “Serve” or tap Clear.', 'soft');
        return;
      }
      state.built.scoops.push(f.id);
      hideHint();
      playFx('chime');
      var fmsg = 'Yay! Added ' + cap(f.short) + ' scoop!';
      setMicNote(fmsg, 'good');
      renderBuild(true);          /* pop animation on the new scoop */
      speakOk(fmsg);
      return;
    }
    if (m.type === 'container') {
      var c = containerById(m.id);
      if (!c) return;
      state.built.container = c.id;
      hideHint();
      playFx('chime');
      var cmsg = 'You said ' + c.name + '! 🍦';
      setMicNote(cmsg, 'good');
      renderBuild(false);
      speakOk('You said ' + c.name + '!');
      return;
    }
    if (m.type === 'topping') {
      var t = toppingById(m.id);
      if (!t) return;
      state.built.topping = t.id;
      hideHint();
      playFx('chime');
      var tmsg = (t.id === 'none') ? 'Okay! No topping!' : ('Sparkle! Added ' + t.name + '!');
      setMicNote(tmsg, 'good');
      renderBuild(false);         /* topping pop animation */
      speakOk((t.id === 'none') ? 'Okay! No topping!' : ('Sparkle! Added ' + t.name + '!'));
      return;
    }
    if (m.type === 'serve') {
      onServe();
      return;
    }
  }

  function handleSayResult(alts) {
    if (state.phase !== 'shop' || state.locked || !state.data) return;
    var i, m, best = null;
    for (i = 0; i < alts.length; i++) {
      m = matchSayIt(alts[i]);
      if (m && (!best || m.phrase.length > best.match.phrase.length)) {
        best = { match: m, heard: (alts[i] || '').trim() };
      }
    }
    if (!best) {
      var clean = (alts[0] || '').trim();
      playFx('boop');
      if (!clean) setMicNote('I did not catch that. Tap 🎤 and say a flavor, cone, cup, or topping!', 'soft');
      else setMicNote('I heard “' + clean + '”. Try a flavor, cone, cup, or topping — like “Pink” or “Cherry”!', 'soft');
      return;
    }
    applySayAction(best.match);
  }
  function onSayItClick() {
    if (state.phase !== 'shop' || state.locked) return;
    if (state.micActive) { stopMic(false); return; }
    var SR = getSpeechRecognition();
    if (!SR) {
      playFx('boop');
      setMicNote('The microphone is not available in this browser. Say a flavor, cone, cup, or topping out loud: “Pink”, “Chocolate”, “Cherry”!', 'soft');
      return;
    }
    cancelSpeech();
    var rec;
    try { rec = new SR(); }
    catch (e) {
      playFx('boop');
      setMicNote('The microphone could not start here. Say a flavor, cone, cup, or topping out loud!', 'soft');
      return;
    }
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    mic.rec = rec; state.micActive = true;
    setMicButton(true);
    setMicNote(SAY_GUIDE, 'listen');
    rec.onresult = function (ev) {
      var alts = [];
      try {
        var res = ev.results[ev.results.length - 1];
        for (var i = 0; i < res.length; i++) alts.push(res[i].transcript || '');
      } catch (e) {}
      stopMic(true);
      if (state.locked) return;
      handleSayResult(alts);
    };
    rec.onerror = function (ev) {
      var code = (ev && ev.error) ? ev.error : '';
      stopMic(true);
      try { playFx('boop'); } catch (e) {}
      if (code === 'no-speech' || code === 'aborted') {
        setMicNote('I did not hear anything. Tap 🎤 and say a flavor, cone, cup, or topping!', 'soft');
      } else if (code === 'not-allowed' || code === 'service-not-allowed') {
        setMicNote('The microphone is off. Ask a grown-up to allow it, or just tap the buttons to build!', 'soft');
      } else if (code === 'network') {
        setMicNote('The microphone needs the internet here. You can still tap the buttons to build!', 'soft');
      } else {
        setMicNote('Oops! I could not hear that. Tap 🎤 to try again, or tap the buttons to build!', 'soft');
      }
    };
    rec.onend = function () {
      if (state.micActive) {
        stopMic(true);
        if (state.phase === 'shop' && !state.locked) {
          setMicNote('I did not hear anything. Tap 🎤 and say a flavor, cone, cup, or topping!', 'soft');
        }
      }
    };
    try {
      rec.start();
      clearTimeout(mic.timer);
      mic.timer = setTimeout(function () {
        if (!state.micActive) return;
        stopMic(true);
        if (state.phase === 'shop' && !state.locked) {
          setMicNote('Tap 🎤 to try again, or tap the buttons to build!', 'soft');
        }
      }, 9000);
    } catch (e) {
      stopMic(true);
      setMicNote('The microphone is busy. Try again in a second!', 'soft');
    }
  }

  /* ============================================================
     STEP 1 · PICK BUDDY, LEVEL & CUSTOMER COUNT
     ============================================================ */
  function updateStartButton() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var lv = state.levelId ? getLevel(state.levelId) : null;
    var sub = $('startSub');
    var btn = $('startBtn');
    if (!state.data) {
      if (sub && state.dataError) sub.textContent = 'Orders are not ready yet — please refresh';
      return;
    }
    if (b && lv) {
      sub.textContent = b.name + ' · ' + lv.label + ' · ' + state.total + ' customer' + (state.total === 1 ? '' : 's');
      btn.classList.add('is-ready');
    } else if (b) {
      sub.textContent = b.name + ' · pick a level next';
      btn.classList.remove('is-ready');
    } else if (lv) {
      sub.textContent = lv.label + ' · pick a buddy next';
      btn.classList.remove('is-ready');
    } else {
      sub.textContent = 'Pick a buddy and a level first';
      btn.classList.remove('is-ready');
    }
  }
  function updatePickSay() {
    var bubble = $('pickSay');
    if (!bubble) return;
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var lv = state.levelId ? getLevel(state.levelId) : null;
    if (state.dataError) { bubble.textContent = "Oops! We couldn't load the orders. Please refresh the page and try again."; return; }
    if (b && lv) bubble.textContent = 'Great! Tap Open Shop to welcome your first customer!';
    else if (b) bubble.textContent = 'Hi! I am ' + b.name + '! Now pick a level for the shop.';
    else bubble.textContent = 'Hi friend! Pick a buddy and a level, then tap Open Shop!';
  }
  function syncLengthButtons() {
    qsa('.length-btn[data-length]').forEach(function (btn) {
      var on = Number(btn.getAttribute('data-length')) === Number(state.total);
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function selectLength(value, opts) {
    var n = Number(value);
    if (allowedCounts().indexOf(n) === -1) return;
    state.total = n;
    state.countChosen = true;
    syncLengthButtons();
    updateStartButton();
    if (!(opts && opts.silent)) playFx('tick');
  }
  function selectBuddy(key, opts) {
    if (!BUDDIES[key]) return;
    state.buddy = key;
    qsa('.buddy[data-buddy]').forEach(function (btn) {
      var on = btn.getAttribute('data-buddy') === key;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var pill = $('pickedPill');
    if (pill) { pill.hidden = false; pill.textContent = 'Buddy: ' + BUDDIES[key].name; }
    updateStartButton();
    updatePickSay();
    if (!(opts && opts.silent)) playFx('plop');
  }
  function selectLevel(id, opts) {
    var lv = getLevel(id);
    if (!lv) return;
    state.levelId = id;
    qsa('.level-card[data-level]').forEach(function (btn) {
      var on = btn.getAttribute('data-level') === id;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    updateStartButton();
    updatePickSay();
    if (!(opts && opts.silent)) playFx('tick');
  }
  function syncLevelCards() {
    state.levels.forEach(function (lv, idx) {
      var btn = document.querySelector('.level-card[data-level="' + lv.id + '"]');
      if (!btn) return;
      var label = btn.querySelector('.level-label');
      var blurb = btn.querySelector('.level-blurb');
      var icon = btn.querySelector('.level-icon');
      if (label && lv.label) label.textContent = lv.label;
      if (blurb && typeof lv.blurb === 'string') blurb.textContent = lv.blurb;
      if (icon) {
        var scoops = (lv.iconScoops || []).map(function (fid) { return flavorById(fid); }).filter(Boolean);
        icon.innerHTML = scoops.length
          ? scoops.map(function (f) { return scoopSVG(f); }).join('')
          : '<span class="level-letter">' + esc((lv.icon || String(idx + 1))) + '</span>';
      }
      btn.setAttribute('aria-label', (lv.label || lv.id) + (lv.blurb ? ': ' + lv.blurb : ''));
    });
  }
  function onStart() {
    if (state.phase !== 'pick') return;
    if (!state.data) {
      setSay($('pickSay'), state.dataError ? 'Oops! The orders did not load. Please refresh the page.' : 'One moment — still getting the orders ready!');
      return;
    }
    if (!state.buddy) {
      setSay($('pickSay'), 'Pick a buddy first! Tap one of the 9 friends.');
      flash($('buddyGrid'));
      return;
    }
    if (!state.levelId || !getLevel(state.levelId)) {
      setSay($('pickSay'), 'Pick a level first! Tap one of the 4 cards.');
      flash($('levelGrid'));
      return;
    }
    startShop();
  }

  /* ============================================================
     STEP 2 · PLAY THE ICE CREAM SHOP!
     ============================================================ */
  function buildFlavorButtons() {
    var grid = $('flavorGrid');
    grid.innerHTML = '';
    state.data.flavors.forEach(function (f) {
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
  function buildContainerButtons() {
    var row = $('containerRow');
    row.innerHTML = '';
    state.data.containers.forEach(function (c) {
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
  function buildToppingButtons() {
    var row = $('toppingRow');
    row.innerHTML = '';
    state.data.toppings.forEach(function (t) {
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

  /* Showcase geometry (px) — keep in sync with style.css:
     .stack-base width:130px  .stack-scoop width:98px  .stack-topping width:44px */
  var GEO = { coneTop: 151, cupTop: 103, scoopH: 89, step: 34, rim: 28, toppingOverlap: 36 };
  function resetBuild() {
    state.built = { container: null, scoops: [], topping: null };
    state.lastScoopCount = 0;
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

    var lv = getLevel(state.levelId);
    var containerNeeded = !!(lv && lv.rules && lv.rules.container);
    var parts = [];
    if (built.container) parts.push(containerById(built.container).name);
    else parts.push(containerNeeded ? 'No container yet' : 'Cone or cup (any)');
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

  function onContainerTap(id) {
    if (state.phase !== 'shop' || state.locked) return;
    state.built.container = id;
    playFx('tick');
    hideHint();
    setMicNote('', '');
    renderBuild(false);
  }
  function onFlavorTap(id) {
    if (state.phase !== 'shop' || state.locked) return;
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
    if (state.phase !== 'shop' || state.locked) return;
    state.built.topping = id;
    playFx('tick');
    hideHint();
    setMicNote('', '');
    renderBuild(false);
  }
  function onClear() {
    if (state.phase !== 'shop' || state.locked) return;
    resetBuild();
    hideHint();
    setMicNote('', '');
    playFx('tick');
    renderBuild(false);
  }

  /* ---------- order checking: gentle, exact hints ---------- */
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

    /* container — only when the order names one (KIDS, EXPLORER) */
    if (order.container) {
      if (!built.container) {
        return fail('container', order.container, 'The order comes in a ' + order.container + '. Pick ' + cap(order.container) + ' first!');
      }
      if (built.container !== order.container) {
        return fail('container', order.container, 'The order comes in a ' + order.container + ', not a ' + built.container + '. Tap ' + cap(order.container) + '!');
      }
    }

    if (order.orderMatters) {
      /* exact stacking order (JUNIOR, EXPLORER) */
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
      /* scoops in any order (BABY 1 scoop, KIDS 2 scoops) */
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

    /* topping — only when the order names one (KIDS, JUNIOR, EXPLORER) */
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
  function flashFocus(focus) {
    if (!focus) return;
    var target = null;
    if (focus.type === 'container') target = document.querySelector('#containerRow .pick-btn[data-container="' + focus.id + '"]');
    else if (focus.type === 'flavor') target = document.querySelector('#flavorGrid .flavor-btn[data-flavor="' + focus.id + '"]');
    else if (focus.type === 'topping') target = document.querySelector('#toppingRow .topping-btn[data-topping="' + focus.id + '"]');
    else if (focus.type === 'clear') target = $('clearBtn');
    if (!target) return;
    flash(target);
    try { target.scrollIntoView({ block: 'center', behavior: prefersReduced() ? 'auto' : 'smooth' }); } catch (e) {}
  }

  function onServe() {
    if (state.phase !== 'shop' || state.locked) return;
    var order = state.orders[state.index];
    if (!order) return;
    stopMic(true);
    setMicNote('', '');
    var res = checkOrder(order, state.built);
    if (res.ok) { handleCorrect(); return; }
    state.attempts += 1;
    playFx('boop');
    var text = res.hint;
    if (state.attempts >= 3) text += ' Let\'s build it together: ' + stepsText(order);
    showHint(text);
    speak(text);
    flashFocus(res.focus);
  }

  /* ---------- customer flow ---------- */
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
  function updateScore(bump) {
    var score = $('score');
    if (!score) return;
    score.innerHTML = '<span class="score-star" aria-hidden="true">\u2605</span> ' + state.happy + ' / ' + state.total + ' happy';
    if (bump) {
      score.classList.remove('bump');
      void score.offsetWidth;
      score.classList.add('bump');
    }
  }
  function buildBadges() {
    var tray = $('badgeTray');
    if (!tray) return;
    tray.innerHTML = '';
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
  function renderCustomer() {
    var order = state.orders[state.index];
    if (!order) return;
    stopMic(true);
    hideHint();
    setMicNote('', '');
    state.locked = false;
    state.attempts = 0;
    var row = document.querySelector('.serve-row');
    if (row) row.classList.remove('is-locked');

    var ck = state.customers[state.index] || 'bemong';
    var cb = BUDDIES[ck] || BUDDIES.bemong;
    var img = $('customerImg');
    img.src = cb.img; img.alt = cb.name + ', a happy customer'; img.width = cb.w; img.height = cb.h;
    $('customerName').textContent = cb.name;
    var pic = document.querySelector('.op-avatar'); restartAnim(pic);
    var pill = document.querySelector('.order-pill'); restartAnim(pill);

    $('customerName').textContent = cb.name;
    $('orderNum').textContent = String(state.index + 1);
    var line = $('orderText');
    line.textContent = '\u201C' + order.say + '\u201D';
    renderTicket(order);

    var cheer = $('cheerLine');
    cheer.hidden = true;
    cheer.textContent = CHEER;

    resetBuild();
    renderBuild(false);
    updateScore(false);
    $('shopSub').textContent = 'Customer ' + (state.index + 1) + ' of ' + state.total + ' \u00B7 No timers \u00B7 Take your time!';
    var sr = $('srStatus');
    if (sr) sr.textContent = 'Customer ' + (state.index + 1) + ' of ' + state.total + ' says: ' + order.say;

    setTimeout(function () {
      if (state.phase === 'shop' && !state.locked) readAloud(order.say);
    }, 260);
  }
  function startShop() {
    var level = getLevel(state.levelId);
    if (!level) return;
    stopMic(true);
    clearTimeout(state.timer); state.timer = null;
    cancelSpeech();
    state.phase = 'shop';
    var n = allowedCounts().indexOf(Number(state.total)) !== -1 ? Number(state.total) : defaultCount();
    state.total = n;
    var offset = state.rotate[level.id] || 0;
    var round = [];
    for (var i = 0; i < n; i++) round.push(level.orders[(offset + i) % level.orders.length]);
    state.rotate[level.id] = (offset + n) % level.orders.length;
    state.orders = round;

    /* customers: EGGMONG friends other than your helper buddy */
    var pool = BUDDY_ORDER.filter(function (k) { return k !== state.buddy; });
    var customers = [];
    for (var c = 0; c < n; c++) customers.push(pool[(state.customerOffset + c) % pool.length]);
    state.customerOffset = (state.customerOffset + n) % pool.length;
    state.customers = customers;

    state.index = 0;
    state.happy = 0;
    state.locked = false;
    state.attempts = 0;

    var helper = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var hImg = $('helperImg');
    hImg.src = helper.img; hImg.alt = helper.name + ' your helper';
    $('helperName').textContent = helper.name;

    $('levelPill').textContent = level.label;
    buildBadges();
    updateScore(false);

    $('pick').hidden = true;
    $('shop').hidden = false;
    renderCustomer();
    try { window.scrollTo(0, 0); } catch (e) {}
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function handleWrong(res) {
    /* (handled inside onServe; kept for clarity) */
  }
  function handleCorrect() {
    if (state.locked) return;
    state.locked = true;
    state.attempts = 0;
    var row = document.querySelector('.serve-row');
    if (row) row.classList.add('is-locked');
    hideHint();
    playFx('chime');
    popConfetti(30);
    var cheer = $('cheerLine');
    cheer.textContent = CHEER;
    cheer.hidden = false;
    restartAnim(cheer);
    state.happy += 1;
    markBadge(state.index);
    updateScore(true);
    speak(CHEER);
    var sr = $('srStatus'); if (sr) sr.textContent = CHEER + ' Customer ' + (state.index + 1) + ' of ' + state.total + ' is happy!';
    clearTimeout(state.timer);
    state.timer = setTimeout(nextCustomer, 1750);
  }
  function nextCustomer() {
    state.timer = null;
    if (state.index + 1 >= state.total) { finishShop(); return; }
    state.index += 1;
    renderCustomer();
  }
  function finishShop() {
    state.phase = 'done';
    stopMic(true);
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
     STEP 3 · ICE CREAM CHEF! FINISH MODAL
     ============================================================ */
  var lastFocus = null;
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
    updateWorkbookCard(level);
    popConfetti(48);
    lastFocus = document.activeElement;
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
    startShop();
  }
  function onNextLevel() {
    closeCelebration();
    var next = getNextLevel(state.levelId);
    state.levelId = next.level.id;
    selectLevel(next.level.id, { silent: true });
    startShop();
  }
  function onChangeLevel() {
    stopMic(true);
    clearTimeout(state.timer); state.timer = null;
    cancelSpeech();
    state.phase = 'pick';
    state.locked = false;
    setMicNote('', '');
    $('shop').hidden = true;
    $('pick').hidden = false;
    updateStartButton();
    setSay($('pickSay'), 'Pick a new level, then tap Open Shop!');
    var grid = $('levelGrid');
    try {
      var y = grid.getBoundingClientRect().top + window.pageYOffset - 10;
      window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
    } catch (e) {}
    var cur = document.querySelector('.level-card[data-level="' + state.levelId + '"]');
    if (cur) setTimeout(function () { try { cur.focus({ preventScroll: true }); } catch (e) { cur.focus(); } }, 40);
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
      if (state.phase === 'shop' && state.orders[state.index] && !state.locked) readAloud(state.orders[state.index].say);
    }
  }
  function onHear() {
    if (state.phase !== 'shop') return;
    if (state.muted) {
      setMicNote('Sound is off. Tap Sound On to hear the order!', 'soft');
      flash($('muteBtn'));
      return;
    }
    stopMic(true);
    var order = state.orders[state.index];
    if (order) readAloud(order.say);
  }

  /* ============================================================
     INIT
     ============================================================ */
  function loadData(presetLevelId) {
    fetch(DATA_URL, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!validateData(data)) throw new Error('Invalid order data');
        state.data = data;
        state.levels = data.levels;
        if (!state.countChosen || allowedCounts().indexOf(Number(state.total)) === -1) state.total = defaultCount();
        syncLengthButtons();
        syncLevelCards();
        buildFlavorButtons();
        buildContainerButtons();
        buildToppingButtons();
        var want = presetLevelId && getLevel(presetLevelId) ? presetLevelId
          : (data.defaultLevel && getLevel(data.defaultLevel) ? data.defaultLevel : data.levels[0].id);
        selectLevel(want, { silent: true });
        updateStartButton();
        updatePickSay();
        renderBuild(false);
      })
      .catch(function (err) {
        state.dataError = true;
        try { console.warn('[IceCreamShop] Could not load orders.json:', err && err.message); } catch (e) {}
        setSay($('pickSay'), "Oops! We couldn't load the orders. Please refresh the page and try again.");
        $('startSub').textContent = 'Orders are not ready yet';
      });
  }
  function init() {
    qsa('.buddy[data-buddy]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectBuddy(btn.getAttribute('data-buddy')); });
    });
    qsa('.level-card[data-level]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectLevel(btn.getAttribute('data-level')); });
    });
    qsa('.length-btn[data-length]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectLength(btn.getAttribute('data-length')); });
    });
    $('startBtn').addEventListener('click', onStart);
    $('muteBtn').addEventListener('click', onMuteToggle);
    $('changeLevelBtn').addEventListener('click', onChangeLevel);
    $('hearBtn').addEventListener('click', onHear);
    $('clearBtn').addEventListener('click', onClear);
    $('serveBtn').addEventListener('click', onServe);
    $('micBtn').addEventListener('click', onSayItClick);
    $('playAgainBtn').addEventListener('click', onPlayAgain);
    $('nextLevelBtn').addEventListener('click', onNextLevel);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelSpeech(); stopMic(true); }
    });
    /* deep links: ?buddy=raramong &level=kids_4_6 &len=3|5 */
    var params = null;
    try { params = new URLSearchParams(window.location.search || ''); } catch (e) {}
    var qBuddy = params ? (params.get('buddy') || '').toLowerCase() : '';
    var qLevel = params ? (params.get('level') || '').toLowerCase() : '';
    var qLen = params ? Number(params.get('len')) : NaN;
    if (CUSTOMER_COUNTS.indexOf(qLen) !== -1) { state.total = qLen; state.countChosen = true; }
    syncLengthButtons();
    updateStartButton();
    if (qBuddy && BUDDIES[qBuddy]) selectBuddy(qBuddy, { silent: true });
    loadData(qLevel || null);
  }

  /* small read-only API for QA tools and future worlds */
  window.ICECREAMShopEngine = {
    version: '2.0',
    getState: function () {
      return {
        phase: state.phase, buddy: state.buddy, levelId: state.levelId,
        index: state.index, happy: state.happy, total: state.total,
        muted: state.muted, locked: state.locked, attempts: state.attempts,
        built: { container: state.built.container, scoops: state.built.scoops.slice(), topping: state.built.topping },
        micActive: state.micActive
      };
    },
    getLevels: function () {
      return state.levels.map(function (lv) {
        return { id: lv.id, label: lv.label, blurb: lv.blurb, count: lv.orders.length };
      });
    },
    getCurrentOrder: function () {
      var o = state.orders[state.index];
      return o ? { id: o.id, say: o.say, container: o.container, scoops: o.scoops.slice(), topping: o.topping, orderMatters: o.orderMatters } : null;
    },
    getWorkbook: function (levelId) {
      var wb = WORKBOOKS[levelId];
      return wb ? { title: wb.title, sub: wb.sub, href: wb.href, status: wb.status } : null;
    },
    hasSpeechRecognition: function () { return !!getSpeechRecognition(); },
    matchSayIt: matchSayIt,
    getSayTarget: function () {
      var f = sayTargetFlavor();
      return f ? { id: f.id, name: f.name, phrase: sayTargetPhrase() } : null;
    },
    checkOrder: checkOrder
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
