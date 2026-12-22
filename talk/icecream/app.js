/* ============================================================
   EGGMONG · Ice Cream & Color Land — World #4 interactive preview
   Static only: pre-recorded MP3 clips + optional browser speech.
   No backend, no accounts, no storage of any child data.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- content: 9 EGGMONG buddies (ice cream shop greetings in audio/greet-*.mp3) ---------- */
  var BUDDIES = {
    eggmong: {
      name: 'Eggmong', img: '../../img/char-eggmong.jpg',
      clip: 'audio/greet-eggmong.mp3',
      greet: "Hi! I'm Eggmong! Welcome to Ice Cream Land! Let's scoop up some yummy words together!"
    },
    bemong: {
      name: 'Bemong', img: '../../img/char-bemong.jpg',
      clip: 'audio/greet-bemong.mp3',
      greet: "Hello! I'm Bemong! Ooh, a rainbow of ice cream colors! Let's explore!"
    },
    qumong: {
      name: 'Qumong', img: '../../img/char-qumong.jpg',
      clip: 'audio/greet-qumong.mp3',
      greet: "Hi there! I'm Qumong! Sweet ice cream everywhere! Let's play!"
    },
    raramong: {
      name: 'Raramong', img: '../../img/char-raramong.jpg',
      clip: 'audio/greet-raramong.mp3',
      greet: "Hi! I'm Raramong! Let's sing a sweet song in Ice Cream Land!"
    },
    shumong: {
      name: 'Shumong', img: '../../img/char-shumong.jpg',
      clip: 'audio/greet-shumong.mp3',
      greet: "Hello! I'm Shumong! I flew in for a cool scoop of ice cream! Let's play!"
    },
    jjamong: {
      name: 'Jjamong', img: '../../img/char-jjamong.jpg',
      clip: 'audio/greet-jjamong.mp3',
      greet: "Hey! I'm Jjamong! I love yummy ice cream! Let's taste the colors together!"
    },
    byeolsarang: {
      name: 'Byeolsarang', img: '../../img/char-byeolsarang.jpg',
      clip: 'audio/greet-byeolsarang.mp3',
      greet: "Hello! I'm Byeolsarang! Let's make a sweet wish in Ice Cream Land!"
    },
    tamong: {
      name: 'Tamong', img: '../../img/char-tamong.jpg',
      clip: 'audio/greet-tamong.mp3',
      greet: "Beep beep! I'm Tamong! Let's take a sweet ride to Ice Cream Land!"
    },
    rocco: {
      name: 'Rocco', img: '../../img/char-rocco.jpg',
      clip: 'audio/greet-rocco.mp3',
      greet: "Hi friend! I am Rocco, your smiley robot! Let's explore Ice Cream Land together!"
    }
  };

  /* ---------- content: 8 ice cream treats ---------- */
  var ITEMS = {
    pink: {
      word: 'PINK ICE CREAM', label: 'pink ice cream', find: 'pink ice cream', emoji: '\uD83C\uDF53', sound: 'Yum!',
      clip: 'audio/icecream-pink.mp3', quizClip: 'audio/icecream-q-pink.mp3',
      text: "Yum! Strawberry pink ice cream!"
    },
    vanilla: {
      word: 'VANILLA CONE', label: 'vanilla cone', find: 'vanilla cone', emoji: '\uD83C\uDF66', sound: 'Sweet!',
      clip: 'audio/icecream-vanilla.mp3', quizClip: 'audio/icecream-q-vanilla.mp3',
      text: "Sweet! A creamy vanilla cone!"
    },
    chocolate: {
      word: 'CHOCOLATE SCOOP', label: 'chocolate scoop', find: 'chocolate scoop', emoji: '\uD83C\uDF6B', sound: 'Delicious!',
      clip: 'audio/icecream-chocolate.mp3', quizClip: 'audio/icecream-q-chocolate.mp3',
      text: "Delicious! A chocolate scoop!"
    },
    blueberry: {
      word: 'BLUEBERRY', label: 'blueberry', find: 'blueberry ice cream', emoji: '\uD83E\uDED0', sound: 'Cool!',
      clip: 'audio/icecream-blueberry.mp3', quizClip: 'audio/icecream-q-blueberry.mp3',
      text: "Cool! Blue blueberry ice cream!"
    },
    lemon: {
      word: 'LEMON', label: 'lemon', find: 'lemon ice cream', emoji: '\uD83C\uDF4B', sound: 'Tangy!',
      clip: 'audio/icecream-lemon.mp3', quizClip: 'audio/icecream-q-lemon.mp3',
      text: "Tangy! Yellow lemon ice cream!"
    },
    mint: {
      word: 'MINT', label: 'mint', find: 'mint ice cream', emoji: '\uD83C\uDF75', sound: 'Fresh!',
      clip: 'audio/icecream-mint.mp3', quizClip: 'audio/icecream-q-mint.mp3',
      text: "Fresh! Green mint ice cream!"
    },
    rainbow: {
      word: 'RAINBOW SWIRL', label: 'rainbow', find: 'rainbow swirl', emoji: '\uD83C\uDF08', sound: 'Wow!',
      clip: 'audio/icecream-rainbow.mp3', quizClip: 'audio/icecream-q-rainbow.mp3',
      text: "Wow! A rainbow swirl!"
    },
    cherry: {
      word: 'CHERRY', label: 'cherry', find: 'cherry', emoji: '\uD83C\uDF52', sound: 'Pop!',
      clip: 'audio/icecream-cherry.mp3', quizClip: 'audio/icecream-q-cherry.mp3',
      text: "Pop! A red cherry on top!"
    }
  };
  var ITEM_KEYS = ['pink', 'vanilla', 'chocolate', 'blueberry', 'lemon', 'mint', 'rainbow', 'cherry'];
  var TOTAL_ITEMS = ITEM_KEYS.length;
  var TOTAL_ROUNDS = 4;
  var YES_CLIP = 'audio/icecream-yes.mp3';
  var TRYAGAIN_CLIP = 'audio/icecream-tryagain.mp3';
  var BADGE_CLIP = 'audio/icecream-badge.mp3';

  var HINT = { emoji: '\u261D\uFE0F', word: 'Tap a treat!', sound: 'Hear its name in English' };
  var STAR = '<span class="score-star" aria-hidden="true">\u2605</span>';
  var LISTEN_HINT = 'Tap, then say: pink ice cream \u00b7 vanilla cone \u00b7 chocolate scoop \u00b7 blueberry \u00b7 lemon \u00b7 mint \u00b7 rainbow \u00b7 cherry';

  /* ---------- DOM ---------- */
  function $(id) { return document.getElementById(id); }
  var pickSec = $('pick');
  var roomSec = $('room');
  var pickSay = $('pickSay');
  var roomSay = $('roomSay');
  var buddyGrid = $('buddyGrid');
  var buddyBtns = Array.prototype.slice.call(document.querySelectorAll('.buddy[data-buddy]'));
  var pickedPill = $('pickedPill');
  var diveBtn = $('diveBtn');
  var diveTitle = $('diveTitle');
  var diveSub = $('diveSub');
  var roomStage = $('roomStage');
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

  var itemBtns = {};
  Array.prototype.forEach.call(document.querySelectorAll('.item[data-item]'), function (btn) {
    itemBtns[btn.getAttribute('data-item')] = btn;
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
    roomStage.classList.remove('is-speaking');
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
    roomStage.classList.add('is-speaking');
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
      roomStage.classList.remove('is-speaking');
      if (currentBuddyBtn) {
        currentBuddyBtn.classList.remove('is-speaking');
        currentBuddyBtn = null;
      }
      if (!spoke) setRoomSay('Oops! The sound could not load. Please check the internet and try again.\u00A0\uD83D\uDE4F');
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
        roomStage.classList.remove('is-speaking');
        if (currentBuddyBtn) {
          currentBuddyBtn.classList.remove('is-speaking');
          currentBuddyBtn = null;
        }
        setRoomSay('Tap again so your buddy can talk! \uD83D\uDE0A');
      });
    }
  }

  function preloadGreetings() {
    Object.keys(BUDDIES).forEach(function (k) { getAudio(BUDDIES[k].clip); });
  }
  var roomPreloaded = false;
  function preloadRoomClips() {
    if (roomPreloaded) return;
    roomPreloaded = true;
    var rest = [];
    ITEM_KEYS.forEach(function (k) { rest.push(ITEMS[k].clip); rest.push(ITEMS[k].quizClip); });
    rest.push(YES_CLIP, TRYAGAIN_CLIP);
    var i = 0;
    (function next() {
      if (i >= rest.length) return;
      getAudio(rest[i++]);
      setTimeout(next, 90);
    })();
  }

  /* ---------- speech bubbles ---------- */
  function popBubble(el, text) {
    if (text !== undefined) el.textContent = text;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }
  function setPickSay(text) { popBubble(pickSay, text); }
  function setRoomSay(text) { popBubble(roomSay, text); }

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
    buddyImg.alt = b.name + ', your Ice Cream Buddy';
    buddyTag.textContent = b.name;
    diveTitle.textContent = 'Explore the Shop with ' + b.name + '!';
    diveSub.textContent = 'Tap to start exploring Ice Cream Land';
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
    preloadRoomClips();
    if (state.mode === 'quiz') stopQuiz();
    setRoomSay('Let\u2019s explore Ice Cream Land, ' + b.name + '! Tap a treat to hear its name.\u00A0\uD83C\uDF66');
    try { roomSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { roomSec.scrollIntoView(); }
  });

  changeBtn.addEventListener('click', function () {
    if (state.mode === 'quiz') stopQuiz();
    setPickSay(state.buddy
      ? 'Pick a new buddy! Tap a friend to hear their hello.'
      : 'Hi friend! Pick a buddy to explore Ice Cream Land with you!');
    try { pickSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { pickSec.scrollIntoView(); }
  });

  /* ---------- progress ---------- */
  function foundCount() {
    return ITEM_KEYS.filter(function (k) { return !!state.found[k]; }).length;
  }
  function allFound() { return foundCount() === TOTAL_ITEMS; }

  function markFound(key) {
    if (state.found[key]) return;
    state.found[key] = true;
    var btn = itemBtns[key];
    if (btn) btn.classList.add('is-found');
    scoreEl.innerHTML = STAR + ' ' + foundCount() + ' / ' + TOTAL_ITEMS;
    scoreEl.classList.remove('bump');
    void scoreEl.offsetWidth;
    scoreEl.classList.add('bump');
    if (allFound()) quizBtn.classList.add('pulse');
  }

  function celebrateAllFound() {
    if (state.allFoundCelebrated) return;
    state.allFoundCelebrated = true;
    toastText.textContent = '\uD83C\uDF89 You found all 8 treats!';
    toastEl.hidden = false;
    clearTimeout(celebrateAllFound._t);
    celebrateAllFound._t = setTimeout(function () { toastEl.hidden = true; }, 3200);
    launchConfetti(30);
    setRoomSay('You found all 8 ice cream treats! Tap \uD83C\uDFAF Play Quiz! and show your buddy!');
  }

  /* ---------- step 2 · explore Ice Cream Land ---------- */
  function tapItem(key) {
    if (state.mode === 'quiz') { quizTap(key); return; }
    var a = ITEMS[key];
    var btn = itemBtns[key];
    if (!a || !btn) return;
    if (listening) stopListening();
    hideToast();

    btn.classList.remove('is-tapped');
    void btn.offsetWidth;
    btn.classList.add('is-tapped');

    setWordbar(a.emoji, a.word, a.sound);
    setRoomSay(a.text);
    markFound(key);

    playClip(a.clip, {
      onDone: function () {
        if (state.mode !== 'quiz' && allFound() && !state.allFoundCelebrated) celebrateAllFound();
      }
    });
  }

  ITEM_KEYS.forEach(function (key) {
    var btn = itemBtns[key];
    if (!btn) return;
    btn.addEventListener('click', function () { tapItem(key); });
  });

  /* ---------- step 3 · Find It in Ice Cream Land! quiz ---------- */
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
    preloadRoomClips();
    getAudio(BADGE_CLIP);
    quizToken += 1;
    state.mode = 'quiz';
    state.quiz = {
      round: 0,
      order: shuffle(ITEM_KEYS.slice()).slice(0, TOTAL_ROUNDS),
      stars: 0,
      locked: false,
      done: false,
      token: quizToken
    };
    quizBtn.textContent = '\u23F9 Stop Quiz';
    quizBtn.classList.add('is-quiz');
    quizBtn.classList.remove('pulse');
    quizHud.hidden = false;
    roomStage.classList.add('is-quiz');
    setRoomSay('Let\u2019s play Find It in Ice Cream Land! Listen to your buddy and tap the right treat.\u00A0\uD83C\uDFAF');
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
    roomStage.classList.remove('is-quiz');
    if (allFound()) quizBtn.classList.add('pulse');
    stopAudio();
    hideToast();
    setRoomSay('Okay! Keep exploring Ice Cream Land. Tap a treat to hear its name.');
    resetWordbar();
  }

  function askQuestion() {
    var q = state.quiz;
    if (state.mode !== 'quiz' || q.done) return;
    if (q.round >= q.order.length) { finishQuiz(); return; }
    var key = q.order[q.round];
    var a = ITEMS[key];
    q.round += 1;
    q.locked = false;
    updateQuizHud();
    setRoomSay('Round ' + q.round + ': Can you find the ' + (a.find || a.label) + '?');
    setWordbar('\uD83D\uDD0E', 'Find the ' + a.word + '!', 'Tap it in Ice Cream Land!', 'quiz');
    playClip(a.quizClip, {
      onDone: function () {
        if (state.mode !== 'quiz' || state.quiz.token !== q.token || state.quiz.done) return;
        // Stay on this round until the child taps the right treat.
      }
    });
  }

  function quizTap(key) {
    var q = state.quiz;
    if (state.mode !== 'quiz' || q.done || q.locked) return;
    var target = q.order[q.round - 1];
    var btn = itemBtns[key];
    var a = ITEMS[key];
    if (!btn || !a || !target) return;

    if (key === target) {
      q.locked = true;
      q.stars += 1;
      updateQuizHud();
      btn.classList.remove('is-correct');
      void btn.offsetWidth;
      btn.classList.add('is-correct');
      markFound(key);
      setRoomSay('Yes! That\u2019s the ' + (a.find || a.label) + '! Great job!\u00A0\uD83C\uDF89');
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
      setRoomSay('Try again! You can do it!\u00A0\uD83D\uDCAA');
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
    roomStage.classList.remove('is-quiz');
    updateQuizHud();
    setRoomSay('Hooray! You finished the quiz!\u00A0\uD83C\uDFC6');
    setWordbar('\uD83C\uDF66', 'SWEET EXPLORER!', 'What a yummy adventure!', 'correct');
    showCelebration();
  }

  quizBtn.addEventListener('click', function () {
    if (state.mode === 'quiz') stopQuiz(); else startQuiz();
  });

  /* ---------- step 4 · Sweet Explorer celebration ---------- */
  var lastFocus = null;

  function showCelebration() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var n = foundCount();
    celebText.textContent = 'You found ' + n + ' of ' + TOTAL_ITEMS + ' ice cream treats and earned ' +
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
    ITEM_KEYS.forEach(function (k) {
      var btn = itemBtns[k];
      if (btn) btn.classList.remove('is-found', 'is-correct', 'is-wrong', 'is-tapped');
    });
    scoreEl.innerHTML = STAR + ' 0 / ' + TOTAL_ITEMS;
    quizBtn.textContent = '\uD83C\uDFAF Play Quiz!';
    quizBtn.classList.remove('is-quiz', 'pulse');
    quizHud.hidden = true;
    quizRound.textContent = 'Round 1 / ' + TOTAL_ROUNDS;
    quizStars.textContent = '\u2606\u2606\u2606\u2606';
    roomStage.classList.remove('is-quiz');
    resetWordbar();
    heardEl.hidden = true;
    if (goTop) {
      setPickSay('Let\u2019s play again! Tap a buddy, then explore Ice Cream Land!\u00A0\uD83C\uDF66');
      setRoomSay(state.buddy
        ? 'Welcome back, ' + BUDDIES[state.buddy].name + '! Tap a treat to hear its name.\u00A0\uD83C\uDF66'
        : 'Pick a buddy, then let\u2019s explore Ice Cream Land! Tap a treat to hear its name.');
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    } else {
      setRoomSay('Keep exploring Ice Cream Land! Tap a treat to hear its name.');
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
    var colors = ['#FFC93C', '#FF8EC4', '#37C9A8', '#FFB37A', '#8FB8FF', '#FFE39A'];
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
  var MIC_NOTE_OFF = 'Optional. We don\u2019t save or collect any voice recordings.';

  if (!micSupported) {
    consent.disabled = true;
    micNote.textContent = "The microphone isn't available in this browser. The buddy and treat taps work everywhere!";
  }

  function updateMicSub() {
    if (!micSupported) {
      micSub.textContent = 'Not available in this browser \u2014 tap the treats!';
    } else if (listening) {
      micSub.textContent = 'Listening\u2026 say: pink ice cream \u00b7 vanilla cone \u00b7 chocolate scoop \u00b7 blueberry \u00b7 lemon \u00b7 mint \u00b7 rainbow \u00b7 cherry';
    } else if (!micArmed) {
      micSub.textContent = 'Grown-up: switch on the optional microphone below first';
    } else {
      micSub.textContent = LISTEN_HINT;
    }
  }

  consent.addEventListener('change', function () {
    micArmed = consent.checked;
    if (micArmed) {
      micNote.textContent = 'The microphone is on for this visit. Tap the \uD83C\uDFA4 button and say a treat!';
    } else {
      stopListening();
      micNote.textContent = MIC_NOTE_OFF;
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
      setRoomSay("The microphone isn't available in this browser. Tap a treat instead! \uD83D\uDE0A");
      return;
    }
    if (!micArmed) {
      grownup.classList.remove('attention');
      void grownup.offsetWidth;
      grownup.classList.add('attention');
      try { grownup.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { grownup.scrollIntoView(); }
      setRoomSay('Ask a grown-up to switch on the microphone first!\u00A0\u261D\uFE0F');
      return;
    }
    if (listening) { stopListening(); return; }

    stopAudio();
    heardEl.hidden = true;
    gotResult = false;
    lastError = false;

    try { rec = new SR(); } catch (e) {
      setRoomSay("Oops! The microphone couldn't start. Tap a treat instead! \uD83D\uDE0A");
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
        setRoomSay('I didn\u2019t hear anything! Tap the \uD83C\uDFA4 and say \u201Cpink ice cream\u201D!');
      } else if (err === 'not-allowed' || err === 'service-not-allowed') {
        setRoomSay('The microphone is off. Ask a grown-up to allow it, or tap a treat!');
      } else if (err === 'network') {
        setRoomSay('The microphone needs the internet here. Tap a treat instead!\u00A0\uD83D\uDE0A');
      } else {
        setRoomSay("Oops! I couldn't hear that. Try again or tap a treat!");
      }
    };

    rec.onend = function () {
      listening = false;
      clearTimeout(listenTimer);
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
      updateMicSub();
      if (!gotResult && !lastError) {
        setRoomSay('I didn\u2019t hear anything! Tap the \uD83C\uDFA4 and say \u201Cpink ice cream\u201D!');
      }
    };

    try {
      rec.start();
    } catch (e) {
      listening = false;
      updateMicSub();
      setRoomSay('Oops! The microphone is busy. Try again in a second!');
    }
  }

  micBtn.addEventListener('click', startListening);

  /* Multi-word names are matched BEFORE shorter words:
     "pink ice cream", "vanilla cone" and "chocolate scoop" are checked first,
     and "mint" is checked before the generic word "chocolate". */
  function matchItem(transcript) {
    var text = ' ' + String(transcript || '').toLowerCase().replace(/[^a-z']+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    if (/\b((strawberry )?pink( ice ?cream)?|strawberry( pink)?( ice ?cream)?)\b/.test(text)) return 'pink';
    if (/\b(vanilla( cone)?|vanilla ice ?cream|vanilla scoop)\b/.test(text)) return 'vanilla';
    if (/\b(chocolate ?scoop|chocolate ice ?cream)\b/.test(text)) return 'chocolate';
    if (/\b(blueberries|blueberry( ice ?cream)?|blue ?berries|blue ?berry( ice ?cream)?)\b/.test(text)) return 'blueberry';
    if (/\b(lemons?|lemon ice ?cream|lemon sorbet)\b/.test(text)) return 'lemon';
    if (/\b(mint( chocolate chip| chip| ice ?cream| scoop)?|green ice ?cream)\b/.test(text)) return 'mint';
    if (/\b(rainbow( swirl| ice ?cream)?|rainbow soft serve)\b/.test(text)) return 'rainbow';
    if (/\b(cherries|cherry( on top)?)\b/.test(text)) return 'cherry';
    if (/\b(chocolate|choc ?chip|chocolate chip)\b/.test(text)) return 'chocolate';
    return null;
  }

  function handleSpeech(transcript) {
    var clean = String(transcript || '').trim();
    if (!clean) {
      setRoomSay('I didn\u2019t catch that! Tap the \uD83C\uDFA4 and say \u201Cpink ice cream\u201D!');
      return;
    }
    heardEl.hidden = false;
    heardEl.textContent = 'You said: \u201C' + clean + '\u201D';
    var key = matchItem(clean);
    if (key) {
      if (state.mode === 'quiz') quizTap(key); else tapItem(key);
    } else {
      setRoomSay('Hmm, I didn\u2019t catch that! Try saying: pink ice cream \u00b7 vanilla cone \u00b7 chocolate scoop \u00b7 blueberry \u00b7 lemon \u00b7 mint \u00b7 rainbow \u00b7 cherry');
    }
  }

  /* ---------- init ---------- */
  function buddyFromUrl() {
    var id = '';
    try { id = new URLSearchParams(window.location.search).get('buddy') || ''; } catch (e) { id = ''; }
    id = id.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(BUDDIES, id) ? id : null;
  }

  preloadGreetings();
  updateMicSub();

  /* ?buddy=<id> from the homepage World hub: start with that buddy already picked */
  var urlBuddy = buddyFromUrl();
  if (urlBuddy) selectBuddy(urlBuddy, null, { silent: true });
})();
