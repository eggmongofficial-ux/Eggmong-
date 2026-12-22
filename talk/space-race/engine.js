/* ============================================================
   EGGMONG · Space Race — reusable JSON-driven game engine (v1.0)
   ------------------------------------------------------------
   Sibling of the Math Race and ABC Race engines. Everything that
   lives in questions.json is data:
     - levels[]  (age bands: id, label, blurb, icon, questions[])
     - question  (id, prompt, speech, choices[], answer, hint,
                  sayWord, optional visual {type:'stars'|'emoji'})

   Step 2 skin: a cute starry-night Rocket Launch Track. On each
   correct answer the buddy's rocket climbs one checkpoint up past
   planets and stars toward the smiling Moon and Star Finish Flag.

   Audio: crisp Web Audio API sound effects + window.speechSynthesis
   read-aloud fallback. If a question carries an "audio" path, the
   engine plays that clip first and falls back to speech synthesis.

   Optional mic ("Say it!"): uses the browser's Web Speech API
   (SpeechRecognition) only to listen for the question's sayWord
   (multi-word phrases are matched BEFORE single words, e.g.
   "milky way", "shooting star", "space suit", "black hole", then
   "rocket", "moon", "mars", "saturn", "jupiter", "sun", "star").
   It never records, stores, or sends anything anywhere, and
   gameplay never depends on it — when the mic is missing or blocked
   the child simply sees a friendly note and keeps tapping the
   answer buttons.

   No backend, no accounts, no storage of any child data.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- engine configuration ---------- */
  var DATA_URL = 'questions.json';
  var RACE_LENGTHS = [5, 10, 15];
  var DEFAULT_RACE_LENGTH = 10;
  var SPEECH_RATE = 0.9;
  /* Rocket launch path: centre of the rocket at progress t (0..1).
     x is % from the left; y is % from the bottom of the track box.
     Must match the dotted flight path drawn in index.html. */
  var TRACK = { x0: 13, x1: 82, y0: 25, y1: 60 };
  var MIC_FALLBACK = 'Tap an answer below, or open in Chrome to try speaking!';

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
      title: 'EGGMONG Theme 7 — Transportation & Travel',
      sub: 'My First Transportation: road, rails, air & water · 80 pages + 10 songs',
      href: 'https://eggmong.net/#books',
      status: 'Live on Etsy'
    },
    kids_4_6: {
      title: 'EGGMONG Theme 7 — Transportation & Travel',
      sub: 'My First Transportation: road, rails, air & water · 80 pages + 10 songs',
      href: 'https://eggmong.net/#books',
      status: 'Live on Etsy'
    },
    junior_6_8: {
      title: 'Multiplication Adventures · Math Book 06',
      sub: 'Arrays, times tables 0–10 & word problems · 80 pages',
      href: 'https://eggmong.net/#books',
      status: 'Live on Etsy'
    },
    explorer_8_12: {
      title: 'Multiplication Adventures · Math Book 06',
      sub: 'Arrays, times tables 0–10 & word problems · 80 pages',
      href: 'https://eggmong.net/#books',
      status: 'Live on Etsy'
    }
  };

  /* ---------- encouraging lines ---------- */
  var PRAISE = [
    "Blast off! That's right!",
    'Stellar job!',
    'Rocket power! Awesome!',
    'Out of this world!',
    'Super! You are a Space Explorer!'
  ];
  var TRY_AGAIN_LINES = [
    'Almost! Take a look and try again!',
    'So close! Give it another try!',
    'You can do it! Try once more!'
  ];
  var CONFETTI_COLORS = ['#FFC93C', '#F0508C', '#37C9A8', '#8FB8FF', '#FF9C93', '#B58CFF', '#FFE45C', '#FF7A59', '#FFFFFF'];

  /* ---------- tiny number-word helpers so "Say it!" understands both forms ---------- */
  var WORD_NUMBERS = { one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10' };
  var NUMBER_WORDS = { '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten' };

  /* ---------- state ---------- */
  var state = {
    data: null,
    levels: [],
    rotate: {},        /* per-level question rotation offset so every question gets a turn */
    buddy: null,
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
          Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.length <= 4 &&
          q.choices.every(function (c) { return typeof c === 'string' && c.length > 0; }) &&
          typeof q.answer === 'string' && q.choices.indexOf(q.answer) !== -1 &&
          typeof q.hint === 'string' && typeof q.sayWord === 'string';
        if (!ok) { try { console.warn('[SpaceRace] Skipping invalid question in level ' + lv.id, q && q.id); } catch (e) {} }
        return ok;
      });
    });
    return data.levels.length > 0 && data.levels.every(function (lv) { return lv.questions.length > 0; });
  }
  function allQuestions() {
    var out = [];
    state.levels.forEach(function (lv) {
      lv.questions.forEach(function (q) { out.push(q); });
    });
    return out;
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
    whoosh: function () {
      tone(260, 0, 0.36, 'sawtooth', 0.05, 720);
      tone(520, 0.08, 0.3, 'sine', 0.05, 1040);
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
     OPTIONAL MIC — "Say it!" (Web Speech API, nothing is stored)
     Multi-word phrases are matched BEFORE single words:
     "milky way", "shooting star", "space suit", "black hole" first,
     then "rocket", "moon", "mars", "saturn", "jupiter", "sun", "star".
     ============================================================ */
  var mic = { rec: null, active: false, timer: null };

  function getSpeechRecognition() {
    try { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
    catch (e) { return null; }
  }
  function normalizeSpeech(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function numberish(phrase) {
    var out = [];
    var tokens = phrase.split(' ').filter(Boolean);
    if (tokens.length && tokens.every(function (t) { return WORD_NUMBERS[t]; })) {
      out.push(tokens.map(function (t) { return WORD_NUMBERS[t]; }).join(''));
    }
    var replaced = tokens.map(function (t) {
      if (/^\d+$/.test(t) && NUMBER_WORDS[t]) return NUMBER_WORDS[t];
      return t;
    }).join(' ');
    if (replaced !== phrase) out.push(replaced);
    return out;
  }
  /* Build {multi:[], single:[]} listening variants for one question. */
  function sayVariants(q) {
    var multi = [], single = [];
    function addMulti(v) { if (v && multi.indexOf(v) === -1) multi.push(v); }
    function addSingle(v) { if (v && single.indexOf(v) === -1) single.push(v); }
    var bases = [];
    [q.sayWord, q.answer].forEach(function (x) {
      var n = normalizeSpeech(x);
      if (n && bases.indexOf(n) === -1) bases.push(n);
    });
    bases.forEach(function (b) {
      var alts = [b].concat(numberish(b));
      alts.forEach(function (v) {
        if (v.indexOf(' ') !== -1) addMulti(v); else addSingle(v);
      });
      if (b.indexOf(' ') === -1 && b.length > 2) {
        addSingle(b + 's');
        if (/(s|x|z|ch|sh)$/.test(b)) addSingle(b + 'es');
      }
    });
    /* longest multi-word phrase first */
    multi.sort(function (a, b) { return b.length - a.length; });
    return { multi: multi, single: single };
  }
  function transcriptMatches(q, transcripts) {
    if (!q) return false;
    var list = Array.isArray(transcripts) ? transcripts : [transcripts];
    var v = sayVariants(q);
    for (var n = 0; n < list.length; n++) {
      var t = normalizeSpeech(list[n]);
      if (!t) continue;
      var tokens = t.split(' ');
      var flat = t.replace(/ /g, '');
      var padded = ' ' + t + ' ';
      var i, w;
      /* Pass 1: multi-word phrases ("milky way", "shooting star", "space suit", "black hole") */
      for (i = 0; i < v.multi.length; i++) {
        w = v.multi[i];
        if (padded.indexOf(' ' + w + ' ') !== -1) return true;
        if (w.length >= 6 && flat.indexOf(w.replace(/ /g, '')) !== -1) return true;
      }
      /* Pass 2: single words ("rocket", "moon", "mars", "saturn", "jupiter", "sun", "star") */
      for (i = 0; i < v.single.length; i++) {
        w = v.single[i];
        if (tokens.indexOf(w) !== -1) return true;
        if (w.length >= 4 && flat === w) return true;
      }
    }
    return false;
  }
  /* Pack-wide lookup used by QA and future worlds: match a transcript to a
     question's sayWord, multi-word phrases first. Returns {id, sayWord, phrase} | null. */
  function matchSayWord(transcript) {
    var t = normalizeSpeech(transcript);
    if (!t) return null;
    var padded = ' ' + t + ' ';
    var tokens = t.split(' ');
    var flat = t.replace(/ /g, '');
    var multi = [], single = [];
    allQuestions().forEach(function (q) {
      var sw = normalizeSpeech(q.sayWord);
      if (!sw) return;
      var entry = { id: q.id, sayWord: q.sayWord, phrase: sw };
      if (sw.indexOf(' ') !== -1) { multi.push(entry); }
      else {
        single.push(entry);
        if (sw.length > 2) {
          single.push({ id: q.id, sayWord: q.sayWord, phrase: sw + 's' });
          if (/(s|x|z|ch|sh)$/.test(sw)) single.push({ id: q.id, sayWord: q.sayWord, phrase: sw + 'es' });
        }
      }
    });
    multi.sort(function (a, b) { return b.phrase.length - a.phrase.length; });
    var i, e;
    for (i = 0; i < multi.length; i++) {
      e = multi[i];
      if (padded.indexOf(' ' + e.phrase + ' ') !== -1) return { id: e.id, sayWord: e.sayWord, phrase: e.phrase };
      if (e.phrase.length >= 6 && flat.indexOf(e.phrase.replace(/ /g, '')) !== -1) return { id: e.id, sayWord: e.sayWord, phrase: e.phrase };
    }
    for (i = 0; i < single.length; i++) {
      e = single[i];
      if (tokens.indexOf(e.phrase) !== -1) return { id: e.id, sayWord: e.sayWord, phrase: e.phrase };
      if (e.phrase.length >= 4 && flat === e.phrase) return { id: e.id, sayWord: e.sayWord, phrase: e.phrase };
    }
    return null;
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
    var lbl = $('micLabel');
    if (lbl) lbl.textContent = listening ? 'Listening…' : 'Say it!';
    btn.setAttribute('aria-label', listening ? 'Listening. Tap to stop.' : 'Say it! Optional microphone');
  }
  function stopMic(silent) {
    clearTimeout(mic.timer); mic.timer = null;
    var rec = mic.rec;
    mic.rec = null; mic.active = false;
    if (rec) {
      try { rec.onresult = null; rec.onerror = null; rec.onend = null; } catch (e) {}
      try { if (rec.abort) rec.abort(); else if (rec.stop) rec.stop(); } catch (e) {}
    }
    setMicButton(false);
    if (!silent) setMicNote('', '');
  }
  function findChoiceBtn(val) {
    var list = document.querySelectorAll('#choices .choice');
    for (var i = 0; i < list.length; i++) {
      if (list[i].getAttribute('data-value') === String(val)) return list[i];
    }
    return null;
  }
  function onMicClick() {
    if (state.phase !== 'race') return;
    var q = state.race[state.index];
    if (!q || state.locked) return;
    if (mic.active) { stopMic(false); return; }
    var say = q.sayWord || q.answer;
    var SR = getSpeechRecognition();
    if (!SR) {
      playFx('boop');
      setMicNote('The microphone is not available in this browser. Tap an answer below, or say it out loud: “' + say + '”!', 'soft');
      return;
    }
    cancelSpeech();
    var rec;
    try { rec = new SR(); }
    catch (e) {
      playFx('boop');
      setMicNote('The microphone could not start here. Tap an answer below, or say it out loud: “' + say + '”!', 'soft');
      return;
    }
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 3;
    mic.rec = rec; mic.active = true;
    setMicButton(true);
    setMicNote('Listening… say “' + say + '”!', 'listen');
    rec.onresult = function (ev) {
      var alts = [];
      try {
        var res = ev.results[ev.results.length - 1];
        for (var i = 0; i < res.length; i++) alts.push(res[i].transcript || '');
      } catch (e) {}
      stopMic(true);
      if (state.locked) return;
      if (transcriptMatches(q, alts)) {
        var heard = (alts[0] || '').trim() || say;
        setMicNote('Yay! You said “' + heard + '”! ⭐', 'good');
        burstConfetti(18, 2200);
        var btn = findChoiceBtn(q.answer);
        if (btn) handleCorrect(btn);
        else playFx('chime');
      } else {
        playFx('boop');
        setMicNote('I heard “' + ((alts[0] || '').trim() || '…') + '”. Try saying “' + say + '”, or tap an answer below!', 'soft');
      }
    };
    rec.onerror = function (ev) {
      var code = (ev && ev.error) ? ev.error : '';
      stopMic(true);
      try { playFx('boop'); } catch (e) {}
      if (code === 'no-speech' || code === 'aborted') {
        setMicNote('I did not hear anything. Tap the 🎤 and say “' + say + '”!', 'soft');
      } else if (code === 'not-allowed' || code === 'service-not-allowed') {
        setMicNote('The microphone is off. Ask a grown-up to allow it, or just say “' + say + '” out loud!', 'soft');
      } else if (code === 'network') {
        setMicNote('The microphone needs the internet here. Tap an answer below, or say “' + say + '” out loud!', 'soft');
      } else {
        setMicNote('Oops! I could not hear that. Tap the 🎤 to try again, or tap an answer below!', 'soft');
      }
    };
    rec.onend = function () {
      if (mic.active) {
        stopMic(true);
        if (state.phase === 'race' && !state.locked) {
          setMicNote('Tap the 🎤 to try again, or tap an answer below!', 'soft');
        }
      }
    };
    try {
      rec.start();
      clearTimeout(mic.timer);
      mic.timer = setTimeout(function () {
        if (!mic.active) return;
        stopMic(true);
        if (state.phase === 'race' && !state.locked) {
          setMicNote('Tap the 🎤 to try again, or tap an answer below!', 'soft');
        }
      }, 9000);
    } catch (e) {
      stopMic(true);
      setMicNote('The microphone is busy. Try again in a second, or tap an answer below!', 'soft');
    }
  }

  /* ============================================================
     STEP 1 · PICK BUDDY & AGE BAND
     ============================================================ */
  function updateStartButton() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var lv = state.levelId ? getLevel(state.levelId) : null;
    var sub = $('startSub');
    var btn = $('startBtn');
    if (!sub || !btn) return;
    if (!state.data) {
      if (state.dataError) sub.textContent = 'Questions are not ready yet — please refresh';
      return;
    }
    if (b && lv) {
      var n = raceLengthFor(lv);
      sub.textContent = b.name + ' · ' + lv.label + ' · ' + n + ' questions';
      btn.classList.add('is-ready');
    } else if (b) {
      sub.textContent = b.name + ' is ready — pick an age band!';
      btn.classList.remove('is-ready');
    } else if (lv) {
      sub.textContent = lv.label + ' · ' + raceLengthFor(lv) + ' questions — pick a buddy!';
      btn.classList.remove('is-ready');
    } else {
      sub.textContent = 'Pick a buddy and an age band first';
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
      text = b.name + ' is ready for ' + lv.label + '! Tap Start Launch!';
    } else if (b) {
      text = b.name + ' is ready to launch! Now pick an age band.';
    } else if (lv && mode !== 'init') {
      text = lv.label + ' — great choice! Now pick a buddy.';
    } else {
      text = 'Hi friend! Pick a buddy and an age band, then tap Start Launch!';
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
    var rocketImg = $('rocketBuddyImg');
    if (rocketImg) {
      rocketImg.setAttribute('href', b.img);
      try { rocketImg.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', b.img); } catch (e) {}
    }
    var celebImg = $('celebBuddyImg');
    if (celebImg) { celebImg.src = b.img; celebImg.alt = b.name + ' waving'; }
    var celebName = $('celebBuddyName');
    if (celebName) celebName.textContent = b.name;
    updateStartButton();
    if (state.phase === 'pick' && !opts.silent) updatePickSay('action');
    if (!opts.silent) {
      playFx('tick');
      readAloud("Hi! I'm " + b.name + "! Let's blast off!", null);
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
    var classes = ['level-baby', 'level-kids', 'level-junior', 'level-explorer'];
    var icons = ['2–4', '4–6', '6–8', '8–12'];
    state.data.levels.forEach(function (lv, idx) {
      if (grid.querySelector('.level-card[data-level="' + lv.id + '"]')) return;
      var btn = el('button', 'level-card ' + classes[idx % classes.length]);
      btn.type = 'button';
      btn.setAttribute('data-level', lv.id);
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', (lv.label || lv.id) + (lv.blurb ? ': ' + lv.blurb : ''));
      var icon = el('span', 'level-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.appendChild(el('span', 'level-letter', lv.icon || icons[idx % icons.length]));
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
    var icons = ['2–4', '4–6', '6–8', '8–12'];
    state.data.levels.forEach(function (lv, idx) {
      var btn = document.querySelector('.level-card[data-level="' + lv.id + '"]');
      if (!btn) return;
      var label = btn.querySelector('.level-label');
      var blurb = btn.querySelector('.level-blurb');
      var letter = btn.querySelector('.level-letter');
      if (label && lv.label) label.textContent = lv.label;
      if (blurb && typeof lv.blurb === 'string') blurb.textContent = lv.blurb;
      if (letter) letter.textContent = lv.icon || icons[idx % icons.length];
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
      setSay($('pickSay'), 'Pick a buddy first! Tap one of the 9 friends.');
      flash($('buddyGrid'));
      return;
    }
    if (!state.levelId || !getLevel(state.levelId)) {
      setSay($('pickSay'), 'Pick an age band first! Tap one of the 4 cards.');
      flash($('levelGrid'));
      return;
    }
    startRace();
  }

  /* ============================================================
     STEP 2 · ROCKET LAUNCH TRACK
     ============================================================ */
  function clearTimers() {
    if (state.timer) { clearTimeout(state.timer); state.timer = null; }
    if (state.zoomTimer) { clearTimeout(state.zoomTimer); state.zoomTimer = null; }
  }
  function trackPoint(t) {
    t = Math.max(0, Math.min(1, Number(t) || 0));
    var x = TRACK.x0 + (TRACK.x1 - TRACK.x0) * t;
    var y = TRACK.y0 + (TRACK.y1 - TRACK.y0) * (0.55 * t + 0.45 * t * t);
    return { x: x, y: y };
  }
  function stopAt(p) {
    var total = state.total || 1;
    return trackPoint(total ? (p / total) : 0);
  }
  function buildTrack(n) {
    var wrap = $('trackCheckpoints');
    var track = $('raceTrack');
    wrap.innerHTML = '';
    state.cpEls = [];
    /* 5 → numbered badges, 10 → compact dots, 15 → slim ticks (zero overlap on 390px) */
    var mode = n > 10 ? 'tick' : (n > 5 ? 'dot' : 'badge');
    if (track) track.setAttribute('data-len', String(n));
    for (var i = 0; i < n; i++) {
      var pt = trackPoint((i + 1) / n);
      var cp = el('span', 'checkpoint' + (mode === 'badge' ? '' : ' is-' + mode));
      cp.style.left = pt.x.toFixed(2) + '%';
      cp.style.bottom = pt.y.toFixed(2) + '%';
      cp.setAttribute('data-cp', String(i + 1));
      var badge = el('span', 'cp-badge');
      badge.appendChild(el('span', 'cp-num', String(i + 1)));
      badge.appendChild(svgUse('ic-check', 'cp-check', '0 0 24 24'));
      cp.appendChild(badge);
      wrap.appendChild(cp);
      state.cpEls.push(cp);
    }
  }
  function renderScore() {
    var score = $('score');
    score.innerHTML = '<span class="score-star" aria-hidden="true">\u2605</span> ' + state.stars + ' / ' + state.total;
    score.classList.remove('bump');
    void score.offsetWidth;
    score.classList.add('bump');
  }
  function setRocketPosition(p, animateZoom) {
    var rocket = $('raceRocket');
    var track = $('raceTrack');
    var pt = stopAt(p);
    rocket.style.left = pt.x.toFixed(2) + '%';
    rocket.style.bottom = pt.y.toFixed(2) + '%';
    rocket.setAttribute('data-progress', String(p));
    track.setAttribute('data-progress', String(p));
    track.setAttribute('aria-label', 'Launch track: ' + p + ' of ' + state.total + ' checkpoints');
    if (animateZoom) {
      rocket.classList.remove('is-zooming');
      void rocket.offsetWidth;
      rocket.classList.add('is-zooming');
      clearTimeout(state.zoomTimer);
      state.zoomTimer = setTimeout(function () { rocket.classList.remove('is-zooming'); }, 900);
    }
  }
  function resetRocket() {
    var rocket = $('raceRocket');
    rocket.classList.add('no-anim');
    setRocketPosition(0, false);
    void rocket.offsetWidth;
    rocket.classList.remove('no-anim');
  }
  function startRace() {
    var level = getLevel(state.levelId);
    if (!level) return;
    stopMic(true);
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
    resetRocket();
    $('levelPill').textContent = level.label;
    var sub = $('raceSub');
    if (sub) sub.textContent = n + ' Questions \u00B7 No timers \u00B7 Take your time!';
    $('hintBox').hidden = true;
    $('hintBox').classList.remove('bump');
    setMicNote('', '');
    renderScore();
    $('pick').hidden = true;
    $('race').hidden = false;
    renderQuestion(true);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
  function promptSize(prompt) {
    var n = String(prompt || '').replace(/\s+/g, ' ').trim().length;
    if (n <= 16) return ' is-big';
    if (n <= 32) return ' is-mid';
    return ' is-long';
  }
  function renderQuestion(isFirst) {
    var q = state.race[state.index];
    if (!q) return;
    stopMic(true);
    state.locked = false;
    $('choices').classList.remove('is-locked');
    $('hintBox').hidden = true;
    $('hintBox').classList.remove('bump');
    setMicNote('', '');
    $('qCount').textContent = 'Question ' + (state.index + 1) + ' of ' + state.total;
    var prompt = $('qPrompt');
    prompt.textContent = q.prompt;
    prompt.className = 'q-prompt' + promptSize(q.prompt);
    renderVisual(q);
    renderChoices(q);
    if (isFirst) setSay($('raceSay'), 'Ready? Tap the right answer to fuel your rocket!');
    else setSay($('raceSay'), 'Question ' + (state.index + 1) + ' — you can do it!');
    $('srStatus').textContent = 'Question ' + (state.index + 1) + ' of ' + state.total + ': ' + q.prompt;
    readAloud(q.speech, q.audio);
  }
  function emojiCount(s) {
    var n = 0;
    var str = String(s || '');
    for (var i = 0; i < str.length; i++) {
      var cp = str.codePointAt(i);
      if (cp > 0xFFFF) i += 1;
      if (cp === 0xFE0F || cp === 0x20) continue;
      if ((cp >= 0x1F000 && cp <= 0x1FAFF) || (cp >= 0x2600 && cp <= 0x27BF)) n += 1;
    }
    return n;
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
    if (v.type === 'stars' && Number(v.count) > 0) {
      var n = Math.min(12, Math.floor(Number(v.count)));
      box.hidden = false;
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', n + ' stars');
      for (var i = 0; i < n; i++) {
        var tile = el('span', 'q-star');
        tile.style.animationDelay = (0.05 + i * 0.07).toFixed(2) + 's';
        tile.appendChild(svgUse('ic-star', null, '0 0 48 48'));
        box.appendChild(tile);
      }
      return;
    }
    if (v.type === 'emoji' && typeof v.value === 'string' && v.value) {
      var c = emojiCount(v.value);
      box.hidden = false;
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', (c > 1 ? c + ' pictures' : 'Picture'));
      box.appendChild(el('span', 'q-emoji', v.value));
      return;
    }
    box.hidden = true;
    box.removeAttribute('role');
    box.removeAttribute('aria-label');
  }
  function choiceSize(s) {
    var n = String(s).length;
    if (n <= 1) return 1;
    if (n <= 3) return 2;
    if (n <= 5) return 3;
    if (n <= 7) return 4;
    return 5;
  }
  function renderChoices(q) {
    var wrap = $('choices');
    wrap.innerHTML = '';
    var longest = 0;
    q.choices.forEach(function (val) { longest = Math.max(longest, String(val).length); });
    wrap.className = 'choices' + (longest > 16 ? ' is-long' : '');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Answer choices for ' + q.prompt);
    q.choices.forEach(function (val) {
      var text = String(val);
      var btn = el('button', 'choice ch-' + choiceSize(text));
      btn.type = 'button';
      btn.setAttribute('data-value', text);
      btn.setAttribute('aria-label', 'Answer ' + text);
      btn.appendChild(el('span', 'choice-text', text));
      var mark = el('span', 'choice-mark');
      mark.setAttribute('aria-hidden', 'true');
      mark.appendChild(svgUse('ic-check', null, '0 0 24 24'));
      btn.appendChild(mark);
      btn.addEventListener('click', function () { onChoice(text, btn); });
      wrap.appendChild(btn);
    });
  }
  function onChoice(val, btn) {
    if (state.locked || state.phase !== 'race') return;
    var q = state.race[state.index];
    if (!q) return;
    if (String(val) === String(q.answer)) handleCorrect(btn);
    else handleTryAgain(btn);
  }
  function handleCorrect(btn) {
    state.locked = true;
    stopMic(true);
    var wrap = $('choices');
    wrap.classList.add('is-locked');
    Array.prototype.forEach.call(wrap.querySelectorAll('.choice'), function (b) {
      b.disabled = true;
      b.classList.remove('is-try');
    });
    if (btn) btn.classList.add('is-correct');
    state.stars += 1;
    if (state.stars >= state.total) {
      state.cpEls.forEach(function (c) { c.classList.add('is-passed'); });
    } else {
      var cp = state.cpEls[state.stars - 1];
      if (cp) cp.classList.add('is-passed');
    }
    renderScore();
    setRocketPosition(state.stars, true);
    playFx('whoosh');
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
    stopMic(true);
    openCelebration();
  }

  /* ============================================================
     STEP 3 · SPACE EXPLORER! CELEBRATION MODAL
     ============================================================ */
  var lastFocus = null;
  function burstConfetti(count, clearMs) {
    var layer = $('confettiLayer');
    if (!layer) return;
    layer.innerHTML = '';
    if (prefersReduced()) return;
    var n = count || 46;
    for (var i = 0; i < n; i++) {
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
    state.confettiTimer = setTimeout(function () { layer.innerHTML = ''; }, clearMs || 4600);
  }
  function openCelebration() {
    var level = getLevel(state.levelId);
    var b = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var img = $('celebBuddyImg');
    img.src = b.img;
    img.alt = b.name + ' waving';
    $('celebBuddyName').textContent = b.name;
    $('celebStarsText').textContent = state.stars + ' / ' + state.total + ' stars';
    $('celebText').textContent = 'You blasted through all ' + state.total + ' questions!';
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
    burstConfetti(46, 4600);
    lastFocus = document.activeElement;
    $('celebration').hidden = false;
    document.body.classList.add('modal-open');
    playFx('fanfare');
    readAloud('Five, four, three, two, one. Blast off! You are a Space Explorer!', null);
    setTimeout(function () { try { $('playAgainBtn').focus(); } catch (e) {} }, 60);
  }
  function updateWorkbookCard(level) {
    var card = $('workbookCard');
    if (!card || !level) return;
    var wb = WORKBOOKS[level.id] || WORKBOOKS.kids_4_6;
    card.setAttribute('href', wb.href);
    card.setAttribute('data-level', level.id);
    card.setAttribute('aria-label', 'Recommended workbook for ' + level.label + ': ' + wb.title + '. ' + wb.status + '. Explore English books.');
    if ($('workbookLevel')) $('workbookLevel').textContent = level.label;
    if ($('workbookTitle')) $('workbookTitle').textContent = wb.title;
    if ($('workbookSub')) $('workbookSub').textContent = wb.sub;
    if ($('workbookStatus')) $('workbookStatus').textContent = wb.status;
  }
  function closeCelebration() {
    $('celebration').hidden = true;
    document.body.classList.remove('modal-open');
    var layer = $('confettiLayer');
    if (layer) layer.innerHTML = '';
    clearTimeout(state.confettiTimer);
    state.confettiTimer = null;
    cancelSpeech();
    stopClip();
  }
  function onPlayAgain() {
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
    stopMic(true);
    clearTimers();
    cancelSpeech();
    stopClip();
    state.phase = 'pick';
    state.locked = false;
    $('race').hidden = true;
    $('pick').hidden = false;
    updateStartButton();
    setSay($('pickSay'), 'Pick a new age band, then tap Start Launch!');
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
        try { console.warn('[SpaceRace] Could not load questions.json:', err && err.message); } catch (e) {}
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
    $('muteBtn').addEventListener('click', onMuteToggle);
    $('changeLevelBtn').addEventListener('click', onChangeLevel);
    $('playAgainBtn').addEventListener('click', onPlayAgain);
    $('nextLevelBtn').addEventListener('click', onNextLevel);
    if ($('micBtn')) $('micBtn').addEventListener('click', onMicClick);
    $('hearBtn').addEventListener('click', function () {
      if (state.phase !== 'race' || !state.race[state.index]) return;
      if (state.muted) { playFx('tick'); return; }
      stopMic(true);
      var q = state.race[state.index];
      readAloud(q.speech, q.audio);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelSpeech(); stopClip(); stopMic(true); }
    });

    /* deep links: ?buddy=raramong  (and optional &level=kids_4_6 &len=5|10|15) */
    var params = null;
    try { params = new URLSearchParams(window.location.search || ''); } catch (e) {}
    var qBuddy = params ? (params.get('buddy') || '').toLowerCase() : '';
    var qLevel = params ? (params.get('level') || '').toLowerCase() : '';
    var qLen = params ? Number(params.get('len')) : NaN;
    if (RACE_LENGTHS.indexOf(qLen) !== -1) { state.raceLength = qLen; state.lengthChosen = true; }
    syncLengthButtons();
    updateStartButton();
    if (qBuddy && BUDDIES[qBuddy]) selectBuddy(qBuddy, { silent: true });
    if (state.buddy) updatePickSay('init');
    loadData(qLevel || null);
  }

  /* small read-only API for QA tools and future worlds */
  window.SpaceRaceEngine = {
    version: '1.0',
    getState: function () {
      return {
        phase: state.phase, buddy: state.buddy, levelId: state.levelId,
        index: state.index, stars: state.stars, raceLength: state.raceLength,
        total: state.total, muted: state.muted, micActive: mic.active, locked: state.locked
      };
    },
    getLevels: function () {
      return state.levels.map(function (lv) { return { id: lv.id, label: lv.label, icon: lv.icon, count: lv.questions.length }; });
    },
    getCurrentQuestion: function () {
      var q = state.race[state.index];
      if (!q) return null;
      return {
        id: q.id, prompt: q.prompt, speech: q.speech, choices: q.choices.slice(),
        answer: q.answer, hint: q.hint, sayWord: q.sayWord, visual: q.visual || null
      };
    },
    getWorkbook: function (levelId) {
      var wb = WORKBOOKS[levelId];
      return wb ? { title: wb.title, sub: wb.sub, href: wb.href, status: wb.status } : null;
    },
    hasSpeechRecognition: function () { return !!getSpeechRecognition(); },
    transcriptMatches: transcriptMatches,
    matchSayWord: matchSayWord
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
