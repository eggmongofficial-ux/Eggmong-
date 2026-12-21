/* ============================================================
   EGGMONG · Ocean World — internal test prototype
   Static only: pre-recorded MP3 clips + optional browser speech.
   No backend, no accounts, no storage of any child data.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- content: 9 EGGMONG buddies ---------- */
  var BUDDIES = {
    eggmong: {
      name: 'Eggmong', img: '../../img/char-eggmong.jpg',
      clip: '../../audio/greet-eggmong.mp3',
      greet: "Hi! I'm Eggmong! I love making new friends. Let's dive into the ocean together!"
    },
    bemong: {
      name: 'Bemong', img: '../../img/char-bemong.jpg',
      clip: '../../audio/greet-bemong.mp3',
      greet: "Hello! I'm Bemong! Take your time and explore. The ocean is full of surprises!"
    },
    qumong: {
      name: 'Qumong', img: '../../img/char-qumong.jpg',
      clip: '../../audio/greet-qumong.mp3',
      greet: "Hi there! I'm Qumong! Let's celebrate every sea animal we find. Yay!"
    },
    raramong: {
      name: 'Raramong', img: '../../img/char-raramong.jpg',
      clip: '../../audio/greet-raramong.mp3',
      greet: "Hi! I'm Raramong! Let's sing and dance with the ocean friends!"
    },
    shumong: {
      name: 'Shumong', img: '../../img/char-shumong.jpg',
      clip: '../../audio/greet-shumong.mp3',
      greet: "Hello! I'm Shumong! I'm flying under the sea today. Let's learn together!"
    },
    jjamong: {
      name: 'Jjamong', img: '../../img/char-jjamong.jpg',
      clip: '../../audio/greet-jjamong.mp3',
      greet: "Hey! I'm Jjamong! I love exploring and finding new things. Let's dive in!"
    },
    byeolsarang: {
      name: 'Byeolsarang', img: '../../img/char-byeolsarang.jpg',
      clip: '../../audio/greet-byeolsarang.mp3',
      greet: "Hello! I'm Byeolsarang! Let's make a wish and find sea animals together!"
    },
    tamong: {
      name: 'Tamong', img: '../../img/char-tamong.jpg',
      clip: '../../audio/greet-tamong.mp3',
      greet: "Beep beep! I'm Tamong, the flying bus! Hop on, and let's dive into the ocean!"
    },
    rocco: {
      name: 'Rocco', img: '../../img/char-rocco.jpg',
      clip: '../../audio/rocco-hello.mp3',
      greet: 'Hi friend! I am Rocco, your smiley robot! Want to learn about AI together?'
    }
  };

  /* ---------- content: 6 sea animals ---------- */
  var ANIMALS = {
    crab: {
      word: 'CRAB', label: 'crab', emoji: '\uD83E\uDD80', sound: 'Click-clack!',
      clip: '../../audio/ocean-crab.mp3', quizClip: '../../audio/ocean-q-crab.mp3',
      text: 'Crab! A crab has big claws. Click-clack, click-clack! Can you say crab?'
    },
    fish: {
      word: 'FISH', label: 'fish', emoji: '\uD83D\uDC1F', sound: 'Splash, splash!',
      clip: '../../audio/ocean-fish.mp3', quizClip: '../../audio/ocean-q-fish.mp3',
      text: 'Fish! Fish swim fast with flappy fins. Splash, splash! Can you say fish?'
    },
    whale: {
      word: 'WHALE', label: 'whale', emoji: '\uD83D\uDC0B', sound: 'Whoosh, splash!',
      clip: '../../audio/ocean-whale.mp3', quizClip: '../../audio/ocean-q-whale.mp3',
      text: 'Whale! The whale is the biggest animal in the ocean. Whoosh, splash! Can you say whale?'
    },
    octopus: {
      word: 'OCTOPUS', label: 'octopus', emoji: '\uD83D\uDC19', sound: 'Wiggle, wiggle!',
      clip: '../../audio/ocean-octopus.mp3', quizClip: '../../audio/ocean-q-octopus.mp3',
      text: 'Octopus! An octopus has eight wiggly arms. Wiggle, wiggle! Can you say octopus?'
    },
    starfish: {
      word: 'STARFISH', label: 'starfish', emoji: '\uD83C\uDF1F', sound: 'Shine, shine!',
      clip: '../../audio/ocean-starfish.mp3', quizClip: '../../audio/ocean-q-starfish.mp3',
      text: 'Starfish! A starfish looks like a twinkly star. Shine, shine! Can you say starfish?'
    },
    turtle: {
      word: 'SEA TURTLE', label: 'sea turtle', emoji: '\uD83D\uDC22', sound: 'Swim, swim!',
      clip: '../../audio/ocean-turtle.mp3', quizClip: '../../audio/ocean-q-turtle.mp3',
      text: 'Sea turtle! A sea turtle carries a hard shell on its back. Swim, swim! Can you say sea turtle?'
    }
  };
  var ANIMAL_KEYS = ['crab', 'fish', 'whale', 'octopus', 'starfish', 'turtle'];
  var TOTAL_ANIMALS = ANIMAL_KEYS.length;
  var TOTAL_ROUNDS = 3;
  var YES_CLIP = '../../audio/ocean-yes.mp3';
  var TRYAGAIN_CLIP = '../../audio/ocean-tryagain.mp3';
  var BADGE_CLIP = '../../audio/ocean-badge.mp3';

  var HINT = { emoji: '\u261D\uFE0F', word: 'Tap a sea animal!', sound: 'Hear its name in English' };
  var STAR = '<span class="score-star" aria-hidden="true">\u2605</span>';
  var LISTEN_HINT = 'Tap, then say: crab \u00b7 fish \u00b7 whale \u00b7 octopus \u00b7 starfish \u00b7 sea turtle';

  /* ---------- DOM ---------- */
  function $(id) { return document.getElementById(id); }
  var pickSec = $('pick');
  var oceanSec = $('ocean');
  var pickSay = $('pickSay');
  var oceanSay = $('oceanSay');
  var buddyGrid = $('buddyGrid');
  var buddyBtns = Array.prototype.slice.call(document.querySelectorAll('.buddy[data-buddy]'));
  var pickedPill = $('pickedPill');
  var diveBtn = $('diveBtn');
  var diveTitle = $('diveTitle');
  var diveSub = $('diveSub');
  var oceanStage = $('oceanStage');
  var bubblesEl = $('bubbles');
  var buddyImg = $('buddyImg');
  var buddyTag = $('buddyTag');
  var scoreEl = $('score');
  var quizHud = $('quizHud');
  var quizRound = $('quizRound');
  var quizStars = $('quizStars');
  var wordbar = $('wordbar');
  var wbEmoji = $('wbEmoji');
  var wbWord = $('wbWord');
  var wbSound = $('wbSound');
  var quizBtn = $('quizBtn');
  var changeBtn = $('changeBtn');
  var toastEl = $('toast');
  var toastText = $('toastText');
  var celebration = $('celebration');
  var celebBackdrop = $('celebBackdrop');
  var celebText = $('celebText');
  var celebBuddyImg = $('celebBuddyImg');
  var celebBuddyName = $('celebBuddyName');
  var replayBtn = $('replayBtn');
  var celebClose = $('celebClose');
  var micBtn = $('micBtn');
  var micSub = $('micSub');
  var heardEl = $('heard');
  var consent = $('micConsent');
  var micNote = $('micNote');
  var grownup = $('grownup');
  var detailsEl = $('grownupDetails');

  var animalBtns = {};
  Array.prototype.forEach.call(document.querySelectorAll('.sea[data-animal]'), function (btn) {
    animalBtns[btn.getAttribute('data-animal')] = btn;
  });

  /* ---------- state (kept in memory only) ---------- */
  var state = {
    buddy: null,
    found: {},
    mode: 'explore', // 'explore' | 'quiz'
    allFoundCelebrated: false,
    quiz: { round: 0, order: [], stars: 0, locked: false, done: false, token: 0 }
  };
  var quizToken = 0;

  /* ---------- audio ---------- */
  var clipCache = {};
  function getAudio(src) {
    if (!clipCache[src]) {
      var a = new Audio();
      a.preload = 'auto';
      a.src = src;
      clipCache[src] = a;
    }
    return clipCache[src];
  }

  var currentAudio = null;
  var currentTimer = null;
  var currentBuddyBtn = null;

  function stopAudio() {
    if (currentAudio) {
      var a = currentAudio;
      currentAudio = null;
      a.onended = null;
      a.onerror = null;
      try { a.pause(); } catch (e) {}
      try { a.currentTime = 0; } catch (e) {}
    }
    clearTimeout(currentTimer);
    currentTimer = null;
    oceanStage.classList.remove('is-speaking');
    if (currentBuddyBtn) {
      currentBuddyBtn.classList.remove('is-speaking');
      currentBuddyBtn = null;
    }
    Array.prototype.forEach.call(document.querySelectorAll('.buddy.is-speaking'), function (b) {
      b.classList.remove('is-speaking');
    });
  }

  function playClip(src, opts) {
    opts = opts || {};
    stopAudio();
    var a = getAudio(src);
    currentAudio = a;
    oceanStage.classList.add('is-speaking');
    if (opts.buddyBtn) {
      currentBuddyBtn = opts.buddyBtn;
      opts.buddyBtn.classList.add('is-speaking');
    }

    function finish(spoke) {
      if (currentAudio !== a) return;
      clearTimeout(currentTimer);
      currentTimer = null;
      currentAudio = null;
      a.onended = null;
      a.onerror = null;
      oceanStage.classList.remove('is-speaking');
      if (currentBuddyBtn) {
        currentBuddyBtn.classList.remove('is-speaking');
        currentBuddyBtn = null;
      }
      if (!spoke) setOceanSay('Oops! The sound could not load. Please check the internet and try again.\u00A0\uD83D\uDE4F');
      if (opts.onDone) opts.onDone();
    }

    a.onended = function () { finish(true); };
    a.onerror = function () { finish(false); };

    try { a.currentTime = 0; } catch (e) {}
    var dur = (isFinite(a.duration) && a.duration > 0) ? (a.duration * 1000 + 1800) : 12000;
    currentTimer = setTimeout(function () { finish(true); }, Math.max(3500, dur));

    var p = null;
    try { p = a.play(); } catch (e) { p = null; }
    if (p && typeof p.catch === 'function') {
      p.catch(function () {
        if (currentAudio !== a) return;
        clearTimeout(currentTimer);
        currentTimer = null;
        currentAudio = null;
        a.onended = null;
        a.onerror = null;
        oceanStage.classList.remove('is-speaking');
        if (currentBuddyBtn) {
          currentBuddyBtn.classList.remove('is-speaking');
          currentBuddyBtn = null;
        }
        setOceanSay('Tap again so your buddy can talk! \uD83D\uDE0A');
      });
    }
  }

  function preloadAll() {
    Object.keys(BUDDIES).forEach(function (k) { getAudio(BUDDIES[k].clip); });
    ANIMAL_KEYS.forEach(function (k) { getAudio(ANIMALS[k].clip); getAudio(ANIMALS[k].quizClip); });
    getAudio(YES_CLIP);
    getAudio(TRYAGAIN_CLIP);
    getAudio(BADGE_CLIP);
  }

  /* ---------- speech bubbles ---------- */
  function popBubble(el, text) {
    if (text !== undefined) el.textContent = text;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }
  function setPickSay(text) { popBubble(pickSay, text); }
  function setOceanSay(text) { popBubble(oceanSay, text); }

  function hideToast() {
    toastEl.hidden = true;
    clearTimeout(celebrateAllFound._t);
  }

  /* ---------- word banner ---------- */
  function setWordbar(emoji, word, sound, kind) {
    wbEmoji.textContent = emoji || HINT.emoji;
    wbWord.textContent = word;
    wbSound.textContent = sound || '';
    wordbar.classList.remove('pop');
    void wordbar.offsetWidth;
    wordbar.classList.add('pop');
    wordbar.classList.toggle('is-hint', kind === 'hint');
    wordbar.classList.toggle('is-quiz', kind === 'quiz');
    wordbar.classList.toggle('is-correct', kind === 'correct');
    wordbar.classList.toggle('is-wrong', kind === 'wrong');
  }
  function resetWordbar() { setWordbar(HINT.emoji, HINT.word, HINT.sound, 'hint'); }

  /* ---------- step 1 · buddy selection ---------- */
  function selectBuddy(key, btn, opts) {
    var b = BUDDIES[key];
    if (!b) return;
    opts = opts || {};
    state.buddy = key;

    buddyBtns.forEach(function (el) {
      var on = el.getAttribute('data-buddy') === key;
      el.classList.toggle('is-picked', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) btn = el;
    });

    pickedPill.hidden = false;
    pickedPill.textContent = '\u2713 ' + b.name;
    buddyImg.src = b.img;
    buddyImg.alt = b.name + ', your Ocean Dive Buddy';
    buddyTag.textContent = b.name;
    diveTitle.textContent = 'Dive in with ' + b.name + '!';
    diveSub.textContent = 'Tap to start exploring the ocean';
    diveBtn.classList.add('is-ready');
    celebBuddyImg.src = b.img;
    celebBuddyName.textContent = b.name;

    setPickSay(b.greet);
    /* silent: pre-select from ?buddy= on page load (no autoplay; a tap still reads the hello) */
    if (!opts.silent) playClip(b.clip, { buddyBtn: btn });
  }

  buddyBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectBuddy(btn.getAttribute('data-buddy'), btn);
    });
  });

  diveBtn.addEventListener('click', function () {
    if (!state.buddy) {
      setPickSay('Pick a buddy first! Tap one of the 9 friends above.\u00A0\u261D\uFE0F');
      buddyGrid.classList.remove('attention');
      void buddyGrid.offsetWidth;
      buddyGrid.classList.add('attention');
      return;
    }
    var b = BUDDIES[state.buddy];
    if (state.mode === 'quiz') stopQuiz();
    setOceanSay('Let\u2019s dive in, ' + b.name + '! Tap a sea animal to hear its name.\u00A0\uD83C\uDF0A');
    try { oceanSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { oceanSec.scrollIntoView(); }
  });

  changeBtn.addEventListener('click', function () {
    if (state.mode === 'quiz') stopQuiz();
    setPickSay(state.buddy
      ? 'Pick a new buddy! Tap a friend to hear their hello.'
      : 'Hi friend! Pick a buddy to dive into the ocean with you!');
    try { pickSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { pickSec.scrollIntoView(); }
  });

  /* ---------- progress ---------- */
  function foundCount() {
    return ANIMAL_KEYS.filter(function (k) { return !!state.found[k]; }).length;
  }
  function allFound() { return foundCount() === TOTAL_ANIMALS; }

  function markFound(key) {
    if (state.found[key]) return;
    state.found[key] = true;
    var btn = animalBtns[key];
    if (btn) btn.classList.add('is-found');
    scoreEl.innerHTML = STAR + ' ' + foundCount() + ' / ' + TOTAL_ANIMALS;
    scoreEl.classList.remove('bump');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('bump');
    if (allFound()) quizBtn.classList.add('pulse');
  }

  function celebrateAllFound() {
    if (state.allFoundCelebrated) return;
    state.allFoundCelebrated = true;
    toastText.textContent = '\uD83C\uDF89 You found all 6 sea animals!';
    toastEl.hidden = false;
    clearTimeout(celebrateAllFound._t);
    celebrateAllFound._t = setTimeout(function () { toastEl.hidden = true; }, 3200);
    launchConfetti(30);
    setOceanSay('You found all 6 sea animals! Tap \uD83C\uDFAF Play Quiz! and show your buddy!');
  }

  /* ---------- step 2 · explore the ocean ---------- */
  function tapAnimal(key) {
    if (state.mode === 'quiz') { quizTap(key); return; }
    var a = ANIMALS[key];
    var btn = animalBtns[key];
    if (!a || !btn) return;
    if (listening) stopListening();
    hideToast();

    btn.classList.remove('is-tapped');
    void btn.offsetWidth;
    btn.classList.add('is-tapped');

    setWordbar(a.emoji, a.word, a.sound);
    setOceanSay(a.text);
    markFound(key);

    playClip(a.clip, {
      onDone: function () {
        if (state.mode !== 'quiz' && allFound() && !state.allFoundCelebrated) celebrateAllFound();
      }
    });
  }

  ANIMAL_KEYS.forEach(function (key) {
    var btn = animalBtns[key];
    if (!btn) return;
    btn.addEventListener('click', function () { tapAnimal(key); });
  });

  /* ---------- step 3 · Find the Sea Animal! quiz ---------- */
  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function updateQuizHud() {
    var q = state.quiz;
    var shown = Math.max(1, Math.min(q.round, TOTAL_ROUNDS));
    quizRound.textContent = q.done ? 'Done!' : ('Round ' + shown + ' / ' + TOTAL_ROUNDS);
    var s = '';
    for (var i = 0; i < TOTAL_ROUNDS; i++) s += (i < q.stars ? '\u2605' : '\u2606');
    quizStars.textContent = s;
  }

  function startQuiz() {
    if (listening) stopListening();
    hideToast();
    quizToken += 1;
    state.mode = 'quiz';
    state.quiz = {
      round: 0,
      order: shuffle(ANIMAL_KEYS.slice()).slice(0, TOTAL_ROUNDS),
      stars: 0,
      locked: false,
      done: false,
      token: quizToken
    };
    quizBtn.textContent = '\u23F9 Stop Quiz';
    quizBtn.classList.add('is-quiz');
    quizBtn.classList.remove('pulse');
    quizHud.hidden = false;
    oceanStage.classList.add('is-quiz');
    setOceanSay('Let\u2019s play Find the Sea Animal! Listen to your buddy and tap the right animal.\u00A0\uD83C\uDFAF');
    askQuestion();
  }

  function stopQuiz() {
    quizToken += 1;
    state.mode = 'explore';
    state.quiz.locked = false;
    state.quiz.token = quizToken;
    quizBtn.textContent = '\uD83C\uDFAF Play Quiz!';
    quizBtn.classList.remove('is-quiz');
    quizHud.hidden = true;
    oceanStage.classList.remove('is-quiz');
    if (allFound()) quizBtn.classList.add('pulse');
    stopAudio();
    hideToast();
    setOceanSay('Okay! Keep exploring the ocean. Tap a sea animal to hear its name.');
    resetWordbar();
  }

  function askQuestion() {
    var q = state.quiz;
    if (state.mode !== 'quiz' || q.done) return;
    if (q.round >= q.order.length) { finishQuiz(); return; }
    var key = q.order[q.round];
    var a = ANIMALS[key];
    q.round += 1;
    q.locked = false;
    updateQuizHud();
    setOceanSay('Round ' + q.round + ': Can you find the ' + a.word + '?');
    setWordbar('\uD83D\uDD0E', 'Find the ' + a.word + '!', 'Tap it in the ocean!', 'quiz');
    playClip(a.quizClip, {
      onDone: function () {
        if (state.mode !== 'quiz' || state.quiz.token !== q.token || state.quiz.done) return;
        // Stay on this round until the child taps the right animal.
      }
    });
  }

  function quizTap(key) {
    var q = state.quiz;
    if (state.mode !== 'quiz' || q.done || q.locked) return;
    var target = q.order[q.round - 1];
    var btn = animalBtns[key];
    var a = ANIMALS[key];
    if (!btn || !a || !target) return;

    if (key === target) {
      q.locked = true;
      q.stars += 1;
      updateQuizHud();
      btn.classList.remove('is-correct');
      void btn.offsetWidth;
      btn.classList.add('is-correct');
      markFound(key);
      setOceanSay('Yes! That\u2019s the ' + a.label + '! Great job!\u00A0\uD83C\uDF89');
      setWordbar(a.emoji, a.word, a.sound, 'correct');
      launchConfetti(16);
      var myToken = q.token;
      playClip(YES_CLIP, {
        onDone: function () {
          var cur = state.quiz;
          if (state.mode !== 'quiz' || cur.token !== myToken || !cur.locked) return;
          cur.locked = false;
          if (cur.round >= cur.order.length) finishQuiz(); else askQuestion();
        }
      });
    } else {
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      setTimeout(function () { btn.classList.remove('is-wrong'); }, 520);
      setOceanSay('Try again! You can do it!\u00A0\uD83D\uDCAA');
      playClip(TRYAGAIN_CLIP);
    }
  }

  function finishQuiz() {
    var q = state.quiz;
    if (q.done) return;
    q.done = true;
    q.locked = false;
    q.stars = TOTAL_ROUNDS;
    state.mode = 'explore';
    quizBtn.textContent = '\uD83C\uDFAF Play Quiz!';
    quizBtn.classList.remove('is-quiz', 'pulse');
    quizHud.hidden = true;
    oceanStage.classList.remove('is-quiz');
    updateQuizHud();
    setOceanSay('Hooray! You finished the quiz!\u00A0\uD83C\uDFC6');
    setWordbar('\uD83C\uDFC6', 'OCEAN EXPLORER!', 'What an amazing dive!', 'correct');
    showCelebration();
  }

  quizBtn.addEventListener('click', function () {
    if (state.mode === 'quiz') stopQuiz(); else startQuiz();
  });

  /* ---------- step 4 · Ocean Explorer celebration ---------- */
  var lastFocus = null;

  function showCelebration() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var n = foundCount();
    celebText.textContent = 'You found ' + n + ' of ' + TOTAL_ANIMALS + ' sea animals and earned ' +
      state.quiz.stars + ' of ' + TOTAL_ROUNDS + ' quiz stars!';
    if (b) {
      celebBuddyImg.src = b.img;
      celebBuddyName.textContent = b.name;
    }
    hideToast();
    lastFocus = document.activeElement;
    celebration.hidden = false;
    document.body.classList.add('modal-open');
    launchConfetti(48);
    playClip(BADGE_CLIP);
    setTimeout(function () { try { replayBtn.focus(); } catch (e) {} }, 80);
  }

  function closeCelebration() {
    if (celebration.hidden) return;
    celebration.hidden = true;
    document.body.classList.remove('modal-open');
    hideToast();
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function resetExplorer(goTop) {
    stopAudio();
    quizToken += 1;
    state.mode = 'explore';
    state.quiz = { round: 0, order: [], stars: 0, locked: false, done: false, token: quizToken };
    state.found = {};
    state.allFoundCelebrated = false;
    ANIMAL_KEYS.forEach(function (k) {
      var btn = animalBtns[k];
      if (btn) btn.classList.remove('is-found', 'is-correct', 'is-wrong', 'is-tapped');
    });
    scoreEl.innerHTML = STAR + ' 0 / ' + TOTAL_ANIMALS;
    quizBtn.textContent = '\uD83C\uDFAF Play Quiz!';
    quizBtn.classList.remove('is-quiz', 'pulse');
    quizHud.hidden = true;
    quizRound.textContent = 'Round 1 / ' + TOTAL_ROUNDS;
    quizStars.textContent = '\u2606\u2606\u2606';
    oceanStage.classList.remove('is-quiz');
    resetWordbar();
    heardEl.hidden = true;
    if (goTop) {
      setPickSay('Let\u2019s play again! Tap a buddy, then dive into the ocean!\u00A0\uD83C\uDF0A');
      setOceanSay(state.buddy
        ? 'Welcome back, ' + BUDDIES[state.buddy].name + '! Tap a sea animal to hear its name.\u00A0\uD83C\uDF0A'
        : 'Pick a buddy, then let\u2019s dive in! Tap a sea animal to hear its name.');
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    } else {
      setOceanSay('Keep exploring the ocean! Tap a sea animal to hear its name.');
    }
  }

  replayBtn.addEventListener('click', function () {
    closeCelebration();
    resetExplorer(true);
  });
  celebClose.addEventListener('click', closeCelebration);
  celebBackdrop.addEventListener('click', closeCelebration);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') closeCelebration();
  });

  /* ---------- confetti ---------- */
  function launchConfetti(count) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var n = count || 26;
    var colors = ['#FFC93C', '#4FD6C8', '#FF8E86', '#6C5CE7', '#6FA8FF', '#FFE39A'];
    var layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < n; i++) {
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
    }, 4400);
  }

  /* ---------- bubbles in the water ---------- */
  (function makeBubbles() {
    if (!bubblesEl) return;
    for (var i = 0; i < 15; i++) {
      var b = document.createElement('span');
      b.className = 'bub';
      var size = 7 + Math.random() * 22;
      b.style.width = size.toFixed(0) + 'px';
      b.style.height = size.toFixed(0) + 'px';
      b.style.left = (3 + Math.random() * 92).toFixed(1) + '%';
      b.style.animationDuration = (6.5 + Math.random() * 6).toFixed(1) + 's';
      b.style.animationDelay = (-Math.random() * 12).toFixed(1) + 's';
      bubblesEl.appendChild(b);
    }
  })();

  /* ---------- optional Voice Try-It (browser speech recognition) ---------- */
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
    micNote.textContent = "Voice Try-It isn't supported in this browser. The buddy and sea-animal taps work everywhere!";
  }

  function updateMicSub() {
    if (!micSupported) {
      micSub.textContent = 'Not available in this browser \u2014 tap the sea animals!';
    } else if (listening) {
      micSub.textContent = 'Listening\u2026 say: crab \u00b7 fish \u00b7 whale \u00b7 octopus \u00b7 starfish \u00b7 sea turtle';
    } else if (!micArmed) {
      micSub.textContent = 'Grown-up: switch on Voice Try-It below first';
    } else {
      micSub.textContent = LISTEN_HINT;
    }
  }

  consent.addEventListener('change', function () {
    micArmed = consent.checked;
    if (micArmed) {
      micNote.textContent = 'Voice Try-It is on for this visit only. Tap the \uD83C\uDFA4 button and say a sea animal! EGGMONG never records or stores your voice.';
    } else {
      stopListening();
      micNote.textContent = "Optional. Uses your browser's speech tool for one short word. EGGMONG never records or stores audio.";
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
    heardEl.hidden = true;
    updateMicSub();
  }

  function startListening() {
    if (!micSupported) {
      setOceanSay("Voice Try-It isn't available in this browser. Tap a sea animal instead! \uD83D\uDE0A");
      return;
    }
    if (!micArmed) {
      if (detailsEl) detailsEl.open = true;
      grownup.classList.remove('attention');
      void grownup.offsetWidth;
      grownup.classList.add('attention');
      try { grownup.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { grownup.scrollIntoView(); }
      setOceanSay('Ask a grown-up to switch on Voice Try-It first!\u00A0\u261D\uFE0F');
      return;
    }
    if (listening) { stopListening(); return; }

    stopAudio();
    heardEl.hidden = true;
    gotResult = false;
    lastError = false;

    try { rec = new SR(); } catch (e) {
      setOceanSay("Oops! Voice Try-It couldn't start. Tap a sea animal instead! \uD83D\uDE0A");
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
        setOceanSay('I didn\u2019t hear anything! Tap the \uD83C\uDFA4 and say \u201Cwhale\u201D!');
      } else if (err === 'not-allowed' || err === 'service-not-allowed') {
        setOceanSay('The microphone is off. Ask a grown-up to allow it, or tap a sea animal!');
      } else if (err === 'network') {
        setOceanSay('Voice Try-It needs the internet here. Tap a sea animal instead!\u00A0\uD83D\uDE0A');
      } else {
        setOceanSay("Oops! I couldn't hear that. Try again or tap a sea animal!");
      }
    };

    rec.onend = function () {
      listening = false;
      clearTimeout(listenTimer);
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
      updateMicSub();
      if (!gotResult && !lastError) {
        setOceanSay('I didn\u2019t hear anything! Tap the \uD83C\uDFA4 and say \u201Cwhale\u201D!');
      }
    };

    try {
      rec.start();
    } catch (e) {
      listening = false;
      updateMicSub();
      setOceanSay('Oops! Voice Try-It is busy. Try again in a second!');
    }
  }

  micBtn.addEventListener('click', startListening);

  function matchAnimal(transcript) {
    var text = ' ' + String(transcript || '').toLowerCase().replace(/[^a-z']+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    if (/\bcrabs?\b/.test(text)) return 'crab';
    if (/\b(starfish|starfishes|star fish|sea star)\b/.test(text)) return 'starfish';
    if (/\boctopus(es)?\b/.test(text)) return 'octopus';
    if (/\b(turtles?|sea turtles?|tortoises?)\b/.test(text)) return 'turtle';
    if (/\bwhales?\b/.test(text)) return 'whale';
    if (/\b(fish|fishes|goldfish)\b/.test(text)) return 'fish';
    return null;
  }

  function handleSpeech(transcript) {
    var clean = String(transcript || '').trim();
    if (!clean) {
      setOceanSay('I didn\u2019t catch that! Tap the \uD83C\uDFA4 and say \u201Cwhale\u201D!');
      return;
    }
    heardEl.hidden = false;
    heardEl.textContent = 'You said: \u201C' + clean + '\u201D';
    var key = matchAnimal(clean);
    if (key) {
      if (state.mode === 'quiz') quizTap(key); else tapAnimal(key);
    } else {
      setOceanSay('Hmm, I didn\u2019t catch that! Try saying: crab \u00b7 fish \u00b7 whale \u00b7 octopus \u00b7 starfish \u00b7 sea turtle');
    }
  }

  /* ---------- init ---------- */
  function buddyFromUrl() {
    var id = '';
    try { id = new URLSearchParams(window.location.search).get('buddy') || ''; } catch (e) { id = ''; }
    id = id.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(BUDDIES, id) ? id : null;
  }

  preloadAll();
  updateMicSub();

  /* ?buddy=<id> from the homepage World hub: start with that buddy already picked */
  var urlBuddy = buddyFromUrl();
  if (urlBuddy) selectBuddy(urlBuddy, null, { silent: true });
})();
