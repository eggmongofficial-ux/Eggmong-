/* ============================================================
   EGGMONG · Math Race — reusable JSON-driven game engine (v1.0)
   ------------------------------------------------------------
   Everything that lives in questions.json is data:
     - levels[]  (age bands: id, label, blurb, questions[])
     - question  (id, prompt, speech, choices, answer, hint, optional visual/audio)
   Swap questions.json to plug in a new question pack (or a new
   world) without touching this file.

   Audio: crisp Web Audio API sound effects + window.speechSynthesis
   read-aloud fallback. If a question carries an "audio" path, the
   engine plays that clip first and falls back to speech synthesis.
   No backend, no accounts, no storage of any child data.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- engine configuration ---------- */
  var DATA_URL = 'questions.json';
  var RACE_LENGTHS = [5, 10, 15];
  var DEFAULT_RACE_LENGTH = 10;
  var SPEECH_RATE = 0.9;
  var TRACK = { start: 12, cpStart: 24, cpEnd: 78, finish: 85 };

  /* ---------- EGGMONG buddies (9 local character images) ---------- */
  var BUDDIES = {
    eggmong:     { name: 'Eggmong',     img: '../../img/char-eggmong.jpg' },
    bemong:      { name: 'Bemong',      img: '../../img/char-bemong.jpg' },
    qumong:      { name: 'Qumong',      img: '../../img/char-qumong.jpg' },
    raramong:    { name: 'Raramong',    img: '../../img/char-raramong.jpg' },
    shumong:     { name: 'Shumong',     img: '../../img/char-shumong.jpg' },
    jjamong:     { name: 'Jjamong',     img: '../../img/char-jjamong.jpg' },
    byeolsarang: { name: 'Byeolsarang', img: '../../img/char-byeolsarang.jpg' },
    tamong:      { name: 'Tamong',      img: '../../img/char-tamong.jpg' },
    rocco:       { name: 'Rocco',       img: '../../img/char-rocco.jpg' }
  };

  /* ---------- age-matched recommended workbook (finish modal) ---------- */
  var WORKBOOKS = {
    baby_2_4: {
      title: 'My First Numbers & Shapes',
      sub: 'Counting, shapes & early logic',
      href: 'https://eggmong.net/#math',
      status: 'Coming soon on Etsy'
    },
    kids_4_6: {
      title: 'My First Math Adventure — Book 01 & 02',
      sub: 'Counting, number tracing & early math',
      href: 'https://www.etsy.com/listing/4645569669/preschool-math-workbook-pdf-counting-0',
      status: 'Live on Etsy'
    },
    junior_6_8: {
      title: 'My First Math Adventure — Addition, Subtraction & Practice',
      sub: 'Ten-frames, number lines & word problems',
      href: 'https://www.etsy.com/listing/4645578533/addition-and-subtraction-to-20-workbook',
      status: 'Live on Etsy'
    },
    explorer_8_12: {
      title: 'EGGMONG Math Bundle & Printable Practice Packs',
      sub: 'All 6 workbooks · 468 print-ready pages',
      href: 'https://www.etsy.com/listing/4645577664/printable-math-workbook-bundle-6-books',
      status: 'Live on Etsy'
    }
  };

  /* ---------- encouraging lines ---------- */
  var PRAISE = [
    'Zoom! Great job!',
    'Vroom! Awesome!',
    'Super! You got it!',
    'Amazing! Keep rolling!',
    'Zoom! You are a Math Racer!'
  ];
  var TRY_AGAIN_LINES = [
    'Almost! Try again!',
    'So close! Try again!',
    'Give it another try!'
  ];
  var CONFETTI_COLORS = ['#FFC93C', '#F0508C', '#37C9A8', '#8FB8FF', '#FF9C93', '#B58CFF', '#FFE45C', '#FF7A59'];
  /* P0 patch: remember the last picked buddy on this device only (no account, no personal data) */
  var BUDDY_STORE_KEY = 'eggmong_buddy';
  var DEFAULT_BUDDY = 'eggmong';

  /* ---------- state ---------- */
  var state = {
    data: null,
    levels: [],
    rotate: {},        /* per-level question rotation offset so every question gets a turn */
    buddy: DEFAULT_BUDDY,
    levelId: null,
    race: [],
    raceLength: DEFAULT_RACE_LENGTH,
    lengthChosen: false,
    total: DEFAULT_RACE_LENGTH,
    index: 0,
    stars: 0,
    locked: false,
    muted: false,
    phase: 'pick',     /* pick | race | done */
    timer: null,
    zoomTimer: null,
    confettiTimer: null,
    cpEls: [],
    stops: [TRACK.start, TRACK.finish],
    tryIndex: 0
  };

  /* ---------- tiny DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  var SVG_NS = 'http://www.w3.org/2000/svg';
  function svgUse(symbolId, cls, viewBox) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    if (cls) svg.setAttribute('class', cls);
    svg.setAttribute('viewBox', viewBox || '0 0 48 48');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#' + symbolId);
    svg.appendChild(use);
    return svg;
  }
  function prefersReduced() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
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

  /* ---------- data helpers ---------- */
  function getLevel(id) {
    for (var i = 0; i < state.levels.length; i++) {
      if (state.levels[i].id === id) return state.levels[i];
    }
    return null;
  }
  function getNextLevel(id) {
    var list = state.levels;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return { level: list[(i + 1) % list.length], wraps: i === list.length - 1 };
    }
    return { level: list[0], wraps: true };
  }
  function allowedLengths() {
    var list = (state.data && Array.isArray(state.data.raceLengths)) ? state.data.raceLengths : RACE_LENGTHS;
    var out = [];
    list.forEach(function (v) {
      v = Number(v);
      if (v > 0 && Math.floor(v) === v && out.indexOf(v) === -1) out.push(v);
    });
    return out.length ? out : RACE_LENGTHS.slice();
  }
  function defaultLength() {
    var d = Number(state.data && state.data.defaultRaceLength);
    return allowedLengths().indexOf(d) !== -1 ? d : DEFAULT_RACE_LENGTH;
  }
  function raceLengthFor(level) {
    var n = Number(state.raceLength);
    if (allowedLengths().indexOf(n) === -1) n = defaultLength();
    return Math.min(n, level.questions.length);
  }
  function validateData(data) {
    if (!data || !Array.isArray(data.levels)) return false;
    data.levels = data.levels.filter(function (lv) {
      return lv && typeof lv.id === 'string' && lv.id && Array.isArray(lv.questions) && lv.questions.length > 0;
    });
    data.levels.forEach(function (lv) {
      lv.questions = lv.questions.filter(function (q) {
        var ok = q && typeof q.id === 'string' && typeof q.prompt === 'string' && typeof q.speech === 'string' &&
          Array.isArray(q.choices) && q.choices.length >= 2 &&
          q.choices.indexOf(q.answer) !== -1 && typeof q.hint === 'string';
        if (!ok) { try { console.warn('[MathRace] Skipping invalid question in level ' + lv.id, q && q.id); } catch (e) {} }
        return ok;
      });
    });
    return data.levels.length > 0 && data.levels.every(function (lv) { return lv.questions.length > 0; });
  }

  /* ============================================================
     AUDIO — Web Audio API effects + speech synthesis fallback
     ============================================================ */
  var audioCtx = null;
  function getAudioCtx() {
    if (state.muted) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended' && audioCtx.resume) {
        try { audioCtx.resume(); } catch (e) {}
      }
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

  var currentClip = null;
  function cancelSpeech() {
    try { if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function stopClip() {
    if (currentClip) {
      try { currentClip.pause(); currentClip.currentTime = 0; } catch (e) {}
      currentClip = null;
    }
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
  /* Play an optional pre-recorded clip (Aoede MP3 hook); fall back to TTS. */
  function readAloud(text, clip) {
    if (state.muted) return;
    stopClip();
    cancelSpeech();
    if (clip) {
      try {
        var a = new Audio(clip);
        currentClip = a;
        var fellBack = false;
        var fallback = function () {
          if (!fellBack && !state.muted) { fellBack = true; speak(text); }
        };
        a.addEventListener('error', fallback);
        var p = a.play();
        if (p && p.catch) p.catch(fallback);
        return;
      } catch (e) { /* fall through to speech synthesis */ }
    }
    speak(text);
  }

  /* ============================================================
     STEP 1 · PICK BUDDY & LEVEL
     ============================================================ */
  function updateStartButton() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var lv = state.levelId ? getLevel(state.levelId) : null;
    var sub = $('startSub');
    var btn = $('startBtn');
    if (!sub || !btn) return;
    if (b && lv) {
      var n = raceLengthFor(lv);
      sub.textContent = b.name + ' · ' + lv.label + ' · ' + n + ' questions';
      btn.classList.add('is-ready');
    } else if (b) {
      sub.textContent = b.name + ' is ready — pick a level!';
      btn.classList.remove('is-ready');
    } else if (lv) {
      sub.textContent = lv.label + ' · ' + raceLengthFor(lv) + ' questions — pick a buddy!';
      btn.classList.remove('is-ready');
    } else {
      sub.textContent = 'Pick a buddy and a level first';
      btn.classList.remove('is-ready');
    }
  }
  function syncLengthButtons() {
    var n = Number(state.raceLength);
    Array.prototype.forEach.call(document.querySelectorAll('.length-btn[data-length]'), function (btn) {
      var on = Number(btn.getAttribute('data-length')) === n;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function selectLength(value, opts) {
    opts = opts || {};
    var n = Number(value);
    if (allowedLengths().indexOf(n) === -1) return false;
    state.raceLength = n;
    state.lengthChosen = true;
    syncLengthButtons();
    updateStartButton();
    if (state.phase === 'pick' && !opts.silent) {
      playFx('tick');
      updatePickSay('action');
    }
    return true;
  }
  function updatePickSay(mode) {
    if (state.phase !== 'pick') return;
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var lv = state.levelId ? getLevel(state.levelId) : null;
    var text;
    if (b && lv) {
      text = b.name + ' is ready for ' + lv.label + '! Tap Start Race!';
    } else if (b) {
      text = b.name + ' is ready to race! Now pick a level.';
    } else if (lv && mode !== 'init') {
      text = lv.label + ' — great choice! Now pick a buddy.';
    } else {
      text = 'Hi friend! Pick a buddy and a level, then tap Start Race!';
    }
    setSay($('pickSay'), text);
  }
  function selectBuddy(key, opts) {
    opts = opts || {};
    var b = BUDDIES[key];
    if (!b) return;
    state.buddy = key;
    Array.prototype.forEach.call(document.querySelectorAll('.buddy[data-buddy]'), function (btn) {
      var on = btn.getAttribute('data-buddy') === key;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var pill = $('pickedPill');
    if (pill) { pill.hidden = false; pill.textContent = 'Buddy: ' + b.name; }
    var carImg = $('carBuddyImg');
    if (carImg) { carImg.src = b.img; carImg.alt = ''; }
    var celebImg = $('celebBuddyImg');
    if (celebImg) { celebImg.src = b.img; celebImg.alt = b.name + ' waving'; }
    var celebName = $('celebBuddyName');
    if (celebName) celebName.textContent = b.name;
    updateStartButton();
    updateBuddyChip(key);
    if (!opts.silent) {
      saveStoredBuddy(key);
      closeBuddySheet(false);
      updatePickSay('action');
      playFx('tick');
      readAloud("Hi! I'm " + b.name + "! Let's race!", null);
    }
  }
  /* ---------- P0 patch: 56px buddy chip + bottom sheet ---------- */
  function readStoredBuddy() {
    try {
      var key = window.localStorage.getItem(BUDDY_STORE_KEY);
      return key && BUDDIES[key] ? key : null;
    } catch (e) { return null; }
  }
  function saveStoredBuddy(key) {
    try { window.localStorage.setItem(BUDDY_STORE_KEY, key); } catch (e) {}
  }
  function updateBuddyChip(key) {
    var b = BUDDIES[key];
    if (!b) return;
    var img = $('buddyChipImg');
    if (img) { img.src = b.img; img.alt = ''; }
    var name = $('buddyChipName');
    if (name) name.textContent = b.name;
  }
  function openBuddySheet() {
    var sheet = $('buddySheet');
    var chip = $('buddyChip');
    if (!sheet) return;
    sheet.hidden = false;
    if (chip) chip.setAttribute('aria-expanded', 'true');
    var cur = document.querySelector('.buddy.is-picked') || document.querySelector('.buddy[data-buddy]');
    if (cur) setTimeout(function () { try { cur.focus({ preventScroll: true }); } catch (e) { cur.focus(); } }, 30);
  }
  function closeBuddySheet(focusChip) {
    var sheet = $('buddySheet');
    var chip = $('buddyChip');
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    if (chip) {
      chip.setAttribute('aria-expanded', 'false');
      if (focusChip) { try { chip.focus({ preventScroll: true }); } catch (e) { chip.focus(); } }
    }
  }
  function selectLevel(id, opts) {
    opts = opts || {};
    var lv = getLevel(id);
    if (!lv) return;
    state.levelId = id;
    Array.prototype.forEach.call(document.querySelectorAll('.level-card[data-level]'), function (btn) {
      var on = btn.getAttribute('data-level') === id;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    updateStartButton();
    if (state.phase === 'pick' && !opts.silent) updatePickSay('action');
  }
  function onLevelCardClick(id) {
    selectLevel(id);
    playFx('tick');
  }
  function ensureLevelCards() {
    var grid = $('levelGrid');
    if (!grid) return;
    var icons = ['ic-star', 'ic-plus', 'ic-times', 'ic-divide'];
    var classes = ['level-baby', 'level-kids', 'level-junior', 'level-explorer'];
    state.data.levels.forEach(function (lv, idx) {
      if (grid.querySelector('.level-card[data-level="' + lv.id + '"]')) return;
      var btn = el('button', 'level-card ' + classes[idx % classes.length]);
      btn.type = 'button';
      btn.setAttribute('data-level', lv.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', (lv.label || lv.id) + (lv.blurb ? ': ' + lv.blurb : ''));
      var icon = el('span', 'level-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(svgUse(icons[idx % icons.length], null, '0 0 48 48'));
      btn.appendChild(icon);
      var text = el('span', 'level-text');
      text.appendChild(el('span', 'level-label', lv.label || lv.id));
      text.appendChild(el('span', 'level-blurb', lv.blurb || ''));
      btn.appendChild(text);
      var chk = el('span', 'level-check');
      chk.setAttribute('aria-hidden', 'true');
      chk.appendChild(svgUse('ic-check', null, '0 0 24 24'));
      btn.appendChild(chk);
      btn.addEventListener('click', function () { onLevelCardClick(lv.id); });
      grid.appendChild(btn);
    });
  }
  function syncLevelCards() {
    state.data.levels.forEach(function (lv) {
      var btn = document.querySelector('.level-card[data-level="' + lv.id + '"]');
      if (!btn) return;
      var label = btn.querySelector('.level-label');
      var blurb = btn.querySelector('.level-blurb');
      if (label && lv.label) label.textContent = lv.label;
      if (blurb && typeof lv.blurb === 'string') blurb.textContent = lv.blurb;
      btn.setAttribute('aria-label', (lv.label || lv.id) + (lv.blurb ? ': ' + lv.blurb : ''));
    });
  }

  function onStart() {
    if (state.phase !== 'pick') return;
    if (!state.data) {
      setSay($('pickSay'), state.dataError ? 'Oops! The questions did not load. Please refresh the page.' : 'One moment — still getting the questions ready!');
      return;
    }
    if (!state.buddy) {
      setSay($('pickSay'), 'Pick a buddy first! Tap Change to choose one of the 9 friends.');
      flash($('buddyChip') || $('buddyGrid'));
      return;
    }
    if (!state.levelId || !getLevel(state.levelId)) {
      setSay($('pickSay'), 'Pick a level first! Tap one of the 4 cards.');
      flash($('levelGrid'));
      return;
    }
    startRace();
  }

  /* ============================================================
     STEP 2 · RACE TRACK
     ============================================================ */
  function clearTimers() {
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    if (state.zoomTimer) { clearTimeout(state.zoomTimer); state.zoomTimer = null; }
  }
  function buildTrack(n) {
    var wrap = $('trackCheckpoints');
    var track = $('raceTrack');
    wrap.innerHTML = '';
    state.cpEls = [];
    state.stops = [TRACK.start];
    /* 5 → numbered circles, 10 → compact dots, 15 → slim ticks (zero overlap on 390px) */
    var mode = n > 10 ? 'tick' : (n > 5 ? 'dot' : 'badge');
    if (track) track.setAttribute('data-len', String(n));
    for (var i = 0; i < n; i++) {
      var x = n === 1 ? (TRACK.cpStart + TRACK.cpEnd) / 2
        : TRACK.cpStart + (TRACK.cpEnd - TRACK.cpStart) * i / (n - 1);
      if (i < n - 1) state.stops.push(x);
      var cp = el('span', 'checkpoint' + (mode === 'badge' ? '' : ' is-' + mode));
      cp.style.left = x + '%';
      cp.setAttribute('data-cp', String(i + 1));
      var badge = el('span', 'cp-badge');
      badge.appendChild(el('span', 'cp-num', String(i + 1)));
      badge.appendChild(svgUse('ic-check', 'cp-check', '0 0 24 24'));
      cp.appendChild(badge);
      cp.appendChild(el('span', 'cp-post'));
      wrap.appendChild(cp);
      state.cpEls.push(cp);
    }
    state.stops.push(TRACK.finish);
  }
  function renderScore() {
    var score = $('score');
    score.innerHTML = '<span class="score-star" aria-hidden="true">\u2605</span> ' + state.stars + ' / ' + state.total;
    score.classList.remove('bump');
    void score.offsetWidth;
    score.classList.add('bump');
  }
  function setCarPosition(p, animateZoom) {
    var car = $('raceCar');
    var track = $('raceTrack');
    car.style.left = state.stops[p] + '%';
    car.setAttribute('data-progress', String(p));
    track.setAttribute('data-progress', String(p));
    track.setAttribute('aria-label', 'Race track: ' + p + ' of ' + state.total + ' checkpoints');
    if (animateZoom) {
      car.classList.remove('is-zooming');
      void car.offsetWidth;
      car.classList.add('is-zooming');
      clearTimeout(state.zoomTimer);
      state.zoomTimer = setTimeout(function () { car.classList.remove('is-zooming'); }, 900);
    }
  }
  function resetCar() {
    var car = $('raceCar');
    car.classList.add('no-anim');
    setCarPosition(0, false);
    void car.offsetWidth;
    car.classList.remove('no-anim');
  }
  function startRace() {
    var level = getLevel(state.levelId);
    if (!level) return;
    clearTimers();
    cancelSpeech();
    stopClip();
    state.phase = 'race';
    var n = raceLengthFor(level);
    state.total = n;
    var offset = state.rotate[level.id] || 0;
    var raceQs = [];
    for (var i = 0; i < n; i++) raceQs.push(level.questions[(offset + i) % level.questions.length]);
    state.rotate[level.id] = (offset + n) % level.questions.length;
    state.race = raceQs;
    state.index = 0;
    state.stars = 0;
    state.locked = false;
    state.tryIndex = 0;
    buildTrack(n);
    resetCar();
    $('levelPill').textContent = level.label;
    var sub = $('raceSub');
    if (sub) sub.textContent = n + ' Questions \u00B7 No timers \u00B7 Take your time!';
    $('hintBox').hidden = true;
    $('hintBox').classList.remove('bump');
    renderScore();
    $('pick').hidden = true;
    $('race').hidden = false;
    renderQuestion(true);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
  function renderQuestion(isFirst) {
    var q = state.race[state.index];
    if (!q) return;
    state.locked = false;
    $('choices').classList.remove('is-locked');
    $('hintBox').hidden = true;
    $('hintBox').classList.remove('bump');
    $('qCount').textContent = 'Question ' + (state.index + 1) + ' of ' + state.total;
    var prompt = $('qPrompt');
    prompt.textContent = q.prompt;
    prompt.classList.toggle('is-word', !/^[0-9\s+\-\u2212\u00d7\u00f7=?]+$/.test(q.prompt));
    renderVisual(q);
    renderChoices(q);
    if (isFirst) setSay($('raceSay'), 'Ready? Tap the right answer to zoom your car!');
    else setSay($('raceSay'), 'Question ' + (state.index + 1) + ' — you can do it!');
    $('srStatus').textContent = 'Question ' + (state.index + 1) + ' of ' + state.total + ': ' + q.prompt;
    readAloud(q.speech, q.audio);
  }
  function renderVisual(q) {
    var box = $('qVisual');
    box.innerHTML = '';
    var v = q.visual;
    if (!v || typeof v !== 'object') {
      box.hidden = true;
      box.removeAttribute('role');
      box.removeAttribute('aria-label');
      return;
    }
    if (v.type === 'count' && typeof v.count === 'number' && v.count > 0 && v.count <= 10) {
      var isApple = v.icon === 'apple';
      var noun = isApple ? (v.count === 1 ? 'apple' : 'apples') : (v.count === 1 ? 'star' : 'stars');
      box.hidden = false;
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', v.count + ' ' + noun);
      for (var i = 0; i < v.count; i++) {
        var span = el('span', 'dot-icon');
        span.style.animationDelay = (i * 0.06) + 's';
        span.appendChild(svgUse(isApple ? 'ic-apple' : 'ic-star', null, '0 0 48 48'));
        box.appendChild(span);
      }
      return;
    }
    if (v.type === 'numeral' && (typeof v.value === 'number' || typeof v.value === 'string')) {
      box.hidden = false;
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', 'Big number ' + v.value);
      box.appendChild(el('span', 'q-numeral', String(v.value)));
      return;
    }
    box.hidden = true;
    box.removeAttribute('role');
    box.removeAttribute('aria-label');
  }
  function renderChoices(q) {
    var wrap = $('choices');
    wrap.innerHTML = '';
    wrap.classList.remove('is-locked');
    wrap.setAttribute('aria-label', 'Answer choices for ' + q.prompt);
    q.choices.forEach(function (val) {
      var btn = el('button', 'choice');
      btn.type = 'button';
      btn.setAttribute('data-value', String(val));
      btn.setAttribute('aria-label', 'Answer ' + val);
      btn.appendChild(el('span', 'choice-num', String(val)));
      var mark = el('span', 'choice-mark');
      mark.setAttribute('aria-hidden', 'true');
      mark.appendChild(svgUse('ic-check', null, '0 0 24 24'));
      btn.appendChild(mark);
      btn.addEventListener('click', function () { onChoice(val, btn); });
      wrap.appendChild(btn);
    });
  }
  function onChoice(val, btn) {
    if (state.locked || state.phase !== 'race') return;
    var q = state.race[state.index];
    if (!q) return;
    if (val === q.answer) handleCorrect(btn);
    else handleTryAgain(btn);
  }
  function handleCorrect(btn) {
    state.locked = true;
    var wrap = $('choices');
    wrap.classList.add('is-locked');
    Array.prototype.forEach.call(wrap.querySelectorAll('.choice'), function (b) {
      b.disabled = true;
      b.classList.remove('is-try');
    });
    btn.classList.add('is-correct');
    state.stars += 1;
    if (state.stars >= state.total) {
      state.cpEls.forEach(function (c) { c.classList.add('is-passed'); });
    } else {
      var cp = state.cpEls[state.stars - 1];
      if (cp) cp.classList.add('is-passed');
    }
    renderScore();
    setCarPosition(state.stars, true);
    var praise = PRAISE[Math.min(state.stars - 1, PRAISE.length - 1)];
    setSay($('raceSay'), praise);
    playFx('chime');
    $('srStatus').textContent = 'Correct! ' + praise + ' Checkpoint ' + state.stars + ' of ' + state.total + '.';
    clearTimeout(state.timer);
    state.timer = setTimeout(function () {
      if (state.stars >= state.total) { finishRace(); return; }
      state.index += 1;
      state.locked = false;
      renderQuestion(false);
    }, 1150);
  }
  function handleTryAgain(btn) {
    var q = state.race[state.index];
    if (!q) return;
    Array.prototype.forEach.call(document.querySelectorAll('#choices .choice'), function (b) {
      if (b !== btn) b.classList.remove('is-try');
    });
    btn.classList.remove('is-try');
    void btn.offsetWidth;
    btn.classList.add('is-try');
    var hint = $('hintBox');
    $('hintText').textContent = q.hint;
    hint.hidden = false;
    hint.classList.remove('bump');
    void hint.offsetWidth;
    hint.classList.add('bump');
    var line = TRY_AGAIN_LINES[state.tryIndex % TRY_AGAIN_LINES.length];
    state.tryIndex += 1;
    setSay($('raceSay'), line);
    playFx('boop');
    $('srStatus').textContent = 'Not quite. Here is a hint: ' + q.hint;
    readAloud(q.hint, null);
  }
  function finishRace() {
    state.phase = 'done';
    openCelebration();
  }

  /* ============================================================
     STEP 3 · MATH RACER! FINISH MODAL
     ============================================================ */
  var lastFocus = null;
  function burstConfetti() {
    var layer = $('confettiLayer');
    layer.innerHTML = '';
    if (prefersReduced()) return;
    for (var i = 0; i < 46; i++) {
      var c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = (Math.random() * 100).toFixed(2) + '%';
      c.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      c.style.width = (6 + Math.random() * 7).toFixed(1) + 'px';
      c.style.height = (10 + Math.random() * 9).toFixed(1) + 'px';
      c.style.borderRadius = Math.random() < 0.4 ? '50%' : '3px';
      c.style.animationDelay = (Math.random() * 0.7).toFixed(2) + 's';
      c.style.animationDuration = (2.1 + Math.random() * 1.4).toFixed(2) + 's';
      layer.appendChild(c);
    }
    clearTimeout(state.confettiTimer);
    state.confettiTimer = setTimeout(function () { layer.innerHTML = ''; }, 4600);
  }
  function openCelebration() {
    var level = getLevel(state.levelId);
    var b = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var img = $('celebBuddyImg');
    img.src = b.img;
    img.alt = b.name + ' waving';
    $('celebBuddyName').textContent = b.name;
    $('celebStarsText').textContent = state.stars + ' / ' + state.total + ' stars';
    $('celebText').textContent = 'You zoomed through all ' + state.total + ' questions!';
    var starsRow = $('celebStars');
    starsRow.innerHTML = '';
    starsRow.classList.toggle('many', state.total > 5 && state.total <= 10);
    starsRow.classList.toggle('lots', state.total > 10);
    for (var i = 0; i < state.total; i++) {
      var s = svgUse('ic-star', null, '0 0 48 48');
      s.style.animationDelay = (0.12 + i * 0.09).toFixed(2) + 's';
      starsRow.appendChild(s);
    }
    var next = getNextLevel(level.id);
    var nextBtn = $('nextLevelBtn');
    nextBtn.setAttribute('data-next-level', next.level.id);
    nextBtn.textContent = 'Try Next Level';
    nextBtn.setAttribute('aria-label', 'Try next level: ' + next.level.label);
    updateWorkbookCard(level);
    burstConfetti();
    lastFocus = document.activeElement;
    $('celebration').hidden = false;
    document.body.classList.add('modal-open');
    playFx('fanfare');
    readAloud('You did it! You are a Math Racer!', null);
    setTimeout(function () { try { $('raceAgainBtn').focus(); } catch (e) {} }, 60);
  }
  function updateWorkbookCard(level) {
    var card = $('workbookCard');
    if (!card || !level) return;
    var wb = WORKBOOKS[level.id] || WORKBOOKS.kids_4_6;
    card.setAttribute('href', wb.href);
    card.setAttribute('data-level', level.id);
    card.setAttribute('aria-label', 'Recommended workbook for ' + level.label + ': ' + wb.title + '. ' + wb.status + '. Explore math books.');
    if ($('workbookLevel')) $('workbookLevel').textContent = level.label;
    if ($('workbookTitle')) $('workbookTitle').textContent = wb.title;
    if ($('workbookSub')) $('workbookSub').textContent = wb.sub;
    if ($('workbookStatus')) $('workbookStatus').textContent = wb.status;
  }
  function closeCelebration() {
    $('celebration').hidden = true;
    document.body.classList.remove('modal-open');
    $('confettiLayer').innerHTML = '';
    clearTimeout(state.confettiTimer);
    state.confettiTimer = null;
    cancelSpeech();
    stopClip();
  }
  function onRaceAgain() {
    closeCelebration();
    startRace();
  }
  function onNextLevel() {
    closeCelebration();
    var next = getNextLevel(state.levelId);
    state.levelId = next.level.id;
    selectLevel(next.level.id, { silent: true });
    startRace();
  }
  function onChangeLevel() {
    clearTimers();
    cancelSpeech();
    stopClip();
    state.phase = 'pick';
    state.locked = false;
    $('race').hidden = true;
    $('pick').hidden = false;
    updateStartButton();
    setSay($('pickSay'), 'Pick a new level, then tap Start Race!');
    var grid = $('levelGrid');
    try {
      var y = grid.getBoundingClientRect().top + window.pageYOffset - 64;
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
      stopClip();
    } else {
      playFx('tick');
      if (state.phase === 'race' && state.race[state.index]) {
        var q = state.race[state.index];
        readAloud(q.speech, q.audio);
      }
    }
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
        if (!validateData(data)) throw new Error('Invalid question data');
        state.data = data;
        state.levels = data.levels;
        if (!state.lengthChosen || allowedLengths().indexOf(Number(state.raceLength)) === -1) state.raceLength = defaultLength();
        syncLengthButtons();
        ensureLevelCards();
        syncLevelCards();
        var want = presetLevelId && getLevel(presetLevelId) ? presetLevelId
          : (data.defaultLevel && getLevel(data.defaultLevel) ? data.defaultLevel : data.levels[0].id);
        selectLevel(want, { silent: true });
        updateStartButton();
        updatePickSay('init');
      })
      .catch(function (err) {
        state.dataError = true;
        try { console.warn('[MathRace] Could not load questions.json:', err && err.message); } catch (e) {}
        setSay($('pickSay'), "Oops! We couldn't load the questions. Please refresh the page and try again.");
        $('startSub').textContent = 'Questions are not ready yet';
      });
  }
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('.buddy[data-buddy]'), function (btn) {
      btn.addEventListener('click', function () { selectBuddy(btn.getAttribute('data-buddy')); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.level-card[data-level]'), function (btn) {
      btn.addEventListener('click', function () { onLevelCardClick(btn.getAttribute('data-level')); });
    });
    Array.prototype.forEach.call(document.querySelectorAll('.length-btn[data-length]'), function (btn) {
      btn.addEventListener('click', function () { selectLength(btn.getAttribute('data-length')); });
    });
    $('startBtn').addEventListener('click', onStart);
    var chipBtn = $('buddyChip');
    if (chipBtn) chipBtn.addEventListener('click', openBuddySheet);
    var sheetCloseBtn = $('buddySheetClose');
    if (sheetCloseBtn) sheetCloseBtn.addEventListener('click', function () { closeBuddySheet(true); });
    var sheetBackdrop = $('buddySheetBackdrop');
    if (sheetBackdrop) sheetBackdrop.addEventListener('click', function () { closeBuddySheet(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeBuddySheet(true); });
    $('muteBtn').addEventListener('click', onMuteToggle);
    $('changeLevelBtn').addEventListener('click', onChangeLevel);
    $('raceAgainBtn').addEventListener('click', onRaceAgain);
    $('nextLevelBtn').addEventListener('click', onNextLevel);
    $('hearBtn').addEventListener('click', function () {
      if (state.phase !== 'race' || !state.race[state.index]) return;
      if (state.muted) { playFx('tick'); return; }
      var q = state.race[state.index];
      readAloud(q.speech, q.audio);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelSpeech(); stopClip(); }
    });

    /* deep links: ?buddy=raramong  (and optional &level=kids_4_6 &len=5|10|15) */
    var params = null;
    try { params = new URLSearchParams(window.location.search || ''); } catch (e) {}
    var qBuddy = params ? (params.get('buddy') || '').toLowerCase() : '';
    var qLevel = params ? (params.get('level') || '').toLowerCase() : '';
    var qLen = params ? Number(params.get('len')) : NaN;
    if (RACE_LENGTHS.indexOf(qLen) !== -1) { state.raceLength = qLen; state.lengthChosen = true; }
    syncLengthButtons();
    /* P0 patch: ?buddy= deep link wins, then the last buddy saved on this device, then Eggmong */
    var startBuddy = (qBuddy && BUDDIES[qBuddy]) ? qBuddy : (readStoredBuddy() || DEFAULT_BUDDY);
    selectBuddy(startBuddy, { silent: true });
    updateStartButton();
    updatePickSay('init');
    loadData(qLevel || null);
  }

  /* small read-only API for QA tools and future worlds */
  window.MathRaceEngine = {
    version: '1.1',
    getState: function () {
      return {
        phase: state.phase, buddy: state.buddy, levelId: state.levelId,
        index: state.index, stars: state.stars, raceLength: state.raceLength,
        total: state.total, muted: state.muted
      };
    },
    getLevels: function () {
      return state.levels.map(function (lv) { return { id: lv.id, label: lv.label, count: lv.questions.length }; });
    },
    getWorkbook: function (levelId) {
      var wb = WORKBOOKS[levelId];
      return wb ? { title: wb.title, sub: wb.sub, href: wb.href, status: wb.status } : null;
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
