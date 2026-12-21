/* ============================================================
   EGGMONG · City & Vehicles — World #2 interactive preview
   Static only: pre-recorded MP3 clips + optional browser speech.
   No backend, no accounts, no storage of any child data.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- content: 9 EGGMONG buddies (city greeting clips in audio/greet-*.mp3) ---------- */
  var BUDDIES = {
    eggmong: {
      name: 'Eggmong', img: '../../img/char-eggmong.jpg',
      clip: 'audio/greet-eggmong.mp3',
      greet: "Hi! I'm Eggmong! I love making new friends. Let's explore the city together!"
    },
    bemong: {
      name: 'Bemong', img: '../../img/char-bemong.jpg',
      clip: 'audio/greet-bemong.mp3',
      greet: "Hello! I'm Bemong! Take your time and look around. The city is full of surprises!"
    },
    qumong: {
      name: 'Qumong', img: '../../img/char-qumong.jpg',
      clip: 'audio/greet-qumong.mp3',
      greet: "Hi there! I'm Qumong! Let's celebrate every cool vehicle we find. Yay!"
    },
    raramong: {
      name: 'Raramong', img: '../../img/char-raramong.jpg',
      clip: 'audio/greet-raramong.mp3',
      greet: "Hi! I'm Raramong! Let's sing and dance along the busy streets!"
    },
    shumong: {
      name: 'Shumong', img: '../../img/char-shumong.jpg',
      clip: 'audio/greet-shumong.mp3',
      greet: "Hello! I'm Shumong! I'm flying over the city today. Let's learn together!"
    },
    jjamong: {
      name: 'Jjamong', img: '../../img/char-jjamong.jpg',
      clip: 'audio/greet-jjamong.mp3',
      greet: "Hey! I'm Jjamong! I love exploring and finding new things. Let's go!"
    },
    byeolsarang: {
      name: 'Byeolsarang', img: '../../img/char-byeolsarang.jpg',
      clip: 'audio/greet-byeolsarang.mp3',
      greet: "Hello! I'm Byeolsarang! Let's make a wish and find the city vehicles together!"
    },
    tamong: {
      name: 'Tamong', img: '../../img/char-tamong.jpg',
      clip: 'audio/greet-tamong.mp3',
      greet: "Beep beep! I'm Tamong, the flying bus! Hop on, and let's explore the city!"
    },
    rocco: {
      name: 'Rocco', img: '../../img/char-rocco.jpg',
      clip: 'audio/greet-rocco.mp3',
      greet: "Hi friend! I am Rocco, your smiley robot! Let's explore the city together!"
    }
  };

  /* ---------- content: 6 city vehicles ---------- */
  var VEHICLES = {
    car: {
      word: 'CAR', label: 'car', emoji: '\uD83D\uDE97', sound: 'Beep beep!',
      clip: 'audio/vehicles-car.mp3', quizClip: 'audio/vehicles-q-car.mp3',
      text: "Beep beep! It's a red car! Can you say car?"
    },
    bus: {
      word: 'BUS', label: 'bus', emoji: '\uD83D\uDE8C', sound: 'Honk honk!',
      clip: 'audio/vehicles-bus.mp3', quizClip: 'audio/vehicles-q-bus.mp3',
      text: "Honk honk! It's a yellow school bus! Can you say bus?"
    },
    firetruck: {
      word: 'FIRE TRUCK', label: 'fire truck', emoji: '\uD83D\uDE92', sound: 'Wee-oo, wee-oo!',
      clip: 'audio/vehicles-firetruck.mp3', quizClip: 'audio/vehicles-q-firetruck.mp3',
      text: "Wee-oo! It's a big fire truck! Can you say fire truck?"
    },
    policecar: {
      word: 'POLICE CAR', label: 'police car', emoji: '\uD83D\uDE93', sound: 'Whoop whoop!',
      clip: 'audio/vehicles-policecar.mp3', quizClip: 'audio/vehicles-q-policecar.mp3',
      text: "Whoop whoop! It's a police car! Can you say police car?"
    },
    train: {
      word: 'TRAIN', label: 'train', emoji: '\uD83D\uDE82', sound: 'Choo choo!',
      clip: 'audio/vehicles-train.mp3', quizClip: 'audio/vehicles-q-train.mp3',
      text: "Choo choo! It's a fast train! Can you say train?"
    },
    airplane: {
      word: 'AIRPLANE', label: 'airplane', emoji: '\u2708\uFE0F', sound: 'Whoosh!',
      clip: 'audio/vehicles-airplane.mp3', quizClip: 'audio/vehicles-q-airplane.mp3',
      text: "Whoosh! It's a flying airplane! Can you say airplane?"
    }
  };
  var VEHICLE_KEYS = ['car', 'bus', 'firetruck', 'policecar', 'train', 'airplane'];
  var TOTAL_VEHICLES = VEHICLE_KEYS.length;
  var TOTAL_ROUNDS = 3;
  var YES_CLIP = 'audio/vehicles-yes.mp3';
  var TRYAGAIN_CLIP = 'audio/vehicles-tryagain.mp3';
  var BADGE_CLIP = 'audio/vehicles-badge.mp3';

  var HINT = { emoji: '\u261D\uFE0F', word: 'Tap a vehicle!', sound: 'Hear its name in English' };
  var STAR = '<span class="score-star" aria-hidden="true">\u2605</span>';
  var LISTEN_HINT = 'Tap, then say: car \u00b7 bus \u00b7 fire truck \u00b7 police car \u00b7 train \u00b7 airplane';

  /* ---------- DOM ---------- */
  function $(id) { return document.getElementById(id); }
  var pickSec = $('pick');
  var citySec = $('city');
  var pickSay = $('pickSay');
  var citySay = $('citySay');
  var buddyGrid = $('buddyGrid');
  var buddyBtns = Array.prototype.slice.call(document.querySelectorAll('.buddy[data-buddy]'));
  var pickedPill = $('pickedPill');
  var diveBtn = $('diveBtn');
  var diveTitle = $('diveTitle');
  var diveSub = $('diveSub');
  var cityStage = $('cityStage');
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

  var vehicleBtns = {};
  Array.prototype.forEach.call(document.querySelectorAll('.vehicle[data-vehicle]'), function (btn) {
    vehicleBtns[btn.getAttribute('data-vehicle')] = btn;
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
    cityStage.classList.remove('is-speaking');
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
    cityStage.classList.add('is-speaking');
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
      cityStage.classList.remove('is-speaking');
      if (currentBuddyBtn) {
        currentBuddyBtn.classList.remove('is-speaking');
        currentBuddyBtn = null;
      }
      if (!spoke) setCitySay('Oops! The sound could not load. Please check the internet and try again.\u00A0\uD83D\uDE4F');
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
        cityStage.classList.remove('is-speaking');
        if (currentBuddyBtn) {
          currentBuddyBtn.classList.remove('is-speaking');
          currentBuddyBtn = null;
        }
        setCitySay('Tap again so your buddy can talk! \uD83D\uDE0A');
      });
    }
  }

  function preloadAll() {
    Object.keys(BUDDIES).forEach(function (k) { getAudio(BUDDIES[k].clip); });
    VEHICLE_KEYS.forEach(function (k) { getAudio(VEHICLES[k].clip); getAudio(VEHICLES[k].quizClip); });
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
  function setCitySay(text) { popBubble(citySay, text); }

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
    buddyImg.alt = b.name + ', your City Buddy';
    buddyTag.textContent = b.name;
    diveTitle.textContent = 'Explore the City with ' + b.name + '!';
    diveSub.textContent = 'Tap to start exploring the city';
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
    setCitySay('Let\u2019s explore the city, ' + b.name + '! Tap a vehicle to hear its name.\u00A0\uD83C\uDFD9\uFE0F');
    try { citySec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { citySec.scrollIntoView(); }
  });

  changeBtn.addEventListener('click', function () {
    if (state.mode === 'quiz') stopQuiz();
    setPickSay(state.buddy
      ? 'Pick a new buddy! Tap a friend to hear their hello.'
      : 'Hi friend! Pick a buddy to explore the city with you!');
    try { pickSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { pickSec.scrollIntoView(); }
  });

  /* ---------- progress ---------- */
  function foundCount() {
    return VEHICLE_KEYS.filter(function (k) { return !!state.found[k]; }).length;
  }
  function allFound() { return foundCount() === TOTAL_VEHICLES; }

  function markFound(key) {
    if (state.found[key]) return;
    state.found[key] = true;
    var btn = vehicleBtns[key];
    if (btn) btn.classList.add('is-found');
    scoreEl.innerHTML = STAR + ' ' + foundCount() + ' / ' + TOTAL_VEHICLES;
    scoreEl.classList.remove('bump');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('bump');
    if (allFound()) quizBtn.classList.add('pulse');
  }

  function celebrateAllFound() {
    if (state.allFoundCelebrated) return;
    state.allFoundCelebrated = true;
    toastText.textContent = '\uD83C\uDF89 You found all 6 vehicles!';
    toastEl.hidden = false;
    clearTimeout(celebrateAllFound._t);
    celebrateAllFound._t = setTimeout(function () { toastEl.hidden = true; }, 3200);
    launchConfetti(30);
    setCitySay('You found all 6 vehicles! Tap \uD83C\uDFAF Play Quiz! and show your buddy!');
  }

  /* ---------- step 2 · explore the city ---------- */
  function tapVehicle(key) {
    if (state.mode === 'quiz') { quizTap(key); return; }
    var a = VEHICLES[key];
    var btn = vehicleBtns[key];
    if (!a || !btn) return;
    if (listening) stopListening();
    hideToast();

    btn.classList.remove('is-tapped');
    void btn.offsetWidth;
    btn.classList.add('is-tapped');

    setWordbar(a.emoji, a.word, a.sound);
    setCitySay(a.text);
    markFound(key);

    playClip(a.clip, {
      onDone: function () {
        if (state.mode !== 'quiz' && allFound() && !state.allFoundCelebrated) celebrateAllFound();
      }
    });
  }

  VEHICLE_KEYS.forEach(function (key) {
    var btn = vehicleBtns[key];
    if (!btn) return;
    btn.addEventListener('click', function () { tapVehicle(key); });
  });

  /* ---------- step 3 · Find the Vehicle! quiz ---------- */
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
      order: shuffle(VEHICLE_KEYS.slice()).slice(0, TOTAL_ROUNDS),
      stars: 0,
      locked: false,
      done: false,
      token: quizToken
    };
    quizBtn.textContent = '\u23F9 Stop Quiz';
    quizBtn.classList.add('is-quiz');
    quizBtn.classList.remove('pulse');
    quizHud.hidden = false;
    cityStage.classList.add('is-quiz');
    setCitySay('Let\u2019s play Find the Vehicle! Listen to your buddy and tap the right vehicle.\u00A0\uD83C\uDFAF');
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
    cityStage.classList.remove('is-quiz');
    if (allFound()) quizBtn.classList.add('pulse');
    stopAudio();
    hideToast();
    setCitySay('Okay! Keep exploring the city. Tap a vehicle to hear its name.');
    resetWordbar();
  }

  function askQuestion() {
    var q = state.quiz;
    if (state.mode !== 'quiz' || q.done) return;
    if (q.round >= q.order.length) { finishQuiz(); return; }
    var key = q.order[q.round];
    var a = VEHICLES[key];
    q.round += 1;
    q.locked = false;
    updateQuizHud();
    setCitySay('Round ' + q.round + ': Can you find the ' + a.label + '?');
    setWordbar('\uD83D\uDD0E', 'Find the ' + a.word + '!', 'Tap it in the city!', 'quiz');
    playClip(a.quizClip, {
      onDone: function () {
        if (state.mode !== 'quiz' || state.quiz.token !== q.token || state.quiz.done) return;
        // Stay on this round until the child taps the right vehicle.
      }
    });
  }

  function quizTap(key) {
    var q = state.quiz;
    if (state.mode !== 'quiz' || q.done || q.locked) return;
    var target = q.order[q.round - 1];
    var btn = vehicleBtns[key];
    var a = VEHICLES[key];
    if (!btn || !a || !target) return;

    if (key === target) {
      q.locked = true;
      q.stars += 1;
      updateQuizHud();
      btn.classList.remove('is-correct');
      void btn.offsetWidth;
      btn.classList.add('is-correct');
      markFound(key);
      setCitySay('Yes! That\u2019s the ' + a.label + '! Great job!\u00A0\uD83C\uDF89');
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
      setCitySay('Try again! You can do it!\u00A0\uD83D\uDCAA');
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
    cityStage.classList.remove('is-quiz');
    updateQuizHud();
    setCitySay('Hooray! You finished the quiz!\u00A0\uD83C\uDFC6');
    setWordbar('\uD83C\uDFC6', 'CITY EXPLORER!', 'What an awesome trip!', 'correct');
    showCelebration();
  }

  quizBtn.addEventListener('click', function () {
    if (state.mode === 'quiz') stopQuiz(); else startQuiz();
  });

  /* ---------- step 4 · City Explorer celebration ---------- */
  var lastFocus = null;

  function showCelebration() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var n = foundCount();
    celebText.textContent = 'You found ' + n + ' of ' + TOTAL_VEHICLES + ' vehicles and earned ' +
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
    VEHICLE_KEYS.forEach(function (k) {
      var btn = vehicleBtns[k];
      if (btn) btn.classList.remove('is-found', 'is-correct', 'is-wrong', 'is-tapped');
    });
    scoreEl.innerHTML = STAR + ' 0 / ' + TOTAL_VEHICLES;
    quizBtn.textContent = '\uD83C\uDFAF Play Quiz!';
    quizBtn.classList.remove('is-quiz', 'pulse');
    quizHud.hidden = true;
    quizRound.textContent = 'Round 1 / ' + TOTAL_ROUNDS;
    quizStars.textContent = '\u2606\u2606\u2606';
    cityStage.classList.remove('is-quiz');
    resetWordbar();
    heardEl.hidden = true;
    if (goTop) {
      setPickSay('Let\u2019s play again! Tap a buddy, then explore the city!\u00A0\uD83D\uDE97');
      setCitySay(state.buddy
        ? 'Welcome back, ' + BUDDIES[state.buddy].name + '! Tap a vehicle to hear its name.\u00A0\uD83D\uDE97'
        : 'Pick a buddy, then let\u2019s explore the city! Tap a vehicle to hear its name.');
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    } else {
      setCitySay('Keep exploring the city! Tap a vehicle to hear its name.');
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
    micNote.textContent = "Voice Try-It isn't supported in this browser. The buddy and vehicle taps work everywhere!";
  }

  function updateMicSub() {
    if (!micSupported) {
      micSub.textContent = 'Not available in this browser \u2014 tap the vehicles!';
    } else if (listening) {
      micSub.textContent = 'Listening\u2026 say: car \u00b7 bus \u00b7 fire truck \u00b7 police car \u00b7 train \u00b7 airplane';
    } else if (!micArmed) {
      micSub.textContent = 'Grown-up: switch on Voice Try-It below first';
    } else {
      micSub.textContent = LISTEN_HINT;
    }
  }

  consent.addEventListener('change', function () {
    micArmed = consent.checked;
    if (micArmed) {
      micNote.textContent = 'Voice Try-It is on for this visit only. Tap the \uD83C\uDFA4 button and say a vehicle! EGGMONG never records or stores your voice.';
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
      setCitySay("Voice Try-It isn't available in this browser. Tap a vehicle instead! \uD83D\uDE0A");
      return;
    }
    if (!micArmed) {
      if (detailsEl) detailsEl.open = true;
      grownup.classList.remove('attention');
      void grownup.offsetWidth;
      grownup.classList.add('attention');
      try { grownup.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { grownup.scrollIntoView(); }
      setCitySay('Ask a grown-up to switch on Voice Try-It first!\u00A0\u261D\uFE0F');
      return;
    }
    if (listening) { stopListening(); return; }

    stopAudio();
    heardEl.hidden = true;
    gotResult = false;
    lastError = false;

    try { rec = new SR(); } catch (e) {
      setCitySay("Oops! Voice Try-It couldn't start. Tap a vehicle instead! \uD83D\uDE0A");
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
        setCitySay('I didn\u2019t hear anything! Tap the \uD83C\uDFA4 and say \u201Cfire truck\u201D!');
      } else if (err === 'not-allowed' || err === 'service-not-allowed') {
        setCitySay('The microphone is off. Ask a grown-up to allow it, or tap a vehicle!');
      } else if (err === 'network') {
        setCitySay('Voice Try-It needs the internet here. Tap a vehicle instead!\u00A0\uD83D\uDE0A');
      } else {
        setCitySay("Oops! I couldn't hear that. Try again or tap a vehicle!");
      }
    };

    rec.onend = function () {
      listening = false;
      clearTimeout(listenTimer);
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
      updateMicSub();
      if (!gotResult && !lastError) {
        setCitySay('I didn\u2019t hear anything! Tap the \uD83C\uDFA4 and say \u201Cfire truck\u201D!');
      }
    };

    try {
      rec.start();
    } catch (e) {
      listening = false;
      updateMicSub();
      setCitySay('Oops! Voice Try-It is busy. Try again in a second!');
    }
  }

  micBtn.addEventListener('click', startListening);

  /* Multi-word names are matched BEFORE the short word "car":
     "fire truck" and "police car" must never fall through to "car". */
  function matchVehicle(transcript) {
    var text = ' ' + String(transcript || '').toLowerCase().replace(/[^a-z']+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    if (/\b(fire ?trucks?|fire ?engines?|fire ?cars?|fire ?wagons?)\b/.test(text)) return 'firetruck';
    if (/\b(police(?: ?cars?| ?cruisers?| ?trucks?)?|cop ?cars?)\b/.test(text)) return 'policecar';
    if (/\bschool ?buss?es?\b/.test(text)) return 'bus';
    if (/\b(air ?planes?|aeroplanes?|planes?|jets?)\b/.test(text)) return 'airplane';
    if (/\b(trains?|choo ?choo|locomotives?)\b/.test(text)) return 'train';
    if (/\b(bus|buses|busses)\b/.test(text)) return 'bus';
    if (/\b(cars?)\b/.test(text)) return 'car';
    return null;
  }

  function handleSpeech(transcript) {
    var clean = String(transcript || '').trim();
    if (!clean) {
      setCitySay('I didn\u2019t catch that! Tap the \uD83C\uDFA4 and say \u201Cfire truck\u201D!');
      return;
    }
    heardEl.hidden = false;
    heardEl.textContent = 'You said: \u201C' + clean + '\u201D';
    var key = matchVehicle(clean);
    if (key) {
      if (state.mode === 'quiz') quizTap(key); else tapVehicle(key);
    } else {
      setCitySay('Hmm, I didn\u2019t catch that! Try saying: car \u00b7 bus \u00b7 fire truck \u00b7 police car \u00b7 train \u00b7 airplane');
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
