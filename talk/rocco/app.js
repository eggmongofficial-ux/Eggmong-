/* ============================================================
   EGGMONG · Talk with Rocco! — internal test prototype
   Static only: pre-recorded MP3 clips + optional browser speech.
   No backend, no accounts, no storage of any child data.
   ============================================================ */
(function () {
  'use strict';

  var CLIPS = {
    hello: {
      src: '../../audio/rocco-hello.mp3',
      text: 'Hi friend! I am Rocco, your smiley robot! Want to learn about AI together?'
    },
    ai: {
      src: '../../audio/rocco-what-is-ai.mp3',
      text: 'Great question! AI is a smart helper inside computers that learns patterns and helps people solve puzzles!'
    },
    help: {
      src: '../../audio/rocco-how-help.mp3',
      text: 'AI can help us practice English, find fun songs, and explore new ideas \u2014 always with a grown-up nearby!'
    },
    safe: {
      src: '../../audio/rocco-safe-rule.mp3',
      text: 'Remember our Golden Rule: never tell a computer your real name, address, or secret password! Good job!'
    },
    turn: {
      src: '../../audio/rocco-your-turn.mp3',
      text: "Awesome! Tell me your favorite color or animal, and let's make a story together!"
    }
  };

  var MISSION_KEYS = ['hello', 'ai', 'help', 'safe'];
  var CELEBRATE_TEXT = "\ud83c\udf89 You did it! You're an AI Explorer! High five, friend!";
  var LISTEN_HINT = 'Tap, then say: Hello \u00b7 AI \u00b7 Help \u00b7 Safety \u00b7 Color';

  var stage = document.getElementById('stage');
  var sayEl = document.getElementById('say');
  var scoreEl = document.getElementById('score');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card[data-clip]'));
  var micBtn = document.getElementById('mic-btn');
  var micSub = document.getElementById('mic-sub');
  var heardEl = document.getElementById('heard');
  var consent = document.getElementById('mic-consent');
  var micNote = document.getElementById('mic-note');
  var grownup = document.getElementById('grownup');
  var detailsEl = document.getElementById('grownup-details');
  var celebrateEl = document.getElementById('celebrate');

  var audios = {};
  var currentKey = null;
  var done = {};
  var celebrated = false;

  // ---------- preload the 5 pre-recorded clips ----------
  Object.keys(CLIPS).forEach(function (key) {
    var a = new Audio();
    a.preload = 'auto';
    a.src = CLIPS[key].src;
    a.addEventListener('ended', function () { onClipEnded(key); });
    a.addEventListener('error', function () {
      if (currentKey === key) {
        currentKey = null;
        stage.classList.remove('is-speaking');
        clearPlayingCards();
        setBubble("Oops! Rocco's voice could not load. Please check the internet and try again. \ud83d\ude4f");
      }
    });
    audios[key] = a;
  });

  // ---------- speech bubble ----------
  function setBubble(text) {
    sayEl.textContent = text;
    sayEl.classList.remove('pop');
    void sayEl.offsetWidth;
    sayEl.classList.add('pop');
  }

  function clearPlayingCards() {
    cards.forEach(function (c) { c.classList.remove('is-playing'); });
  }

  function stopAllAudio() {
    Object.keys(audios).forEach(function (k) {
      var a = audios[k];
      if (!a.paused) a.pause();
      try { a.currentTime = 0; } catch (e) {}
    });
    clearPlayingCards();
  }

  // ---------- play a Rocco clip ----------
  function playClip(key, opts) {
    opts = opts || {};
    var clip = CLIPS[key];
    if (!clip) return;

    if (listening) stopListening();
    stopAllAudio();

    currentKey = key;
    setBubble(clip.text);
    stage.classList.remove('is-listening');
    stage.classList.add('is-speaking');
    if (opts.card) opts.card.classList.add('is-playing');

    var a = audios[key];
    try { a.currentTime = 0; } catch (e) {}
    var promise = a.play();
    if (promise && typeof promise.catch === 'function') {
      promise.catch(function () {
        if (currentKey !== key) return;
        currentKey = null;
        stage.classList.remove('is-speaking');
        clearPlayingCards();
        setBubble('Tap the card again so Rocco can talk! \ud83d\ude0a');
      });
    }

    markDone(key);
  }

  function onClipEnded(key) {
    if (currentKey !== key) return;
    currentKey = null;
    stage.classList.remove('is-speaking');
    clearPlayingCards();

    if (key === 'turn') {
      setBubble('\ud83c\udfa8 Your turn! Say your favorite color or animal out loud \u2014 a grown-up can write your story down!');
      return;
    }

    if (allMissionsDone() && !celebrated) {
      celebrated = true;
      setTimeout(function () {
        if (currentKey) return;
        setBubble(CELEBRATE_TEXT);
        showCelebration();
      }, 400);
      return;
    }

    // 'safe' keeps the Golden Rule on screen; others keep their subtitle.
  }

  // ---------- mission cards ----------
  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      playClip(card.getAttribute('data-clip'), { card: card });
    });
  });

  function markDone(key) {
    if (MISSION_KEYS.indexOf(key) === -1 || done[key]) return;
    done[key] = true;
    var card = document.querySelector('.card[data-clip="' + key + '"]');
    if (card) card.classList.add('done');

    var count = MISSION_KEYS.filter(function (k) { return done[k]; }).length;
    scoreEl.textContent = '\u2b50 ' + count + ' / 4';
    scoreEl.classList.remove('bump');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('bump');
  }

  function allMissionsDone() {
    return MISSION_KEYS.every(function (k) { return done[k]; });
  }

  function showCelebration() {
    celebrateEl.hidden = false;
    clearTimeout(showCelebration._t);
    showCelebration._t = setTimeout(function () { celebrateEl.hidden = true; }, 2800);
    launchConfetti();
  }

  function launchConfetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var colors = ['#FFC93C', '#4FD6C8', '#FF8E86', '#6C5CE7', '#6FA8FF', '#FFE39A'];
    var layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('span');
      s.className = 'confetti';
      s.style.left = (Math.random() * 100).toFixed(1) + 'vw';
      s.style.background = colors[i % colors.length];
      s.style.animationDuration = (2.2 + Math.random() * 1.2).toFixed(2) + 's';
      s.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 4300);
  }

  // ---------- optional Voice Try-It (browser speech recognition) ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var micSupported = !!SR;
  var rec = null;
  var listening = false;
  var micArmed = false;
  var listenTimer = null;
  var gotResult = false;
  var lastError = false;

  if (!micSupported) {
    consent.disabled = true;
    micNote.textContent = "Voice Try-It isn't supported in this browser. Rocco's 4 mission cards work everywhere!";
  }

  function updateMicSub() {
    if (!micSupported) {
      micSub.textContent = 'Not available in this browser \u2014 tap the cards above!';
    } else if (listening) {
      micSub.textContent = 'Listening\u2026 say: Hello \u00b7 AI \u00b7 Help \u00b7 Safety \u00b7 Color';
    } else if (!micArmed) {
      micSub.textContent = 'Grown-up: switch on Voice Try-It above first';
    } else {
      micSub.textContent = LISTEN_HINT;
    }
  }

  consent.addEventListener('change', function () {
    micArmed = consent.checked;
    if (micArmed) {
      micNote.textContent = 'Voice Try-It is on for this visit only. Tap the \ud83c\udfa4 button and say Hello! EGGMONG never records or stores your voice.';
    } else {
      stopListening();
      micNote.textContent = "Optional. Uses your browser's speech tool for one short phrase. EGGMONG never records or stores audio.";
    }
    updateMicSub();
  });

  function stopListening() {
    if (rec && listening) {
      try { rec.stop(); } catch (e) {}
    }
    listening = false;
    clearTimeout(listenTimer);
    micBtn.classList.remove('is-listening');
    micBtn.setAttribute('aria-pressed', 'false');
    stage.classList.remove('is-listening');
    updateMicSub();
  }

  function startListening() {
    if (!micSupported) {
      setBubble("Voice Try-It isn't available in this browser. Tap a mission card instead! \ud83d\ude0a");
      return;
    }
    if (!micArmed) {
      if (detailsEl) detailsEl.open = true;
      grownup.classList.remove('attention');
      void grownup.offsetWidth;
      grownup.classList.add('attention');
      try { grownup.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { grownup.scrollIntoView(); }
      setBubble('Ask a grown-up to switch on Voice Try-It first! \u261d\ufe0f');
      return;
    }
    if (listening) { stopListening(); return; }

    stopAllAudio();
    currentKey = null;
    stage.classList.remove('is-speaking', 'is-listening');
    heardEl.hidden = true;
    gotResult = false;
    lastError = false;

    try { rec = new SR(); } catch (e) {
      setBubble("Oops! Voice Try-It couldn't start. Tap a mission card instead! \ud83d\ude0a");
      return;
    }
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onstart = function () {
      listening = true;
      micBtn.classList.add('is-listening');
      micBtn.setAttribute('aria-pressed', 'true');
      stage.classList.add('is-listening');
      updateMicSub();
      clearTimeout(listenTimer);
      listenTimer = setTimeout(function () {
        try { rec.stop(); } catch (e) {}
      }, 8000);
    };

    rec.onresult = function (event) {
      gotResult = true;
      var transcript = '';
      try { transcript = event.results[0][0].transcript || ''; } catch (e) {}
      handleSpeech(transcript);
    };

    rec.onerror = function (event) {
      lastError = true;
      var err = event && event.error ? event.error : '';
      if (err === 'no-speech' || err === 'aborted') {
        setBubble("I didn't hear anything! Tap the \ud83c\udfa4 and say Hello!");
      } else if (err === 'not-allowed' || err === 'service-not-allowed') {
        setBubble('The microphone is off. Ask a grown-up to allow it, or tap a mission card!');
      } else if (err === 'network') {
        setBubble('Voice Try-It needs the internet here. Tap a mission card instead! \ud83d\ude0a');
      } else {
        setBubble("Oops! I couldn't hear that. Try again or tap a mission card!");
      }
    };

    rec.onend = function () {
      listening = false;
      clearTimeout(listenTimer);
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
      stage.classList.remove('is-listening');
      updateMicSub();
      if (!gotResult && !lastError) {
        setBubble("I didn't hear anything! Tap the \ud83c\udfa4 and say Hello!");
      }
    };

    try {
      rec.start();
    } catch (e) {
      listening = false;
      updateMicSub();
      setBubble('Oops! Voice Try-It is busy. Try again in a second!');
    }
  }

  micBtn.addEventListener('click', startListening);

  function handleSpeech(transcript) {
    var clean = String(transcript || '').trim();
    if (!clean) {
      setBubble("I didn't catch that! Tap the \ud83c\udfa4 and say Hello!");
      return;
    }
    heardEl.hidden = false;
    heardEl.textContent = 'You said: \u201c' + clean + '\u201d';
    var key = matchIntent(clean.toLowerCase());
    if (key) {
      playClip(key);
    } else {
      setBubble("Hmm, I didn't catch that! Try saying: Hello \u00b7 AI \u00b7 Help \u00b7 Safety \u00b7 Color");
    }
  }

  function matchIntent(t) {
    var text = ' ' + t.replace(/[^a-z']+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    function hasWord(list) {
      for (var i = 0; i < list.length; i++) {
        if (text.indexOf(' ' + list[i] + ' ') !== -1) return true;
      }
      return false;
    }

    if (/\b(hello|hi|hey|howdy|rocco)\b/.test(text)) return 'hello';
    if (/\b(safe|safety|rule|rules|golden|password|passwords|secret|secrets|address|stranger)\b/.test(text)) return 'safe';
    if (/\b(color|colors|colour|colours|animal|animals|favorite|favourite|favorites)\b/.test(text)) return 'turn';
    if (/\b(help|helps|helping|english|song|songs|music|school|learn|learning|practice|idea|ideas|read|reading|story|stories)\b/.test(text)) return 'help';
    if (/\b(ai|artificial|intelligence|computer|computers|smart|robot)\b/.test(text)) return 'ai';

    var colorWords = ['red', 'blue', 'green', 'yellow', 'pink', 'purple', 'orange', 'black', 'white', 'brown', 'rainbow'];
    var animalWords = ['cat', 'cats', 'dog', 'dogs', 'puppy', 'kitten', 'dinosaur', 'unicorn', 'bear', 'lion', 'tiger', 'fish', 'bird', 'rabbit', 'bunny', 'elephant', 'monkey', 'panda', 'frog', 'duck', 'horse', 'sheep', 'cow', 'pig', 'fox', 'owl', 'whale', 'shark', 'dragon'];
    if (hasWord(colorWords) || hasWord(animalWords)) return 'turn';

    return null;
  }

  updateMicSub();
})();
