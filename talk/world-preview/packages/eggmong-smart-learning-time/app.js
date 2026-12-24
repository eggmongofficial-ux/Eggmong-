/* ============================================================
   EGGMONG Smart Learning Time — Hybrid Rule-based Prototype
   Single standalone page. No external requests, no generative AI,
   no microphone, no accounts, no purchases, no child data upload.
   State lives in ONE localStorage key: eggmong_smart_learning_time_v1
   ============================================================ */
(function () {
  'use strict';

  var CATALOG = window.SLT_CATALOG;
  var MATH = window.SLT_MATH;
  var ENGLISH = window.SLT_ENGLISH;

  var STORAGE_KEY = 'eggmong_smart_learning_time_v1';
  var AUTO_NEXT_MS = 1500;
  var TIERS = ['easy', 'steady', 'challenge'];
  var TIER_LABEL = { easy: 'Gentle', steady: 'Steady', challenge: 'Challenge' };
  var BADGE_TEXT = 'INTERNAL TEST ONLY · Hybrid Rule-based Smart Learning Prototype (NOT Generative AI) · No ads, purchases, or child data uploaded';

  /* ---------------- character scripts (rule-based, no AI) ---------------- */
  var LINES = {
    eggmong: {
      hello: "Hi! I'm Eggmong, your learning buddy!",
      guide: "Let's do {subject} for {minutes} minutes, {band}. I'll stay right beside you — just tap your answer, no grown-up needed!",
      praise: ["Yes! You got it!", "Woohoo! Eggmong is cheering!", "Amazing! That's right!", "Super job! High five!", "Bingo! You're on fire!"],
      hint1: ["Almost! Here's a tip: {hint}", "Not yet — that's okay! Let's look together: {hint}", "Good try! Think about this: {hint}"],
      hint2: ["Let's do it together! {hint2}", "One more clue, friend: {hint2}", "You're close! Look at this: {hint2}"],
      retry: "Try again — you can do it!",
      timeUp: "Time's up! Let's finish this question, then celebrate!",
      artTimeUp: "Time's up! Keep creating if you like — tap Finish when you're ready.",
      pause: "Let's take a little break. Tap Resume when you're ready!",
      finish: "You did it! I'm so proud of you!",
      celebrate: "Hooray! You worked so hard today!",
      artHello: "Let's create something fun! Draw anything you like — I'll cheer for you!"
    },
    bemong: {
      hello: "Hello hello! Bemong here with my rainbow scarf!",
      guide: "Today is {subject} time — {minutes} minutes, {band}! I'll paint every step with you. Ready? One tap at a time!",
      praise: ["Rainbow bright! That's correct!", "Ooh, colorful thinking! Well done!", "Beautiful! You nailed it!", "That's right! Bemong is twirling!", "Fantastic! Add a rainbow star!"],
      hint1: ["Hmm, not yet! Borrow my paintbrush tip: {hint}", "No worries — look at the colors of the clue: {hint}", "Almost there! Here's a little hint: {hint}"],
      hint2: ["Let's paint the answer together: {hint2}", "Here's a brighter clue: {hint2}", "Look closely with me: {hint2}"],
      retry: "Dip your brush and try again!",
      timeUp: "Time's up! Let's finish this one, then we'll make a rainbow of stars!",
      artTimeUp: "Time's up! Your painting is safe — keep going or tap Finish whenever you like!",
      pause: "Paint pause! Take a rest and tap Resume when you're ready.",
      finish: "What a masterpiece of learning! Great job!",
      celebrate: "Colorful work today! I loved every minute!",
      artHello: "Pick any color you love and paint a rainbow world!"
    },
    qumong: {
      hello: "Hi, sweet friend! Qumong is here with a pink bow!",
      guide: "We have {subject} for {minutes} minutes, {band}. Don't worry about mistakes — I'll help you gently!",
      praise: ["Lovely! You got it!", "Sweet! That's exactly right!", "Yay! Qumong is smiling so big!", "Perfect! You did it!", "Wonderful! Give yourself a hug!"],
      hint1: ["Oopsie, not that one — that's fine! Try this: {hint}", "It's okay! Qumong says: {hint}", "No rush, sweet friend. Here's a clue: {hint}"],
      hint2: ["Let me help you, step by step: {hint2}", "One more sweet tip: {hint2}", "We can do it together: {hint2}"],
      retry: "Take a breath and try once more, sweet friend!",
      timeUp: "Time's up! Let's gently finish this question, then collect your stars!",
      artTimeUp: "Time's up! Your lovely art can stay — keep creating or tap Finish when ready!",
      pause: "Tiny break time! Qumong will wait right here. Tap Resume when ready!",
      finish: "You did wonderfully today! I'm so happy!",
      celebrate: "Sweet success! You worked so hard!",
      artHello: "Let's make something pretty and sweet together!"
    },
    jjamong: {
      hello: "Hey hey! Jjamong the builder is ready!",
      guide: "{subject} time for {minutes} minutes, {band}! We'll build step by step — tap your answer and let's roll!",
      praise: ["BOOM! You built that answer!", "Nailed it! Jjamong is pumping his gloves!", "Right on! Great building!", "Awesome! One more brick in your brain tower!", "Yes! That's the one!"],
      hint1: ["Not quite! Grab a tool and check this: {hint}", "That's okay! Builders test and try again: {hint}", "Hmm, try this plank: {hint}"],
      hint2: ["Let's build it together: {hint2}", "Grab your gloves — here's the next step: {hint2}", "We're almost built! Look here: {hint2}"],
      retry: "Grab your gloves and try again!",
      timeUp: "Time's up! Let's hammer in this last answer, then celebrate!",
      artTimeUp: "Time's up! Keep building your art — tap Finish when you're done!",
      pause: "Tool break! Jjamong will keep your spot. Tap Resume when you're back!",
      finish: "What a build! You did it!",
      celebrate: "We built something awesome today!",
      artHello: "Let's design and build a cool picture!"
    },
    shumong: {
      hello: "Beep-boop! I'm Shumong! I'm curious about everything!",
      guide: "{subject} for {minutes} minutes, {band} — my scanner says this will be fun! I'll help you each step.",
      praise: ["Scan complete: CORRECT!", "Beep-boop, yes! Shumong detected a right answer!", "Correct! My antenna is sparkling!", "Great discovery! That's right!", "Well done, explorer!"],
      hint1: ["Scanner says: not yet! Look at this clue: {hint}", "Interesting try! My sensor found a hint: {hint}", "Not quite — let's scan again: {hint}"],
      hint2: ["Beep! Stronger signal: {hint2}", "Let's check the data together: {hint2}", "My scanner found the answer path: {hint2}"],
      retry: "Scan again — you are close!",
      timeUp: "Beep! Time is up. Finish this question, then we'll celebrate!",
      artTimeUp: "Beep! Time is up. Keep creating — tap Finish when your art is ready!",
      pause: "Power pause! Shumong is charging. Tap Resume when you're ready!",
      finish: "Mission complete! Excellent work!",
      celebrate: "Beep-boop! What a great discovery day!",
      artHello: "My scanner loves new ideas — draw whatever you discover!"
    },
    raramong: {
      hello: "Sprinkle sprinkle! I'm Raramong, your dreamy buddy!",
      guide: "Let's wave our heart wand for {subject}, {minutes} minutes, {band}. Every answer makes a little star!",
      praise: ["Magical! You got it!", "Twinkle twinkle — correct!", "Your heart wand is glowing! Great job!", "Wonderful! A star just appeared!", "Dreamy and right!"],
      hint1: ["A tiny cloud crossed the answer — that's okay! Here's a hint: {hint}", "Not that one, dreamer! Let this guide you: {hint}", "Feel the clue: {hint}"],
      hint2: ["Let's wave the wand together: {hint2}", "A wish gives you another clue: {hint2}", "Look into the sparkle: {hint2}"],
      retry: "The sparkle is still there — try again!",
      timeUp: "Time's up! Let's finish this one, then catch your stars!",
      artTimeUp: "Time's up! Your dreamy artwork can grow — tap Finish whenever you're ready!",
      pause: "Dreamy rest! Raramong will hold your wish until you tap Resume!",
      finish: "You made a constellation of stars today!",
      celebrate: "What a magical learning day!",
      artHello: "Close your eyes and imagine — now draw that dream!"
    },
    rocco: {
      hello: "Hey buddy! Rocco here, powered by smiles!",
      guide: "{subject} for {minutes} minutes, {band}! My smile-o-meter says we'll have fun. Let's go!",
      praise: ["BEEP! Correct! Rocco's smile-o-meter is at 100%!", "High five, buddy! That's right!", "Awesome! My screen is showing a big smile!", "You got it! Robot dance time!", "Correct-o! Terrific!"],
      hint1: ["Bzzzt — not that one, buddy! No problem! Here's a clue: {hint}", "Try again! Rocco's tip: {hint}", "Almost! My robot brain says: {hint}"],
      hint2: ["Let's debug together: {hint2}", "BEEP BOOP — secret hint: {hint2}", "Rocco's super-clue: {hint2}"],
      retry: "Reboot and try again, buddy!",
      timeUp: "Time's up, buddy! Finish this question, then Rocco's celebration screen is ready!",
      artTimeUp: "Time's up! Keep drawing, buddy — Rocco says tap Finish when you're ready!",
      pause: "Sleep mode! Rocco will wake right up when you tap Resume!",
      finish: "Great job, buddy! You did it!",
      celebrate: "Smiles all around! What a great session!",
      artHello: "Let's draw a robot-tastic picture, buddy!"
    },
    byeolsarang: {
      hello: "Twinkle twinkle! I'm Byeolsarang, your starry friend!",
      guide: "Let's sing with {subject} for {minutes} minutes, {band}! Each answer lights up a star in the night sky!",
      praise: ["La-la-la! That's correct!", "A star just lit up! Great job!", "Sparkling! You got it!", "Shine on! That's exactly right!", "Twinkle! Wonderful work!"],
      hint1: ["A little star is hiding — that's okay! Listen: {hint}", "Not yet! Here's a starlight clue: {hint}", "Shhh, the stars whisper: {hint}"],
      hint2: ["Let's sing the answer together: {hint2}", "One bright star says: {hint2}", "Follow the brightest light: {hint2}"],
      retry: "Sing it again — you can do it!",
      timeUp: "Time's up! Let's finish this question and count the stars you earned!",
      artTimeUp: "Time's up! Keep creating — Byeolsarang will sing until you tap Finish!",
      pause: "Star nap! Tap Resume when you're ready to shine again!",
      finish: "The whole sky is glowing! Great job!",
      celebrate: "What a starry, wonderful day!",
      artHello: "Paint a starry night full of your favorite things!"
    },
    tamong: {
      hello: "Beep beep! Tamong the flying bus is here! Hop on!",
      guide: "Next stop: {subject} for {minutes} minutes, {band}! I'll drive and you tap — no grown-up needed!",
      praise: ["Beep beep! Correct!", "Vroom! You got it!", "What a great ride! That's right!", "Toot toot! You nailed it!", "Awesome driving!"],
      hint1: ["Hmm, let's pull over and check: {hint}", "Not that stop — no worries! Look at this sign: {hint}", "Try the next lane: {hint}"],
      hint2: ["Let me drive you closer: {hint2}", "Next stop clue: {hint2}", "The map says: {hint2}"],
      retry: "Hop back on and try again!",
      timeUp: "Time's up! Let's park this last question, then celebrate the trip!",
      artTimeUp: "Time is up! Keep drawing — tap Finish whenever you're ready to park!",
      pause: "Bus stop break! Tap Resume when you're ready to drive on!",
      finish: "What a great trip! You did it!",
      celebrate: "Beep beep! What a wonderful journey today!",
      artHello: "Where shall we draw today? Let's take a colorful trip!"
    }
  };

  /* ---------------- indexes ---------------- */
  var CHAR_BY_ID = {}; CATALOG.characters.forEach(function (c) { CHAR_BY_ID[c.id] = c; });
  var BAND_BY_ID = {}; CATALOG.bands.forEach(function (b) { BAND_BY_ID[b.id] = b; });
  var SUBJECT_BY_ID = {}; CATALOG.subjects.forEach(function (s) { SUBJECT_BY_ID[s.id] = s; });
  var MATH_BY_ID = {}; MATH.questions.forEach(function (q) { MATH_BY_ID[q.id] = q; });
  var ENGLISH_BY_ID = {}; ENGLISH.questions.forEach(function (q) { ENGLISH_BY_ID[q.id] = q; });
  var ART_PROJECTS = CATALOG.art.coloring.concat(CATALOG.art.trace);

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtMs(ms) {
    ms = Math.max(0, Math.round(ms || 0));
    var total = Math.floor(ms / 1000);
    var m = Math.floor(total / 60), s = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function fmtRemain(ms) {
    ms = Math.max(0, Math.round(ms || 0));
    var total = Math.ceil(ms / 1000);
    var m = Math.floor(total / 60), s = total % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function fill(tpl, tok) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return tok[k] !== undefined ? tok[k] : m; });
  }
  function pick(arr, idx) { return arr[Math.abs(idx) % arr.length]; }
  function todayLabel(iso) {
    try {
      var d = new Date(iso);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return iso || ''; }
  }

  /* ---------------- store (single localStorage key) ---------------- */
  function defaultStore() {
    return { schemaVersion: '1.0', activeSession: null, lastSummary: null, history: [] };
  }
  function loadStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultStore();
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return defaultStore();
      if (!Array.isArray(s.history)) s.history = [];
      if (s.activeSession && typeof s.activeSession !== 'object') s.activeSession = null;
      return s;
    } catch (e) { return defaultStore(); }
  }
  function saveStore() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) { /* storage full / private mode: prototype keeps running in memory */ }
  }
  var store = loadStore();

  /* ---------------- UI state ---------------- */
  var ui = {
    view: 'setup',
    setup: { characterId: 'eggmong', subject: 'Math', ageBand: 'EXPLORER', durationMin: 30, advanceMode: 'auto' },
    showResumePrompt: false,
    voiceOn: false,
    autoTimer: null,
    lastTick: null,
    lastSavedSec: -1,
    lastRenderedView: null,
    artColor: '#ef4444',
    artBrush: 14,
    lastPraise: ''
  };
  var TTS_OK = (typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined');

  /* ---------------- event log / integration hook ---------------- */
  function pushEvent(session, type, data) {
    if (!session) return;
    var ev = { type: type, at: new Date().toISOString(), elapsedMs: Math.round(session.elapsedMs || 0) };
    if (data) for (var k in data) if (Object.prototype.hasOwnProperty.call(data, k)) ev[k] = data[k];
    session.events.push(ev);
    try { document.dispatchEvent(new CustomEvent('slt:event', { detail: ev })); } catch (e) { /* ignore */ }
  }

  /* ---------------- tiny local Web Audio chimes (no files) ---------------- */
  var audioCtx = null;
  function unlockAudio() {
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { /* ignore */ }
  }
  function tone(freq, start, dur, type, gain) {
    try {
      if (!audioCtx) return;
      var o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      var t = audioCtx.currentTime + (start || 0);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain || 0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.18));
      o.connect(g); g.connect(audioCtx.destination);
      o.start(t); o.stop(t + (dur || 0.18) + 0.03);
    } catch (e) { /* ignore */ }
  }
  function playChime(kind) {
    if (kind === 'correct') { tone(523.25, 0, 0.12); tone(659.25, 0.09, 0.18); }
    else if (kind === 'wrong') { tone(246.94, 0, 0.16, 'triangle', 0.05); }
    else if (kind === 'finish') { tone(523.25, 0, 0.14); tone(659.25, 0.12, 0.14); tone(783.99, 0.24, 0.14); tone(1046.5, 0.36, 0.28); }
  }

  /* ---------------- TTS (browser speech synthesis only; no mic) ---------------- */
  function speak(text) {
    if (!ui.voiceOn || !TTS_OK || !text) return;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US'; u.rate = 0.95; u.pitch = 1.05; u.volume = 1;
      window.speechSynthesis.speak(u);
    } catch (e) { /* ignore */ }
  }

  /* ---------------- session lifecycle ---------------- */
  function bankFor(subject) { return subject === 'Math' ? MATH : ENGLISH; }
  function questionById(subject, id) { return subject === 'Math' ? MATH_BY_ID[id] : ENGLISH_BY_ID[id]; }
  function currentQuestion(s) { return s && s.current ? questionById(s.config.subject, s.current.questionId) : null; }
  function charOf(s) { return CHAR_BY_ID[s.config.characterId] || CATALOG.characters[0]; }
  function linesOf(s) { return LINES[s.config.characterId] || LINES.eggmong; }
  function bandOf(s) { return BAND_BY_ID[s.config.ageBand] || CATALOG.bands[3]; }
  function artProject(s) { return ART_PROJECTS[s.art.projectIndex] || ART_PROJECTS[0]; }

  function activityOf(q, subject) {
    if (subject === 'Math') return 'Book ' + q.book + ' · ' + q.bookTitle;
    return 'Theme ' + q.theme + ' · ' + q.themeTitle;
  }

  function initialArtIndex(characterId) {
    for (var i = 0; i < ART_PROJECTS.length; i++) {
      if (ART_PROJECTS[i].type === 'coloring' && ART_PROJECTS[i].id.slice(-characterId.length - 1) === ('-' + characterId)) return i;
    }
    return 0;
  }

  function createSession() {
    var cfg = {
      characterId: ui.setup.characterId, subject: ui.setup.subject, ageBand: ui.setup.ageBand,
      durationMin: ui.setup.durationMin, advanceMode: ui.setup.advanceMode, isTest: ui.setup.durationMin === 1
    };
    var s = {
      id: 'slt-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
      config: cfg,
      status: 'playing',
      startedAt: new Date().toISOString(),
      completedAt: null,
      plannedDurationMs: cfg.durationMin * 60 * 1000,
      elapsedMs: 0,
      pauseStartedAt: null,
      pausedTotalMs: 0,
      askedIds: [],
      current: null,
      answered: [],
      difficulty: { levelIndex: 1, streakCorrect: 0, streakWrong: 0, changes: [] },
      awaitingNext: false,
      timeUp: false,
      timeUpAtElapsedMs: null,
      completionReason: null,
      pauseCount: 0,
      resumeCount: 0,
      resumeAfterReloadCount: 0,
      statusBeforePause: null,
      toast: null,
      line: null,
      art: cfg.subject === 'Art' ? {
        projectIndex: initialArtIndex(cfg.characterId), projectsDone: [], awaitingNextProject: false,
        canvasDataUrl: null, projectStartElapsedMs: 0
      } : null,
      events: [],
      savedAt: new Date().toISOString()
    };
    return s;
  }

  function issueQuestion(s) {
    var subject = s.config.subject, band = s.config.ageBand;
    var pool = bankFor(subject).questions.filter(function (q) { return q.band === band; });
    var targetIdx = s.difficulty.levelIndex;
    var targetTier = TIERS[targetIdx];
    var asked = {};
    s.askedIds.forEach(function (id) { asked[id] = true; });
    var cands = pool.filter(function (q) { return q.tier === targetTier && !asked[q.id]; });
    if (!cands.length) {
      var adj = [targetIdx - 1, targetIdx + 1].filter(function (i) { return i >= 0 && i < TIERS.length; });
      for (var i = 0; i < adj.length && !cands.length; i++) {
        cands = pool.filter(function (q) { return q.tier === TIERS[adj[i]] && !asked[q.id]; });
      }
    }
    if (!cands.length) cands = pool.filter(function (q) { return !asked[q.id]; });
    if (!cands.length) {
      var prev = s.current ? s.current.questionId : null;
      s.askedIds = prev ? [prev] : [];
      cands = pool.filter(function (q) { return q.id !== prev; });
      pushEvent(s, 'bank_recycled', { ageBand: band, size: pool.length });
    }
    var q = cands[Math.floor(Math.random() * cands.length)];
    s.current = {
      questionId: q.id, tier: q.tier, attempts: 0, hintLevel: 0,
      startedElapsedMs: s.elapsedMs, shownAt: new Date().toISOString(), lastWrongIndex: null
    };
    s.askedIds.push(q.id);
    s.awaitingNext = false;
    s.status = 'playing';
    s.toast = null;
    var ch = linesOf(s);
    var tokens = { subject: s.config.subject, minutes: s.config.durationMin, band: bandOf(s).label, hint: q.hint || '' };
    if (s.answered.length === 0) {
      s.line = { text: fill(ch.guide, tokens), cls: '' };
    } else {
      s.line = { text: pick(['Here comes the next one!', 'Ready for the next one?', 'Let us keep going — one tap at a time!'], s.answered.length), cls: '' };
    }
    pushEvent(s, 'question_shown', { questionId: q.id, tier: q.tier, targetTier: targetTier, number: s.answered.length + 1 });
    saveStore();
    return q;
  }

  function startSession() {
    clearAutoTimer();
    var s = createSession();
    store.activeSession = s;
    pushEvent(s, 'started', {
      config: s.config, plannedDurationMs: s.plannedDurationMs
    });
    if (s.config.subject === 'Art') {
      var proj = artProject(s);
      s.line = { text: linesOf(s).artHello, cls: '' };
      pushEvent(s, 'art_project_shown', { projectId: proj.id, title: proj.title, index: s.art.projectIndex });
    } else {
      issueQuestion(s);
    }
    ui.lastTick = null;
    ui.lastSavedSec = -1;
    ui.view = 'play';
    saveStore();
    render();
    if (ui.voiceOn) {
      var q = currentQuestion(s);
      if (q) speak((s.answered.length === 0 ? linesOf(s).hello + ' ' : '') + (q.speech || q.prompt));
      else speak(linesOf(s).hello);
    }
  }

  function applyCorrectStreak(s) {
    s.difficulty.streakCorrect += 1;
    s.difficulty.streakWrong = 0;
    if (s.difficulty.streakCorrect >= 3 && s.difficulty.levelIndex < TIERS.length - 1) {
      var from = TIERS[s.difficulty.levelIndex];
      s.difficulty.levelIndex += 1;
      var to = TIERS[s.difficulty.levelIndex];
      var change = {
        at: new Date().toISOString(), atElapsedMs: Math.round(s.elapsedMs), afterAnswered: s.answered.length,
        from: from, to: to, reason: '3_correct_streak', label: '3 in a row — a little challenge next!'
      };
      s.difficulty.changes.push(change);
      s.difficulty.streakCorrect = 0;
      pushEvent(s, 'difficulty_changed', { from: from, to: to, reason: '3_correct_streak', afterAnswered: s.answered.length });
      s.toast = { dir: 'up', text: '⬆️ Level up! ' + TIER_LABEL[from] + ' → ' + TIER_LABEL[to] + ' (3 in a row!)' };
    }
  }

  function applyWrongStreak(s) {
    s.difficulty.streakWrong += 1;
    s.difficulty.streakCorrect = 0;
    if (s.difficulty.streakWrong >= 2 && s.difficulty.levelIndex > 0) {
      var from = TIERS[s.difficulty.levelIndex];
      s.difficulty.levelIndex -= 1;
      var to = TIERS[s.difficulty.levelIndex];
      var change = {
        at: new Date().toISOString(), atElapsedMs: Math.round(s.elapsedMs), afterAnswered: s.answered.length,
        from: from, to: to, reason: '2_wrong_streak', label: '2 tricky ones — a gentle encouraging question next!'
      };
      s.difficulty.changes.push(change);
      s.difficulty.streakWrong = 0;
      pushEvent(s, 'difficulty_changed', { from: from, to: to, reason: '2_wrong_streak', afterAnswered: s.answered.length });
      s.toast = { dir: 'down', text: '↘️ Gentler level: ' + TIER_LABEL[from] + ' → ' + TIER_LABEL[to] + ' (encouraging question!)' };
    }
  }

  function strongHint(q, subject) {
    if (subject === 'Math') return q.explanation || ('The answer is ' + q.answer + '.');
    if (q.hint2 && q.hint2 !== q.hint) return q.hint2;
    return 'The answer is "' + q.answer + '".';
  }

  function handleChoice(idx) {
    var s = store.activeSession;
    if (!s || s.status !== 'playing' || !s.current) return;
    if (s.config.subject !== 'Math' && s.config.subject !== 'English') return;
    var q = currentQuestion(s);
    if (!q) return;
    var choice = q.choices[idx];
    if (choice === undefined) return;
    var ch = linesOf(s);
    unlockAudio();

    if (choice === q.answer) {
      var firstTry = s.current.attempts === 0;
      s.answered.push({
        questionId: q.id, subject: s.config.subject, activity: activityOf(q, s.config.subject),
        theme: q.theme || null, skill: q.skill || null, tier: s.current.tier,
        firstTryCorrect: firstTry, attempts: s.current.attempts + 1,
        timeSpentMs: Math.round(s.elapsedMs - s.current.startedElapsedMs), answeredAt: new Date().toISOString()
      });
      pushEvent(s, 'answered', {
        questionId: q.id, choice: String(choice), correct: true, firstTry: firstTry,
        attempts: s.current.attempts + 1, tier: s.current.tier
      });
      if (firstTry) applyCorrectStreak(s);
      s.current.attempts += 1;
      s.current.hintLevel = 0;
      s.current.lastWrongIndex = null;
      s.status = 'feedback';
      s.awaitingNext = true;
      var praise = pick(ch.praise, s.answered.length + s.current.questionId.length);
      s.line = { text: praise, cls: 'praise' };
      ui.lastPraise = praise;
      pushEvent(s, 'feedback_shown', { questionId: q.id, kind: 'praise', praiseText: praise });
      saveStore();
      playChime('correct');
      render();
      speak(praise);
      scheduleOrShowNext(s);
      return;
    }

    // gentle wrong: no penalty, two hint levels
    s.current.attempts += 1;
    var attempts = s.current.attempts;
    if (attempts === 1) applyWrongStreak(s);
    s.current.hintLevel = Math.min(2, attempts);
    s.current.lastWrongIndex = idx;
    var hlevel = s.current.hintLevel;
    var htext = hlevel === 1
      ? fill(pick(ch.hint1, attempts + q.id.length), { hint: q.hint || 'Look at the question again.' })
      : fill(pick(ch.hint2, attempts + q.id.length + 1), { hint2: strongHint(q, s.config.subject) });
    s.line = { text: htext, cls: 'wrong' };
    pushEvent(s, 'hint_shown', { questionId: q.id, level: hlevel, attempts: attempts, noPenalty: true });
    saveStore();
    playChime('wrong');
    render();
    speak(hlevel === 1 ? ((q.hint || '') + ' Try again!') : strongHint(q, s.config.subject));
  }

  function scheduleOrShowNext(s) {
    clearAutoTimer();
    if (s.config.advanceMode === 'auto') {
      ui.autoTimer = setTimeout(function () {
        ui.autoTimer = null;
        var cur = store.activeSession;
        if (cur && cur.status === 'feedback' && cur.awaitingNext) advanceSession();
      }, AUTO_NEXT_MS);
    }
  }

  function advanceSession() {
    var s = store.activeSession;
    if (!s || s.status !== 'feedback' || !s.awaitingNext) return;
    clearAutoTimer();
    if (s.timeUp) { completeSession('time_up'); return; }
    s.awaitingNext = false;
    s.current = null;
    var q = issueQuestion(s);
    render();
    if (q && ui.voiceOn) speak(q.speech || q.prompt);
  }

  function clearAutoTimer() {
    if (ui.autoTimer) { clearTimeout(ui.autoTimer); ui.autoTimer = null; }
  }

  function pauseSession() {
    var s = store.activeSession;
    if (!s) return;
    if (s.status !== 'playing' && s.status !== 'feedback') return;
    clearAutoTimer();
    s.statusBeforePause = s.status;
    s.status = 'paused';
    s.pauseStartedAt = Date.now();
    s.pauseCount += 1;
    pushEvent(s, 'paused', { fromStatus: s.statusBeforePause });
    saveStore();
    render();
  }

  function resumeSession() {
    var s = store.activeSession;
    if (!s || s.status !== 'paused') return;
    if (s.pauseStartedAt) { s.pausedTotalMs += Date.now() - s.pauseStartedAt; s.pauseStartedAt = null; }
    s.resumeCount += 1;
    var back = s.statusBeforePause || 'playing';
    s.statusBeforePause = null;
    s.status = (back === 'feedback' && s.awaitingNext) ? 'feedback' : 'playing';
    pushEvent(s, 'resumed', { toStatus: s.status });
    ui.lastTick = null;
    saveStore();
    render();
    if (s.status === 'feedback' && s.awaitingNext) scheduleOrShowNext(s);
  }

  function completeSession(reason) {
    var s = store.activeSession;
    if (!s) return;
    clearAutoTimer();
    if (s.pauseStartedAt) { s.pausedTotalMs += Date.now() - s.pauseStartedAt; s.pauseStartedAt = null; }
    s.completionReason = reason;
    s.completedAt = new Date().toISOString();
    s.status = 'completed';
    s.awaitingNext = false;
    pushEvent(s, 'completed', { reason: reason, answered: s.answered.length });
    var summary = buildSummary(s, reason);
    store.lastSummary = summary;
    store.history.unshift(summary);
    if (store.history.length > 20) store.history.length = 20;
    store.activeSession = null;
    saveStore();
    ui.lastTick = null;
    ui.view = 'celebrate';
    render();
    playChime('finish');
    speak(linesOf(s).celebrate);
  }

  function buildSummary(s, reason) {
    var answered = s.answered || [];
    var firstTryCorrect = answered.filter(function (a) { return a.firstTryCorrect; }).length;
    var accuracyPct = answered.length ? Math.round(firstTryCorrect / answered.length * 100) : null;
    var subject = s.config.subject;
    var breakdownMap = {}, order = [];
    answered.forEach(function (a) {
      if (!breakdownMap[a.activity]) {
        breakdownMap[a.activity] = { activity: a.activity, subject: subject, answered: 0, firstTryCorrect: 0, timeMs: 0, completed: false };
        order.push(a.activity);
      }
      var b = breakdownMap[a.activity];
      b.answered += 1; if (a.firstTryCorrect) b.firstTryCorrect += 1; b.timeMs += a.timeSpentMs;
    });
    if (subject === 'Art' && s.art) {
      s.art.projectsDone.forEach(function (p) {
        var key = 'art:' + p.projectId;
        breakdownMap[key] = { activity: '🎨 ' + p.title, subject: 'Art', answered: 0, firstTryCorrect: 0, timeMs: p.timeSpentMs, completed: true };
        order.push(key);
      });
    }
    var breakdown = order.map(function (k) {
      var b = breakdownMap[k];
      return {
        activity: b.activity, subject: b.subject, answered: b.answered, firstTryCorrect: b.firstTryCorrect,
        accuracyPct: b.answered ? Math.round(b.firstTryCorrect / b.answered * 100) : null,
        timeMs: Math.round(b.timeMs), completed: !!b.completed
      };
    });
    var artCount = s.art ? s.art.projectsDone.length : 0;
    var stars;
    if (subject === 'Art') stars = artCount > 0 ? 3 : 1;
    else if (answered.length === 0) stars = 1;
    else stars = accuracyPct >= 80 ? 3 : accuracyPct >= 50 ? 2 : 1;
    var badge = subject === 'Math' ? (accuracyPct !== null && accuracyPct >= 80 ? 'Math Superstar' : 'Math Explorer')
      : subject === 'English' ? (accuracyPct !== null && accuracyPct >= 80 ? 'Word Champion' : 'Word Buddy')
      : 'Art Star';
    var path = [{ level: 'steady', label: TIER_LABEL.steady, atAnswered: 0, reason: 'start' }];
    s.difficulty.changes.forEach(function (c) {
      path.push({ level: c.to, label: TIER_LABEL[c.to], atAnswered: c.afterAnswered, reason: c.reason });
    });
    return {
      schemaVersion: '1.0',
      reportType: 'slt_parent_summary',
      sessionId: s.id,
      generatedAt: new Date().toISOString(),
      characterId: s.config.characterId,
      config: s.config,
      completionReason: reason,
      startedAt: s.startedAt,
      completedAt: s.completedAt,
      activeLearningMs: Math.round(s.elapsedMs),
      plannedDurationMs: s.plannedDurationMs,
      questionsAnswered: answered.length,
      firstTryCorrect: firstTryCorrect,
      accuracyPct: accuracyPct,
      stars: stars,
      badge: badge,
      difficulty: {
        startLevel: 'steady',
        finalLevel: TIERS[s.difficulty.levelIndex],
        finalLabel: TIER_LABEL[TIERS[s.difficulty.levelIndex]],
        changes: s.difficulty.changes.map(function (c) {
          return {
            at: c.at, atElapsedMs: c.atElapsedMs, afterAnswered: c.afterAnswered,
            from: c.from, to: c.to, fromLabel: TIER_LABEL[c.from], toLabel: TIER_LABEL[c.to],
            reason: c.reason, label: c.label
          };
        }),
        path: path
      },
      breakdown: breakdown,
      art: s.art ? { projectsDone: s.art.projectsDone, projectCount: s.art.projectsDone.length } : null,
      continuity: {
        sessionId: s.id, startedAt: s.startedAt, completedAt: s.completedAt, completionReason: reason,
        pauseCount: s.pauseCount, pausedTotalMs: Math.round(s.pausedTotalMs), resumeCount: s.resumeCount,
        resumeAfterReloadCount: s.resumeAfterReloadCount, questionsAnswered: answered.length,
        artworksCompleted: artCount
      },
      answers: answered.map(function (a) {
        return {
          questionId: a.questionId, activity: a.activity, theme: a.theme, skill: a.skill, tier: a.tier,
          firstTryCorrect: a.firstTryCorrect, attempts: a.attempts, timeSpentMs: a.timeSpentMs
        };
      }),
      events: s.events
    };
  }

  /* ---------------- Art helpers ---------------- */
  function doArtDone() {
    var s = store.activeSession;
    if (!s || !s.art || s.status !== 'playing') return;
    if (s.art.awaitingNextProject) return;
    var proj = artProject(s);
    var spent = Math.round(s.elapsedMs - (s.art.projectStartElapsedMs || 0));
    s.art.projectsDone.push({ projectId: proj.id, title: proj.title, type: proj.type, timeSpentMs: Math.max(0, spent), at: new Date().toISOString() });
    s.art.awaitingNextProject = true;
    s.line = { text: '🎉 Beautiful work! Your artwork is saved on this device.', cls: 'praise' };
    pushEvent(s, 'art_project_completed', { projectId: proj.id, title: proj.title, timeSpentMs: Math.max(0, spent) });
    saveStore();
    playChime('correct');
    render();
    if (s.config.advanceMode === 'auto') {
      clearAutoTimer();
      ui.autoTimer = setTimeout(function () {
        ui.autoTimer = null;
        var cur = store.activeSession;
        if (cur && cur.art && cur.art.awaitingNextProject) advanceArtProject();
      }, AUTO_NEXT_MS);
    }
  }

  function advanceArtProject() {
    var s = store.activeSession;
    if (!s || !s.art) return;
    clearAutoTimer();
    s.art.awaitingNextProject = false;
    s.art.projectIndex = (s.art.projectIndex + 1) % ART_PROJECTS.length;
    s.art.canvasDataUrl = null;
    s.art.projectStartElapsedMs = s.elapsedMs;
    var proj = artProject(s);
    s.line = { text: '🖌️ Next creative idea: ' + proj.title + '! Only start when you are ready — take your time.', cls: '' };
    pushEvent(s, 'art_project_shown', { projectId: proj.id, title: proj.title, index: s.art.projectIndex });
    saveStore();
    render();
    speak('Next creative idea: ' + proj.title + '. Take your time!');
  }

  function chooseArtProject(idx) {
    var s = store.activeSession;
    if (!s || !s.art) return;
    clearAutoTimer();
    s.art.awaitingNextProject = false;
    s.art.projectIndex = idx;
    s.art.canvasDataUrl = null;
    s.art.projectStartElapsedMs = s.elapsedMs;
    var proj = artProject(s);
    s.line = { text: '🖌️ New project: ' + proj.title + '. Take your time creating!', cls: '' };
    pushEvent(s, 'art_project_shown', { projectId: proj.id, title: proj.title, index: idx });
    saveStore();
    render();
  }

  /* ---------------- timer ---------------- */
  function onTimeUp(s) {
    s.timeUp = true;
    s.timeUpAtElapsedMs = Math.round(s.elapsedMs);
    pushEvent(s, 'time_up_pending', { subject: s.config.subject });
    if (s.config.subject === 'Art') {
      pushEvent(s, 'art_time_up_safe', { note: 'Art is never forced to switch activity' });
      s.line = { text: linesOf(s).artTimeUp, cls: 'hint' };
    } else if (s.status === 'playing') {
      s.line = { text: linesOf(s).timeUp, cls: 'hint' };
    }
    saveStore();
    if (ui.view === 'play') render();
  }

  function timerTick() {
    var s = store.activeSession;
    if (!s) { ui.lastTick = null; return; }
    var now = performance.now();
    if (ui.lastTick === null || ui.lastTick === undefined) ui.lastTick = now;
    var dt = now - ui.lastTick;
    ui.lastTick = now;
    if (dt < 0 || dt > 3000) dt = 250;
    if (s.status === 'playing' || s.status === 'feedback') {
      s.elapsedMs += dt;
      if (!s.timeUp && s.elapsedMs >= s.plannedDurationMs) onTimeUp(s);
      var sec = Math.floor(s.elapsedMs / 1000);
      if (sec !== ui.lastSavedSec) {
        ui.lastSavedSec = sec;
        if (sec % 5 === 0) saveStore();
      }
    }
    updateTimerDom();
  }

  function updateTimerDom() {
    var chip = document.getElementById('timer-chip');
    if (!chip) return;
    var s = store.activeSession;
    if (!s) return;
    var remain = Math.max(0, s.plannedDurationMs - s.elapsedMs);
    chip.textContent = '⏱ ' + fmtRemain(remain);
    if (remain <= 60000) chip.classList.add('low'); else chip.classList.remove('low');
  }

  /* ---------------- course map blocks (Music / Science / Mixed) ---------------- */
  function computeCourseBlocks(subject, durationMin, band, characterId) {
    var blocks = [];
    var n = Math.max(2, Math.round(durationMin / 5));
    var i, per, g, rem;
    if (subject === 'Music') {
      for (i = 0; i < n; i++) {
        g = CATALOG.musicGames[i % CATALOG.musicGames.length];
        blocks.push({
          title: 'Music ' + g.num + ' · ' + g.title, minutes: Math.round(durationMin / n),
          desc: g.skill + ' · buddy ' + g.buddy + ' · badge ' + g.badge,
          status: 'pending', statusLabel: 'Mapped · integration pending'
        });
      }
      return blocks;
    }
    if (subject === 'Science') {
      var sci = [
        { title: 'Science Warm-up · Observe & Ask', desc: '5-minute question card routine (adult script)', status: 'planned', statusLabel: 'Planned · Phase 3' },
        { title: 'Weather & Seasons Explorer', desc: 'Cross-link: English Theme 11 Weather Adventure (768 missions)', status: 'ready', statusLabel: 'Cross-linked · English bank' },
        { title: 'Numbers in Science', desc: 'Cross-link: Math bank data, measurement & time skills (800 questions)', status: 'ready', statusLabel: 'Cross-linked · Math bank' },
        { title: 'Nature Notebook', desc: 'Cross-link: Art Studio 31 coloring + 10 tracing projects', status: 'ready', statusLabel: 'Cross-linked · Art Studio' },
        { title: 'Future Lab Story', desc: 'Cross-link: Future Series 7 books (ai-first-steps, future01–07)', status: 'planned', statusLabel: 'Planned · Future content' }
      ];
      for (i = 0; i < n; i++) {
        var sb = sci[i % sci.length];
        blocks.push({ title: sb.title, minutes: Math.round(durationMin / n), desc: sb.desc, status: sb.status, statusLabel: sb.statusLabel });
      }
      return blocks;
    }
    if (subject === 'Mixed') {
      var rot = [
        { title: 'Math block · Math Adventure 800', desc: 'Adaptive continuous math · 4 bands', status: 'ready', statusLabel: 'Ready · 800 questions' },
        { title: 'English block · 12 themes', desc: '768 missions as one continuous quiz', status: 'ready', statusLabel: 'Ready · 768 missions' },
        { title: 'Art block · Art Safe Mode', desc: 'Self-paced creation · never forced to switch', status: 'ready', statusLabel: 'Ready · 41 projects' },
        { title: 'Music block · Music 1–7', desc: 'Rhythm, piano, drums, listening, memory, music math, composer', status: 'pending', statusLabel: 'Mapped · integration pending' }
      ];
      per = Math.floor(durationMin / n); rem = durationMin - per * n;
      for (i = 0; i < n; i++) {
        var rb = rot[i % rot.length];
        blocks.push({ title: rb.title, minutes: per + (i < rem ? 1 : 0), desc: rb.desc, status: rb.status, statusLabel: rb.statusLabel });
      }
      return blocks;
    }
    return blocks;
  }

  /* ---------------- rendering ---------------- */
  function render() {
    clearOverlaySlots();
    var view = document.getElementById('view');
    var slot = document.getElementById('session-bar-slot');
    var prevView = ui.lastRenderedView;
    var prevScroll = window.scrollY || window.pageYOffset || 0;

    if (ui.view === 'play' && !store.activeSession) ui.view = 'setup';
    if ((ui.view === 'celebrate' || ui.view === 'summary') && !store.lastSummary) ui.view = 'setup';

    slot.innerHTML = '';
    if (ui.view === 'play') {
      slot.innerHTML = renderSessionBar();
    }
    if (ui.view === 'setup') view.innerHTML = renderSetup();
    else if (ui.view === 'play') view.innerHTML = renderPlay();
    else if (ui.view === 'celebrate') view.innerHTML = renderCelebrate();
    else if (ui.view === 'summary') view.innerHTML = renderSummary();
    else if (ui.view === 'preview') view.innerHTML = renderPreview();
    else view.innerHTML = renderSetup();

    // overlays
    if (ui.view === 'setup' && ui.showResumePrompt && store.activeSession) {
      document.getElementById('overlay-slot').innerHTML = renderResumePrompt();
    } else if (ui.view === 'play' && store.activeSession && store.activeSession.status === 'paused') {
      document.getElementById('overlay-slot').innerHTML = renderPauseOverlay();
    } else {
      document.getElementById('overlay-slot').innerHTML = '';
    }

    if (ui.view === 'play' && store.activeSession) {
      updateTimerDom();
      if (store.activeSession.config.subject === 'Art') initArtCanvas();
      animateAutoBar();
    }
    ui.lastRenderedView = ui.view;
    if (prevView === ui.view) window.scrollTo(0, prevScroll); else window.scrollTo(0, 0);
  }

  function clearOverlaySlots() {
    var o = document.getElementById('overlay-slot');
    if (o) o.innerHTML = '';
  }

  function renderSetup() {
    var st = ui.setup;
    var ch = CHAR_BY_ID[st.characterId];
    var subj = SUBJECT_BY_ID[st.subject];
    var band = BAND_BY_ID[st.ageBand];
    var playable = subj.playable;
    var durLabel = st.durationMin === 1 ? '1 min (Test)' : st.durationMin + ' min';
    var advLabel = st.advanceMode === 'auto' ? 'Auto Next' : 'Big Next Button';

    var counts = {
      Math: { n: 200, unit: 'Q in ' + band.label, total: 800 },
      English: { n: 192, unit: 'missions in ' + band.label, total: 768 },
      Art: { n: ART_PROJECTS.length, unit: 'projects · 31 coloring + 10 tracing', total: 41 },
      Music: { n: 7, unit: 'music games (1–7) mapped', total: 7 },
      Science: { n: 5, unit: 'cross-linked modules', total: 5 },
      Mixed: { n: 4, unit: 'subject rotation blocks', total: 4 }
    };

    var html = '';
    html += '<section class="hero">';
    html += '<h1>⏱️ EGGMONG Smart Learning Time</h1>';
    html += '<p>Pick one friend, one subject and a time. Then the learning keeps going by itself — no grown-up clicking every 5 questions!</p>';
    html += '<span class="hybrid-tag">Hybrid AI Learning · rule-based continuous session · NOT Generative AI</span>';
    html += '</section>';

    html += '<div class="pick-summary" data-testid="setup-summary">' + esc(ch.name) + ' · ' + esc(subj.label) + ' · ' + esc(band.label) + ' · ' + esc(durLabel) + ' · ' + esc(advLabel) + '</div>';

    // 1 characters
    html += '<section class="card"><h2 class="step-title"><span class="step-num">1</span>Choose your learning friend <span style="font-size:13px;color:var(--muted);font-weight:400">(9 official EGGMONG characters)</span></h2>';
    html += '<p class="step-sub">Every friend can run every subject — each has their own voice, hints and cheers.</p>';
    html += '<div class="char-grid" role="radiogroup" aria-label="Choose your learning friend" data-testid="char-grid">';
    CATALOG.characters.forEach(function (c) {
      var sel = c.id === st.characterId;
      html += '<button type="button" class="char-card" role="radio" aria-checked="' + (sel ? 'true' : 'false') + '" data-action="setup" data-key="characterId" data-value="' + c.id + '" data-char="' + c.id + '" data-testid="char-' + c.id + '">' +
        '<img src="' + c.img + '" alt="' + esc(c.name) + '" width="58" height="58">' +
        '<span class="char-name">' + esc(c.name) + '</span><span class="char-tag">' + esc(c.tagline) + '</span></button>';
    });
    html += '</div></section>';

    // 2 subject
    html += '<section class="card"><h2 class="step-title"><span class="step-num">2</span>Choose subject</h2>';
    html += '<div class="subject-grid" role="radiogroup" aria-label="Choose subject" data-testid="subject-grid">';
    CATALOG.subjects.forEach(function (s) {
      var sel = s.id === st.subject;
      var cls = s.status === 'PILOT' ? 'pilot' : s.status === 'SAFE MODE' ? 'safe' : s.status === 'COURSE MAP' ? 'map' : '';
      html += '<button type="button" class="subject-card" role="radio" aria-checked="' + (sel ? 'true' : 'false') + '" data-action="setup" data-key="subject" data-value="' + s.id + '" data-subject="' + s.id + '" data-testid="subject-' + s.id + '">' +
        '<span class="s-emoji">' + s.emoji + '</span><span class="s-label">' + esc(s.label) + '</span>' +
        '<span class="s-status ' + cls + '">' + esc(s.status) + '</span>' +
        '<span class="s-desc">' + esc(s.desc) + '</span></button>';
    });
    html += '</div>';

    if (playable) {
      html += '<div class="course-preview" data-testid="subject-ready-panel"><h3>' + subj.emoji + ' ' + esc(subj.label) + ' — ' + esc(subj.statusLabel) + '</h3>' +
        '<div class="cp-note">' + esc(counts[st.subject].n + ' ' + counts[st.subject].unit + ' available now' + (counts[st.subject].total ? ' · ' + counts[st.subject].total + ' total in the linked bank' : '')) + (st.subject === 'Art' ? ' · Art Safe Mode: the timer never forces a switch to another activity.' : ' · Recommended: ' + CATALOG.recommended[st.subject] + ' min') + '</div></div>';
    } else {
      var blocks = computeCourseBlocks(st.subject, st.durationMin, st.ageBand, st.characterId);
      html += '<div class="course-preview" data-testid="course-map-panel"><h3>' + subj.emoji + ' ' + esc(subj.label) + ' — course map preview (' + blocks.length + ' blocks · ' + st.durationMin + ' min)</h3>';
      html += '<div class="cp-note">Content is mapped from existing EGGMONG packs. ' + esc(subj.label) + ' is not yet a playable continuous session — this preview shows exactly how the blocks will connect. No empty screen, no purchase needed.</div>';
      html += '<ul class="block-list">';
      blocks.slice(0, 4).forEach(function (b) {
        html += '<li class="block-chip"><b>' + esc(b.title) + '</b><small>' + esc(b.desc) + ' · ' + b.minutes + ' min</small><br><span class="st ' + (b.status === 'planned' ? 'planned' : 'pending') + '">' + esc(b.statusLabel) + '</span></li>';
      });
      if (blocks.length > 4) html += '<li class="block-chip"><b>+ ' + (blocks.length - 4) + ' more blocks</b><small>Open the course preview to see the whole path</small></li>';
      html += '</ul></div>';
    }
    html += '</section>';

    // 3 band
    html += '<section class="card"><h2 class="step-title"><span class="step-num">3</span>Choose age / level <span style="font-size:13px;color:var(--muted);font-weight:400">(4 exclusive bands)</span></h2>';
    html += '<div class="band-grid" role="radiogroup" aria-label="Choose age level" data-testid="band-grid">';
    CATALOG.bands.forEach(function (b) {
      var sel = b.id === st.ageBand;
      var cnt = st.subject === 'Math' ? '200 Q' : st.subject === 'English' ? '192 missions' : st.subject === 'Art' ? '41 projects' : 'course map';
      html += '<button type="button" class="band-card" role="radio" aria-checked="' + (sel ? 'true' : 'false') + '" data-action="setup" data-key="ageBand" data-value="' + b.id + '" data-band="' + b.id + '" data-testid="band-' + b.id + '">' +
        '<div class="b-label">' + esc(b.label) + '</div><div class="b-desc">' + esc(b.desc) + '</div><div class="b-count">' + esc(cnt) + '</div></button>';
    });
    html += '</div></section>';

    // 4 time
    html += '<section class="card"><h2 class="step-title"><span class="step-num">4</span>Choose learning time</h2>';
    html += '<div class="dur-row" role="radiogroup" aria-label="Choose learning time" data-testid="duration-row">';
    CATALOG.durations.forEach(function (d) {
      var sel = st.durationMin === d;
      var rec = CATALOG.recommended[st.subject] === d ? '<span class="rec">★ recommended</span>' : '';
      html += '<button type="button" class="dur-chip" role="radio" aria-checked="' + (sel ? 'true' : 'false') + '" data-action="setup" data-key="durationMin" data-value="' + d + '" data-dur="' + d + '" data-testid="dur-' + d + '">' + d + ' min' + rec + '</button>';
    });
    if (st.durationMin === 1) {
      html += '<button type="button" class="dur-chip test" role="radio" aria-checked="true" data-testid="dur-1">Test 1 min</button>';
    }
    html += '</div>';
    html += '<details class="test-mode" data-testid="test-mode"><summary>🔧 Parents Test Mode (QA quick check · hidden by default)</summary>' +
      '<div class="tm-body">For quick QA only: a 1-minute session to check the gentle time-up finish. Not shown on the normal row.<br>' +
      '<button type="button" class="dur-chip test" role="radio" aria-checked="' + (st.durationMin === 1 ? 'true' : 'false') + '" data-action="setup" data-key="durationMin" data-value="1" data-testid="dur-1-test">Test 1 min</button>' +
      '</div></details>';
    html += '</section>';

    // 5 advance
    html += '<section class="card"><h2 class="step-title"><span class="step-num">5</span>How should the session move on?</h2>';
    html += '<div class="advance-grid" role="radiogroup" aria-label="Advance mode" data-testid="advance-grid">';
    html += '<button type="button" class="advance-card" role="radio" aria-checked="' + (st.advanceMode === 'auto' ? 'true' : 'false') + '" data-action="setup" data-key="advanceMode" data-value="auto" data-advance="auto" data-testid="advance-auto"><b>⚡ Auto Next</b><span>After a right answer, the next question appears by itself in 1.5 seconds. No taps from a grown-up.</span></button>';
    html += '<button type="button" class="advance-card" role="radio" aria-checked="' + (st.advanceMode === 'big' ? 'true' : 'false') + '" data-action="setup" data-key="advanceMode" data-value="big" data-advance="big" data-testid="advance-big"><b>➡️ Big Next Button</b><span>After a right answer, one big Next button is waiting — one tap and the next question appears.</span></button>';
    html += '</div></section>';

    // supervision
    html += '<div class="supervise" data-testid="supervise-note"><b>👨‍👩‍👧 Grown-up supervision</b>Please stay nearby and supervise. This is an internal test prototype for one child on this device.' +
      '<ul><li>No ads, no purchases, no checkout, no accounts, no child names or voices are asked for.</li>' +
      '<li>Everything stays on this device (single localStorage key). No microphone is ever requested.</li>' +
      '<li>Timer 0 finishes gently: the current question is always finished first. Art is never forced to switch — the child taps Finish when ready.</li>' +
      '<li>Characters, hints and praise are rule-based scripts — not a live AI conversation.</li></ul></div>';

    // actions
    html += '<div class="setup-actions">';
    if (playable) {
      html += '<button type="button" class="btn btn-primary btn-big start-btn" data-action="start" data-testid="start-btn">▶ Start ' + esc(subj.label) + ' · ' + esc(durLabel) + '</button>';
    } else {
      html += '<button type="button" class="btn btn-primary btn-big start-btn" data-action="preview" data-testid="preview-btn">👀 Preview ' + esc(subj.label) + ' course path</button>';
    }
    if (store.lastSummary) {
      html += '<button type="button" class="btn btn-ghost" data-action="view-summary" data-testid="last-summary-btn">📊 Last Parent Summary</button>';
    }
    html += '</div>';
    html += '<p class="small-note">Local prototype · ' + MATH.meta.total + ' math questions · ' + ENGLISH.meta.total + ' English missions · 9 characters · zero external requests</p>';
    return html;
  }

  function renderSessionBar() {
    var s = store.activeSession;
    if (!s) return '';
    var ch = charOf(s);
    var subject = s.config.subject;
    var isQuiz = subject === 'Math' || subject === 'English';
    var displayN = isQuiz ? (s.status === 'feedback' ? Math.max(1, s.answered.length) : s.answered.length + 1) : s.art.projectIndex + 1;
    var qCountText;
    if (isQuiz) {
      qCountText = 'Q ' + displayN + ' · ✓ ' + s.answered.filter(function (a) { return a.firstTryCorrect; }).length;
    } else {
      qCountText = '🎨 Project ' + displayN + ' / ' + ART_PROJECTS.length;
    }
    var tier = TIERS[s.difficulty.levelIndex];
    var levelChip = isQuiz
      ? '<span class="sb-chip sb-level tier-' + tier + '" data-testid="difficulty-badge" data-tier="' + tier + '">Level: ' + TIER_LABEL[tier] + ' ' + (tier === 'easy' ? '●○○' : tier === 'steady' ? '●●○' : '●●●') + '</span>'
      : '<span class="sb-chip sb-level" data-testid="difficulty-badge" data-tier="art">🎨 Art Safe Mode</span>';
    var voiceLabel = !TTS_OK ? '🔇 Voice: n/a' : (ui.voiceOn ? '🔊 Voice: On' : '🔇 Voice: Off');
    var html = '<div class="session-bar" data-testid="session-bar">';
    html += '<span class="sb-chip sb-timer" id="timer-chip" data-testid="timer">⏱ --:--</span>';
    html += '<span class="sb-chip" data-testid="q-count">' + esc(qCountText) + '</span>';
    html += levelChip;
    html += '<span class="sb-spacer"></span>';
    html += '<button type="button" class="btn btn-voice' + (ui.voiceOn ? ' on' : '') + '" id="voice-btn" data-action="toggle-voice" data-testid="voice-toggle" aria-pressed="' + (ui.voiceOn ? 'true' : 'false') + '">' + voiceLabel + '</button>';
    if (s.status === 'paused') {
      html += '<button type="button" class="btn btn-green" data-action="resume" data-testid="resume-top-btn">▶ Resume</button>';
    } else {
      html += '<button type="button" class="btn btn-pause" data-action="pause" data-testid="pause-btn">⏸ Pause</button>';
    }
    html += '<button type="button" class="btn btn-finish" data-action="finish" data-testid="finish-btn">🏁 Finish</button>';
    html += '</div>';
    return html;
  }

  function renderPlay() {
    var s = store.activeSession;
    if (!s) return renderSetup();
    var subject = s.config.subject;
    var html = '<div class="session-body" data-subject="' + subject + '">';
    if (s.timeUp) {
      if (subject === 'Art') {
        html += '<div class="timeup-banner" data-testid="timeup-banner">⏰ Time\'s up! Keep creating if you like — tap Finish when you\'re ready. Art is never switched for you.</div>';
      } else if (s.status === 'feedback' || s.current) {
        html += '<div class="timeup-banner" data-testid="timeup-banner">⏰ Time\'s up! Finish this question, then let\'s celebrate. Nothing is cut off.</div>';
      }
    }
    if (s.toast) {
      html += '<div class="diff-toast' + (s.toast.dir === 'down' ? ' down' : '') + '" data-testid="difficulty-toast">' + esc(s.toast.text) + '</div>';
    }

    var ch = charOf(s);
    var line = s.line || { text: ch.hello, cls: '' };
    html += '<div class="buddy-row"><img class="buddy-avatar" src="' + ch.img + '" alt="' + esc(ch.name) + '">' +
      '<div class="buddy-bubble ' + esc(line.cls || '') + '" data-testid="buddy-line"><b>' + esc(ch.name) + ':</b> ' + esc(line.text) + '</div></div>';

    if (subject === 'Art') {
      html += renderArtPlay(s);
    } else {
      html += renderQuizPlay(s);
    }
    html += '</div>';
    return html;
  }

  function renderQuizPlay(s) {
    var q = currentQuestion(s);
    if (!q) return '';
    var subject = s.config.subject;
    var band = bandOf(s);
    var tier = TIERS[s.difficulty.levelIndex];
    var html = '<div class="question-card">';
    html += '<div class="q-meta"><span class="pill" data-testid="q-subject">' + esc(subject) + '</span><span class="pill">' + esc(band.label) + '</span>' +
      '<span class="pill tier-' + tier + '" data-testid="q-tier">' + TIER_LABEL[tier] + '</span>' +
      '<span>' + esc(activityOf(q, subject)) + '</span></div>';
    html += '<div class="prompt" data-testid="prompt">' + esc(q.prompt) + '</div>';
    var two = q.choices.length === 2;
    html += '<div class="choices' + (two ? ' two' : '') + '" data-testid="choices">';
    q.choices.forEach(function (c, i) {
      var cls = 'choice-btn';
      if (s.status === 'feedback' && c === q.answer) cls += ' chosen-correct';
      if (s.status === 'playing' && s.current && s.current.lastWrongIndex === i) cls += ' chosen-wrong';
      html += '<button type="button" class="' + cls + '" data-action="choose" data-index="' + i + '" data-testid="choice-btn" data-choice="' + esc(c) + '"' + (s.status !== 'playing' ? ' disabled' : '') + '>' + esc(c) + '</button>';
    });
    html += '</div>';

    // feedback area
    html += '<div class="feedback" data-testid="feedback">';
    if (s.status === 'feedback') {
      html += '<div class="praise-box" data-testid="praise-box"><b>✅ Correct!</b>' + (q.explanation ? ' <span class="explain">' + esc(q.explanation) + '</span>' : '') + ' <span class="explain">Answer: ' + esc(q.answer) + (q.hint ? ' · ' + esc(q.hint) : '') + '</span></div>';
      if (s.config.advanceMode === 'auto') {
        html += '<div class="auto-note" data-testid="auto-note">⏩ ' + (s.timeUp ? 'Time is up — your stars are on the way…' : 'Next question is coming in a moment… (no tap needed)') + '<div class="bar"><i></i></div></div>';
      } else {
        html += '<button type="button" class="btn btn-primary btn-next" data-action="next" data-testid="next-btn">' + (s.timeUp ? '⭐ Finish & see my stars' : 'Next ▶') + '</button>';
      }
    } else if (s.current && s.current.hintLevel > 0) {
      var level = s.current.hintLevel;
      var hintText = level === 1 ? (q.hint || 'Look at the question again.') : strongHint(q, s.config.subject);
      html += '<div class="hint-box' + (level >= 2 ? ' level2' : '') + '" data-testid="hint-box" data-hint-level="' + level + '"><b>' + (level === 1 ? '💛 Hint 1' : '💙 Hint 2') + ':</b> ' + esc(hintText) + '<div class="explain">No penalty — take your time and try again!</div></div>';
    }
    html += '</div>';

    html += '<div class="q-foot" data-testid="q-foot">' + esc(subject) + ' bank · ' + (subject === 'Math' ? MATH.meta.total : ENGLISH.meta.total) + ' total · ' + (subject === 'Math' ? 200 : 192) + ' in ' + esc(band.label) + ' · tier pool ' + esc(q.tier) + ' · ' + esc(q.id) + '</div>';
    html += '</div>';
    return html;
  }

  function renderArtPlay(s) {
    var proj = artProject(s);
    var html = '<div class="safe-banner" data-testid="art-safe-banner">🎨 Art Safe Mode — Take your time creating! Tap Finish when you\'re ready. Art time is never cut off or switched for you.</div>';
    html += '<div class="art-card">';
    html += '<div class="art-head"><div class="art-title" data-testid="art-project-title">' + (proj.type === 'trace' ? '✏️ Trace' : '🖍️ Coloring') + ' · ' + esc(proj.title) + '</div>' +
      '<span class="pill">Project ' + (s.art.projectIndex + 1) + ' / ' + ART_PROJECTS.length + '</span></div>';
    html += '<details class="test-mode"><summary>🖼️ Change project (31 coloring + 10 tracing)</summary><div class="project-list" data-testid="project-list">';
    ART_PROJECTS.forEach(function (p, i) {
      html += '<button type="button" class="project-btn" role="radio" aria-checked="' + (i === s.art.projectIndex ? 'true' : 'false') + '" data-action="art-project" data-index="' + i + '">' + (p.type === 'trace' ? '✏️ ' : '🖍️ ') + esc(p.title) + '</button>';
    });
    html += '</div></details>';

    var colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899', '#92400e', '#1f2937', '#9ca3af', '#fbcfe8'];
    html += '<div class="art-tools"><div class="palette" role="radiogroup" aria-label="Colors">';
    colors.forEach(function (c) {
      html += '<button type="button" class="swatch" role="radio" aria-checked="' + (ui.artColor === c ? 'true' : 'false') + '" style="background:' + c + '" data-action="swatch" data-color="' + c + '" data-testid="swatch" aria-label="Color ' + c + '"></button>';
    });
    html += '</div>';
    [8, 14, 26].forEach(function (b) {
      html += '<button type="button" class="btn' + (ui.artBrush === b ? ' btn-primary' : '') + '" data-action="brush" data-size="' + b + '" data-testid="brush-' + b + '">🖊 ' + (b === 8 ? 'Thin' : b === 14 ? 'Medium' : 'Thick') + '</button>';
    });
    html += '<button type="button" class="btn" data-action="art-clear" data-testid="art-clear">🧽 Clear</button>';
    html += '</div>';

    html += '<div class="canvas-wrap"><canvas id="art-canvas" data-testid="art-canvas" aria-label="Art canvas — draw with a finger or mouse"></canvas></div>';

    html += '<div class="art-actions">';
    if (s.art.awaitingNextProject) {
      if (s.config.advanceMode === 'auto') {
        html += '<div class="auto-note" data-testid="art-auto-note">⏩ Next creative idea is coming in a moment… (only after you finished this artwork)<div class="bar"><i></i></div></div>';
      } else {
        html += '<button type="button" class="btn btn-primary btn-big" data-action="art-next-project" data-testid="next-btn">🖌️ Next creative idea ▶</button>';
      }
    } else {
      html += '<button type="button" class="btn btn-green btn-big" data-action="art-done" data-testid="art-done-btn">✅ I\'m done with this artwork</button>';
    }
    html += '</div>';
    html += '<div class="q-foot">Artworks finished this session: ' + (s.art.projectsDone.length) + ' · Art Studio projects: 31 coloring + 10 tracing · next activity appears only when the child completes the current one. Nothing is uploaded — art stays on this device.</div>';
    html += '</div>';
    return html;
  }

  function renderPauseOverlay() {
    var s = store.activeSession;
    if (!s) return '';
    var ch = charOf(s);
    var isArt = s.config.subject === 'Art';
    var html = '<div class="pause-overlay" data-testid="pause-overlay" role="dialog" aria-modal="true" aria-label="Session paused"><div class="pause-card">';
    html += '<h2>⏸ Paused</h2><p>' + esc(ch.pause) + '</p>';
    if (isArt) html += '<div class="art-safe-note" data-testid="art-pause-safe">🎨 Art Safe Mode — your artwork stays right here. Nothing is switched or lost. Take your time!</div>';
    html += '<div class="small-note" style="margin-bottom:6px">The learning timer is stopped while paused. Grown-up or child can resume with one tap.</div>';
    html += '<button type="button" class="btn btn-primary btn-big" data-action="resume" data-testid="resume-btn">▶ Resume</button>';
    html += '<button type="button" class="btn btn-finish" data-action="finish" data-testid="finish-from-pause">🏁 Finish session & see summary</button>';
    html += '</div></div>';
    return html;
  }

  function renderResumePrompt() {
    var s = store.activeSession;
    if (!s) return '';
    var ch = charOf(s);
    var band = bandOf(s);
    var remain = Math.max(0, s.plannedDurationMs - s.elapsedMs);
    var progress = (s.config.subject === 'Art') ? ('Project ' + (s.art.projectIndex + 1)) : ('Q ' + (s.answered.length + 1) + ' · ✓ ' + s.answered.filter(function (a) { return a.firstTryCorrect; }).length);
    var html = '<div class="modal-overlay" data-testid="resume-prompt" role="dialog" aria-modal="true" aria-label="Resume your session?"><div class="modal-card">';
    html += '<h2>🔄 Resume your session?</h2><p>A learning session on this device is still open. Pick up right where you stopped, or start fresh.</p>';
    html += '<div class="m-info" data-testid="resume-info"><b>' + esc(ch.name) + ' · ' + esc(s.config.subject) + ' · ' + esc(band.label) + '</b><br>' + esc(progress) + ' · ⏱ ' + fmtRemain(remain) + ' left · ' + (s.config.advanceMode === 'auto' ? 'Auto Next' : 'Big Next Button') + '</div>';
    html += '<button type="button" class="btn btn-primary btn-big" data-action="resume-saved" data-testid="resume-saved-btn">▶ Resume session</button>';
    html += '<button type="button" class="btn btn-ghost" data-action="start-fresh" data-testid="start-fresh-btn">🔄 Start fresh (discard this session)</button>';
    html += '</div></div>';
    return html;
  }

  function renderCelebrate() {
    var sum = store.lastSummary;
    if (!sum) return '';
    var ch = CHAR_BY_ID[sum.characterId] || CATALOG.characters[0];
    var ln = LINES[sum.characterId] || LINES.eggmong;
    var reasonText = sum.completionReason === 'time_up' ? "Time's up — great work!" : 'Great work — you finished!';
    var html = '<div class="celebrate" data-testid="celebrate">';
    html += '<div class="stars" data-testid="celebrate-stars">' + '★'.repeat(sum.stars) + '☆'.repeat(Math.max(0, 3 - sum.stars)) + '</div>';
    html += '<h2>' + esc(reasonText) + '</h2>';
    html += '<div class="buddy-row" style="justify-content:center"><img class="buddy-avatar" src="' + ch.img + '" alt="' + esc(ch.name) + '"><div class="buddy-bubble praise" style="flex:0 1 auto"><b>' + esc(ch.name) + ':</b> ' + esc(ln.celebrate) + ' ' + esc(ln.finish) + '</div></div>';
    html += '<div class="badge-big">🏅 ' + esc(sum.badge) + '</div>';
    html += '<div class="quick-stats">';
    html += '<div class="qs"><b>' + fmtMs(sum.activeLearningMs) + '</b><span>Active learning time</span></div>';
    if (sum.config.subject === 'Art') {
      html += '<div class="qs"><b>' + sum.art.projectCount + '</b><span>Artworks finished</span></div>';
    } else {
      html += '<div class="qs"><b>' + sum.questionsAnswered + '</b><span>Questions answered</span></div>';
      html += '<div class="qs"><b>' + (sum.accuracyPct === null ? '—' : sum.accuracyPct + '%') + '</b><span>First-try accuracy</span></div>';
    }
    html += '<div class="qs"><b>' + esc(sum.difficulty.finalLabel) + '</b><span>Final level</span></div>';
    html += '</div>';
    html += '<div class="actions"><button type="button" class="btn btn-primary btn-big" data-action="view-summary" data-testid="see-summary-btn">📊 See Parent Summary</button>' +
      '<button type="button" class="btn btn-ghost" data-action="new-session" data-testid="new-session-btn">🏠 New session</button></div>';
    html += '</div>';
    return html;
  }

  function renderSummary() {
    var sum = store.lastSummary;
    if (!sum) return '<div class="card"><p>No completed session yet.</p></div>';
    var ch = CHAR_BY_ID[sum.characterId] || CATALOG.characters[0];
    var band = BAND_BY_ID[sum.config.ageBand] || { label: sum.config.ageBand };
    var isArt = sum.config.subject === 'Art';
    var reasonLabel = sum.completionReason === 'time_up'
      ? 'Time finished naturally (current question completed first)'
      : (isArt ? 'Child tapped Finish (self-paced art)' : 'Child tapped Finish early');
    var html = '<div class="summary-head"><h1>📊 Parent Summary</h1><p>Real learning report · stays on this device only · no ads, purchases or uploads</p></div>';

    html += '<div class="stat-grid" data-testid="summary-stats">';
    html += '<div class="stat"><b data-testid="sum-active-time">' + fmtMs(sum.activeLearningMs) + '</b><span>Active learning time (pauses excluded)</span></div>';
    if (isArt) {
      html += '<div class="stat"><b data-testid="sum-answered">' + (sum.art ? sum.art.projectCount : 0) + '</b><span>Artworks finished</span></div>';
      html += '<div class="stat"><b data-testid="sum-accuracy">—</b><span>Quiz accuracy (art is self-paced)</span></div>';
    } else {
      html += '<div class="stat"><b data-testid="sum-answered">' + sum.questionsAnswered + '</b><span>Questions answered</span></div>';
      html += '<div class="stat"><b data-testid="sum-accuracy">' + (sum.accuracyPct === null ? '—' : sum.accuracyPct + '%') + '</b><span>First-try accuracy (' + sum.firstTryCorrect + '/' + sum.questionsAnswered + ')</span></div>';
    }
    html += '<div class="stat"><b data-testid="sum-stars">' + '★'.repeat(sum.stars) + '☆'.repeat(Math.max(0, 3 - sum.stars)) + '</b><span>Stars · ' + esc(sum.badge) + '</span></div>';
    html += '</div>';

    html += '<div class="summary-card" data-testid="sum-session-info"><h2>🧒 ' + esc(ch.name) + ' · ' + esc(sum.config.subject) + ' · ' + esc(band.label) + ' · ' + sum.config.durationMin + ' min</h2>' +
      '<div class="kv"><div><span>Completion</span><span data-testid="sum-reason">' + esc(reasonLabel) + '</span></div>' +
      '<div><span>Advance mode</span><span>' + (sum.config.advanceMode === 'auto' ? 'Auto Next (1.5s after right answer)' : 'Big Next Button (one tap)') + '</span></div>' +
      '<div><span>Final difficulty level</span><span data-testid="sum-final-level">' + esc(sum.difficulty.finalLabel) + '</span></div>' +
      '<div><span>Character</span><span>' + esc(ch.name) + ' — ' + esc(ch.tagline) + '</span></div></div></div>';

    if (!isArt) {
      html += '<div class="summary-card" data-testid="sum-difficulty"><h2>📈 Difficulty journey (auto-adjusted by accuracy)</h2><div class="journey">';
      sum.difficulty.path.forEach(function (p, i) {
        if (i > 0) html += '<span class="j-arrow">→</span>';
        html += '<span class="j-chip ' + p.level + '">' + esc(p.label) + (i === 0 ? ' (start)' : ' · after Q' + p.atAnswered + (p.reason === '3_correct_streak' ? ' · 3 right in a row' : ' · 2 tricky answers')) + '</span>';
      });
      html += '</div>';
      if (sum.difficulty.changes.length) {
        html += '<div class="table-wrap"><table class="tbl"><thead><tr><th>When</th><th>Change</th><th>Rule</th><th>After Q</th></tr></thead><tbody>';
        sum.difficulty.changes.forEach(function (c) {
          html += '<tr><td>' + fmtMs(c.atElapsedMs) + '</td><td>' + esc(c.fromLabel) + ' → ' + esc(c.toLabel) + '</td><td>' + (c.reason === '3_correct_streak' ? '3 correct in a row (+1 level)' : '2 wrong in a row (−1 gentle level)') + '</td><td>' + c.afterAnswered + '</td></tr>';
        });
        html += '</tbody></table></div>';
      } else {
        html += '<p class="kv" style="color:var(--muted)">Steady all the way — no level changes in this session.</p>';
      }
      html += '</div>';
    } else {
      html += '<div class="summary-card" data-testid="sum-difficulty"><h2>🎨 Art Safe Mode</h2><p class="kv" style="color:var(--muted)">No forced switching and no difficulty changes: the timer counts creative time, the child taps "I\'m done with this artwork" to move on, and nothing ends until the child taps Finish.</p></div>';
    }

    html += '<div class="summary-card" data-testid="sum-breakdown"><h2>📚 Subject / activity breakdown</h2><div class="table-wrap"><table class="tbl"><thead><tr><th>Subject</th><th>Activity</th><th>Answered</th><th>First-try ✓</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>';
    if (!sum.breakdown.length) {
      html += '<tr><td colspan="6" style="color:var(--muted)">No activity recorded in this session.</td></tr>';
    }
    sum.breakdown.forEach(function (b) {
      html += '<tr><td>' + esc(b.subject) + '</td><td>' + esc(b.activity) + (b.completed ? ' ✓' : '') + '</td><td>' + (b.answered || '—') + '</td><td>' + (b.answered ? b.firstTryCorrect : '—') + '</td><td>' + (b.accuracyPct === null ? '—' : b.accuracyPct + '%') + '</td><td>' + fmtMs(b.timeMs) + '</td></tr>';
    });
    html += '</tbody></table></div></div>';

    html += '<div class="summary-card" data-testid="sum-continuity"><h2>🔄 Continuity & resume history</h2><div class="kv">';
    html += '<div><span>Session ID</span><span>' + esc(sum.sessionId) + '</span></div>';
    html += '<div><span>Started</span><span>' + esc(todayLabel(sum.startedAt)) + '</span></div>';
    html += '<div><span>Completed</span><span>' + esc(todayLabel(sum.completedAt)) + '</span></div>';
    html += '<div><span>Pauses</span><span>' + sum.continuity.pauseCount + ' · paused ' + fmtMs(sum.continuity.pausedTotalMs) + ' (not counted as learning time)</span></div>';
    html += '<div><span>Resumes</span><span>' + sum.continuity.resumeCount + ' (manual) · ' + sum.continuity.resumeAfterReloadCount + ' after page reload</span></div>';
    html += '<div><span>Planned time</span><span>' + Math.round(sum.plannedDurationMs / 60000) + ' min · actual active ' + fmtMs(sum.activeLearningMs) + '</span></div>';
    html += '</div>';
    if (store.history.length > 1) {
      html += '<h2 style="margin-top:14px;font-size:17px">Recent sessions on this device</h2><div class="table-wrap"><table class="tbl"><thead><tr><th>When</th><th>Subject</th><th>Band</th><th>Active</th><th>Answered</th><th>Accuracy</th></tr></thead><tbody>';
      store.history.slice(0, 5).forEach(function (h) {
        html += '<tr><td>' + esc(todayLabel(h.startedAt)) + '</td><td>' + esc(h.config.subject) + '</td><td>' + esc((BAND_BY_ID[h.config.ageBand] || {}).label || h.config.ageBand) + '</td><td>' + fmtMs(h.activeLearningMs) + '</td><td>' + (h.config.subject === 'Art' ? (h.art ? h.art.projectCount : 0) + ' art' : h.questionsAnswered) + '</td><td>' + (h.accuracyPct === null ? '—' : h.accuracyPct + '%') + '</td></tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</div>';

    html += '<div class="summary-card"><h2>ℹ️ How this session ran</h2><ul class="kv" style="padding-left:18px">';
    html += '<li>' + (sum.config.advanceMode === 'auto' ? 'Auto Next: 1.5 seconds after a right answer the next question appeared automatically — no parent click between questions.' : 'Big Next Button: after a right answer one big Next button waited for a single tap.') + '</li>';
    html += '<li>' + (isArt ? 'Art Safe Mode: timer 0 never switches activity; the child moves on only by tapping "I\'m done" or ends by tapping Finish.'
      : 'Gentle time-up: when the timer reached 0, the question in hand was finished before the celebration screen (never cut off).') + '</li>';
    html += '<li>Wrong answers: no penalty, two friendly character hint levels; accuracy counts the first try only.</li>';
    html += '<li>Rule-based prototype: questions and character lines come from local verified banks and scripts — not generative AI, no microphone, no uploads.</li>';
    html += '</ul></div>';

    html += '<details class="raw" data-testid="summary-raw"><summary>🧾 View raw summary JSON (local interface report)</summary><pre class="json" data-testid="sum-json">' + esc(JSON.stringify(sum, null, 2)) + '</pre></details>';

    html += '<div class="summary-actions">';
    html += '<button type="button" class="btn btn-primary" data-action="back-setup" data-testid="back-setup-btn">🏠 Back to Setup</button>';
    html += '<button type="button" class="btn btn-finish" data-action="reset" data-testid="reset-local-data">🗑️ Reset local data</button>';
    html += '</div>';
    html += '<p class="small-note">Reset deletes all Smart Learning Time records stored on this device (the single localStorage key <code>' + STORAGE_KEY + '</code>). Nothing else is touched. No purchases, no upsell, no external transfer.</p>';
    return html;
  }

  function renderPreview() {
    var st = ui.setup;
    var subj = SUBJECT_BY_ID[st.subject];
    var ch = CHAR_BY_ID[st.characterId];
    var band = BAND_BY_ID[st.ageBand];
    var blocks = computeCourseBlocks(st.subject, st.durationMin, st.ageBand, st.characterId);
    var html = '<div class="preview-wrap">';
    html += '<h1>' + subj.emoji + ' ' + esc(subj.label) + ' — Course Map Preview</h1>';
    html += '<p class="kv" style="color:var(--muted);font-size:16px">' + esc(ch.name) + ' · ' + esc(band.label) + ' · ' + st.durationMin + ' min · ' + blocks.length + ' blocks. Mapped from existing EGGMONG content. ' + esc(subj.label) + ' is not yet a playable continuous session — this is the ready course path for the next integration step (김실장 · WORLD PASS / My World). Nothing is blank and nothing asks for payment.</p>';
    html += '<div class="preview-blocks" data-testid="preview-blocks">';
    blocks.forEach(function (b, i) {
      html += '<div class="preview-block" data-testid="preview-block"><b>#' + (i + 1) + ' · ' + esc(b.title) + '</b><small>' + esc(b.desc) + ' · ' + b.minutes + ' min</small><br><span class="st ' + b.status + '">' + esc(b.statusLabel) + '</span></div>';
    });
    html += '</div>';
    html += '<div class="preview-blocks" style="margin-top:14px">';
    html += '<div class="preview-block" style="border-color:#a9e0bd"><b>✅ What already works now</b><small>Math 800-question continuous session · English 768-mission pilot · Art Safe Mode with 41 projects · 9 character friends · Auto Next / Big Next · Pause / Resume / reload restore · Parent Summary</small></div>';
    html += '<div class="preview-block" style="border-color:#e6c969"><b>🔜 Integration next (김실장)</b><small>Music 1–7 launchers, Science cross-links, Mixed rotation and account storage via the common Smart Learning Interface (docs/SMART_LEARNING_INTERFACE.md).</small></div>';
    html += '</div>';
    html += '<div class="setup-actions"><button type="button" class="btn btn-primary btn-big" data-action="preview-math" data-testid="switch-to-math">▶ Try Math continuously now</button>';
    html += '<button type="button" class="btn btn-ghost btn-big" data-action="back-setup" data-testid="back-setup-btn">← Back to Setup</button></div>';
    html += '</div>';
    return html;
  }

  /* ---------------- art canvas ---------------- */
  function initArtCanvas() {
    var canvas = document.getElementById('art-canvas');
    var s = store.activeSession;
    if (!canvas || !s || !s.art) return;
    var rect = canvas.getBoundingClientRect();
    canvas.width = Math.max(280, Math.round(rect.width || 600));
    canvas.height = Math.max(220, Math.round(rect.height || 360));
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (s.art.canvasDataUrl) {
      var img = new Image();
      img.onload = function () {
        try { ctx.drawImage(img, 0, 0, canvas.width, canvas.height); } catch (e) { /* ignore */ }
      };
      img.src = s.art.canvasDataUrl;
    }

    var drawing = false, last = null;
    function pt(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
    }
    function persist() {
      try { s.art.canvasDataUrl = canvas.toDataURL('image/png'); saveStore(); } catch (e) { /* ignore */ }
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (s.status === 'paused') return;
      unlockAudio();
      drawing = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      var p = pt(e); last = p;
      ctx.fillStyle = ui.artColor;
      ctx.beginPath(); ctx.arc(p.x, p.y, ui.artBrush / 2, 0, Math.PI * 2); ctx.fill();
      e.preventDefault();
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pt(e);
      ctx.strokeStyle = ui.artColor;
      ctx.lineWidth = ui.artBrush;
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
    });
    function end(e) {
      if (!drawing) return;
      drawing = false;
      persist();
    }
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', function (e) { if (drawing) end(e); });
  }

  function animateAutoBar() {
    try {
      var bar = document.querySelector('#view .auto-note .bar i');
      if (bar) {
        requestAnimationFrame(function () { bar.style.width = '100%'; });
      }
    } catch (e) { /* ignore */ }
  }

  /* ---------------- interactions ---------------- */
  function handleAction(action, el) {
    var s = store.activeSession;
    if (action === 'setup') {
      var key = el.getAttribute('data-key');
      var val = el.getAttribute('data-value');
      if (key === 'durationMin') ui.setup.durationMin = parseInt(val, 10);
      else ui.setup[key] = val;
      unlockAudio();
      render();
      return;
    }
    if (action === 'start') { unlockAudio(); startSession(); return; }
    if (action === 'preview') { unlockAudio(); ui.view = 'preview'; render(); return; }
    if (action === 'preview-math') { ui.setup.subject = 'Math'; ui.view = 'setup'; render(); return; }
    if (action === 'back-setup') { ui.view = 'setup'; render(); return; }
    if (action === 'choose') { handleChoice(parseInt(el.getAttribute('data-index'), 10)); return; }
    if (action === 'next') { advanceSession(); return; }
    if (action === 'pause') { pauseSession(); return; }
    if (action === 'resume') { resumeSession(); return; }
    if (action === 'finish') { completeSession('finished_early'); return; }
    if (action === 'toggle-voice') {
      unlockAudio();
      if (!TTS_OK) { render(); return; }
      ui.voiceOn = !ui.voiceOn;
      if (ui.voiceOn && s) {
        var q = currentQuestion(s);
        speak(q ? (q.speech || q.prompt) : (s.line ? s.line.text : linesOf(s).hello));
      } else if (TTS_OK) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
      render();
      return;
    }
    if (action === 'view-summary') { ui.view = 'summary'; render(); return; }
    if (action === 'new-session') { ui.view = 'setup'; render(); return; }
    if (action === 'reset') {
      clearAutoTimer();
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
      store = defaultStore();
      ui.showResumePrompt = false;
      ui.view = 'setup';
      render();
      return;
    }
    if (action === 'resume-saved') {
      if (!store.activeSession) { ui.showResumePrompt = false; render(); return; }
      var cur = store.activeSession;
      cur.resumeAfterReloadCount += 1;
      if (cur.status === 'paused') cur.pauseStartedAt = Date.now();
      pushEvent(cur, 'session_restored', { status: cur.status });
      ui.showResumePrompt = false;
      ui.lastTick = null;
      ui.lastSavedSec = -1;
      ui.view = 'play';
      saveStore();
      render();
      if (cur.status === 'feedback' && cur.awaitingNext) scheduleOrShowNext(cur);
      return;
    }
    if (action === 'start-fresh') {
      clearAutoTimer();
      store.activeSession = null;
      ui.showResumePrompt = false;
      saveStore();
      ui.view = 'setup';
      render();
      return;
    }
    if (action === 'art-project') { chooseArtProject(parseInt(el.getAttribute('data-index'), 10)); return; }
    if (action === 'art-done') { doArtDone(); return; }
    if (action === 'art-next-project') { advanceArtProject(); return; }
    if (action === 'art-clear') {
      var canvas = document.getElementById('art-canvas');
      if (canvas && store.activeSession && store.activeSession.art) {
        var ctx = canvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        store.activeSession.art.canvasDataUrl = null;
        saveStore();
      }
      return;
    }
    if (action === 'swatch') { ui.artColor = el.getAttribute('data-color'); render(); return; }
    if (action === 'brush') { ui.artBrush = parseInt(el.getAttribute('data-size'), 10); render(); return; }
  }

  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) return;
    if (el.disabled) return;
    e.preventDefault();
    handleAction(el.getAttribute('data-action'), el);
  });

  /* ---------------- public interface (for 김실장 integration / QA) ---------------- */
  function snapshot() {
    return JSON.parse(JSON.stringify({
      view: ui.view,
      setup: ui.setup,
      voiceOn: ui.voiceOn,
      activeSession: store.activeSession,
      lastSummary: store.lastSummary,
      historyCount: store.history.length
    }));
  }
  window.SLT = {
    version: '1.0',
    storageKey: STORAGE_KEY,
    getState: snapshot,
    getCurrentQuestion: function () {
      var s = store.activeSession;
      var q = currentQuestion(s);
      if (!q) return null;
      return JSON.parse(JSON.stringify(q));
    },
    getLastSummary: function () { return store.lastSummary ? JSON.parse(JSON.stringify(store.lastSummary)) : null; },
    getEvents: function () {
      var s = store.activeSession;
      if (s) return JSON.parse(JSON.stringify(s.events));
      var sum = store.lastSummary;
      return sum ? JSON.parse(JSON.stringify(sum.events || [])) : [];
    },
    getDataMeta: function () {
      return JSON.parse(JSON.stringify({
        math: { total: MATH.meta.total, perBand: MATH.meta.perBand, tierCounts: MATH.meta.tierCounts },
        english: { total: ENGLISH.meta.total, perBand: ENGLISH.meta.perBand, tierCounts: ENGLISH.meta.tierCounts, themes: ENGLISH.meta.themes, orderNormalized: ENGLISH.meta.orderNormalized },
        characters: CATALOG.characters.map(function (c) { return c.id; }),
        art: { coloring: CATALOG.art.coloring.length, trace: CATALOG.art.trace.length },
        subjects: CATALOG.subjects.map(function (x) { return { id: x.id, playable: x.playable }; }),
        durations: CATALOG.durations, testDuration: CATALOG.testDuration
      }));
    },
    validateBanks: function () {
      function checkBank(bank) {
        var ids = {}, dup = 0, bad = 0, perBand = {}, perTier = {}, emptyTier = 0;
        bank.questions.forEach(function (q) {
          if (ids[q.id]) dup += 1; ids[q.id] = true;
          if (q.choices.indexOf(q.answer) < 0) bad += 1;
          perBand[q.band] = (perBand[q.band] || 0) + 1;
          var k = q.band + ':' + q.tier; perTier[k] = (perTier[k] || 0) + 1;
        });
        Object.keys(perBand).forEach(function (b) {
          TIERS.forEach(function (t) { if (!perTier[b + ':' + t]) emptyTier += 1; });
        });
        return { total: bank.questions.length, unique: Object.keys(ids).length, duplicates: dup, answerNotInChoices: bad, perBand: perBand, perTier: perTier, emptyTier: emptyTier };
      }
      return { math: checkBank(MATH), english: checkBank(ENGLISH) };
    }
  };

  /* ---------------- boot ---------------- */
  function boot() {
    var badge = document.getElementById('badge-bar');
    if (badge) badge.textContent = BADGE_TEXT;
    if (store.activeSession && ['playing', 'paused', 'feedback'].indexOf(store.activeSession.status) >= 0) {
      ui.showResumePrompt = true;
    } else if (store.activeSession) {
      store.activeSession = null;
      saveStore();
    }
    render();
    setInterval(timerTick, 250);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
