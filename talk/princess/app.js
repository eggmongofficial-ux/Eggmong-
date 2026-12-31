/* ============================================================
   EGGMONG · Princess Room — World #3 interactive preview
   Static only: pre-recorded MP3 clips + optional browser speech.
   No backend, no accounts, no storage of any child data.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- content: 9 EGGMONG buddies (princess greetings in audio/greet-*.mp3) ---------- */
  var BUDDIES = {
    eggmong: {
      name: 'Eggmong', img: '../../img/char-eggmong.jpg',
      clip: 'audio/greet-eggmong.mp3',
      greet: "Hi! I'm Eggmong! Welcome to the Princess Room! Let's explore together!"
    },
    bemong: {
      name: 'Bemong', img: '../../img/char-bemong.jpg',
      clip: 'audio/greet-bemong.mp3',
      greet: "Hello! I'm Bemong! What a pretty pink room! Let's look around!"
    },
    qumong: {
      name: 'Qumong', img: '../../img/char-qumong.jpg',
      clip: 'audio/greet-qumong.mp3',
      greet: "Hi there! I'm Qumong! Ooh, sparkles everywhere! Let's play!"
    },
    raramong: {
      name: 'Raramong', img: '../../img/char-raramong.jpg',
      clip: 'audio/greet-raramong.mp3',
      greet: "Hi! I'm Raramong! Let's dance and sing in the Princess Room!"
    },
    shumong: {
      name: 'Shumong', img: '../../img/char-shumong.jpg',
      clip: 'audio/greet-shumong.mp3',
      greet: "Hello! I'm Shumong! I flew here to see the Princess Room! Let's play!"
    },
    jjamong: {
      name: 'Jjamong', img: '../../img/char-jjamong.jpg',
      clip: 'audio/greet-jjamong.mp3',
      greet: "Hey! I'm Jjamong! I love shiny treasures! Let's find them together!"
    },
    byeolsarang: {
      name: 'Byeolsarang', img: '../../img/char-byeolsarang.jpg',
      clip: 'audio/greet-byeolsarang.mp3',
      greet: "Hello! I'm Byeolsarang! Let's make a wish in the Princess Room!"
    },
    tamong: {
      name: 'Tamong', img: '../../img/char-tamong.jpg',
      clip: 'audio/greet-tamong.mp3',
      greet: "Beep beep! I'm Tamong! Let's take a royal ride to the Princess Room!"
    },
    rocco: {
      name: 'Rocco', img: '../../img/char-rocco.jpg',
      clip: 'audio/greet-rocco.mp3',
      greet: "Hi friend! I am Rocco, your smiley robot! Let's explore the Princess Room together!"
    }
  };

  /* ---------- content: 8 princess-room treasures ---------- */
  var ITEMS = {
    dress: {
      word: 'PINK DRESS', label: 'pink dress', emoji: '\uD83D\uDC57', sound: 'Sparkle!',
      clip: 'audio/princess-dress.mp3', quizClip: 'audio/princess-q-dress.mp3',
      text: "Sparkle! It's a pretty pink dress!"
    },
    crown: {
      word: 'CROWN', label: 'crown', emoji: '\uD83D\uDC51', sound: 'Shiny!',
      clip: 'audio/princess-crown.mp3', quizClip: 'audio/princess-q-crown.mp3',
      text: "Shiny! It's a golden crown!"
    },
    wand: {
      word: 'MAGIC WAND', label: 'magic wand', emoji: '\uD83E\uDE84', sound: 'Twinkle!',
      clip: 'audio/princess-wand.mp3', quizClip: 'audio/princess-q-wand.mp3',
      text: "Twinkle! It's a star magic wand!"
    },
    mirror: {
      word: 'MIRROR', label: 'mirror', emoji: '\uD83E\uDE9E', sound: 'Look!',
      clip: 'audio/princess-mirror.mp3', quizClip: 'audio/princess-q-mirror.mp3',
      text: "Look! It's a sparkling mirror!"
    },
    shoes: {
      word: 'SHOES', label: 'shoes', emoji: '\uD83D\uDC60', sound: 'Tap tap!',
      clip: 'audio/princess-shoes.mp3', quizClip: 'audio/princess-q-shoes.mp3',
      text: "Tap tap! Pretty pink shoes!"
    },
    bed: {
      word: 'BED', label: 'bed', emoji: '\uD83D\uDECF\uFE0F', sound: 'Cozy!',
      clip: 'audio/princess-bed.mp3', quizClip: 'audio/princess-q-bed.mp3',
      text: "Cozy! It's a royal canopy bed!"
    },
    teddy: {
      word: 'TEDDY BEAR', label: 'teddy bear', emoji: '\uD83E\uDDF8', sound: 'Hug!',
      clip: 'audio/princess-teddy.mp3', quizClip: 'audio/princess-q-teddy.mp3',
      text: "Hug! It's a soft teddy bear!"
    },
    ribbon: {
      word: 'RIBBON', label: 'ribbon', emoji: '\uD83C\uDF80', sound: 'Cute!',
      clip: 'audio/princess-ribbon.mp3', quizClip: 'audio/princess-q-ribbon.mp3',
      text: "Cute! It's a big pink ribbon!"
    }
  };
  var ITEM_KEYS = ['dress', 'crown', 'wand', 'mirror', 'shoes', 'bed', 'teddy', 'ribbon'];
  var TOTAL_ITEMS = ITEM_KEYS.length;
  var TOTAL_ROUNDS = 4;
  var YES_CLIP = 'audio/princess-yes.mp3';
  var TRYAGAIN_CLIP = 'audio/princess-tryagain.mp3';
  var BADGE_CLIP = 'audio/princess-badge.mp3';

  var HINT = { emoji: '\u261D\uFE0F', word: 'Tap a treasure!', sound: 'Hear its name in English' };
  var STAR = '<span class="score-star" aria-hidden="true">\u2605</span>';
  var LISTEN_HINT = 'Tap, then say: pink dress \u00b7 crown \u00b7 magic wand \u00b7 mirror \u00b7 shoes \u00b7 bed \u00b7 teddy bear \u00b7 ribbon';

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
  var detailsEl = $('grownupDetails');

  var itemBtns = {};
  Array.prototype.forEach.call(document.querySelectorAll('.item[data-item]'), function (btn) {
    itemBtns[btn.getAttribute('data-item')] = btn;
  });

  /* P0 patch: remember the last picked buddy on this device only (no account, no personal data) */
  var BUDDY_STORE_KEY = 'eggmong_buddy';
  var DEFAULT_BUDDY = 'eggmong';
  var buddyChip = $('buddyChip');

  /* ---------- state (kept in memory only; buddy preference may be remembered locally) ---------- */
  var state = {
    buddy: DEFAULT_BUDDY,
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
    buddyImg.alt = b.name + ', your Princess Buddy';
    buddyTag.textContent = b.name;
    diveTitle.textContent = 'Explore the Room with ' + b.name + '!';
    diveSub.textContent = 'Tap to start exploring the princess room';
    diveBtn.classList.add('is-ready');
    celebBuddyImg.src = b.img;
    celebBuddyName.textContent = b.name;

    setPickSay(b.greet);
    updateBuddyChip(key);
    /* silent: pre-select from ?buddy= on page load (no autoplay; a tap still reads the hello) */
    if (!opts.silent) {
      saveStoredBuddy(key);
      closeBuddySheet(false);
      playClip(b.clip, { buddyBtn: btn });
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
    if (!sheet) return;
    sheet.hidden = false;
    if (buddyChip) buddyChip.setAttribute('aria-expanded', 'true');
    var cur = document.querySelector('.buddy.is-picked') || document.querySelector('.buddy[data-buddy]');
    if (cur) setTimeout(function () { try { cur.focus({ preventScroll: true }); } catch (e) { cur.focus(); } }, 30);
  }
  function closeBuddySheet(focusChip) {
    var sheet = $('buddySheet');
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    if (buddyChip) {
      buddyChip.setAttribute('aria-expanded', 'false');
      if (focusChip) { try { buddyChip.focus({ preventScroll: true }); } catch (e) { buddyChip.focus(); } }
    }
  }
  if (buddyChip) buddyChip.addEventListener('click', openBuddySheet);
  (function () {
    var sheetCloseBtn = $('buddySheetClose');
    if (sheetCloseBtn) sheetCloseBtn.addEventListener('click', function () { closeBuddySheet(true); });
    var sheetBackdrop = $('buddySheetBackdrop');
    if (sheetBackdrop) sheetBackdrop.addEventListener('click', function () { closeBuddySheet(true); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeBuddySheet(true); });
  })();

  buddyBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectBuddy(btn.getAttribute('data-buddy'), btn);
    });
  });

  diveBtn.addEventListener('click', function () {
    if (!state.buddy) {
      setPickSay('Pick a buddy first! Tap Change to choose one of the 9 friends.\u00A0\u261D\uFE0F');
      buddyGrid.classList.remove('attention');
      void buddyGrid.offsetWidth;
      buddyGrid.classList.add('attention');
      return;
    }
    var b = BUDDIES[state.buddy];
    preloadRoomClips();
    if (state.mode === 'quiz') stopQuiz();
    setRoomSay('Let\u2019s explore the princess room, ' + b.name + '! Tap a treasure to hear its name.\u00A0\uD83D\uDC51');
    try { roomSec.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { roomSec.scrollIntoView(); }
  });

  changeBtn.addEventListener('click', function () {
    if (state.mode === 'quiz') stopQuiz();
    setPickSay(state.buddy
      ? 'Pick a new buddy! Tap a friend to hear their hello.'
      : 'Hi friend! Pick a buddy to explore the princess room with you!');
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
    toastText.textContent = '\uD83C\uDF89 You found all 8 treasures!';
    toastEl.hidden = false;
    clearTimeout(celebrateAllFound._t);
    celebrateAllFound._t = setTimeout(function () { toastEl.hidden = true; }, 3200);
    launchConfetti(30);
    setRoomSay('You found all 8 princess treasures! Tap \uD83C\uDFAF Play Quiz! and show your buddy!');
  }

  /* ---------- step 2 · explore the princess room ---------- */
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

  /* ---------- step 3 · Find It in the Princess Room! quiz ---------- */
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
    setRoomSay('Let\u2019s play Find It in the Princess Room! Listen to your buddy and tap the right treasure.\u00A0\uD83C\uDFAF');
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
    setRoomSay('Okay! Keep exploring the princess room. Tap a treasure to hear its name.');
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
    setRoomSay('Round ' + q.round + ': Can you find the ' + a.label + '?');
    setWordbar('\uD83D\uDD0E', 'Find the ' + a.word + '!', 'Tap it in the princess room!', 'quiz');
    playClip(a.quizClip, {
      onDone: function () {
        if (state.mode !== 'quiz' || state.quiz.token !== q.token || state.quiz.done) return;
        // Stay on this round until the child taps the right treasure.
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
      setRoomSay('Yes! That\u2019s the ' + a.label + '! Great job!\u00A0\uD83C\uDF89');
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
    setWordbar('\uD83D\uDC51', 'ROYAL EXPLORER!', 'What a royal adventure!', 'correct');
    showCelebration();
  }

  quizBtn.addEventListener('click', function () {
    if (state.mode === 'quiz') stopQuiz(); else startQuiz();
  });

  /* ---------- step 4 · Royal Explorer celebration ---------- */
  var lastFocus = null;

  function showCelebration() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var n = foundCount();
    celebText.textContent = 'You found ' + n + ' of ' + TOTAL_ITEMS + ' princess treasures and earned ' +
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
      setPickSay('Let\u2019s play again! Tap a buddy, then explore the princess room!\u00A0\uD83D\uDC51');
      setRoomSay(state.buddy
        ? 'Welcome back, ' + BUDDIES[state.buddy].name + '! Tap a treasure to hear its name.\u00A0\uD83D\uDC51'
        : 'Pick a buddy, then let\u2019s explore the princess room! Tap a treasure to hear its name.');
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    } else {
      setRoomSay('Keep exploring the princess room! Tap a treasure to hear its name.');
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
    var colors = ['#FFC93C', '#FF8EC4', '#B05CE8', '#FFD3E8', '#6FA8FF', '#FFE39A'];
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
    micNote.textContent = "The microphone isn't available in this browser. The buddy and treasure taps work everywhere!";
  }

  function updateMicSub() {
    if (!micSupported) {
      micSub.textContent = 'Not available in this browser \u2014 tap the treasures!';
    } else if (listening) {
      micSub.textContent = 'Listening\u2026 say: pink dress \u00b7 crown \u00b7 magic wand \u00b7 mirror \u00b7 shoes \u00b7 bed \u00b7 teddy bear \u00b7 ribbon';
    } else if (!micArmed) {
      micSub.textContent = 'Grown-up: switch on Voice Try-It below first';
    } else {
      micSub.textContent = LISTEN_HINT;
    }
  }

  consent.addEventListener('change', function () {
    micArmed = consent.checked;
    if (micArmed) {
      micNote.textContent = 'The microphone is on for this visit. Tap the \uD83C\uDFA4 button and say a treasure!';
    } else {
      stopListening();
      micNote.textContent = 'Optional. We don\u2019t save or collect any voice recordings.';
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
      setRoomSay("Voice Try-It isn't available in this browser. Tap a treasure instead! \uD83D\uDE0A");
      return;
    }
    if (!micArmed) {
      if (detailsEl) detailsEl.open = true;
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
      setRoomSay("Oops! Voice Try-It couldn't start. Tap a treasure instead! \uD83D\uDE0A");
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
        setRoomSay('I didn\u2019t hear anything! Tap the \uD83C\uDFA4 and say \u201Cpink dress\u201D!');
      } else if (err === 'not-allowed' || err === 'service-not-allowed') {
        setRoomSay('The microphone is off. Ask a grown-up to allow it, or tap a treasure!');
      } else if (err === 'network') {
        setRoomSay('Voice Try-It needs the internet here. Tap a treasure instead!\u00A0\uD83D\uDE0A');
      } else {
        setRoomSay("Oops! I couldn't hear that. Try again or tap a treasure!");
      }
    };

    rec.onend = function () {
      listening = false;
      clearTimeout(listenTimer);
      micBtn.classList.remove('is-listening');
      micBtn.setAttribute('aria-pressed', 'false');
      updateMicSub();
      if (!gotResult && !lastError) {
        setRoomSay('I didn\u2019t hear anything! Tap the \uD83C\uDFA4 and say \u201Cpink dress\u201D!');
      }
    };

    try {
      rec.start();
    } catch (e) {
      listening = false;
      updateMicSub();
      setRoomSay('Oops! Voice Try-It is busy. Try again in a second!');
    }
  }

  micBtn.addEventListener('click', startListening);

  /* Multi-word names are matched BEFORE shorter words:
     "pink dress", "magic wand" and "teddy bear" are checked first. */
  function matchItem(transcript) {
    var text = ' ' + String(transcript || '').toLowerCase().replace(/[^a-z']+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
    if (/\b((pink|princess|pretty) ?dress(es)?|dress(es)?|gowns?|frocks?|tiara ?dress)\b/.test(text)) return 'dress';
    if (/\b(magic ?wands?|star ?wands?|wands?|twinkle ?wand)\b/.test(text)) return 'wand';
    if (/\b(teddy ?bears?|teddy|bears?)\b/.test(text)) return 'teddy';
    if (/\b(crowns?|tiaras?|diadems?)\b/.test(text)) return 'crown';
    if (/\b(mirrors?)\b/.test(text)) return 'mirror';
    if (/\b((pink |glass |princess |sparkly )?slippers?|shoes?|high ?heels?|heels?)\b/.test(text)) return 'shoes';
    if (/\b(canopy ?beds?|beds?)\b/.test(text)) return 'bed';
    if (/\b(ribbons?|bows?|hair ?bows?)\b/.test(text)) return 'ribbon';
    return null;
  }

  function handleSpeech(transcript) {
    var clean = String(transcript || '').trim();
    if (!clean) {
      setRoomSay('I didn\u2019t catch that! Tap the \uD83C\uDFA4 and say \u201Cpink dress\u201D!');
      return;
    }
    heardEl.hidden = false;
    heardEl.textContent = 'You said: \u201C' + clean + '\u201D';
    var key = matchItem(clean);
    if (key) {
      if (state.mode === 'quiz') quizTap(key); else tapItem(key);
    } else {
      setRoomSay('Hmm, I didn\u2019t catch that! Try saying: pink dress \u00b7 crown \u00b7 magic wand \u00b7 mirror \u00b7 shoes \u00b7 bed \u00b7 teddy bear \u00b7 ribbon');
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

  /* ?buddy=<id> from the homepage World hub: start with that buddy already picked
     P0 patch: otherwise restore the last buddy saved on this device, otherwise Eggmong */
  var urlBuddy = buddyFromUrl();
  selectBuddy(urlBuddy || readStoredBuddy() || DEFAULT_BUDDY, null, { silent: true });
})();
