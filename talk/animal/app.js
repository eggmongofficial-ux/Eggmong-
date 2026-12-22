/* ============================================================
   EGGMONG · Animal World — Safari Park engine
   ------------------------------------------------------------
   Static prototype: inline SVG animals + local buddy images
   (../../img/char-*.jpg) + Web Audio sound effects +
   window.speechSynthesis read-aloud + optional "Say it!" mic
   (window.SpeechRecognition || window.webkitSpeechRecognition).

   - 8 cute safari animals to discover (X / 8 found!)
   - 4-round "Safari Sound & Find" quiz -> "Safari Explorer!" modal
   - No backend, no accounts, no storage of any child data.
     Speech is matched in the browser only — zero voice storage.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 9 EGGMONG buddies (local images only) ---------- */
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

  /* ---------- 8 cute safari animals ---------- */
  var ANIMAL_ORDER = ['lion', 'elephant', 'giraffe', 'monkey', 'zebra', 'hippo', 'parrot', 'panda'];
  var ANIMALS = {
    lion: {
      name: 'Lion', art: '#art-lion',
      intro: "Roar! I'm the Lion!",
      soundWord: 'Roar!',
      fact: 'The Lion has a big fluffy mane and a mighty roar!',
      fx: 'roar', bg: '#FFF1C2',
      phrases: ['lion', 'lions', 'lyon', 'li on']
    },
    elephant: {
      name: 'Elephant', art: '#art-elephant',
      intro: "Hello! I'm the Elephant!",
      soundWord: 'Big ears & long trunk!',
      fact: 'The Elephant has big floppy ears and a super long trunk!',
      fx: 'trumpet', bg: '#DCE7FF',
      phrases: ['elephant', 'elephants', 'elefant', 'eli fant', 'ellie phant', 'elepant']
    },
    giraffe: {
      name: 'Giraffe', art: '#art-giraffe',
      intro: "Hi! I'm the Giraffe!",
      soundWord: 'Super tall neck!',
      fact: 'The Giraffe has a super tall neck to reach the highest leaves!',
      fx: 'breeze', bg: '#FFF3C4',
      phrases: ['giraffe', 'giraffes', 'giraf', 'geraff', 'jurraf', 'gi raff']
    },
    monkey: {
      name: 'Monkey', art: '#art-monkey',
      intro: "Ooh ooh! I'm the Monkey!",
      soundWord: 'Loves bananas!',
      fact: 'The Monkey loves bananas and swinging in tall trees!',
      fx: 'chirp', bg: '#FFE6CC',
      phrases: ['monkey', 'monkeys', 'munkee', 'monky', 'monk key']
    },
    zebra: {
      name: 'Zebra', art: '#art-zebra',
      intro: "Neigh! I'm the Zebra!",
      soundWord: 'Black and white stripes!',
      fact: 'The Zebra has black and white stripes all over its body!',
      fx: 'trot', bg: '#E8EEFB',
      phrases: ['zebra', 'zebras', 'zeebra', 'zeb ra', 'zebrah']
    },
    hippo: {
      name: 'Hippo', art: '#art-hippo',
      intro: "Splash! I'm the Hippo!",
      soundWord: 'Loves splashing!',
      fact: 'The Hippo loves splashing in cool, blue water!',
      fx: 'splash', bg: '#D6F2FF',
      phrases: ['hippo', 'hippos', 'hipo', 'hip oh', 'hippopotamus']
    },
    parrot: {
      name: 'Parrot', art: '#art-parrot',
      intro: "Squawk! I'm the Parrot!",
      soundWord: 'Colorful talking bird!',
      fact: 'The Parrot is a colorful bird that can copy your words!',
      fx: 'squawk', bg: '#FFE0EF',
      phrases: ['parrot', 'parrots', 'parot', 'parit', 'perrot', 'par rot']
    },
    panda: {
      name: 'Panda', art: '#art-panda',
      intro: "Hello! I'm the Panda!",
      soundWord: 'Munch, munch... yawn!',
      fact: 'The Panda eats yummy bamboo all day long!',
      fx: 'yawn', bg: '#DFF6E7',
      phrases: ['panda', 'pandas', 'panada', 'pander', 'pan da']
    }
  };
  var TOTAL_ANIMALS = ANIMAL_ORDER.length;

  /* ---------- 4-round Safari Sound & Find quiz (8 questions in 2 rotating sets) ---------- */
  var QUIZ_POOL = [
    { id: 'q-elephant', animal: 'elephant', prompt: 'Which animal has a super long trunk?',
      hint: 'Good try! Look for big floppy ears and a super long nose. Tap again!',
      choices: ['elephant', 'lion', 'panda'] },
    { id: 'q-zebra', animal: 'zebra', prompt: 'Which animal has black and white stripes?',
      hint: 'Good try! Look for black and white stripes all over its body. Tap again!',
      choices: ['zebra', 'hippo', 'giraffe'] },
    { id: 'q-monkey', animal: 'monkey', prompt: 'Which animal loves bananas?',
      hint: 'Good try! Look for the playful friend swinging in the trees with a banana. Tap again!',
      choices: ['monkey', 'parrot', 'zebra'] },
    { id: 'q-panda', animal: 'panda', prompt: 'Which animal eats bamboo?',
      hint: 'Good try! Look for the black and white friend holding green bamboo. Tap again!',
      choices: ['panda', 'elephant', 'giraffe'] },
    { id: 'q-lion', animal: 'lion', prompt: 'Which animal has a big fluffy mane?',
      hint: 'Good try! Look for the golden friend with a big fluffy mane. Tap again!',
      choices: ['lion', 'zebra', 'hippo'] },
    { id: 'q-giraffe', animal: 'giraffe', prompt: 'Which animal has a super tall neck?',
      hint: 'Good try! Look for the tallest friend reaching the highest leaves. Tap again!',
      choices: ['giraffe', 'monkey', 'parrot'] },
    { id: 'q-hippo', animal: 'hippo', prompt: 'Which animal loves splashing in water?',
      hint: 'Good try! Look for the big purple friend smiling in the water. Tap again!',
      choices: ['hippo', 'panda', 'lion'] },
    { id: 'q-parrot', animal: 'parrot', prompt: 'Which animal is a colorful talking bird?',
      hint: 'Good try! Look for the colorful bird with a bright beak. Tap again!',
      choices: ['parrot', 'elephant', 'monkey'] }
  ];
  var QUIZ_LENGTH = 4;

  var SPEECH_RATE = 0.92;
  var CONFETTI_COLORS = ['#FFC93C', '#2E9E5B', '#FF7A3D', '#8FB8FF', '#FF9DB5', '#B58CFF', '#FFE45C', '#37C9A8'];
  var SAY_GUIDE = '🎤 Listening... say an animal name! (e.g. "Lion", "Elephant", "Roar!")';
  var QUIZ_GUIDE = '🎤 Listening... say the animal you think is right! (e.g. "Elephant")';

  /* ---------- state ---------- */
  var state = {
    phase: 'pick',            /* pick | park | quiz | celebrate */
    buddy: null,
    found: {},
    foundCount: 0,
    allFoundCheered: false,
    lastAnimal: null,
    spotlight: null,
    muted: false,
    micActive: false,
    lastFx: null,
    fxCount: 0,
    quizSet: 0,
    quiz: { order: [], round: 0, correct: 0, locked: false, done: false, current: null, token: 0 },
    confettiTimer: null
  };

  /* ---------- tiny DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function qsa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function prefersReduced() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }
  function flash(node) {
    if (!node) return;
    node.classList.remove('attention');
    void node.offsetWidth;
    node.classList.add('attention');
    setTimeout(function () { node.classList.remove('attention'); }, 1900);
  }
  function setSay(target, text) {
    if (!target) return;
    target.textContent = text;
    target.classList.remove('pop');
    void target.offsetWidth;
    target.classList.add('pop');
  }
  function setCheer(target, text) {
    if (!target) return;
    if (!text) { target.hidden = true; target.textContent = ''; return; }
    target.hidden = false;
    target.textContent = text;
  }
  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /* ============================================================
     AUDIO — playful Web Audio effects + speech synthesis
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
  function noiseFx(start, dur, gain, filterType, freq, q) {
    var c = getAudioCtx();
    if (!c) return;
    try {
      var len = Math.max(1, Math.floor(c.sampleRate * dur));
      var buf = c.createBuffer(1, len, c.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      var src = c.createBufferSource();
      src.buffer = buf;
      var f = c.createBiquadFilter();
      f.type = filterType || 'lowpass';
      var t0 = c.currentTime + (start || 0);
      f.frequency.setValueAtTime(freq || 600, t0);
      if (q && f.Q) f.Q.value = q;
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.05, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(c.destination);
      src.start(t0); src.stop(t0 + dur + 0.04);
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
    cheer: function () {
      noiseFx(0, 0.06, 0.05, 'highpass', 2200);
      tone(1046.5, 0.08, 0.14, 'triangle', 0.1);
      tone(1568, 0.22, 0.3, 'triangle', 0.1);
    },
    fanfare: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        tone(f, i * 0.13, i === 4 ? 0.5 : 0.22, 'triangle', 0.12);
      });
      tone(1568, 0.62, 0.55, 'sine', 0.08);
    },
    /* gentle, playful safari animal voices */
    roar: function () {
      /* gentle lion roar */
      tone(165, 0, 0.42, 'sawtooth', 0.085, 82);
      tone(220, 0.06, 0.34, 'sawtooth', 0.04, 98);
      noiseFx(0.02, 0.36, 0.045, 'lowpass', 480);
      tone(140, 0.36, 0.18, 'sine', 0.05, 108);
    },
    trumpet: function () {
      /* elephant trumpet */
      tone(330, 0, 0.16, 'sawtooth', 0.07, 470);
      tone(470, 0.14, 0.2, 'sawtooth', 0.075, 620);
      tone(620, 0.32, 0.26, 'sawtooth', 0.07, 420);
      noiseFx(0.02, 0.5, 0.02, 'highpass', 1400);
    },
    breeze: function () {
      /* giraffe breeze in the tall leaves */
      noiseFx(0, 0.5, 0.035, 'bandpass', 520, 0.7);
      noiseFx(0.25, 0.55, 0.03, 'bandpass', 720, 0.7);
      tone(659, 0.2, 0.2, 'triangle', 0.055, 880);
      tone(784, 0.45, 0.28, 'triangle', 0.055, 988);
    },
    chirp: function () {
      /* monkey chirp, "ooh ooh ah ah" */
      tone(980, 0, 0.07, 'triangle', 0.085, 1350);
      tone(1200, 0.09, 0.07, 'triangle', 0.085, 900);
      tone(980, 0.2, 0.07, 'triangle', 0.085, 1350);
      tone(1200, 0.29, 0.09, 'triangle', 0.085, 880);
      tone(1046, 0.44, 0.12, 'triangle', 0.075, 1500);
    },
    trot: function () {
      /* zebra trotting hooves */
      [0, 0.16, 0.32, 0.48].forEach(function (t, i) {
        noiseFx(t, 0.05, 0.05, 'bandpass', i % 2 ? 1300 : 1000, 1.2);
        tone(i % 2 ? 210 : 250, t, 0.07, 'sine', 0.09, 130);
      });
      tone(1568, 0.64, 0.16, 'triangle', 0.05);
    },
    splash: function () {
      /* hippo splash */
      noiseFx(0, 0.3, 0.07, 'lowpass', 1400);
      noiseFx(0.08, 0.24, 0.04, 'highpass', 1800);
      tone(340, 0.05, 0.14, 'sine', 0.07, 150);
      tone(520, 0.26, 0.12, 'sine', 0.06, 700);
      tone(640, 0.4, 0.12, 'sine', 0.055, 860);
    },
    squawk: function () {
      /* parrot squawk */
      tone(760, 0, 0.1, 'sawtooth', 0.07, 1180);
      tone(1180, 0.1, 0.12, 'sawtooth', 0.07, 640);
      tone(840, 0.24, 0.12, 'sawtooth', 0.065, 1300);
      noiseFx(0, 0.34, 0.025, 'bandpass', 1600, 0.9);
    },
    yawn: function () {
      /* panda munches bamboo, then a cozy yawn */
      noiseFx(0, 0.07, 0.045, 'lowpass', 700);
      noiseFx(0.14, 0.07, 0.04, 'lowpass', 650);
      tone(310, 0.34, 0.34, 'sine', 0.075, 175);
      tone(240, 0.68, 0.42, 'sine', 0.07, 120);
      noiseFx(0.4, 0.5, 0.02, 'lowpass', 500);
    }
  };
  function playFx(name) {
    if (state.muted) return;
    try {
      if (AudioFX[name]) {
        AudioFX[name]();
        state.lastFx = name;
        state.fxCount += 1;
      }
    } catch (e) {}
  }
  function playAnimalFx(name) { playFx(name); }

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
  function animalSpeech(id) {
    var a = ANIMALS[id];
    return a ? (a.intro + ' ' + a.fact) : '';
  }

  /* ============================================================
     OPTIONAL MIC — "Say it!"
     Multi-word phrases are matched first ("hip oh", "zeb ra"),
     then single names. "roar" spotlights the Lion; "animal"/
     "animals" spotlights the next undiscovered animal (or Lion).
     Nothing is recorded, stored or sent.
     ============================================================ */
  var mic = { rec: null, timer: null };
  var micBtns = [];

  function getSpeechRecognition() {
    try { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
    catch (e) { return null; }
  }
  function normalizeSpeech(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function hasPhrase(padded, phrase) { return padded.indexOf(' ' + phrase + ' ') !== -1; }

  function nextUndiscovered() {
    for (var i = 0; i < ANIMAL_ORDER.length; i++) {
      if (!state.found[ANIMAL_ORDER[i]]) return ANIMAL_ORDER[i];
    }
    return ANIMAL_ORDER[0];
  }
  /* Returns { id, phrase } or null. Longest (multi-word) phrase wins. */
  function matchAnimalSay(transcript) {
    var text = normalizeSpeech(transcript);
    if (!text) return null;
    var padded = ' ' + text + ' ';
    var best = null;
    ANIMAL_ORDER.forEach(function (id) {
      var a = ANIMALS[id];
      a.phrases.forEach(function (ph) {
        if (hasPhrase(padded, ph) && (!best || ph.length > best.phrase.length)) {
          best = { id: id, phrase: ph };
        }
      });
    });
    if (best) return best;
    if (hasPhrase(padded, 'roar') || hasPhrase(padded, 'rawr')) return { id: 'lion', phrase: 'roar' };
    if (hasPhrase(padded, 'animal') || hasPhrase(padded, 'animals')) return { id: nextUndiscovered(), phrase: 'animal' };
    return null;
  }

  function activeMicContext() {
    if (state.phase === 'quiz') return 'quiz';
    if (state.spotlight) return 'spot';
    return 'park';
  }
  function noteFor(context) {
    if (context === 'spot') return $('spotMicNote');
    if (context === 'quiz') return $('quizMicNote');
    return $('micNote');
  }
  function setMicNote(text, tone, context) {
    context = context || activeMicContext();
    var el = noteFor(context);
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; el.className = 'mic-note'; return; }
    el.hidden = false;
    el.textContent = text;
    el.className = 'mic-note' + (tone ? ' is-' + tone : '');
  }
  function setMicButton(listening) {
    micBtns.forEach(function (o) {
      if (!o.btn) return;
      o.btn.classList.toggle('is-listening', !!listening);
      o.btn.setAttribute('aria-pressed', listening ? 'true' : 'false');
      o.btn.setAttribute('aria-label', listening ? 'Listening. Tap to stop.' : 'Say it! Say an animal name out loud');
      if (o.lbl) o.lbl.textContent = listening ? 'Listening…' : 'Say it!';
    });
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
    if (!silent) setMicNote('', '', activeMicContext());
  }

  function handleSayResult(alts, context) {
    var best = null, i;
    for (i = 0; i < alts.length; i++) {
      var m = matchAnimalSay(alts[i]);
      if (m && (!best || m.phrase.length > best.match.phrase.length)) {
        best = { match: m, heard: String(alts[i] || '').trim() };
      }
    }
    if (!best) {
      var clean = String(alts[0] || '').trim();
      playFx('boop');
      if (context === 'quiz') {
        setMicNote(clean
          ? 'I heard “' + clean + '”. Tap the animal you think is right!'
          : 'I did not catch that. Tap an animal on the screen!', 'soft', context);
      } else {
        setMicNote(clean
          ? 'I heard “' + clean + '”. Try saying “Lion”, “Elephant”, or “Panda”!'
          : 'I did not catch that. Tap 🎤 and say an animal name!', 'soft', context);
      }
      return;
    }
    var id = best.match.id;

    if (context === 'quiz') {
      var q = state.quiz;
      if (q.locked || q.done || !q.current) return;
      if (q.current.choices.indexOf(id) === -1) {
        playFx('boop');
        setMicNote('I heard “' + best.heard + '”! Look at the animals on the screen and say one of them.', 'soft', context);
        return;
      }
      var btn = document.querySelector('#quizChoices .choice[data-animal="' + id + '"]');
      if (!btn) return;
      var right = (id === q.current.animal);
      setMicNote('You said “' + best.heard + '”! ' + (right ? 'Yay!' : 'Let\'s see!'), right ? 'good' : 'listen', context);
      onQuizChoice(id, btn);
      return;
    }

    /* Park or spotlight: actually spotlight that animal, play its
       playful sound, and cheer with confetti! */
    var a = ANIMALS[id];
    var heard = best.heard || a.name;
    openSpotlight(id, { voice: true, confetti: true });
    setMicNote('You said “' + heard + '”! Yay! 🎉', 'good', 'spot');
    setCheer($('spotCheer'), a.soundWord + ' ' + a.name + ' is so happy you said its name!');
    setCheer($('cheerLine'), 'You said “' + heard + '”! ' + a.name + ' heard you!');
    var sr = $('srStatus');
    if (sr) sr.textContent = 'You said ' + a.name + '!';
  }

  function onMicClick() {
    if (state.micActive) { stopMic(false); return; }
    var context = activeMicContext();
    if (context === 'quiz') {
      var q = state.quiz;
      if (!q.current || q.locked || q.done) return;
    }
    var SR = getSpeechRecognition();
    if (!SR) {
      playFx('boop');
      setMicNote('The microphone is not available in this browser. Say an animal name out loud: “Lion”! Or tap an animal!', 'soft', context);
      return;
    }
    cancelSpeech();
    var rec;
    try { rec = new SR(); }
    catch (e) {
      playFx('boop');
      setMicNote('The microphone could not start here. Tap an animal to hear its name!', 'soft', context);
      return;
    }
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    mic.rec = rec;
    state.micActive = true;
    setMicButton(true);
    setMicNote(context === 'quiz' ? QUIZ_GUIDE : SAY_GUIDE, 'listen', context);
    rec.onresult = function (ev) {
      var alts = [];
      try {
        var res = ev.results[ev.results.length - 1];
        for (var i = 0; i < res.length; i++) alts.push(res[i].transcript || '');
      } catch (e) {}
      stopMic(true);
      handleSayResult(alts, context);
    };
    rec.onerror = function (ev) {
      var code = (ev && ev.error) ? ev.error : '';
      stopMic(true);
      try { playFx('boop'); } catch (e) {}
      if (code === 'no-speech' || code === 'aborted') {
        setMicNote('I did not hear anything. Tap 🎤 and say an animal name!', 'soft', context);
      } else if (code === 'not-allowed' || code === 'service-not-allowed') {
        setMicNote('The microphone is off. Ask a grown-up to allow it, or just tap the animals!', 'soft', context);
      } else if (code === 'network') {
        setMicNote('The microphone needs the internet here. You can still tap the animals!', 'soft', context);
      } else {
        setMicNote('Oops! I could not hear that. Tap 🎤 to try again, or tap an animal!', 'soft', context);
      }
    };
    rec.onend = function () {
      if (state.micActive) {
        stopMic(true);
        if (!state.muted) {
          setMicNote('I did not hear anything. Tap 🎤 and say an animal name!', 'soft', context);
        }
      }
    };
    try {
      rec.start();
      clearTimeout(mic.timer);
      mic.timer = setTimeout(function () {
        if (!state.micActive) return;
        stopMic(true);
        setMicNote('Tap 🎤 to try again, or tap an animal!', 'soft', context);
      }, 9000);
    } catch (e) {
      stopMic(true);
      setMicNote('The microphone is busy. Try again in a second!', 'soft', context);
    }
  }

  /* ============================================================
     STEP 1 · PICK BUDDY & SAFARI PARK
     ============================================================ */
  function updateStart() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var sub = $('startSub');
    var btn = $('startBtn');
    if (b) {
      sub.textContent = b.name + ' is ready for a safari!';
      btn.classList.add('is-ready');
    } else {
      sub.textContent = 'Pick a buddy first ☝️';
      btn.classList.remove('is-ready');
    }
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
    updateStart();
    setSay($('pickSay'), 'Hi! I am ' + BUDDIES[key].name + '! Tap Explore Safari Park!');
    if (!(opts && opts.silent)) playFx('plop');
  }
  function onStart() {
    if (!state.buddy) {
      playFx('boop');
      flash($('buddyGrid'));
      setSay($('pickSay'), 'Pick a buddy first! Tap a friend below, then let\'s go!');
      return;
    }
    enterPark();
  }
  function enterPark() {
    stopMic(true);
    cancelSpeech();
    state.phase = 'park';
    $('pick').hidden = true;
    $('park').hidden = false;
    $('quiz').hidden = true;
    var b = BUDDIES[state.buddy];
    var img = $('buddyImg');
    img.src = b.img; img.alt = b.name; img.width = b.w; img.height = b.h;
    $('buddyTag').textContent = b.name;
    setSay($('parkSay'), 'Welcome to Safari Park! ' + b.name + ' says: tap an animal to say hello!');
    readAloud('Welcome to Safari Park! Tap an animal to say hello!');
    window.scrollTo(0, 0);
  }
  function backToPick() {
    stopMic(true);
    cancelSpeech();
    closeSpotlight();
    state.phase = 'pick';
    $('park').hidden = true;
    $('quiz').hidden = true;
    $('pick').hidden = false;
    updateStart();
    setSay($('pickSay'), (state.buddy ? BUDDIES[state.buddy].name + ' is ready! ' : '') + 'Pick a buddy to explore Safari Park!');
    window.scrollTo(0, 0);
  }

  /* ============================================================
     STEP 2 · SAFARI PARK — discover 8 animals
     ============================================================ */
  function syncFound() {
    var label = state.foundCount + ' / ' + TOTAL_ANIMALS + ' found!';
    if ($('foundText')) $('foundText').textContent = label;
    if ($('spotFound')) $('spotFound').textContent = label;
    var pill = $('foundPill');
    if (pill) pill.classList.toggle('is-complete', state.foundCount >= TOTAL_ANIMALS);
    qsa('.animal').forEach(function (btn) {
      var id = btn.getAttribute('data-animal');
      var f = !!state.found[id];
      btn.classList.toggle('is-found', f);
      btn.setAttribute('aria-pressed', f ? 'true' : 'false');
    });
  }
  function markLit(id) {
    qsa('.animal').forEach(function (btn) {
      btn.classList.toggle('is-lit', btn.getAttribute('data-animal') === id);
    });
  }
  function openSpotlight(id, opts) {
    if (!ANIMALS[id]) return;
    opts = opts || {};
    if (state.micActive) stopMic(true);
    var a = ANIMALS[id];
    state.lastAnimal = id;
    state.spotlight = id;
    var isNew = !state.found[id];
    if (isNew) {
      state.found[id] = true;
      state.foundCount += 1;
    }
    syncFound();
    markLit(id);
    $('spotUse').setAttribute('href', a.art);
    $('spotName').textContent = a.name;
    $('spotSound').textContent = a.soundWord;
    $('spotFact').textContent = a.fact;
    $('spotArt').style.setProperty('--spot-bg', a.bg);
    $('spotFound').textContent = state.foundCount + ' / ' + TOTAL_ANIMALS + ' found!';
    setMicNote('', '', 'spot');
    setCheer($('spotCheer'), '');
    $('spotlight').hidden = false;
    document.body.classList.add('modal-open');
    playAnimalFx(a.fx);
    readAloud(animalSpeech(id));
    setSay($('parkSay'), a.intro + ' ' + (isNew ? 'New friend found!' : 'Nice to see you again!'));
    if (opts.confetti) popConfetti(isNew ? 56 : 28);
    if (state.allFoundCheered === false && state.foundCount >= TOTAL_ANIMALS) {
      state.allFoundCheered = true;
      $('quizBtn').classList.add('pulse');
      setCheer($('cheerLine'), 'You found all 8 animals! Tap Play Quiz! for Safari Sound & Find!');
    }
    setTimeout(function () {
      try { if (!$('spotlight').hidden) $('spotClose').focus({ preventScroll: true }); } catch (e) {}
    }, 60);
  }
  function closeSpotlight() {
    if ($('spotlight').hidden) return;
    if (state.micActive) stopMic(true);
    $('spotlight').hidden = true;
    document.body.classList.remove('modal-open');
    var last = state.spotlight;
    state.spotlight = null;
    markLit(null);
    setMicNote('', '', 'spot');
    setCheer($('spotCheer'), '');
    if (last) {
      var tile = document.querySelector('.animal[data-animal="' + last + '"]');
      if (tile) { try { tile.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
  function hearPark() {
    if (state.lastAnimal) {
      var a = ANIMALS[state.lastAnimal];
      playAnimalFx(a.fx);
      readAloud(animalSpeech(state.lastAnimal));
      setSay($('parkSay'), a.intro + ' ' + a.fact);
    } else {
      playFx('tick');
      readAloud('Tap an animal to hear its name and a fun fact!');
      setSay($('parkSay'), 'Tap an animal to hear its name and a fun fact!');
    }
  }
  function hearSpot() {
    var id = state.spotlight || state.lastAnimal;
    if (!id) return;
    var a = ANIMALS[id];
    playAnimalFx(a.fx);
    readAloud(animalSpeech(id));
  }

  /* ============================================================
     STEP 3 · 4-ROUND SAFARI SOUND & FIND QUIZ
     ============================================================ */
  function quizQuestionsForSet(setIndex) {
    var start = (setIndex % 2) * QUIZ_LENGTH;
    return QUIZ_POOL.slice(start, start + QUIZ_LENGTH);
  }
  function startQuiz() {
    stopMic(true);
    cancelSpeech();
    closeSpotlight();
    state.phase = 'quiz';
    $('park').hidden = true;
    $('quiz').hidden = false;
    state.quiz = {
      order: quizQuestionsForSet(state.quizSet),
      round: 0,
      correct: 0,
      locked: false,
      done: false,
      current: null,
      token: state.quiz.token + 1
    };
    $('quizScoreText').textContent = '0 / ' + QUIZ_LENGTH;
    $('quizScore').classList.remove('is-complete');
    window.scrollTo(0, 0);
    renderQuestion();
  }
  function hideHint() {
    var box = $('hintBox');
    if (!box) return;
    box.hidden = true;
    box.classList.remove('is-nudge');
    $('hintText').textContent = '';
  }
  function showHint(text) {
    var box = $('hintBox');
    if (!box) return;
    $('hintText').textContent = text;
    box.hidden = false;
    box.classList.remove('is-nudge');
    void box.offsetWidth;
    box.classList.add('is-nudge');
  }
  function renderQuestion() {
    var q = state.quiz;
    if (q.round >= q.order.length) { finishQuiz(); return; }
    var item = q.order[q.round];
    var choices = shuffle(item.choices);
    q.current = { id: item.id, animal: item.animal, prompt: item.prompt, hint: item.hint, choices: choices };
    q.locked = false;
    $('quizRound').textContent = 'Round ' + (q.round + 1) + ' of ' + q.order.length;
    $('quizPrompt').textContent = item.prompt;
    hideHint();
    setCheer($('quizCheer'), '');
    setMicNote('', '', 'quiz');
    var wrap = $('quizChoices');
    wrap.innerHTML = '';
    choices.forEach(function (id) {
      var a = ANIMALS[id];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.setAttribute('data-animal', id);
      btn.setAttribute('aria-label', a.name);
      btn.innerHTML = '<span class="choice-art" aria-hidden="true"><svg viewBox="0 0 120 110" focusable="false"><use href="' + a.art + '"/></svg></span><span class="choice-name">' + a.name + '</span>';
      btn.addEventListener('click', function () { onQuizChoice(id, btn); });
      wrap.appendChild(btn);
    });
    setSay($('quizSay'), 'Round ' + (q.round + 1) + ': ' + item.prompt);
    readAloud(item.prompt);
  }
  function onQuizChoice(id, btn) {
    var q = state.quiz;
    if (state.phase !== 'quiz' || q.done || q.locked || !q.current) return;
    if (id === q.current.animal) {
      q.locked = true;
      q.correct += 1;
      if (btn) btn.classList.add('is-correct');
      qsa('#quizChoices .choice').forEach(function (c) {
        if (c !== btn) c.classList.add('is-dim');
      });
      hideHint();
      $('quizScoreText').textContent = q.correct + ' / ' + q.order.length;
      var a = ANIMALS[id];
      playFx('cheer');
      playAnimalFx(a.fx);
      setCheer($('quizCheer'), 'Yes! ' + a.name + '! Great job!');
      setSay($('quizSay'), 'Yes! ' + a.name + '! You found it!');
      readAloud('Yes! ' + a.name + '! Great job!');
      var token = q.token;
      setTimeout(function () {
        if (state.phase !== 'quiz' || state.quiz.token !== token || state.quiz.done) return;
        state.quiz.round += 1;
        if (state.quiz.round >= state.quiz.order.length) finishQuiz();
        else renderQuestion();
      }, 1350);
    } else {
      if (btn) {
        btn.classList.remove('is-try');
        void btn.offsetWidth;
        btn.classList.add('is-try');
      }
      playFx('boop');
      showHint(q.current.hint);
      setSay($('quizSay'), 'Almost! ' + q.current.hint);
      readAloud(q.current.hint);
    }
  }
  function finishQuiz() {
    var q = state.quiz;
    q.done = true;
    q.locked = true;
    q.current = null;
    state.phase = 'celebrate';
    $('quizScoreText').textContent = q.order.length + ' / ' + q.order.length;
    $('quizScore').classList.add('is-complete');
    openCelebration(q.correct, q.order.length);
  }
  function backToPark() {
    stopMic(true);
    cancelSpeech();
    state.quiz.token += 1;
    state.quiz.locked = false;
    state.phase = 'park';
    $('quiz').hidden = true;
    $('park').hidden = false;
    setSay($('parkSay'), 'Back on Safari Park! Tap an animal to say hello!');
    window.scrollTo(0, 0);
  }
  function hearQuiz() {
    var c = state.quiz.current;
    if (!c) return;
    playFx('tick');
    readAloud(c.prompt);
    setSay($('quizSay'), c.prompt);
  }

  /* ============================================================
     STEP 4 · SAFARI EXPLORER! CELEBRATION MODAL
     ============================================================ */
  function openCelebration(correct, total) {
    var b = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var img = $('celebBuddyImg');
    img.src = b.img; img.alt = b.name + ' waving'; img.width = b.w; img.height = b.h;
    $('celebBuddyName').textContent = b.name;
    $('celebStarsText').textContent = correct + ' / ' + total + ' animals found!';
    popConfetti(56);
    $('celebration').hidden = false;
    document.body.classList.add('modal-open');
    playFx('fanfare');
    readAloud('Hooray! You found all 4 animals! You are a Safari Explorer!');
    setTimeout(function () {
      try { if (!$('celebration').hidden) $('playAgainBtn').focus({ preventScroll: true }); } catch (e) {}
    }, 80);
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
  function resetAdventure() {
    state.found = {};
    state.foundCount = 0;
    state.allFoundCheered = false;
    state.lastAnimal = null;
    state.spotlight = null;
    state.quizSet = (state.quizSet + 1) % 2;
    state.quiz = { order: [], round: 0, correct: 0, locked: false, done: false, current: null, token: state.quiz.token + 1 };
    syncFound();
    markLit(null);
    setCheer($('cheerLine'), '');
    setMicNote('', '', 'park');
    $('quizBtn').classList.remove('pulse');
    $('quizScoreText').textContent = '0 / ' + QUIZ_LENGTH;
    $('quizScore').classList.remove('is-complete');
    setSay($('parkSay'), 'Let\'s play again! Tap an animal to say hello!');
  }
  function onPlayAgain() {
    closeCelebration();
    resetAdventure();
    state.phase = 'park';
    $('quiz').hidden = true;
    $('park').hidden = false;
    $('pick').hidden = true;
    window.scrollTo(0, 0);
    readAloud('Let\'s play again! Tap an animal to say hello!');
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
     MUTE
     ============================================================ */
  function onMuteToggle() {
    state.muted = !state.muted;
    var btn = $('muteBtn');
    btn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    btn.setAttribute('aria-label', state.muted ? 'Muted. Tap to turn sound on.' : 'Sound on. Tap to mute.');
    btn.classList.toggle('is-muted', state.muted);
    $('muteLabel').textContent = state.muted ? 'Muted' : 'Sound On';
    if (state.muted) {
      cancelSpeech();
      stopMic(true);
      setMicNote('', '', activeMicContext());
    } else {
      playFx('tick');
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  function init() {
    micBtns = [
      { btn: $('micBtn'), lbl: $('micLabel') },
      { btn: $('spotMicBtn'), lbl: $('spotMicLabel') },
      { btn: $('quizMicBtn'), lbl: $('quizMicLabel') }
    ];

    qsa('.buddy[data-buddy]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectBuddy(btn.getAttribute('data-buddy')); });
    });
    $('startBtn').addEventListener('click', onStart);

    qsa('.animal').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.micActive) stopMic(true);
        playFx('tick');
        openSpotlight(btn.getAttribute('data-animal'), {});
      });
    });

    $('hearBtn').addEventListener('click', hearPark);
    $('micBtn').addEventListener('click', onMicClick);
    $('spotHearBtn').addEventListener('click', hearSpot);
    $('spotMicBtn').addEventListener('click', onMicClick);
    $('spotClose').addEventListener('click', closeSpotlight);
    $('spotBackBtn').addEventListener('click', closeSpotlight);
    $('spotBackdrop').addEventListener('click', closeSpotlight);

    $('quizBtn').addEventListener('click', startQuiz);
    $('quizHearBtn').addEventListener('click', hearQuiz);
    $('quizMicBtn').addEventListener('click', onMicClick);
    $('quizBackBtn').addEventListener('click', backToPark);
    $('quizChangeBuddyBtn').addEventListener('click', backToPick);
    $('changeBuddyBtn').addEventListener('click', backToPick);
    $('muteBtn').addEventListener('click', onMuteToggle);
    $('playAgainBtn').addEventListener('click', onPlayAgain);

    document.addEventListener('keydown', function (ev) {
      var k = ev && ev.key;
      if (k === 'Escape' || k === 'Esc') {
        if (!$('spotlight').hidden) closeSpotlight();
      }
    });

    var params = {};
    try {
      var qs = new URLSearchParams(window.location.search);
      params.buddy = qs.get('buddy');
    } catch (e) {}
    if (params.buddy && BUDDIES[params.buddy]) selectBuddy(params.buddy, { silent: true });
    else updateStart();
    syncFound();
    hideHint();
  }

  /* ---------- small QA hook (read-only state snapshot) ---------- */
  window.AnimalWorld = {
    hasSpeechRecognition: function () { return !!getSpeechRecognition(); },
    getAnimals: function () {
      return ANIMAL_ORDER.map(function (id) {
        var a = ANIMALS[id];
        return { id: id, name: a.name, intro: a.intro, fact: a.fact, soundWord: a.soundWord, fx: a.fx, art: a.art };
      });
    },
    getState: function () {
      var q = state.quiz;
      return {
        phase: state.phase,
        buddy: state.buddy,
        found: ANIMAL_ORDER.filter(function (id) { return !!state.found[id]; }),
        foundCount: state.foundCount,
        allFoundCheered: state.allFoundCheered,
        lastAnimal: state.lastAnimal,
        spotlight: state.spotlight,
        muted: state.muted,
        micActive: state.micActive,
        lastFx: state.lastFx,
        fxCount: state.fxCount,
        quizSet: state.quizSet,
        quiz: {
          round: q.round,
          total: q.order.length,
          correct: q.correct,
          locked: q.locked,
          done: q.done,
          current: q.current ? {
            id: q.current.id,
            animal: q.current.animal,
            prompt: q.current.prompt,
            choices: q.current.choices.slice()
          } : null
        }
      };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
