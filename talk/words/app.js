/* ============================================================
   EGGMONG · Word Builder engine
   ------------------------------------------------------------
   Static prototype: local buddy images (../../img/char-*.jpg) +
   crisp inline SVG art + emoji cards + Web Audio chimes +
   window.speechSynthesis read-aloud + optional "Say it!" mic
   (window.SpeechRecognition || window.webkitSpeechRecognition).

   Flow: Step 1 Pick Buddy & Deck -> Step 2 Learn the Words First!
   (12 flashcards: Hear it / Say it!) -> Step 3 Memory Quiz!
   (6 rounds, Picture + Listen modes mixed) -> Step 4 Word Master!

   - 4 decks × 12 words = 48 words, loaded from words.json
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

  /* ---------- inline SVG art (keeps color & shape words unambiguous) ---------- */
  var ART = {
    red: 'art-red', blue: 'art-blue', yellow: 'art-yellow', green: 'art-green',
    pink: 'art-pink', purple: 'art-purple',
    circle: 'art-circle', square: 'art-square', triangle: 'art-triangle',
    star: 'art-star', heart: 'art-heart', oval: 'art-oval',
    table: 'art-table', lamp: 'art-lamp'
  };

  /* ---------- gentle kid-speech aliases (matched in the browser only) ---------- */
  var SAY_ALIASES = {
    apple: ['apples'], banana: ['bananas', 'bananna'], orange: ['oranges'],
    strawberry: ['strawberries', 'straw berry', 'straw berries'],
    milk: ['milks'], bread: ['bred'], egg: ['eggs'], pizza: ['pizzas', 'peetsa', 'piza'],
    cookie: ['cookies', 'cooky'], cheese: ['cheeses', 'cheez'], rice: ['rise'], water: ['waters', 'wader'],
    red: ['redd'], blue: ['blew', 'bloo'], yellow: ['yello', 'yelllow'], green: ['greens'],
    pink: ['pinkk'], purple: ['purpal', 'purpel'],
    circle: ['circles', 'circel', 'sercle', 'circle it'], square: ['squares', 'squar'],
    triangle: ['triangles', 'triangal', 'try angle'], star: ['stars'], heart: ['hearts', 'hart'],
    oval: ['ovals', 'oh val'],
    mom: ['mommy', 'mum', 'mama', 'mother'], dad: ['daddy', 'father', 'pop'],
    baby: ['babies', 'babby'], sister: ['sisters', 'sista'], brother: ['brothers', 'bruder'],
    grandma: ['grand ma', 'grandma', 'grandmother', 'grand mom', 'granny'],
    bed: ['beds'], chair: ['chairs'], table: ['tables'], door: ['doors'],
    window: ['windows', 'windo'], lamp: ['lamps'],
    happy: ['happee'], sad: ['sadd'], angry: ['angree', 'anger'], sleepy: ['sleepyhead'],
    excited: ['exciting', 'excite'], surprised: ['surprise', 'surprized'],
    jump: ['jumps', 'jumping'], run: ['runs', 'running'], clap: ['claps', 'clapping'],
    sing: ['sings', 'singing'], read: ['reed', 'reading'], sleep: ['sleeps', 'sleeping']
  };

  var QUIZ_ROUNDS = 6;
  var SPEECH_RATE = 0.86;
  var CONFETTI_COLORS = ['#FFC93C', '#FF7A3D', '#3D8BFF', '#E85D9B', '#8FE3A0', '#8A63E8', '#37C9A8', '#FFE45C'];
  var QUIZ_GUIDE = '🎤 Listening... say one of the words on the screen!';

  /* ---------- data + state ---------- */
  var DATA = null;
  var DECKS = {};
  var WORD_BY_ID = {};

  var state = {
    ready: false,
    phase: 'pick',            /* pick | learn | quiz | celebrate */
    buddy: null,
    deckId: 'food',
    muted: false,
    micActive: false,
    cardIndex: 0,
    said: {},
    lastFx: null,
    fxCount: 0,
    quiz: {
      rounds: [], round: 0, correct: 0, locked: false, done: false,
      wrongTries: 0, current: null, token: 0
    }
  };

  var autoSpeakTimer = null;
  var cardSpeakTimer = null;
  var waveTimers = [];

  /* ---------- tiny DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function qsa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function cap(s) { s = String(s || ''); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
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
    target.classList.remove('is-yay');
    if (!text) { target.hidden = true; target.textContent = ''; return; }
    target.hidden = false;
    target.textContent = text;
    void target.offsetWidth;
    target.classList.add('is-yay');
  }
  function shuffle(list) {
    var arr = list.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function currentDeck() {
    return DECKS[state.deckId] || (DATA && DATA.decks ? DATA.decks[0] : null);
  }
  function currentWord() {
    var d = currentDeck();
    return (d && d.words[state.cardIndex]) ? d.words[state.cardIndex] : null;
  }
  function wordVisualHtml(w) {
    if (ART[w.id]) {
      return '<svg class="art-svg" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><use href="#' + ART[w.id] + '"></use></svg>';
    }
    return '<span class="emoji">' + w.emoji + '</span>';
  }

  /* ============================================================
     AUDIO — playful Web Audio chimes + speech synthesis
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
    tick: function () { tone(880, 0, 0.08, 'triangle', 0.07); },
    plop: function () { tone(520, 0, 0.12, 'sine', 0.09, 760); },
    chime: function () {
      tone(1046.5, 0, 0.16, 'triangle', 0.11);
      tone(1318.5, 0.09, 0.16, 'triangle', 0.11);
      tone(1568, 0.18, 0.3, 'triangle', 0.12);
    },
    boop: function () {
      tone(392, 0, 0.16, 'sine', 0.07, 340);
      tone(330, 0.15, 0.2, 'sine', 0.06, 294);
    },
    cheer: function () {
      tone(1046.5, 0, 0.14, 'triangle', 0.11);
      tone(1318.5, 0.1, 0.14, 'triangle', 0.11);
      tone(1568, 0.2, 0.18, 'triangle', 0.11);
      tone(2093, 0.3, 0.32, 'triangle', 0.1);
    },
    sparkle: function () {
      tone(1760, 0, 0.09, 'sine', 0.06);
      tone(2093, 0.08, 0.09, 'sine', 0.055);
      tone(2637, 0.16, 0.14, 'sine', 0.05);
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
    try {
      if (AudioFX[name]) {
        AudioFX[name]();
        state.lastFx = name;
        state.fxCount += 1;
      }
    } catch (e) {}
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
      u.pitch = 1.08;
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
  function readWordOnly(w) {
    if (!w || state.muted || state.micActive) return;
    cancelSpeech();
    speak(w.sayWord || w.word);
  }
  function readWordPlusPhrase(w) {
    if (!w || state.muted) return;
    cancelSpeech();
    speak(cap(w.word) + '! ' + w.phrase);
  }

  /* ============================================================
     OPTIONAL MIC — "Say it!"
     Saying the word on the flashcard (or a word on the quiz
     screen) is matched in the browser only. Nothing is recorded,
     stored or sent.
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

  function candidateList(w) {
    var base = [w.sayWord, w.word];
    var al = SAY_ALIASES[w.id];
    if (al) base = base.concat(al);
    var out = [];
    base.forEach(function (c) {
      var n = normalizeSpeech(c);
      if (!n) return;
      if (out.indexOf(n) === -1) out.push(n);
      var pl1 = n + 's', pl2 = n + 'es';
      if (out.indexOf(pl1) === -1) out.push(pl1);
      if (out.indexOf(pl2) === -1) out.push(pl2);
    });
    return out;
  }
  function matchWordInSpeech(transcript, w) {
    var text = normalizeSpeech(transcript);
    if (!text || !w) return null;
    var padded = ' ' + text + ' ';
    var cands = candidateList(w);
    for (var i = 0; i < cands.length; i++) {
      if (hasPhrase(padded, cands[i])) return cands[i];
    }
    return null;
  }
  /* Longest matching word phrase wins across the whole deck. */
  function matchDeckSpeech(transcript, deck) {
    var text = normalizeSpeech(transcript);
    if (!text || !deck) return null;
    var padded = ' ' + text + ' ';
    var best = null;
    deck.words.forEach(function (w) {
      var cands = candidateList(w);
      for (var i = 0; i < cands.length; i++) {
        if (hasPhrase(padded, cands[i])) {
          if (!best || cands[i].length > best.phrase.length) best = { word: w, phrase: cands[i] };
        }
      }
    });
    return best;
  }

  function activeMicContext() { return state.phase === 'quiz' ? 'quiz' : 'learn'; }
  function noteFor(context) { return context === 'quiz' ? $('quizMicNote') : $('micNote'); }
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
    var ctx = activeMicContext();
    micBtns.forEach(function (o) {
      var on = !!listening && o.context === ctx;
      o.btn.classList.toggle('is-listening', on);
      o.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      o.btn.setAttribute('aria-label', on ? 'Listening. Tap to stop.' : o.idleLabel);
      if (o.lbl) o.lbl.textContent = on ? 'Listening…' : 'Say it!';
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

  function sayGuideFor(context) {
    if (context === 'quiz') return QUIZ_GUIDE;
    var w = currentWord();
    return w ? '🎤 Listening... say the word “' + w.word + '”!' : '🎤 Listening... say the word!';
  }

  function handleSayResult(alts, context) {
    if (context === 'quiz') {
      var q = state.quiz;
      if (state.phase !== 'quiz' || q.locked || q.done || !q.current) return;
      var deck = currentDeck();
      var best = null, i;
      for (i = 0; i < alts.length; i++) {
        var m = matchDeckSpeech(alts[i], deck);
        if (m && (!best || m.phrase.length > best.match.phrase.length)) {
          best = { match: m, heard: String(alts[i] || '').trim() };
        }
      }
      if (!best) {
        var clean = String(alts[0] || '').trim();
        playFx('boop');
        setMicNote(clean
          ? 'I heard “' + clean + '”. Tap a word, or tap 🎤 and say it again!'
          : 'I did not catch that. Tap a word or tap 🎤!', 'soft', 'quiz');
        return;
      }
      var wid = best.match.word.id;
      if (q.current.choices.indexOf(wid) === -1) {
        playFx('boop');
        setMicNote('I heard “' + (best.heard || best.match.word.word) + '”. Look at the words on the screen and say one of them!', 'soft', 'quiz');
        return;
      }
      var btn = document.querySelector('#quizChoices .choice[data-word="' + wid + '"]');
      if (!btn) return;
      var right = (wid === q.current.wordId);
      setMicNote('You said “' + (best.heard || best.match.word.word) + '”! ' + (right ? 'Yay!' : 'Let\'s see!'), right ? 'good' : 'listen', 'quiz');
      onQuizChoice(wid, btn);
      return;
    }

    /* Learn flashcard: success when the child says the current word. */
    var w = currentWord();
    if (!w) return;
    var matched = null, j;
    for (j = 0; j < alts.length; j++) {
      var ph = matchWordInSpeech(alts[j], w);
      if (ph) { matched = ph; break; }
    }
    if (matched) {
      state.said[w.id] = true;
      var badge = $('flashSaid');
      badge.hidden = false;
      playFx('cheer');
      fireConfetti(16, { spark: true });
      setCheer($('sayCheer'), 'Yay! You said ' + cap(w.word) + '! ⭐');
      setMicNote('', '', 'learn');
      var sr = $('srStatus');
      if (sr) sr.textContent = 'Yay! You said ' + cap(w.word) + '!';
      return;
    }
    var other = null;
    for (j = 0; j < alts.length; j++) {
      var om = matchDeckSpeech(alts[j], currentDeck());
      if (om) { other = { word: om.word }; break; }
    }
    playFx('boop');
    if (other) {
      setMicNote('I heard “' + other.word.word + '”. This card is “' + w.word + '” — say “' + w.word + '”!', 'soft', 'learn');
    } else {
      var clean2 = String(alts[0] || '').trim();
      setMicNote(clean2
        ? 'I heard “' + clean2 + '”. Try saying “' + w.word + '”!'
        : 'I did not catch that. Tap 🎤 and say “' + w.word + '”!', 'soft', 'learn');
    }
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
      if (context === 'quiz') {
        setMicNote('The microphone is not available here. Tap the right word!', 'soft', context);
      } else {
        var cw = currentWord();
        setMicNote('The microphone is not available here. Say “' + (cw ? cw.word : 'the word') + '” out loud, then tap Next! Or tap Hear it!', 'soft', context);
      }
      return;
    }
    cancelSpeech();
    clearTimeout(cardSpeakTimer);
    clearTimeout(autoSpeakTimer);
    var rec;
    try { rec = new SR(); }
    catch (e) {
      playFx('boop');
      setMicNote('The microphone could not start here. Tap Hear it instead!', 'soft', context);
      return;
    }
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    mic.rec = rec;
    state.micActive = true;
    setMicButton(true);
    setMicNote(sayGuideFor(context), 'listen', context);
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
        setMicNote('I did not hear anything. Tap 🎤 and say the word!', 'soft', context);
      } else if (code === 'not-allowed' || code === 'service-not-allowed') {
        setMicNote('The microphone is off. Ask a grown-up to allow it, or just tap and play!', 'soft', context);
      } else if (code === 'network') {
        setMicNote('The microphone needs the internet here. You can still tap and play!', 'soft', context);
      } else {
        setMicNote('Oops! I could not hear that. Tap 🎤 to try again!', 'soft', context);
      }
    };
    rec.onend = function () {
      if (state.micActive) {
        stopMic(true);
        if (!state.muted) setMicNote('I did not hear anything. Tap 🎤 and say the word!', 'soft', context);
      }
    };
    try {
      rec.start();
      clearTimeout(mic.timer);
      mic.timer = setTimeout(function () {
        if (!state.micActive) return;
        stopMic(true);
        setMicNote('Tap 🎤 to try again!', 'soft', context);
      }, 9000);
    } catch (e) {
      stopMic(true);
      setMicNote('The microphone is busy. Try again in a second!', 'soft', context);
    }
  }

  /* ============================================================
     STEP 1 · PICK BUDDY & DECK
     ============================================================ */
  function applyDeckTheme() {
    var d = DECKS[state.deckId];
    if (!d) return;
    var root = document.documentElement.style;
    root.setProperty('--deck', d.color);
    root.setProperty('--deck-deep', d.colorDeep);
    root.setProperty('--deck-soft', d.colorSoft);
    var em = $('deckChipEmoji'), ti = $('deckChipTitle');
    if (em) em.textContent = d.emoji;
    if (ti) ti.textContent = d.title;
  }
  function renderDeckCards() {
    var box = $('deckGrid');
    if (!box || !DATA) return;
    box.innerHTML = '';
    DATA.decks.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'deck-card';
      b.setAttribute('data-deck', d.id);
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', d.title + ', ' + d.words.length + ' words. ' + d.tagline);
      b.style.setProperty('--d', d.color);
      b.style.setProperty('--d-deep', d.colorDeep);
      b.style.setProperty('--d-soft', d.colorSoft);
      b.innerHTML =
        '<span class="deck-top">' +
          '<span class="deck-emoji" aria-hidden="true">' + d.emoji + '</span>' +
          '<span class="deck-check" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#ic-check"></use></svg></span>' +
        '</span>' +
        '<span class="deck-title notranslate">' + esc(d.title) + '</span>' +
        '<span class="deck-tag">' + esc(d.tagline) + '</span>' +
        '<span class="deck-foot">' +
          '<span class="deck-count">' + d.words.length + ' words</span>' +
          '<span class="deck-sample" aria-hidden="true">' + d.sample.join('') + '</span>' +
        '</span>';
      b.addEventListener('click', function () { selectDeck(d.id); });
      box.appendChild(b);
    });
  }
  function updateStart() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var d = currentDeck();
    var sub = $('startSub'), btn = $('startBtn');
    if (b && d) {
      sub.textContent = b.name + ' is ready for ' + d.title + '!';
      btn.classList.add('is-ready');
    } else if (b) {
      sub.textContent = b.name + ' is ready!';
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
    setSay($('pickSay'), 'Hi! I am ' + BUDDIES[key].name + '! Pick a word deck, then tap Start Learning!');
    if (!(opts && opts.silent)) playFx('plop');
  }
  function selectDeck(id, opts) {
    if (!DECKS[id]) return;
    state.deckId = id;
    applyDeckTheme();
    qsa('.deck-card[data-deck]').forEach(function (btn) {
      var on = btn.getAttribute('data-deck') === id;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    updateStart();
    if (!(opts && opts.silent)) {
      playFx('plop');
      var d = DECKS[id];
      setSay($('pickSay'), d.emoji + ' ' + d.title + '! ' + d.words.length + ' words to learn. So fun!');
    }
  }
  function onStart() {
    if (!state.ready) {
      setSay($('pickSay'), 'One moment! The words are still loading...');
      return;
    }
    if (!state.buddy) {
      playFx('boop');
      flash($('buddyGrid'));
      setSay($('pickSay'), 'Pick a buddy first! Tap a friend below, then let\'s build words!');
      return;
    }
    enterLearn();
  }

  /* ============================================================
     STEP 2 · LEARN THE WORDS FIRST! (Centered Flashcard Mode)
     ============================================================ */
  function buildDots() {
    var box = $('progressDots');
    var deck = currentDeck();
    if (!box || !deck) return;
    if (box.children.length === deck.words.length) return;
    box.innerHTML = '';
    deck.words.forEach(function () {
      var s = document.createElement('span');
      s.className = 'dot';
      box.appendChild(s);
    });
  }
  function updateDots() {
    var box = $('progressDots');
    if (!box) return;
    Array.prototype.forEach.call(box.children, function (dot, i) {
      dot.classList.toggle('is-now', i === state.cardIndex);
      dot.classList.toggle('is-done', i < state.cardIndex);
    });
  }
  function setQuizButtonLabel() {
    var deck = currentDeck();
    var qbtn = $('quizBtn');
    if (!deck || !qbtn) return;
    var isLast = state.cardIndex === deck.words.length - 1;
    qbtn.innerHTML = isLast
      ? 'Play Memory Quiz! <span aria-hidden="true">&rarr;</span>'
      : 'Skip to Quiz <span aria-hidden="true">&rarr;</span>';
    qbtn.classList.toggle('pulse', isLast);
  }
  function renderCard(opts) {
    opts = opts || {};
    var deck = currentDeck();
    if (!deck) return;
    var w = deck.words[state.cardIndex];
    if (!w) return;
    var vi = $('flashVisual');
    vi.innerHTML = wordVisualHtml(w);
    $('flashWord').textContent = w.word;
    $('flashPhrase').textContent = w.phrase;
    $('flashSaid').hidden = !state.said[w.id];
    $('cardCount').textContent = (state.cardIndex + 1) + ' / ' + deck.words.length;
    $('backBtn').disabled = (state.cardIndex === 0);
    $('nextBtn').disabled = (state.cardIndex === deck.words.length - 1);
    $('deckChipEmoji').textContent = deck.emoji;
    $('deckChipTitle').textContent = deck.title;
    setQuizButtonLabel();
    updateDots();
    setCheer($('sayCheer'), '');
    setMicNote('', '', 'learn');

    var card = $('flashcard');
    if (opts.animate !== false) {
      card.classList.remove('card-in');
      void card.offsetWidth;
      card.classList.add('card-in');
    }
    clearTimeout(cardSpeakTimer);
    if (opts.speak !== false) {
      var atIndex = state.cardIndex, token = state.quiz.token;
      cardSpeakTimer = setTimeout(function () {
        if (state.phase !== 'learn' || state.cardIndex !== atIndex) return;
        if (state.quiz.token !== token) return;
        readWordOnly(deck.words[atIndex]);
      }, 260);
    }
    var sr = $('srStatus');
    if (sr) sr.textContent = 'Word ' + (state.cardIndex + 1) + ' of ' + deck.words.length + ': ' + w.word;
  }
  function enterLearn() {
    if (!state.buddy) return;
    stopMic(true); cancelSpeech(); clearTimeout(autoSpeakTimer);
    state.phase = 'learn';
    state.cardIndex = 0;
    state.said = {};
    state.quiz.token += 1;
    $('pick').hidden = true;
    $('learn').hidden = false;
    $('quiz').hidden = true;
    var b = BUDDIES[state.buddy];
    var img = $('learnBuddyImg');
    img.src = b.img; img.alt = b.name; img.width = b.w; img.height = b.h;
    $('learnBuddyName').textContent = b.name;
    applyDeckTheme();
    buildDots();
    renderCard({ speak: true, animate: false });
    playFx('plop');
    window.scrollTo(0, 0);
  }
  function goNext() {
    var deck = currentDeck();
    if (state.phase !== 'learn' || !deck) return;
    if (state.cardIndex >= deck.words.length - 1) return;
    state.cardIndex += 1;
    stopMic(true); cancelSpeech();
    playFx('tick');
    renderCard({ speak: true, animate: true });
  }
  function goPrev() {
    if (state.phase !== 'learn') return;
    if (state.cardIndex <= 0) return;
    state.cardIndex -= 1;
    stopMic(true); cancelSpeech();
    playFx('tick');
    renderCard({ speak: true, animate: true });
  }
  function ensureSoundOn() {
    if (state.muted) setMuted(false);
  }
  function hearCurrent() {
    var w = currentWord();
    if (!w || state.phase !== 'learn') return;
    ensureSoundOn();
    playFx('tick');
    readWordPlusPhrase(w);
    var btn = $('hearBtn');
    btn.classList.add('is-speaking');
    setTimeout(function () { btn.classList.remove('is-speaking'); }, 900);
    var sr = $('srStatus');
    if (sr) sr.textContent = cap(w.word) + '! ' + w.phrase;
  }
  function backToPick() {
    stopMic(true); cancelSpeech(); clearTimeout(autoSpeakTimer); clearTimeout(cardSpeakTimer);
    state.quiz.token += 1;
    state.phase = 'pick';
    $('pick').hidden = false;
    $('learn').hidden = true;
    $('quiz').hidden = true;
    updateStart();
    setSay($('pickSay'), 'Pick a buddy and a word deck to start!');
    window.scrollTo(0, 0);
  }
  function backToLearn() {
    stopMic(true); cancelSpeech(); clearTimeout(autoSpeakTimer);
    state.quiz.token += 1;
    state.phase = 'learn';
    state.quiz.locked = false;
    $('pick').hidden = true;
    $('learn').hidden = false;
    $('quiz').hidden = true;
    renderCard({ speak: false, animate: false });
    window.scrollTo(0, 0);
  }

  /* ---------- mute toggle ---------- */
  function setMuted(m) {
    state.muted = !!m;
    if (state.muted) cancelSpeech();
    [$('muteBtn'), $('quizMuteBtn')].forEach(function (btn) {
      if (!btn) return;
      btn.classList.toggle('is-muted', state.muted);
      btn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
      btn.setAttribute('aria-label', state.muted ? 'Sound off. Tap to turn sound on.' : 'Sound on. Tap to mute.');
    });
    [$('muteLabel'), $('quizMuteLabel')].forEach(function (el) {
      if (el) el.textContent = state.muted ? 'Sound Off' : 'Sound On';
    });
  }
  function toggleMute() {
    setMuted(!state.muted);
    if (!state.muted) playFx('plop');
  }

  /* ============================================================
     STEP 3 · MEMORY QUIZ GAME! (6 rounds, 2 modes mixed)
     ============================================================ */
  function showHint(text) {
    var box = $('hintBox');
    $('hintText').textContent = text;
    box.hidden = false;
    box.classList.remove('is-nudge');
    void box.offsetWidth;
    box.classList.add('is-nudge');
  }
  function hideHint() {
    var box = $('hintBox');
    if (!box) return;
    box.hidden = true;
    box.classList.remove('is-nudge');
    $('hintText').textContent = '';
  }
  function startQuiz() {
    if (!state.ready || !state.buddy) return;
    stopMic(true); cancelSpeech(); clearTimeout(autoSpeakTimer); clearTimeout(cardSpeakTimer);
    var deck = currentDeck();
    if (!deck) return;
    var q = state.quiz;
    q.token += 1;
    var picked = shuffle(deck.words).slice(0, Math.min(QUIZ_ROUNDS, deck.words.length));
    var startListen = Math.random() < 0.5;
    q.rounds = picked.map(function (w, i) {
      var mode = (((i % 2 === 0) === startListen) ? 'listen' : 'picture');
      var others = shuffle(deck.words.filter(function (x) { return x.id !== w.id; })).slice(0, 2);
      var choices = shuffle([w].concat(others)).map(function (x) { return x.id; });
      return { wordId: w.id, mode: mode, choices: choices };
    });
    q.round = 0;
    q.correct = 0;
    q.locked = false;
    q.done = false;
    q.wrongTries = 0;
    q.current = null;

    state.phase = 'quiz';
    $('pick').hidden = true;
    $('learn').hidden = true;
    $('quiz').hidden = false;
    renderRound();
    window.scrollTo(0, 0);
  }
  function renderRound() {
    var q = state.quiz;
    var r = q.rounds[q.round];
    if (!r) return;
    var w = WORD_BY_ID[r.wordId];
    if (!w) return;
    q.locked = false;
    q.done = false;
    q.current = { round: q.round, wordId: w.id, mode: r.mode, choices: r.choices.slice() };

    stopMic(true);
    cancelSpeech();
    clearTimeout(autoSpeakTimer);
    hideHint();
    setCheer($('quizCheer'), '');
    setMicNote('', '', 'quiz');

    $('quizRound').textContent = 'Round ' + (q.round + 1) + ' of ' + q.rounds.length;
    $('quizScoreText').textContent = q.correct + ' / ' + q.rounds.length;
    $('quizScore').classList.toggle('is-complete', q.correct >= q.rounds.length);

    var prompt = $('quizPrompt');
    if (r.mode === 'picture') {
      if (ART[w.id]) {
        prompt.innerHTML = 'Which word means <span class="prompt-art" aria-hidden="true">' + wordVisualHtml(w) + '</span>?';
      } else {
        prompt.innerHTML = 'Which word means <span class="prompt-emoji" aria-hidden="true">' + w.emoji + '</span>?';
      }
      prompt.setAttribute('aria-label', 'Which word means this picture?');
      $('quizHearBtn').hidden = true;
    } else {
      prompt.innerHTML = '<span class="prompt-sound" aria-hidden="true">&#128266;</span><span>Listen &amp; pick!</span>';
      prompt.removeAttribute('aria-label');
      $('quizHearBtn').hidden = false;
    }

    var box = $('quizChoices');
    box.innerHTML = '';
    r.choices.forEach(function (id) {
      var cw = WORD_BY_ID[id];
      if (!cw) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'choice';
      b.setAttribute('data-word', id);
      b.setAttribute('aria-label', cw.word);
      var inner = '';
      if (r.mode === 'listen') {
        inner += '<span class="choice-art" aria-hidden="true">' + wordVisualHtml(cw) + '</span>';
      }
      inner += '<span class="choice-name notranslate">' + esc(cw.word) + '</span>';
      b.innerHTML = inner;
      b.addEventListener('click', function () { onQuizChoice(id, b); });
      box.appendChild(b);
    });

    setSay($('quizSay'), r.mode === 'picture'
      ? 'Look at the picture and tap the right word!'
      : 'Listen and tap the right word!');

    if (r.mode === 'listen') {
      var token = q.token, roundAt = q.round;
      autoSpeakTimer = setTimeout(function () {
        if (state.phase !== 'quiz' || state.quiz.token !== token || state.quiz.round !== roundAt) return;
        if (state.quiz.locked || state.quiz.done) return;
        playHearWord(true);
      }, 480);
    }

    var sr2 = $('srStatus2');
    if (sr2) sr2.textContent = r.mode === 'picture'
      ? 'Round ' + (q.round + 1) + ' of ' + q.rounds.length + '. Which word means this picture?'
      : 'Round ' + (q.round + 1) + ' of ' + q.rounds.length + '. Listen and pick!';
  }
  function playHearWord(isAuto) {
    var q = state.quiz;
    if (state.phase !== 'quiz' || !q.current) return;
    var w = WORD_BY_ID[q.current.wordId];
    if (!w) return;
    if (!isAuto) ensureSoundOn();
    cancelSpeech();
    speak(w.sayWord || w.word);
    var btn = $('quizHearBtn');
    if (btn) {
      btn.classList.add('is-speaking');
      setTimeout(function () { btn.classList.remove('is-speaking'); }, 800);
    }
  }
  function onQuizChoice(wordId, btn) {
    var q = state.quiz;
    if (state.phase !== 'quiz' || q.locked || q.done || !q.current) return;
    var cur = WORD_BY_ID[q.current.wordId];
    var picked = WORD_BY_ID[wordId];
    if (!cur || !picked) return;

    if (wordId === cur.id) {
      q.locked = true;
      cancelSpeech();
      stopMic(true);
      clearTimeout(autoSpeakTimer);
      btn.classList.remove('is-try');
      btn.classList.add('is-correct');
      qsa('#quizChoices .choice').forEach(function (el) {
        if (el !== btn) el.classList.add('is-dim');
      });
      hideHint();
      playFx('chime');
      fireConfetti(24, { spark: true });
      q.correct += 1;
      $('quizScoreText').textContent = q.correct + ' / ' + q.rounds.length;
      setCheer($('quizCheer'), 'Yes! ' + cap(cur.word) + '! ⭐');
      setSay($('quizSay'), 'Great job! You found ' + cur.word + '!');
      var sr2 = $('srStatus2');
      if (sr2) sr2.textContent = 'Yes! ' + cur.word + '!';
      var token = q.token;
      setTimeout(function () {
        if (state.phase !== 'quiz' || state.quiz.token !== token) return;
        q.round += 1;
        if (q.round >= q.rounds.length) finishQuiz();
        else renderRound();
      }, 1050);
      return;
    }

    /* gentle wrong answer: no buzzer, no lock-out — just a kind hint */
    q.wrongTries += 1;
    playFx('boop');
    btn.classList.remove('is-try');
    void btn.offsetWidth;
    btn.classList.add('is-try');
    setTimeout(function () { btn.classList.remove('is-try'); }, 480);
    showHint(cur.quizHint);
    setSay($('quizSay'), 'Good try! Tap another word!');
    setCheer($('quizCheer'), '');
    var sr = $('srStatus2');
    if (sr) sr.textContent = cur.quizHint;
  }
  function finishQuiz() {
    var q = state.quiz;
    q.locked = true;
    q.done = true;
    openCelebration();
  }

  /* ============================================================
     STEP 4 · WORD MASTER! CELEBRATION MODAL
     ============================================================ */
  function clearWaves() {
    waveTimers.forEach(function (t) { clearTimeout(t); });
    waveTimers = [];
  }
  function celebrateConfetti() {
    fireConfetti(64);
    waveTimers.push(setTimeout(function () { fireConfetti(36); }, 650));
    waveTimers.push(setTimeout(function () { fireConfetti(36); }, 1300));
  }
  function openCelebration() {
    state.phase = 'celebrate';
    stopMic(true); cancelSpeech(); clearTimeout(autoSpeakTimer); clearTimeout(cardSpeakTimer);
    var deck = currentDeck();
    var b = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var img = $('celebBuddyImg');
    img.src = b.img; img.alt = b.name; img.width = b.w; img.height = b.h;
    $('celebBuddyName').textContent = b.name;
    var q = state.quiz;
    $('celebStarsText').textContent = q.correct + ' / ' + q.rounds.length + ' words remembered!';
    $('celebText').textContent = 'You remembered all ' + q.rounds.length + ' words in ' + (deck ? deck.title : 'this deck') + '!';
    $('celebration').hidden = false;
    document.body.classList.add('modal-open');
    var panel = $('celebration');
    panel.scrollTop = 0;
    playFx('fanfare');
    celebrateConfetti();
    var sr2 = $('srStatus2');
    if (sr2) sr2.textContent = 'Word Master! ' + q.correct + ' of ' + q.rounds.length + ' words remembered!';
    try { $('playAgainBtn').focus({ preventScroll: true }); } catch (e) {}
  }
  function closeCelebration() {
    $('celebration').hidden = true;
    document.body.classList.remove('modal-open');
    clearWaves();
  }
  function onPlayAgain() {
    closeCelebration();
    startQuiz();
  }
  function onTryAnother() {
    closeCelebration();
    backToPick();
    var dg = $('deckGrid');
    if (dg) {
      setTimeout(function () {
        try { dg.scrollIntoView({ block: 'center', inline: 'nearest', behavior: prefersReduced() ? 'auto' : 'smooth' }); } catch (e) {}
      }, 80);
    }
  }

  /* ---------- confetti ---------- */
  function fireConfetti(count, opts) {
    if (prefersReduced()) return;
    var layer = $('confettiLayer');
    if (!layer) return;
    opts = opts || {};
    var n = count || 40;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('span');
      p.className = 'confetti' + (opts.spark ? ' is-spark' : '');
      p.style.left = (Math.random() * 100).toFixed(1) + 'vw';
      p.style.background = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      var dur = (opts.spark ? 1.0 : 1.6) + Math.random() * (opts.spark ? 0.7 : 1.2);
      p.style.animationDuration = dur.toFixed(2) + 's';
      p.style.animationDelay = (Math.random() * (opts.spark ? 0.12 : 0.5)).toFixed(2) + 's';
      p.style.width = (opts.spark ? 7 + Math.random() * 5 : 8 + Math.random() * 5).toFixed(1) + 'px';
      p.style.height = (opts.spark ? 7 + Math.random() * 5 : 12 + Math.random() * 7).toFixed(1) + 'px';
      if (opts.spark) p.style.borderRadius = '50%';
      layer.appendChild(p);
      (function (el, ms) {
        setTimeout(function () { if (el && el.parentNode) el.parentNode.removeChild(el); }, ms);
      })(p, Math.ceil((dur + 0.9) * 1000));
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  function bindEvents() {
    qsa('.buddy[data-buddy]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectBuddy(btn.getAttribute('data-buddy')); });
    });
    $('startBtn').addEventListener('click', onStart);
    $('backBtn').addEventListener('click', goPrev);
    $('nextBtn').addEventListener('click', goNext);
    $('hearBtn').addEventListener('click', hearCurrent);
    $('micBtn').addEventListener('click', onMicClick);
    $('quizBtn').addEventListener('click', startQuiz);
    $('quizHearBtn').addEventListener('click', function () { playHearWord(false); });
    $('quizMicBtn').addEventListener('click', onMicClick);
    $('quizBackBtn').addEventListener('click', backToLearn);
    $('changeDeckBtn').addEventListener('click', backToPick);
    $('muteBtn').addEventListener('click', toggleMute);
    $('quizMuteBtn').addEventListener('click', toggleMute);
    $('playAgainBtn').addEventListener('click', onPlayAgain);
    $('tryAnotherBtn').addEventListener('click', onTryAnother);

    micBtns.push(
      { btn: $('micBtn'), lbl: $('micLabel'), context: 'learn', idleLabel: 'Say it! Say the word out loud' },
      { btn: $('quizMicBtn'), lbl: $('quizMicLabel'), context: 'quiz', idleLabel: 'Say it! Say the word you think is right' }
    );

    document.addEventListener('keydown', function (ev) {
      var k = ev && ev.key;
      if (k === 'Escape' || k === 'Esc') {
        if (state.micActive) stopMic(false);
        return;
      }
      if (state.phase === 'learn' && !ev.altKey && !ev.ctrlKey && !ev.metaKey) {
        if (k === 'ArrowRight') goNext();
        else if (k === 'ArrowLeft') goPrev();
      }
    });
  }

  function init() {
    bindEvents();

    var params = {};
    try {
      var qs = new URLSearchParams(window.location.search);
      params.buddy = qs.get('buddy');
      params.deck = qs.get('deck');
    } catch (e) {}

    setMuted(false);
    updateStart();

    fetch('words.json', { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        DATA = data;
        DECKS = {};
        WORD_BY_ID = {};
        (data.decks || []).forEach(function (d) {
          DECKS[d.id] = d;
          (d.words || []).forEach(function (w) { WORD_BY_ID[w.id] = w; });
        });
        renderDeckCards();
        var firstId = (data.decks && data.decks[0]) ? data.decks[0].id : 'food';
        var startDeck = (params.deck && DECKS[params.deck]) ? params.deck : firstId;
        selectDeck(startDeck, { silent: true });
        if (params.buddy && BUDDIES[params.buddy]) selectBuddy(params.buddy, { silent: true });
        else updateStart();
        state.ready = true;
        updateStart();
      })
      .catch(function (err) {
        try { if (window.console && console.warn) console.warn('Word Builder: could not load words.json', err); } catch (e) {}
        setSay($('pickSay'), 'Oops! I could not load the words. Please refresh the page!');
      });
  }

  /* ---------- small QA hook (read-only state snapshot) ---------- */
  window.WordBuilder = {
    hasSpeechRecognition: function () { return !!getSpeechRecognition(); },
    getDecks: function () {
      if (!DATA) return [];
      return DATA.decks.map(function (d) {
        return { id: d.id, title: d.title, emoji: d.emoji, wordCount: d.words.length };
      });
    },
    getWords: function (deckId) {
      var d = DECKS[deckId];
      return d ? d.words.map(function (w) { return { id: w.id, word: w.word, emoji: w.emoji, phrase: w.phrase, sayWord: w.sayWord, quizHint: w.quizHint }; }) : [];
    },
    getState: function () {
      var q = state.quiz;
      var d = currentDeck();
      var said = Object.keys(state.said).filter(function (k) { return !!state.said[k]; });
      return {
        ready: state.ready,
        phase: state.phase,
        buddy: state.buddy,
        deck: state.deckId,
        deckTitle: d ? d.title : null,
        cardIndex: state.cardIndex,
        cardTotal: d ? d.words.length : 0,
        currentWord: (d && d.words[state.cardIndex]) ? d.words[state.cardIndex].word : null,
        saidCount: said.length,
        said: said,
        muted: state.muted,
        micActive: state.micActive,
        lastFx: state.lastFx,
        fxCount: state.fxCount,
        quiz: {
          round: q.round,
          total: q.rounds.length,
          correct: q.correct,
          locked: q.locked,
          done: q.done,
          wrongTries: q.wrongTries,
          mode: q.current ? q.current.mode : null,
          wordId: q.current ? q.current.wordId : null,
          choices: q.current ? q.current.choices.slice() : [],
          plan: q.rounds.map(function (r) { return { wordId: r.wordId, mode: r.mode, choices: r.choices.slice() }; }),
          finished: state.phase === 'celebrate'
        }
      };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
