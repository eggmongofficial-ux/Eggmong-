/* ============================================================
   EGGMONG · Dinosaur World — Dino Island engine
   ------------------------------------------------------------
   Static prototype: inline SVG dinosaurs + local buddy images
   (../../img/char-*.jpg) + Web Audio sound effects +
   window.speechSynthesis read-aloud + optional "Say it!" mic
   (window.SpeechRecognition || window.webkitSpeechRecognition).

   - 8 cute dinosaurs to discover (X / 8 found!)
   - 4-round "Dino Egg Find" quiz -> "Dino Explorer!" modal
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

  /* ---------- 8 cute dinosaurs ---------- */
  var DINO_ORDER = ['trex', 'triceratops', 'stegosaurus', 'brachiosaurus', 'pterodactyl', 'ankylosaurus', 'velociraptor', 'babydino'];
  var DINOS = {
    trex: {
      name: 'T-Rex', art: '#art-trex',
      intro: "Roar! I'm T-Rex!",
      soundWord: 'Roar!',
      fact: 'T-Rex had huge sharp teeth and very tiny arms!',
      fx: 'roar', bg: '#DCF7E4',
      phrases: ['t rex', 'trex', 'tyrannosaurus rex', 'tyrannosaurus', 'tee rex']
    },
    triceratops: {
      name: 'Triceratops', art: '#art-triceratops',
      intro: "Hello! I'm Triceratops!",
      soundWord: 'Three horns!',
      fact: 'Triceratops has three horns and a big bony frill!',
      fx: 'horn', bg: '#FFE8CF',
      phrases: ['triceratops', 'tri ceratops', 'try ceratops', 'triceratop', 'tricera tops']
    },
    stegosaurus: {
      name: 'Stegosaurus', art: '#art-stegosaurus',
      intro: "Hi! I'm Stegosaurus!",
      soundWord: 'Spiky back plates!',
      fact: 'Stegosaurus has big spiky plates along its back!',
      fx: 'stomp', bg: '#FFF6C9',
      phrases: ['stegosaurus', 'stego saurus', 'stegosaur', 'stego']
    },
    brachiosaurus: {
      name: 'Brachiosaurus', art: '#art-brachiosaurus',
      intro: "Hello! I'm Brachiosaurus!",
      soundWord: 'Super long neck!',
      fact: 'Brachiosaurus has a super long neck to reach tall leaves!',
      fx: 'longneck', bg: '#DCEBFF',
      phrases: ['brachiosaurus', 'brachio saurus', 'brachiosaur', 'brachio', 'brackiosaurus', 'brakiosaurus']
    },
    pterodactyl: {
      name: 'Pterodactyl', art: '#art-pterodactyl',
      intro: "Swoosh! I'm Pterodactyl!",
      soundWord: 'Flying dino!',
      fact: 'Pterodactyl can fly high in the sky with big wings!',
      fx: 'flap', bg: '#FFE0EF',
      phrases: ['pterodactyl', 'terodactyl', 'ptero dactyl', 'tero dactyl', 'pterodactil', 'pteranodon']
    },
    ankylosaurus: {
      name: 'Ankylosaurus', art: '#art-ankylosaurus',
      intro: "Hi! I'm Ankylosaurus!",
      soundWord: 'Armored tail!',
      fact: 'Ankylosaurus has a big armored tail like a club!',
      fx: 'clank', bg: '#F3E2CC',
      phrases: ['ankylosaurus', 'ankylo saurus', 'ankylosaur', 'ankylo', 'angilosaurus', 'ankylosawrus']
    },
    velociraptor: {
      name: 'Velociraptor', art: '#art-velociraptor',
      intro: "Zoom! I'm Velociraptor!",
      soundWord: 'Fast runner!',
      fact: 'Velociraptor is a fast runner with quick little feet!',
      fx: 'zip', bg: '#FFE3DC',
      phrases: ['velociraptor', 'velo ci raptor', 'veloci raptor', 'velocireptor', 'raptor']
    },
    babydino: {
      name: 'Baby Dino', art: '#art-babydino',
      intro: "Peep! I'm Baby Dino!",
      soundWord: 'Hatching from an egg!',
      fact: 'Baby Dino is hatching from a big egg!',
      fx: 'peep', bg: '#D8F6F1',
      phrases: ['baby dino', 'baby dinosaur', 'baby deeno', 'baby dinos', 'baby', 'hatchling']
    }
  };
  var TOTAL_DINOS = DINO_ORDER.length;

  /* ---------- 4-round Dino Egg Find quiz (8 questions in 2 rotating sets) ---------- */
  var QUIZ_POOL = [
    { id: 'q-triceratops', dino: 'triceratops', prompt: 'Which dinosaur has three horns?',
      hint: 'Good try! Look for three horns and a big frill. Tap again!',
      choices: ['triceratops', 'trex', 'pterodactyl'] },
    { id: 'q-pterodactyl', dino: 'pterodactyl', prompt: 'Which dinosaur can fly?',
      hint: 'Good try! Look up in the sky for big flapping wings. Tap again!',
      choices: ['stegosaurus', 'ankylosaurus', 'pterodactyl'] },
    { id: 'q-brachiosaurus', dino: 'brachiosaurus', prompt: 'Which one has a super long neck?',
      hint: 'Good try! Look for the tallest neck reaching up to the leaves. Tap again!',
      choices: ['babydino', 'brachiosaurus', 'velociraptor'] },
    { id: 'q-stegosaurus', dino: 'stegosaurus', prompt: 'Which dinosaur has spiky plates on its back?',
      hint: 'Good try! Look for the pointy yellow plates along its back. Tap again!',
      choices: ['stegosaurus', 'triceratops', 'trex'] },
    { id: 'q-trex', dino: 'trex', prompt: 'Which dinosaur has huge sharp teeth and tiny arms?',
      hint: 'Good try! Look for the biggest roar and tiny little arms. Tap again!',
      choices: ['ankylosaurus', 'trex', 'pterodactyl'] },
    { id: 'q-ankylosaurus', dino: 'ankylosaurus', prompt: 'Which dinosaur has an armored tail?',
      hint: 'Good try! Look for the club-shaped tail with bumps. Tap again!',
      choices: ['velociraptor', 'brachiosaurus', 'ankylosaurus'] },
    { id: 'q-velociraptor', dino: 'velociraptor', prompt: 'Which dinosaur is a fast runner?',
      hint: 'Good try! Look for the speedy little runner with quick feet. Tap again!',
      choices: ['stegosaurus', 'velociraptor', 'babydino'] },
    { id: 'q-babydino', dino: 'babydino', prompt: 'Which dinosaur hatches from an egg?',
      hint: 'Good try! Look for the little friend peeking out of a cracked egg. Tap again!',
      choices: ['triceratops', 'trex', 'babydino'] }
  ];
  var QUIZ_LENGTH = 4;

  var SPEECH_RATE = 0.92;
  var CONFETTI_COLORS = ['#FFC93C', '#2E9E5B', '#FF7A3D', '#8FB8FF', '#FF9DB5', '#B58CFF', '#FFE45C', '#37C9A8'];
  var SAY_GUIDE = '🎤 Listening... say a dinosaur name! (e.g. "T-Rex", "Triceratops", "Roar!")';
  var QUIZ_GUIDE = '🎤 Listening... say the dinosaur you think is right! (e.g. "Triceratops")';

  /* ---------- state ---------- */
  var state = {
    phase: 'pick',            /* pick | island | quiz | celebrate */
    buddy: null,
    found: {},
    foundCount: 0,
    allFoundCheered: false,
    lastDino: null,
    spotlight: null,
    muted: false,
    micActive: false,
    lastFx: null,
    fxCount: 0,
    quizSet: 0,
    quiz: { order: [], round: 0, hatched: 0, locked: false, done: false, current: null, token: 0 },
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
    hatch: function () {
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
    /* gentle, playful dinosaur voices */
    roar: function () {
      tone(150, 0, 0.5, 'sawtooth', 0.09, 66);
      tone(210, 0.07, 0.42, 'sawtooth', 0.045, 82);
      noiseFx(0.02, 0.45, 0.04, 'lowpass', 520);
    },
    horn: function () {
      tone(330, 0, 0.2, 'triangle', 0.1, 392);
      tone(392, 0.16, 0.26, 'triangle', 0.1, 523);
      tone(98, 0.46, 0.14, 'sine', 0.1, 62);
    },
    stomp: function () {
      tone(96, 0, 0.16, 'sine', 0.14, 54);
      tone(86, 0.22, 0.16, 'sine', 0.14, 50);
      tone(1046.5, 0.42, 0.15, 'triangle', 0.06);
      tone(1318.5, 0.5, 0.2, 'triangle', 0.06);
    },
    longneck: function () {
      tone(196, 0, 0.34, 'sine', 0.1, 220);
      tone(246.9, 0.3, 0.38, 'triangle', 0.09, 294);
      tone(329.6, 0.62, 0.3, 'triangle', 0.07);
    },
    flap: function () {
      noiseFx(0, 0.12, 0.05, 'bandpass', 900, 0.8);
      noiseFx(0.16, 0.12, 0.05, 'bandpass', 1100, 0.8);
      noiseFx(0.32, 0.14, 0.05, 'bandpass', 1300, 0.8);
      tone(880, 0.08, 0.16, 'triangle', 0.07, 1320);
      tone(1174.7, 0.34, 0.2, 'triangle', 0.07, 1568);
    },
    clank: function () {
      tone(92, 0, 0.16, 'sine', 0.14, 55);
      tone(660, 0.14, 0.16, 'triangle', 0.08);
      tone(990, 0.2, 0.22, 'triangle', 0.07);
      noiseFx(0.08, 0.1, 0.035, 'highpass', 1800);
    },
    zip: function () {
      tone(1174.7, 0, 0.07, 'triangle', 0.08, 1568);
      tone(1318.5, 0.09, 0.07, 'triangle', 0.08, 1760);
      tone(1568, 0.18, 0.09, 'triangle', 0.08, 2093);
      noiseFx(0, 0.22, 0.02, 'highpass', 2500);
    },
    peep: function () {
      tone(1200, 0, 0.1, 'triangle', 0.08, 1500);
      tone(1400, 0.13, 0.12, 'triangle', 0.08, 1750);
      noiseFx(0.3, 0.05, 0.045, 'highpass', 2600);
      tone(1568, 0.42, 0.2, 'triangle', 0.07);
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
  function playDinoFx(name) { playFx(name); }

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
  function dinoSpeech(id) {
    var d = DINOS[id];
    return d ? (d.intro + ' ' + d.fact) : '';
  }

  /* ============================================================
     OPTIONAL MIC — "Say it!"
     Multi-word phrases are matched first ("baby dino", "t rex",
     "tyrannosaurus rex"), then single names. "roar" spotlights
     T-Rex; "dinosaur"/"dino" spotlights the next undiscovered
     dinosaur (or T-Rex). Nothing is recorded, stored or sent.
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
    for (var i = 0; i < DINO_ORDER.length; i++) {
      if (!state.found[DINO_ORDER[i]]) return DINO_ORDER[i];
    }
    return DINO_ORDER[0];
  }
  /* Returns { id, phrase } or null. Longest (multi-word) phrase wins. */
  function matchDinoSay(transcript) {
    var text = normalizeSpeech(transcript);
    if (!text) return null;
    var padded = ' ' + text + ' ';
    var best = null;
    DINO_ORDER.forEach(function (id) {
      var d = DINOS[id];
      d.phrases.forEach(function (ph) {
        if (hasPhrase(padded, ph) && (!best || ph.length > best.phrase.length)) {
          best = { id: id, phrase: ph };
        }
      });
    });
    if (best) return best;
    if (hasPhrase(padded, 'roar') || hasPhrase(padded, 'rawr')) return { id: 'trex', phrase: 'roar' };
    if (hasPhrase(padded, 'dinosaur') || hasPhrase(padded, 'dino')) return { id: nextUndiscovered(), phrase: 'dinosaur' };
    return null;
  }

  function activeMicContext() {
    if (state.phase === 'quiz') return 'quiz';
    if (state.spotlight) return 'spot';
    return 'island';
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
      o.btn.setAttribute('aria-label', listening ? 'Listening. Tap to stop.' : 'Say it! Say a dinosaur name out loud');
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
      var m = matchDinoSay(alts[i]);
      if (m && (!best || m.phrase.length > best.match.phrase.length)) {
        best = { match: m, heard: String(alts[i] || '').trim() };
      }
    }
    if (!best) {
      var clean = String(alts[0] || '').trim();
      playFx('boop');
      if (context === 'quiz') {
        setMicNote(clean
          ? 'I heard “' + clean + '”. Tap the dinosaur you think is right!'
          : 'I did not catch that. Tap a dinosaur on the screen!', 'soft', context);
      } else {
        setMicNote(clean
          ? 'I heard “' + clean + '”. Try saying “T-Rex”, “Triceratops”, or “Baby Dino”!'
          : 'I did not catch that. Tap 🎤 and say a dinosaur name!', 'soft', context);
      }
      return;
    }
    var id = best.match.id;

    if (context === 'quiz') {
      var q = state.quiz;
      if (q.locked || q.done || !q.current) return;
      if (q.current.choices.indexOf(id) === -1) {
        playFx('boop');
        setMicNote('I heard “' + best.heard + '”! Look at the dinosaurs on the screen and say one of them.', 'soft', context);
        return;
      }
      var btn = document.querySelector('#quizChoices .choice[data-dino="' + id + '"]');
      if (!btn) return;
      var right = (id === q.current.dino);
      setMicNote('You said “' + best.heard + '”! ' + (right ? 'Yay!' : 'Let\'s see!'), right ? 'good' : 'listen', context);
      onQuizChoice(id, btn);
      return;
    }

    /* Island or spotlight: actually spotlight that dinosaur, play its
       playful sound, and cheer with confetti! */
    var d = DINOS[id];
    var heard = best.heard || d.name;
    openSpotlight(id, { voice: true, confetti: true });
    setMicNote('You said “' + heard + '”! Yay! 🎉', 'good', 'spot');
    setCheer($('spotCheer'), d.soundWord + ' ' + d.name + ' is so happy you said its name!');
    setCheer($('cheerLine'), 'You said “' + heard + '”! ' + d.name + ' heard you!');
    var sr = $('srStatus');
    if (sr) sr.textContent = 'You said ' + d.name + '!';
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
      setMicNote('The microphone is not available in this browser. Say a dinosaur name out loud: “T-Rex”! Or tap a dinosaur!', 'soft', context);
      return;
    }
    cancelSpeech();
    var rec;
    try { rec = new SR(); }
    catch (e) {
      playFx('boop');
      setMicNote('The microphone could not start here. Tap a dinosaur to hear its name!', 'soft', context);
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
        setMicNote('I did not hear anything. Tap 🎤 and say a dinosaur name!', 'soft', context);
      } else if (code === 'not-allowed' || code === 'service-not-allowed') {
        setMicNote('The microphone is off. Ask a grown-up to allow it, or just tap the dinosaurs!', 'soft', context);
      } else if (code === 'network') {
        setMicNote('The microphone needs the internet here. You can still tap the dinosaurs!', 'soft', context);
      } else {
        setMicNote('Oops! I could not hear that. Tap 🎤 to try again, or tap a dinosaur!', 'soft', context);
      }
    };
    rec.onend = function () {
      if (state.micActive) {
        stopMic(true);
        if (!state.muted) {
          setMicNote('I did not hear anything. Tap 🎤 and say a dinosaur name!', 'soft', context);
        }
      }
    };
    try {
      rec.start();
      clearTimeout(mic.timer);
      mic.timer = setTimeout(function () {
        if (!state.micActive) return;
        stopMic(true);
        setMicNote('Tap 🎤 to try again, or tap a dinosaur!', 'soft', context);
      }, 9000);
    } catch (e) {
      stopMic(true);
      setMicNote('The microphone is busy. Try again in a second!', 'soft', context);
    }
  }

  /* ============================================================
     STEP 1 · PICK BUDDY & DINO ISLAND
     ============================================================ */
  function updateStart() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var sub = $('startSub');
    var btn = $('startBtn');
    if (b) {
      sub.textContent = b.name + ' is ready to roar!';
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
    setSay($('pickSay'), 'Hi! I am ' + BUDDIES[key].name + '! Tap Explore Dino Island!');
    if (!(opts && opts.silent)) playFx('plop');
  }
  function onStart() {
    if (!state.buddy) {
      playFx('boop');
      flash($('buddyGrid'));
      setSay($('pickSay'), 'Pick a buddy first! Tap a friend below, then let\'s go!');
      return;
    }
    enterIsland();
  }
  function enterIsland() {
    stopMic(true);
    cancelSpeech();
    state.phase = 'island';
    $('pick').hidden = true;
    $('island').hidden = false;
    $('quiz').hidden = true;
    var b = BUDDIES[state.buddy];
    var img = $('buddyImg');
    img.src = b.img; img.alt = b.name; img.width = b.w; img.height = b.h;
    $('buddyTag').textContent = b.name;
    setSay($('islandSay'), 'Welcome to Dino Island! ' + b.name + ' says: tap a dinosaur to say hello!');
    readAloud('Welcome to Dino Island! Tap a dinosaur to say hello!');
    window.scrollTo(0, 0);
  }
  function backToPick() {
    stopMic(true);
    cancelSpeech();
    closeSpotlight();
    state.phase = 'pick';
    $('island').hidden = true;
    $('quiz').hidden = true;
    $('pick').hidden = false;
    updateStart();
    setSay($('pickSay'), (state.buddy ? BUDDIES[state.buddy].name + ' is ready! ' : '') + 'Pick a buddy to explore Dino Island!');
    window.scrollTo(0, 0);
  }

  /* ============================================================
     STEP 2 · DINO ISLAND — discover 8 dinosaurs
     ============================================================ */
  function syncFound() {
    var label = state.foundCount + ' / ' + TOTAL_DINOS + ' found!';
    if ($('foundText')) $('foundText').textContent = label;
    if ($('spotFound')) $('spotFound').textContent = label;
    var pill = $('foundPill');
    if (pill) pill.classList.toggle('is-complete', state.foundCount >= TOTAL_DINOS);
    qsa('.dino').forEach(function (btn) {
      var id = btn.getAttribute('data-dino');
      var f = !!state.found[id];
      btn.classList.toggle('is-found', f);
      btn.setAttribute('aria-pressed', f ? 'true' : 'false');
    });
  }
  function markLit(id) {
    qsa('.dino').forEach(function (btn) {
      btn.classList.toggle('is-lit', btn.getAttribute('data-dino') === id);
    });
  }
  function openSpotlight(id, opts) {
    if (!DINOS[id]) return;
    opts = opts || {};
    if (state.micActive) stopMic(true);
    var d = DINOS[id];
    state.lastDino = id;
    state.spotlight = id;
    var isNew = !state.found[id];
    if (isNew) {
      state.found[id] = true;
      state.foundCount += 1;
    }
    syncFound();
    markLit(id);
    $('spotUse').setAttribute('href', d.art);
    $('spotName').textContent = d.name;
    $('spotSound').textContent = d.soundWord;
    $('spotFact').textContent = d.fact;
    $('spotArt').style.setProperty('--spot-bg', d.bg);
    $('spotFound').textContent = state.foundCount + ' / ' + TOTAL_DINOS + ' found!';
    setMicNote('', '', 'spot');
    setCheer($('spotCheer'), '');
    $('spotlight').hidden = false;
    document.body.classList.add('modal-open');
    playDinoFx(d.fx);
    readAloud(dinoSpeech(id));
    setSay($('islandSay'), d.intro + ' ' + (isNew ? 'New friend found!' : 'Nice to see you again!'));
    if (opts.confetti) popConfetti(isNew ? 56 : 28);
    if (state.allFoundCheered === false && state.foundCount >= TOTAL_DINOS) {
      state.allFoundCheered = true;
      $('quizBtn').classList.add('pulse');
      setCheer($('cheerLine'), 'You found all 8 dinosaurs! Tap Play Quiz! to hatch the eggs!');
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
      var tile = document.querySelector('.dino[data-dino="' + last + '"]');
      if (tile) { try { tile.focus({ preventScroll: true }); } catch (e) {} }
    }
  }
  function hearIsland() {
    if (state.lastDino) {
      var d = DINOS[state.lastDino];
      playDinoFx(d.fx);
      readAloud(dinoSpeech(state.lastDino));
      setSay($('islandSay'), d.intro + ' ' + d.fact);
    } else {
      playFx('tick');
      readAloud('Tap a dinosaur to hear its name and a fun fact!');
      setSay($('islandSay'), 'Tap a dinosaur to hear its name and a fun fact!');
    }
  }
  function hearSpot() {
    var id = state.spotlight || state.lastDino;
    if (!id) return;
    var d = DINOS[id];
    playDinoFx(d.fx);
    readAloud(dinoSpeech(id));
  }

  /* ============================================================
     STEP 3 · 4-ROUND DINO EGG FIND QUIZ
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
    $('island').hidden = true;
    $('quiz').hidden = false;
    state.quiz = {
      order: quizQuestionsForSet(state.quizSet),
      round: 0,
      hatched: 0,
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
    q.current = { id: item.id, dino: item.dino, prompt: item.prompt, hint: item.hint, choices: choices };
    q.locked = false;
    $('quizRound').textContent = 'Egg ' + (q.round + 1) + ' of ' + q.order.length;
    $('quizPrompt').textContent = item.prompt;
    hideHint();
    setCheer($('quizCheer'), '');
    setMicNote('', '', 'quiz');
    var wrap = $('quizChoices');
    wrap.innerHTML = '';
    choices.forEach(function (id) {
      var d = DINOS[id];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice';
      btn.setAttribute('data-dino', id);
      btn.setAttribute('aria-label', d.name);
      btn.innerHTML = '<span class="choice-art" aria-hidden="true"><svg viewBox="0 0 120 110" focusable="false"><use href="' + d.art + '"/></svg></span><span class="choice-name">' + d.name + '</span>';
      btn.addEventListener('click', function () { onQuizChoice(id, btn); });
      wrap.appendChild(btn);
    });
    setSay($('quizSay'), 'Egg ' + (q.round + 1) + ': ' + item.prompt);
    readAloud(item.prompt);
  }
  function onQuizChoice(id, btn) {
    var q = state.quiz;
    if (state.phase !== 'quiz' || q.done || q.locked || !q.current) return;
    if (id === q.current.dino) {
      q.locked = true;
      q.hatched += 1;
      if (btn) btn.classList.add('is-correct');
      qsa('#quizChoices .choice').forEach(function (c) {
        if (c !== btn) c.classList.add('is-dim');
      });
      hideHint();
      $('quizScoreText').textContent = q.hatched + ' / ' + q.order.length;
      var d = DINOS[id];
      playFx('hatch');
      playDinoFx(d.fx);
      setCheer($('quizCheer'), 'Yes! ' + d.name + '! Great job!');
      setSay($('quizSay'), 'Yes! ' + d.name + '! You hatched an egg!');
      readAloud('Yes! ' + d.name + '! Great job!');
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
    openCelebration(q.hatched, q.order.length);
  }
  function backToIsland() {
    stopMic(true);
    cancelSpeech();
    state.quiz.token += 1;
    state.quiz.locked = false;
    state.phase = 'island';
    $('quiz').hidden = true;
    $('island').hidden = false;
    setSay($('islandSay'), 'Back on Dino Island! Tap a dinosaur to say hello!');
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
     STEP 4 · DINO EXPLORER! CELEBRATION MODAL
     ============================================================ */
  function openCelebration(hatched, total) {
    var b = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var img = $('celebBuddyImg');
    img.src = b.img; img.alt = b.name + ' waving'; img.width = b.w; img.height = b.h;
    $('celebBuddyName').textContent = b.name;
    $('celebStarsText').textContent = hatched + ' / ' + total + ' eggs hatched!';
    popConfetti(56);
    $('celebration').hidden = false;
    document.body.classList.add('modal-open');
    playFx('fanfare');
    readAloud('Hooray! You hatched all 4 eggs! You are a Dino Explorer!');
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
    state.lastDino = null;
    state.spotlight = null;
    state.quizSet = (state.quizSet + 1) % 2;
    state.quiz = { order: [], round: 0, hatched: 0, locked: false, done: false, current: null, token: state.quiz.token + 1 };
    syncFound();
    markLit(null);
    setCheer($('cheerLine'), '');
    setMicNote('', '', 'island');
    $('quizBtn').classList.remove('pulse');
    $('quizScoreText').textContent = '0 / ' + QUIZ_LENGTH;
    $('quizScore').classList.remove('is-complete');
    setSay($('islandSay'), 'Let\'s play again! Tap a dinosaur to say hello!');
  }
  function onPlayAgain() {
    closeCelebration();
    resetAdventure();
    state.phase = 'island';
    $('quiz').hidden = true;
    $('island').hidden = false;
    $('pick').hidden = true;
    window.scrollTo(0, 0);
    readAloud('Let\'s play again! Tap a dinosaur to say hello!');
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

    qsa('.dino').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (state.micActive) stopMic(true);
        playFx('tick');
        openSpotlight(btn.getAttribute('data-dino'), {});
      });
    });

    $('hearBtn').addEventListener('click', hearIsland);
    $('micBtn').addEventListener('click', onMicClick);
    $('spotHearBtn').addEventListener('click', hearSpot);
    $('spotMicBtn').addEventListener('click', onMicClick);
    $('spotClose').addEventListener('click', closeSpotlight);
    $('spotBackBtn').addEventListener('click', closeSpotlight);
    $('spotBackdrop').addEventListener('click', closeSpotlight);

    $('quizBtn').addEventListener('click', startQuiz);
    $('quizHearBtn').addEventListener('click', hearQuiz);
    $('quizMicBtn').addEventListener('click', onMicClick);
    $('quizBackBtn').addEventListener('click', backToIsland);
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
  window.DinoWorld = {
    hasSpeechRecognition: function () { return !!getSpeechRecognition(); },
    getDinos: function () {
      return DINO_ORDER.map(function (id) {
        var d = DINOS[id];
        return { id: id, name: d.name, intro: d.intro, fact: d.fact, soundWord: d.soundWord, fx: d.fx, art: d.art };
      });
    },
    getState: function () {
      var q = state.quiz;
      return {
        phase: state.phase,
        buddy: state.buddy,
        found: DINO_ORDER.filter(function (id) { return !!state.found[id]; }),
        foundCount: state.foundCount,
        allFoundCheered: state.allFoundCheered,
        lastDino: state.lastDino,
        spotlight: state.spotlight,
        muted: state.muted,
        micActive: state.micActive,
        lastFx: state.lastFx,
        fxCount: state.fxCount,
        quizSet: state.quizSet,
        quiz: {
          round: q.round,
          total: q.order.length,
          hatched: q.hatched,
          locked: q.locked,
          done: q.done,
          current: q.current ? {
            id: q.current.id,
            dino: q.current.dino,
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
