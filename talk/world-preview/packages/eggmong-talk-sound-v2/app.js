/* ============================================================
   EGGMONG TALK & SOUND — app.js (Expansion prototype v2 · internal test)
   Static only. No accounts, no ads, no voice uploads, no microphone APIs.
   - Launcher: 7 live topics + 1 locked Emotions gate card (EMO-GATE-01)
   - 3 modes per topic: Listen · Hear & Say · Sound Quiz
   - Hear & Say: touch + TTS + 3-second visual countdown practice path.
     No microphone. No SpeechRecognition call. Success is never faked.
   - Sound Quiz: Listen & Find engine reused from v1 (4 rounds per topic)
   ============================================================ */
(function () {
  'use strict';

  var DATA_URL = './data/topics.json';
  var STORE = {
    age: 'eggmong_ts_age',
    volume: 'eggmong_ts_volume',
    muted: 'eggmong_ts_muted',
    progress: 'eggmong_ts_v2_progress'
  };
  var AGE_IDS = ['baby', 'kids', 'junior', 'explorer'];

  function $(id) { return document.getElementById(id); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  var els = {
    stickyHead: $('stickyHead'),
    internalBadge: $('internalBadge'),
    homeBtn: $('homeBtn'),
    launcherView: $('launcherView'),
    hostSayLauncher: $('hostSayLauncher'),
    progressPill: $('progressPill'),
    topicGrid: $('topicGrid'),
    gateNotice: $('gateNotice'),
    gateCode: $('gateCode'),
    gateStatus: $('gateStatus'),
    gateMode: $('gateMode'),
    gateText: $('gateText'),
    gateBackBtn: $('gateBackBtn'),
    parentsCorner: $('parentsCorner'),
    aiSpeakingNotice: $('aiSpeakingNotice'),
    onDeviceDetect: $('onDeviceDetect'),
    pcLinks: $('pcLinks'),
    pcGuardian: $('pcGuardian'),

    topicView: $('topicView'),
    topicEmoji: $('topicEmoji'),
    topicKicker: $('topicKicker'),
    topicTitle: $('topicTitle'),
    topicIntro: $('topicIntro'),
    hostSay: $('hostSay'),
    controlsRow: $('controlsRow'),
    ageRow: $('ageRow'),
    ageHint: $('ageHint'),
    modeListen: $('modeListen'),
    modeSay: $('modeSay'),
    modeQuiz: $('modeQuiz'),

    listenView: $('listenView'),
    speakStage: $('speakStage'),
    stageArt: $('stageArt'),
    stageEmoji: $('stageEmoji'),
    selectedImg: $('selectedImg'),
    selectedWord: $('selectedWord'),
    selectedSfx: $('selectedSfx'),
    selectedSub: $('selectedSub'),
    selectedLine: $('selectedLine'),
    replayBtn: $('replayBtn'),
    voiceNote: $('voiceNote'),
    stageHearSayBtn: $('stageHearSayBtn'),
    micStatus: $('micStatus'),
    gridTitle: $('gridTitle'),
    itemGrid: $('itemGrid'),
    gridNote: $('gridNote'),
    privacyCard: $('privacyCard'),

    sayView: $('sayView'),
    sayArt: $('sayArt'),
    sayImg: $('sayImg'),
    sayWord: $('sayWord'),
    saySfx: $('saySfx'),
    saySub: $('saySub'),
    sayLine: $('sayLine'),
    hearSayBtn: $('hearSayBtn'),
    hearSayLabel: $('hearSayLabel'),
    sayCount: $('sayCount'),
    saySticker: $('saySticker'),
    sayStatus: $('sayStatus'),
    sayChips: $('sayChips'),

    quizView: $('quizView'),
    quizTitle: $('quizTitle'),
    quizRoundLabel: $('quizRoundLabel'),
    quizStars: $('quizStars'),
    quizProgress: $('quizProgress'),
    quizPlay: $('quizPlay'),
    quizReplayBtn: $('quizReplayBtn'),
    quizPrompt: $('quizPrompt'),
    quizOptions: $('quizOptions'),
    quizFeedback: $('quizFeedback'),
    quizBuddyImg: $('quizBuddyImg'),
    quizFeedbackText: $('quizFeedbackText'),
    quizComplete: $('quizComplete'),
    completeBuddyImg: $('completeBuddyImg'),
    completeTitle: $('completeTitle'),
    completeLine: $('completeLine'),
    completeStars: $('completeStars'),
    badgeEarned: $('badgeEarned'),
    recommendHeading: $('recommendHeading'),
    recWorksheetLink: $('recWorksheetLink'),
    recWorkbookLink: $('recWorkbookLink'),
    recGuardianNote: $('recGuardianNote'),
    quizAgainBtn: $('quizAgainBtn'),
    quizExploreBtn: $('quizExploreBtn'),
    quizHomeBtn: $('quizHomeBtn'),

    topicParents: $('topicParents'),
    topicAiNotice: $('topicAiNotice'),
    topicWorkbook: $('topicWorkbook'),
    topicGuardian: $('topicGuardian'),

    muteBtn: $('muteBtn'),
    volumeSlider: $('volumeSlider'),
    volPct: $('volPct'),
    fxLayer: $('fxLayer'),
    confettiLayer: $('confettiLayer'),
    srStatus: $('srStatus')
  };

  var state = {
    data: null,
    view: 'launcher',
    topicId: null,
    age: 'kids',
    mode: 'listen',
    selectedId: null,
    muted: false,
    volume: 0.7,
    sayRunning: false,
    quiz: { roundIndex: 0, stars: 0, locked: false, active: false }
  };

  var progress = { stars: {}, badges: [], practices: 0 };

  var timers = new Set();
  var micToken = 0;
  var lastSpoken = '';
  var speechCount = 0;
  var speechSupported = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  var synthVoices = [];

  // Capability DETECTION ONLY for the Parents Corner note. This function is
  // never called to start recognition and no microphone API is referenced.
  function detectSpeechApi() {
    try { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); } catch (e) { return false; }
  }
  var speechApiPresent = false;

  /* ---------- small utilities ---------- */

  function later(fn, ms) {
    var id = setTimeout(function () { timers.delete(id); fn(); }, ms);
    timers.add(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(function (id) { clearTimeout(id); });
    timers.clear();
  }
  function storeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storeSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {}
  }
  function announce(text) {
    if (els.srStatus) els.srStatus.textContent = text;
  }
  function currentTopic() {
    if (!state.data || !state.topicId) return null;
    return state.data.topics.filter(function (t) { return t.id === state.topicId; })[0] || null;
  }
  function selectedItem() {
    var topic = currentTopic();
    if (!topic || !topic.items) return null;
    return topic.items.filter(function (it) { return it.id === state.selectedId; })[0] || null;
  }
  function currentAgeObj() {
    if (!state.data) return { rate: 0.88 };
    return state.data.meta.ageLevels.filter(function (a) { return a.id === state.age; })[0] || state.data.meta.ageLevels[1];
  }
  function darken(hex, amt) {
    if (!hex || hex.charAt(0) !== '#' || hex.length !== 7) return hex;
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, Math.round(((n >> 16) & 255) * (1 + amt))));
    var g = Math.max(0, Math.min(255, Math.round(((n >> 8) & 255) * (1 + amt))));
    var b = Math.max(0, Math.min(255, Math.round((n & 255) * (1 + amt))));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------- progress (local only, minimal keys) ---------- */

  function loadProgress() {
    try {
      var raw = storeGet(STORE.progress);
      if (!raw) return;
      var p = JSON.parse(raw);
      if (p && typeof p === 'object') {
        progress.stars = (p.stars && typeof p.stars === 'object') ? p.stars : {};
        progress.badges = Array.isArray(p.badges) ? p.badges : [];
        progress.practices = Number(p.practices) || 0;
      }
    } catch (e) {}
  }
  function saveProgress() {
    storeSet(STORE.progress, JSON.stringify(progress));
    updateProgressPill();
  }
  function totalStars() {
    var n = 0;
    Object.keys(progress.stars).forEach(function (k) { n += Number(progress.stars[k]) || 0; });
    return n;
  }
  function badgeLabel(id) {
    if (id === 'first-listen') return 'First Listen';
    if (id === 'say-star') return 'Hear & Say Star';
    if (id.indexOf('quiz-') === 0 && state.data) {
      var tid = id.slice(5);
      var t = state.data.topics.filter(function (x) { return x.id === tid; })[0];
      if (t) return t.name + ' Quiz Champ';
    }
    return 'Badge';
  }
  function awardBadge(id) {
    if (!id) return false;
    if (progress.badges.indexOf(id) >= 0) return false;
    progress.badges.push(id);
    saveProgress();
    return true;
  }
  function recordQuizStars(topicId, n) {
    progress.stars[topicId] = Math.max(Number(progress.stars[topicId]) || 0, n);
    awardBadge('quiz-' + topicId);
    saveProgress();
  }
  function recordPractice() {
    progress.practices = (Number(progress.practices) || 0) + 1;
    awardBadge('say-star');
    saveProgress();
  }
  function updateProgressPill() {
    if (els.progressPill) {
      els.progressPill.textContent = '⭐ ' + totalStars() + ' · 🏅 ' + progress.badges.length;
      els.progressPill.setAttribute('aria-label', 'My badges: ' + progress.badges.length + ', stars: ' + totalStars());
    }
  }

  /* ---------- speech synthesis (words only, no microphone) ---------- */

  function refreshVoices() {
    if (!speechSupported) return;
    try { synthVoices = window.speechSynthesis.getVoices() || []; } catch (e) { synthVoices = []; }
  }
  if (speechSupported) {
    refreshVoices();
    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', refreshVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = refreshVoices;
      }
    } catch (e) {}
  }

  function pickEnglishVoice() {
    if (!synthVoices.length) return null;
    var en = synthVoices.filter(function (v) { return /^en([-_]|$)/i.test(v.lang || ''); });
    var prefs = [/Google US English/i, /Samantha/i, /Aria/i, /Zira/i, /Jenny/i, /Google UK English Female/i, /Karen/i, /Moira/i, /English/i];
    for (var i = 0; i < prefs.length; i++) {
      for (var j = 0; j < en.length; j++) {
        if (prefs[i].test(en[j].name || '')) return en[j];
      }
    }
    for (var k = 0; k < en.length; k++) { if (en[k].default) return en[k]; }
    return en[0] || null;
  }

  function speakText(text, opts) {
    opts = opts || {};
    lastSpoken = text;
    if (!text || state.muted) return false;
    if (!speechSupported) return false;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      var v = pickEnglishVoice();
      if (v) u.voice = v;
      u.rate = opts.rate || currentAgeObj().rate || 0.88;
      u.pitch = 1.12;
      u.volume = 1;
      window.speechSynthesis.speak(u);
      speechCount++;
      return true;
    } catch (e) {
      return false;
    }
  }

  function stopSpeech() {
    if (!speechSupported) return;
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }

  /* ---------- settings & audio controls ---------- */

  function applySettingsDefaults() {
    if (!state.data) return;
    var meta = state.data.meta;
    state.age = AGE_IDS.indexOf(meta.defaultAge) >= 0 ? meta.defaultAge : 'kids';
    state.volume = typeof meta.defaultVolume === 'number' ? Math.max(0, Math.min(1, meta.defaultVolume / 100)) : 0.7;
    state.muted = false;
    var a = storeGet(STORE.age);
    if (a && AGE_IDS.indexOf(a) >= 0) state.age = a;
    var v = storeGet(STORE.volume);
    if (v !== null && v !== '' && !isNaN(Number(v))) state.volume = Math.max(0, Math.min(1, Number(v)));
    var m = storeGet(STORE.muted);
    if (m === '1') state.muted = true;
  }

  function updateAudioUI() {
    var pct = Math.round(state.volume * 100);
    els.volumeSlider.value = String(pct);
    els.volPct.textContent = pct + '%';
    els.muteBtn.classList.toggle('is-muted', state.muted);
    els.muteBtn.setAttribute('aria-pressed', String(state.muted));
    els.muteBtn.setAttribute('aria-label', state.muted ? 'Unmute sound' : 'Mute sound');
    els.muteBtn.title = state.muted ? 'Unmute sound' : 'Mute sound';
    els.volumeSlider.setAttribute('aria-valuetext', pct + ' percent');
  }

  /* ---------- launcher: topic cards + Emotions gate ---------- */

  function renderTopics() {
    if (!state.data) return;
    els.topicGrid.innerHTML = '';
    var topics = state.data.topics.slice().sort(function (a, b) { return a.order - b.order; });
    topics.forEach(function (topic) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'topicCard-' + topic.id;
      btn.dataset.topic = topic.id;
      btn.style.setProperty('--ts', topic.soft || '#FFE3E3');
      if (topic.status === 'locked') {
        btn.className = 'topic-card is-locked';
        btn.setAttribute('aria-label', topic.name + ' — locked. ' + topic.gate.display);
        btn.innerHTML =
          '<span class="tc-tag is-locked">🔒 Locked</span>' +
          '<span class="tc-emoji" aria-hidden="true">' + topic.emoji + '</span>' +
          '<span class="tc-text">' +
            '<span class="tc-name"></span>' +
            '<span class="tc-gate"></span>' +
          '</span>';
        btn.querySelector('.tc-name').textContent = topic.name;
        btn.querySelector('.tc-gate').textContent = topic.gate.display;
        btn.addEventListener('click', function () { showGate(topic); });
      } else {
        btn.className = 'topic-card';
        btn.setAttribute('aria-label', topic.name + '. ' + topic.items.length + ' items. Open topic.');
        var first = topic.items[0];
        btn.innerHTML =
          '<span class="tc-tag">LIVE</span>' +
          '<span class="tc-art"><img src="' + first.image + '" width="240" height="240" alt="" draggable="false"></span>' +
          '<span class="tc-name"></span>' +
          '<span class="tc-meta"></span>';
        btn.querySelector('.tc-name').textContent = topic.name;
        btn.querySelector('.tc-meta').textContent = topic.items.length + ' items · Listen · Say · Quiz';
        btn.addEventListener('click', function () { openTopic(topic.id); });
      }
      els.topicGrid.appendChild(btn);
    });
  }

  function showGate(topic) {
    if (!topic || !topic.gate) return;
    EggmongAudio.init();
    EggmongAudio.play('tap');
    els.gateCode.textContent = topic.gate.code;
    els.gateStatus.textContent = topic.gate.status;
    els.gateMode.textContent = topic.gate.mode;
    els.gateText.textContent = topic.gate.reason + ' ' + topic.gate.designNote;
    els.gateNotice.hidden = false;
    try { els.gateNotice.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
    announce(topic.name + ' is locked. ' + topic.gate.display);
  }

  function hideGate() {
    els.gateNotice.hidden = true;
  }

  /* ---------- age pills & host bubble ---------- */

  function renderAgePills() {
    els.ageRow.innerHTML = '';
    state.data.meta.ageLevels.forEach(function (level) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'age-pill';
      btn.dataset.age = level.id;
      btn.setAttribute('aria-pressed', String(level.id === state.age));
      btn.innerHTML = '<span class="age-name"></span><span class="age-range"></span>';
      btn.querySelector('.age-name').textContent = level.label;
      btn.querySelector('.age-range').textContent = level.range;
      btn.addEventListener('click', function () { setAge(level.id, true); });
      els.ageRow.appendChild(btn);
    });
  }

  function updateAgeUI() {
    $all('.age-pill').forEach(function (pill) {
      var active = pill.dataset.age === state.age;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-pressed', String(active));
    });
    var level = currentAgeObj();
    els.ageHint.textContent = level.label + ' ' + level.range + ' · ' + level.hint;
  }

  function setAge(age, fromClick) {
    if (AGE_IDS.indexOf(age) < 0) return;
    state.age = age;
    updateAgeUI();
    storeSet(STORE.age, age);
    var level = currentAgeObj();
    var item = selectedItem();
    if (item) {
      els.selectedLine.textContent = item.lines[age];
      els.sayLine.textContent = item.lines[age];
    }
    if (fromClick) {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      setHostSay('Age level: ' + level.label + ' ' + level.range + ' · ' + level.hint + '!');
    }
    announce('Age level ' + level.label + ' ' + level.range);
  }

  function setHostSay(text, which) {
    var el = which === 'launcher' ? els.hostSayLauncher : els.hostSay;
    if (!el) return;
    el.textContent = text;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  /* ---------- topic switching ---------- */

  function openTopic(id) {
    if (!state.data) return;
    var topic = state.data.topics.filter(function (t) { return t.id === id; })[0];
    if (!topic) return;
    if (topic.status !== 'live') { showGate(topic); return; }

    clearTimers();
    micToken++;
    stopSpeech();
    state.sayRunning = false;
    state.view = 'topic';
    state.topicId = id;
    state.selectedId = null;
    state.mode = 'listen';
    state.quiz = { roundIndex: 0, stars: 0, locked: false, active: false };

    document.documentElement.style.setProperty('--topic', topic.color);
    document.documentElement.style.setProperty('--topic-soft', topic.soft);
    document.documentElement.style.setProperty('--topic-deep', darken(topic.color, -0.22));

    els.launcherView.hidden = true;
    els.topicView.hidden = false;
    els.homeBtn.hidden = false;
    els.gateNotice.hidden = true;

    els.topicEmoji.textContent = topic.emoji;
    els.topicKicker.textContent = topic.kicker;
    els.topicTitle.textContent = topic.name;
    els.topicIntro.textContent = topic.intro;
    els.gridTitle.textContent = topic.gridTitle || 'Tap a picture!';

    renderItems(topic);
    resetSpeakStage(topic);
    resetSayUI();
    updateModeUI();
    renderTopicParents(topic);
    updateSayView(false);
    setHostSay(topic.hostLine);

    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
    announce(topic.name + ' selected');
  }

  function goHome() {
    clearTimers();
    micToken++;
    stopSpeech();
    state.sayRunning = false;
    state.quiz.active = false;
    state.view = 'launcher';
    state.topicId = null;
    state.selectedId = null;
    state.mode = 'listen';
    els.topicView.hidden = true;
    els.launcherView.hidden = false;
    els.homeBtn.hidden = true;
    els.gateNotice.hidden = true;
    updateProgressPill();
    setHostSay('Welcome back! Pick a topic to keep playing!', 'launcher');
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) { window.scrollTo(0, 0); }
    announce('Topic home');
  }

  function updateModeUI() {
    var m = state.mode;
    var map = [[els.modeListen, 'listen'], [els.modeSay, 'say'], [els.modeQuiz, 'quiz']];
    map.forEach(function (pair) {
      var active = pair[1] === m;
      pair[0].classList.toggle('is-active', active);
      pair[0].setAttribute('aria-selected', String(active));
      pair[0].tabIndex = active ? 0 : -1;
    });
    els.listenView.hidden = m !== 'listen';
    els.sayView.hidden = m !== 'say';
    els.quizView.hidden = m !== 'quiz';
    els.controlsRow.classList.toggle('is-quiz', m === 'quiz');
  }

  /* ---------- Listen: items & speak stage ---------- */

  function renderItems(topic) {
    els.itemGrid.innerHTML = '';
    topic.items.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'item-card';
      btn.dataset.item = item.id;
      btn.style.setProperty('--tile', item.tile);
      btn.setAttribute('aria-label', item.word + (item.sub ? ' (' + item.sub + ')' : '') + '. Tap to hear it.');
      btn.innerHTML =
        '<span class="fx-siren" aria-hidden="true"><i class="r"></i><i class="b"></i></span>' +
        '<span class="item-art"><img src="' + item.image + '" width="240" height="240" alt="" draggable="false"></span>' +
        '<span class="item-name"></span>' +
        (item.sub ? '<span class="item-sub"></span>' : '') +
        '<span class="item-sfx"></span>';
      btn.querySelector('.item-name').textContent = item.word;
      if (item.sub) btn.querySelector('.item-sub').textContent = item.sub;
      btn.querySelector('.item-sfx').textContent = '🔊 ' + item.sfxLabel;
      btn.addEventListener('click', function () { onItemTap(item.id); });
      els.itemGrid.appendChild(btn);
    });
    els.gridNote.textContent = topic.items.length + ' items · Tap any picture — no microphone is used.';
  }

  function paintStage(item, animate) {
    els.stageEmoji.hidden = true;
    els.selectedImg.hidden = false;
    els.selectedImg.src = item.image;
    els.selectedImg.alt = item.word;
    if (animate) {
      els.selectedImg.classList.remove('is-bounce');
      void els.selectedImg.offsetWidth;
      els.selectedImg.classList.add('is-bounce');
      els.selectedWord.classList.remove('pop');
      void els.selectedWord.offsetWidth;
      els.selectedWord.classList.add('pop');
    }
    els.speakStage.style.setProperty('--stage-tile', item.tile);
    els.speakStage.style.setProperty('--stage-accent', item.accent);
    els.selectedWord.textContent = item.word;
    if (item.sub) {
      els.selectedSub.hidden = false;
      els.selectedSub.textContent = item.sub;
    } else {
      els.selectedSub.hidden = true;
      els.selectedSub.textContent = '';
    }
    els.selectedLine.textContent = item.lines[state.age];
    els.selectedSfx.textContent = '🔊 ' + item.sfxLabel;
    if (animate) {
      els.selectedSfx.classList.remove('is-ring');
      void els.selectedSfx.offsetWidth;
      els.selectedSfx.classList.add('is-ring');
      els.speakStage.classList.remove('is-pop');
      void els.speakStage.offsetWidth;
      els.speakStage.classList.add('is-pop');
    }
    els.replayBtn.disabled = false;
  }

  function resetSpeakStage(topic) {
    state.selectedId = null;
    els.stageEmoji.hidden = false;
    els.stageEmoji.textContent = topic.emoji;
    els.selectedImg.hidden = true;
    els.selectedImg.removeAttribute('src');
    els.selectedImg.alt = '';
    els.speakStage.style.removeProperty('--stage-tile');
    els.speakStage.style.removeProperty('--stage-accent');
    els.speakStage.classList.remove('is-siren');
    els.selectedWord.textContent = 'Tap a picture!';
    els.selectedSub.hidden = true;
    els.selectedSub.textContent = '';
    els.selectedLine.textContent = topic.intro;
    els.selectedSfx.textContent = '🔊 ' + topic.name;
    els.replayBtn.disabled = true;
    resetMicUI();
  }

  function onItemTap(id) {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    var item = topic.items.filter(function (it) { return it.id === id; })[0];
    if (!item) return;

    clearTimers();
    micToken++;
    stopSpeech();
    state.sayRunning = false;
    resetMicUI();
    state.selectedId = id;

    $all('.item-card').forEach(function (c) {
      c.classList.toggle('is-selected', c.dataset.item === id);
    });

    paintStage(item, true);

    var card = document.querySelector('.item-card[data-item="' + id + '"]');
    if (card) {
      card.classList.remove('is-bounce');
      void card.offsetWidth;
      card.classList.add('is-bounce');
      later(function () { card.classList.remove('is-bounce'); }, 620);
      playItemEffect(card, item);
    }
    if (item.effect && item.effect.indexOf('siren') === 0) {
      els.speakStage.classList.remove('is-siren');
      void els.speakStage.offsetWidth;
      els.speakStage.classList.add('is-siren');
      later(function () { els.speakStage.classList.remove('is-siren'); }, 1950);
    }

    setHostSay(item.sfxLabel + ' ' + item.word + '! Tap Hear & Say to say it with me! 🎤');
    awardBadge('first-listen');

    // sound effect first, then the English line
    EggmongAudio.init();
    var dur = EggmongAudio.play(item.sound);
    var delay = dur > 0 ? Math.min(650, Math.max(280, dur * 0.45)) : 0;
    later(function () {
      if (state.selectedId === id && state.mode === 'listen') {
        speakText(item.lines[state.age], { rate: currentAgeObj().rate });
      }
    }, delay);
    updateSayView(false);
    announce(item.word + '. ' + item.lines[state.age]);
  }

  /* ---------- visual effects ---------- */

  function spawnParticles(cx, cy, opts) {
    var count = opts.count || 8;
    var dur = opts.dur || 700;
    var minR = opts.minR == null ? 40 : opts.minR;
    var maxR = opts.maxR == null ? 95 : opts.maxR;
    var gravity = opts.gravity || 0;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      var isEmoji = !!(opts.emoji && opts.emoji.length);
      p.className = 'fx-particle' + (isEmoji ? ' is-emoji' : ' is-dot');
      if (isEmoji) {
        p.textContent = opts.emoji[Math.floor(Math.random() * opts.emoji.length)];
        p.style.fontSize = (opts.emojiSize || 20) + 'px';
      } else {
        var colors = opts.colors || ['#FFD43B'];
        var size = opts.size || 10;
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.background = colors[i % colors.length];
      }
      p.style.left = cx + 'px';
      p.style.top = cy + 'px';
      els.fxLayer.appendChild(p);

      var angle = (Math.PI * 2 * i) / count + Math.random() * 0.7;
      var dist = minR + Math.random() * (maxR - minR);
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist + gravity * (0.6 + Math.random() * 0.6);
      var sc = 0.75 + Math.random() * 0.6;
      var rot = Math.random() * 360 - 180;
      var anim = p.animate([
        { transform: 'translate(-50%,-50%) translate(0px,0px) scale(.25) rotate(0deg)', opacity: 1 },
        { transform: 'translate(-50%,-50%) translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ') rotate(' + rot + 'deg)', opacity: 0 }
      ], { duration: dur + Math.random() * 320, easing: 'cubic-bezier(.17,.67,.4,1)', fill: 'forwards' });
      (function (node) {
        anim.onfinish = function () { if (node.parentNode) node.parentNode.removeChild(node); };
      })(p);
    }
  }

  function spawnSparkles(cx, cy, n) {
    spawnParticles(cx, cy, { count: n, emoji: ['✨', '⭐', '🌟'], emojiSize: 20, dur: 760, minR: 42, maxR: 105 });
  }

  function spawnSparklesAround(el, n) {
    var r = el.getBoundingClientRect();
    spawnParticles(r.left + r.width / 2, r.top + r.height / 2, { count: n, emoji: ['✨', '⭐', '🌟'], emojiSize: 19, dur: 700, minR: 34, maxR: 80 });
  }

  function launchConfetti(count) {
    var colors = ['#FF4D4F', '#FFC93C', '#4FD6C8', '#6C5CE7', '#FF8FAB', '#339AF0', '#8CE99A'];
    var w = window.innerWidth;
    var h = window.innerHeight;
    for (var i = 0; i < count; i++) {
      var c = document.createElement('i');
      c.className = 'confetti';
      c.style.background = colors[i % colors.length];
      var round = Math.random() < 0.35;
      if (round) {
        c.style.borderRadius = '50%';
        c.style.width = (8 + Math.random() * 5) + 'px';
        c.style.height = c.style.width;
      } else {
        c.style.width = (8 + Math.random() * 7) + 'px';
        c.style.height = (12 + Math.random() * 10) + 'px';
      }
      c.style.left = Math.random() * w + 'px';
      c.style.top = '-24px';
      els.confettiLayer.appendChild(c);
      var dx = Math.random() * 180 - 90;
      var spin = Math.random() * 900 - 450;
      var anim = c.animate([
        { transform: 'translate3d(0,-30px,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate3d(' + dx + 'px,' + (h * 0.6) + 'px,0) rotate(' + (spin * 0.6) + 'deg)', opacity: 1, offset: 0.6 },
        { transform: 'translate3d(' + (dx * 1.4) + 'px,' + (h + 40) + 'px,0) rotate(' + spin + 'deg)', opacity: 0.9 }
      ], { duration: 1650 + Math.random() * 900, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'forwards' });
      (function (node) {
        anim.onfinish = function () { if (node.parentNode) node.parentNode.removeChild(node); };
      })(c);
    }
  }

  function playItemEffect(card, item) {
    var r = card.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;

    switch (item.effect) {
      case 'droplets':
        spawnParticles(cx, cy, { count: 12, colors: [item.accent, '#FFD43B', '#FF8FA3', '#FFFFFF'], size: 9, minR: 48, maxR: 112, gravity: 26, dur: 720 });
        spawnSparkles(cx, cy, 4);
        break;
      case 'sparkles':
        spawnSparkles(cx, cy, 8);
        spawnParticles(cx, cy, { count: 6, colors: [item.accent, '#FFD43B'], size: 8, minR: 40, maxR: 92, gravity: 18, dur: 650 });
        break;
      case 'siren-police':
      case 'siren-fire':
      case 'siren-ambulance': {
        var map = {
          'siren-police': ['#FF4D4F', '#339AF0'],
          'siren-fire': ['#FF4D4F', '#FFD43B'],
          'siren-ambulance': ['#FF4D4F', '#FFFFFF']
        };
        var pair = map[item.effect];
        card.style.setProperty('--fl1', pair[0]);
        card.style.setProperty('--fl2', pair[1]);
        card.classList.remove('is-siren');
        void card.offsetWidth;
        card.classList.add('is-siren');
        spawnParticles(cx, cy, { count: 9, emoji: ['🚨', '✨', '⭐'], emojiSize: 20, dur: 860, minR: 44, maxR: 108 });
        spawnParticles(cx, cy, { count: 8, colors: pair, size: 9, minR: 40, maxR: 96, gravity: -12, dur: 760 });
        later(function () { card.classList.remove('is-siren'); }, 1950);
        break;
      }
      case 'honk':
        card.classList.remove('is-honk');
        void card.offsetWidth;
        card.classList.add('is-honk');
        spawnParticles(cx, cy, { count: 8, emoji: ['📣', '💨', '✨'], emojiSize: 20, dur: 720, minR: 40, maxR: 100 });
        later(function () { card.classList.remove('is-honk'); }, 1050);
        break;
      case 'puffs':
        spawnParticles(cx, cy - 8, { count: 9, emoji: ['💨', '☁️', '⚪'], emojiSize: 20, dur: 900, minR: 30, maxR: 82, gravity: -34 });
        spawnSparkles(cx, cy, 3);
        break;
      case 'whoosh':
        card.classList.remove('is-whoosh');
        void card.offsetWidth;
        card.classList.add('is-whoosh');
        spawnParticles(cx, cy, { count: 10, colors: ['#FFFFFF', '#74C0FC', '#E7F5FF'], size: 8, minR: 55, maxR: 120, dur: 600 });
        spawnParticles(cx, cy, { count: 4, emoji: ['☁️', '✨'], emojiSize: 19, dur: 800, minR: 40, maxR: 90 });
        later(function () { card.classList.remove('is-whoosh'); }, 560);
        break;
      case 'splash':
        spawnParticles(cx, cy, { count: 12, colors: ['#4DABF7', '#A5D8FF', '#FFFFFF'], size: 9, minR: 45, maxR: 106, gravity: 32, dur: 760 });
        spawnSparkles(cx, cy, 4);
        break;
      case 'liftoff':
        card.classList.remove('is-liftoff');
        void card.offsetWidth;
        card.classList.add('is-liftoff');
        spawnParticles(cx, cy + 8, { count: 12, colors: ['#FF922B', '#FFD43B', '#FF6B6B', '#FFE066'], size: 10, minR: 34, maxR: 92, gravity: 55, dur: 720 });
        spawnParticles(cx, cy - 8, { count: 6, emoji: ['⭐', '🚀', '✨'], emojiSize: 20, dur: 800, minR: 40, maxR: 100, gravity: -20 });
        later(function () { card.classList.remove('is-liftoff'); }, 650);
        break;
      case 'paw':
        spawnParticles(cx, cy, { count: 9, emoji: ['🐾', '✨', '⭐'], emojiSize: 20, dur: 800, minR: 42, maxR: 102, gravity: 10 });
        spawnParticles(cx, cy, { count: 6, colors: [item.accent, '#FFD43B'], size: 8, minR: 36, maxR: 88, dur: 680 });
        break;
      case 'notes':
        card.classList.remove('is-honk');
        void card.offsetWidth;
        card.classList.add('is-honk');
        spawnParticles(cx, cy, { count: 10, emoji: ['🎵', '🎶', '✨', '🎼'], emojiSize: 20, dur: 860, minR: 44, maxR: 108, gravity: -14 });
        later(function () { card.classList.remove('is-honk'); }, 1000);
        break;
      case 'count':
        spawnParticles(cx, cy, { count: 10, emoji: ['⭐', '✨', '🌟'], emojiSize: 20, dur: 840, minR: 42, maxR: 104 });
        spawnParticles(cx, cy, { count: 7, colors: [item.accent, '#FFC93C'], size: 9, minR: 36, maxR: 90, gravity: 22, dur: 720 });
        break;
      case 'letters':
        card.classList.remove('is-honk');
        void card.offsetWidth;
        card.classList.add('is-honk');
        spawnParticles(cx, cy, { count: 10, emoji: ['🔤', '✨', '⭐', '🌈'], emojiSize: 20, dur: 820, minR: 42, maxR: 104, gravity: -8 });
        break;
      case 'hearts':
        spawnParticles(cx, cy, { count: 9, emoji: ['💛', '💬', '✨', '💖'], emojiSize: 20, dur: 860, minR: 42, maxR: 102, gravity: -14 });
        spawnSparkles(cx, cy, 3);
        break;
      default:
        spawnSparkles(cx, cy, 7);
    }
  }

  /* ---------- Hear & Say (touch + TTS only — NO microphone) ---------- */

  function hideMicSticker() {
    els.saySticker.classList.remove('is-show');
    els.saySticker.hidden = true;
  }
  function showSaySticker(text) {
    els.saySticker.textContent = text;
    els.saySticker.hidden = false;
    window.requestAnimationFrame(function () { els.saySticker.classList.add('is-show'); });
  }

  function resetMicUI() {
    els.micStatus.classList.remove('is-live');
    els.micStatus.textContent = 'Listen mode · microphone OFF — no voice is recorded, checked, or sent.';
  }

  function resetSayUI() {
    els.hearSayBtn.classList.remove('is-wave', 'is-count');
    els.sayCount.textContent = '';
    els.hearSayLabel.textContent = 'Hear & Say!';
    els.sayStatus.classList.remove('is-live');
    els.sayStatus.textContent = 'Hear & Say · microphone OFF — no voice is recorded, checked, or sent.';
    hideMicSticker();
  }

  function updateSayView(rebuildChips) {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    var item = selectedItem();
    if (!item && topic.items.length) {
      item = topic.items[0];
      if (state.mode === 'say') state.selectedId = item.id;
    }
    if (!item) return;
    els.sayImg.src = item.image;
    els.sayImg.alt = item.word;
    els.sayArt.style.setProperty('--stage-tile', item.tile);
    els.sayWord.textContent = item.word;
    els.saySfx.textContent = '🔊 ' + item.sfxLabel;
    if (item.sub) {
      els.saySub.hidden = false;
      els.saySub.textContent = item.sub;
    } else {
      els.saySub.hidden = true;
      els.saySub.textContent = '';
    }
    els.sayLine.textContent = item.lines[state.age];

    if (rebuildChips !== false) {
      els.sayChips.innerHTML = '';
      topic.items.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'say-chip' + (it.id === item.id ? ' is-active' : '');
        b.dataset.sayItem = it.id;
        b.textContent = it.word;
        b.setAttribute('aria-pressed', String(it.id === item.id));
        b.addEventListener('click', function () { selectSayItem(it.id); });
        els.sayChips.appendChild(b);
      });
    }
  }

  function selectSayItem(id) {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live' || state.mode !== 'say') return;
    var item = topic.items.filter(function (it) { return it.id === id; })[0];
    if (!item) return;
    clearTimers();
    micToken++;
    stopSpeech();
    state.sayRunning = false;
    state.selectedId = id;
    $all('.item-card').forEach(function (c) { c.classList.toggle('is-selected', c.dataset.item === id); });
    paintStage(item, false);
    updateSayView();
    resetSayUI();
    EggmongAudio.init();
    EggmongAudio.play('tap');
    setHostSay('Let\'s say: ' + item.word + '! Tap the big Hear & Say button!');
    announce(item.word + ' selected for Hear and Say');
  }

  function enterSay(itemId, autoStart) {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    clearTimers();
    micToken++;
    stopSpeech();
    state.sayRunning = false;
    state.mode = 'say';
    state.quiz.active = false;
    if (itemId) state.selectedId = itemId;
    if (!state.selectedId && topic.items.length) state.selectedId = topic.items[0].id;
    var item = selectedItem();
    if (item) {
      $all('.item-card').forEach(function (c) { c.classList.toggle('is-selected', c.dataset.item === item.id); });
      paintStage(item, false);
    }
    updateModeUI();
    updateSayView();
    resetSayUI();
    setHostSay('Tap the big Hear & Say button, listen, and say it out loud! 🎤');
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
    if (autoStart) {
      later(function () { if (state.mode === 'say' && state.view === 'topic') runHearSay(); }, 180);
    }
  }

  function runHearSay() {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    var item = selectedItem();
    if (!item) return;
    micToken++;
    var token = micToken;
    clearTimers();
    stopSpeech();
    hideMicSticker();
    state.sayRunning = true;
    var say = item.sayText || item.word;

    els.hearSayBtn.classList.remove('is-count');
    els.hearSayBtn.classList.add('is-wave');
    els.sayCount.textContent = '';
    els.hearSayLabel.textContent = 'Listen…';
    els.sayStatus.classList.add('is-live');
    els.sayStatus.textContent = 'Hear & Say · listen first — microphone OFF, no voice is recorded, checked, or sent.';

    setHostSay('Listen carefully… ' + say + '! 👂');
    speakText('Listen... ' + say + '. ' + say + '.', { rate: 0.72 });
    announce('Listen and repeat: ' + say);

    later(function () {
      if (token !== micToken) return;
      var n = 3;
      els.hearSayBtn.classList.remove('is-wave');
      els.hearSayBtn.classList.add('is-count');
      els.sayCount.textContent = String(n);
      els.hearSayLabel.textContent = 'Your turn!';
      els.sayStatus.textContent = 'Your turn! Say "' + say + '" out loud. (No microphone is used — practice only.)';
      var tick = function () {
        if (token !== micToken) return;
        n--;
        if (n > 0) {
          els.sayCount.textContent = String(n);
          later(tick, 1000);
        } else {
          els.hearSayBtn.classList.remove('is-count');
          els.hearSayBtn.classList.add('is-wave');
          els.sayCount.textContent = '';
          els.hearSayLabel.textContent = 'Say it!';
          setHostSay('Say it loud and proud: ' + say + '! 🗣️');
          speakText(say + '!', { rate: 0.8 });
          later(function () {
            if (token !== micToken) return;
            finishHearSay(item);
          }, 1300);
        }
      };
      later(tick, 1000);
    }, 1900);
  }

  function finishHearSay(item) {
    state.sayRunning = false;
    els.hearSayBtn.classList.remove('is-count', 'is-wave');
    els.hearSayLabel.textContent = 'Say it again';
    els.sayStatus.classList.add('is-live');
    els.sayStatus.textContent = 'Practice done! Hear & Say used no microphone — your voice was not recorded, checked, or sent. Tap the button to practice again.';
    showSaySticker('👏 Practice star!');
    setHostSay('Great practice! Tap another word, or try the Sound Quiz! ⭐');
    if (!state.muted) {
      EggmongAudio.play('star');
      spawnSparklesAround(els.hearSayBtn, 6);
    }
    recordPractice();
    announce('Hear and Say practice finished. No microphone was used.');
  }

  /* ---------- Sound Quiz (Listen & Find engine, reused from v1) ---------- */

  function enterQuiz() {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    clearTimers();
    micToken++;
    stopSpeech();
    state.sayRunning = false;
    resetSayUI();
    resetMicUI();
    state.mode = 'quiz';
    state.selectedId = null;
    $all('.item-card').forEach(function (c) { c.classList.remove('is-selected'); });
    resetSpeakStage(topic);
    updateModeUI();
    startQuiz();
    setHostSay('Listen and find! Tap 🔊 to hear the sound or word, then tap the picture! 🎧');
    try { els.quizView.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }

  function enterListen() {
    var topic = currentTopic();
    clearTimers();
    micToken++;
    stopSpeech();
    state.sayRunning = false;
    state.quiz.active = false;
    resetMicUI();
    state.mode = 'listen';
    updateModeUI();
    if (topic && topic.status === 'live') setHostSay(topic.hostLine);
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (e) {}
  }

  function startQuiz() {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    state.quiz = { roundIndex: 0, stars: 0, locked: false, active: true };
    els.quizComplete.hidden = true;
    els.quizPlay.hidden = false;
    renderQuizRound();
  }

  function playQuizPrompt(round, opts) {
    if (!round) return;
    opts = opts || {};
    if (round.sfx) {
      EggmongAudio.init();
      var d = EggmongAudio.play(round.sfx);
      var delay = d > 0 ? Math.min(900, Math.max(420, d * 0.55)) : 0;
      later(function () {
        if (state.mode === 'quiz' && state.quiz.active && !state.quiz.locked) {
          speakText(round.prompt, { rate: 0.85 });
        }
      }, delay);
    } else {
      speakText(round.prompt, { rate: 0.85 });
    }
  }

  function renderQuizRound() {
    var topic = currentTopic();
    var quiz = topic.quiz;
    var q = state.quiz;
    var total = quiz.rounds.length;
    var round = quiz.rounds[q.roundIndex];
    q.locked = false;

    els.quizTitle.textContent = quiz.title;
    els.quizRoundLabel.textContent = 'Round ' + (q.roundIndex + 1) + ' of ' + total;
    els.quizStars.textContent = q.stars + ' / ' + total + ' ⭐';
    els.quizStars.setAttribute('aria-label', q.stars + ' of ' + total + ' stars');

    els.quizProgress.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var s = document.createElement('span');
      if (i < q.roundIndex) s.className = 'done';
      else if (i === q.roundIndex) s.className = 'now';
      els.quizProgress.appendChild(s);
    }

    els.quizPrompt.textContent = round.prompt;

    var opts = round.options.slice();
    for (var k = opts.length - 1; k > 0; k--) {
      var j = Math.floor(Math.random() * (k + 1));
      var tmp = opts[k]; opts[k] = opts[j]; opts[j] = tmp;
    }
    els.quizOptions.innerHTML = '';
    opts.forEach(function (id) {
      var item = topic.items.filter(function (it) { return it.id === id; })[0];
      if (!item) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      btn.dataset.option = id;
      btn.style.setProperty('--tile', item.tile);
      btn.setAttribute('aria-label', 'Picture option');
      btn.innerHTML = '<span class="opt-art"><img src="' + item.image + '" width="240" height="240" alt="" draggable="false"></span><span class="opt-name"></span>';
      btn.querySelector('.opt-name').textContent = item.word;
      btn.addEventListener('click', function () { onQuizOption(id, btn); });
      els.quizOptions.appendChild(btn);
    });

    var buddy = state.data.meta.characters[topic.buddy];
    els.quizBuddyImg.src = buddy.image;
    els.quizBuddyImg.alt = buddy.name;
    els.quizFeedback.className = 'quiz-feedback';
    els.quizFeedbackText.textContent = 'Tap 🔊 to listen, then find the picture!';

    clearTimers();
    later(function () {
      if (state.mode === 'quiz' && state.quiz.active && !state.quiz.locked) {
        playQuizPrompt(round);
      }
    }, 350);
  }

  function onQuizOption(optionId, btn) {
    var topic = currentTopic();
    var q = state.quiz;
    if (!topic || !q.active || q.locked) return;
    var round = topic.quiz.rounds[q.roundIndex];
    var total = topic.quiz.rounds.length;

    if (optionId === round.answer) {
      q.locked = true;
      q.stars++;
      stopSpeech();
      btn.classList.add('is-correct');
      Array.prototype.forEach.call(els.quizOptions.children, function (o) {
        if (o !== btn) o.classList.add('is-dim');
      });
      Array.prototype.forEach.call(els.quizProgress.children, function (bar, idx) {
        bar.className = idx <= q.roundIndex ? 'done' : '';
      });
      els.quizStars.textContent = q.stars + ' / ' + total + ' ⭐';
      els.quizStars.classList.remove('bump');
      void els.quizStars.offsetWidth;
      els.quizStars.classList.add('bump');

      var r = btn.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      spawnParticles(cx, cy, { count: 12, emoji: ['⭐', '✨', '🌟'], emojiSize: 22, dur: 900, minR: 55, maxR: 132 });
      spawnParticles(cx, cy, { count: 10, colors: [topic.color, '#FFC93C', '#4FD6C8', '#FF8FAB'], size: 9, minR: 50, maxR: 120, gravity: 30, dur: 820 });
      launchConfetti(26);

      EggmongAudio.init();
      EggmongAudio.play('correct');
      later(function () { if (state.mode === 'quiz') EggmongAudio.play('star'); }, 380);

      var praise = topic.quiz.praise[q.roundIndex] || 'Yes! Great job!';
      els.quizFeedback.className = 'quiz-feedback is-correct pop';
      els.quizFeedbackText.textContent = praise;
      speakText(praise, { rate: 0.9 });
      announce(praise);

      clearTimers();
      later(function () {
        if (state.mode !== 'quiz' || !state.quiz.active) return;
        if (q.roundIndex + 1 >= total) finishQuiz();
        else { q.roundIndex++; renderQuizRound(); }
      }, 1650);
    } else {
      btn.classList.add('is-wrong');
      EggmongAudio.init();
      EggmongAudio.play('wrong');
      els.quizFeedback.className = 'quiz-feedback is-wrong';
      els.quizFeedbackText.textContent = 'Almost! Listen again and try. You can do it!';
      speakText('Try again! Listen carefully.', { rate: 0.85 });
      later(function () {
        btn.classList.remove('is-wrong');
        if (state.mode === 'quiz' && !state.quiz.locked) els.quizFeedback.className = 'quiz-feedback';
      }, 700);
    }
  }

  function finishQuiz() {
    var topic = currentTopic();
    var q = state.quiz;
    var total = topic.quiz.rounds.length;
    q.active = false;
    q.locked = true;
    els.quizPlay.hidden = true;
    els.quizComplete.hidden = false;

    var buddy = state.data.meta.characters[topic.buddy];
    els.completeBuddyImg.src = buddy.image;
    els.completeBuddyImg.alt = buddy.name;
    els.completeTitle.textContent = topic.quiz.completeTitle;
    els.completeLine.textContent = topic.quiz.completeLine;
    els.completeStars.textContent = '⭐'.repeat(total);
    els.quizStars.textContent = total + ' / ' + total + ' ⭐';
    els.recommendHeading.textContent = topic.recommend.heading;
    els.recWorksheetLink.textContent = '🖨️ ' + topic.recommend.freeWorksheet.label;
    els.recWorksheetLink.href = topic.recommend.freeWorksheet.url;
    var wb = topic.recommend.workbook;
    if (wb) {
      els.recWorkbookLink.hidden = false;
      els.recWorkbookLink.textContent = '📚 ' + wb.label;
      els.recWorkbookLink.href = wb.url;
    } else {
      els.recWorkbookLink.hidden = true;
    }
    els.recGuardianNote.textContent = topic.recommend.guardianNote;

    recordQuizStars(topic.id, total);
    els.badgeEarned.textContent = '🏅 Badge earned: ' + badgeLabel('quiz-' + topic.id) + '!';
    els.badgeEarned.classList.remove('pop');
    void els.badgeEarned.offsetWidth;
    els.badgeEarned.classList.add('pop');

    launchConfetti(60);
    later(function () { launchConfetti(40); }, 380);
    EggmongAudio.init();
    EggmongAudio.play('complete');
    later(function () { EggmongAudio.play('badge'); }, 520);
    speakText('Hooray! ' + topic.quiz.completeLine, { rate: 0.86 });
    setHostSay('Hooray! You finished the ' + topic.name + ' Sound Quiz! ⭐');
    announce(topic.quiz.completeTitle);
    try { els.quizComplete.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
  }

  /* ---------- Parents Corner ---------- */

  function renderParentsLinks() {
    if (!state.data) return;
    var pc = state.data.meta.parentsCorner;
    if (!pc) return;
    els.pcLinks.innerHTML = '';
    (pc.verifiedLinks || []).forEach(function (link) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = '↗ ' + link.label;
      li.appendChild(a);
      els.pcLinks.appendChild(li);
    });
    els.pcGuardian.textContent = pc.guardianNote;
    els.aiSpeakingNotice.textContent = '';
    var strong = document.createElement('strong');
    strong.textContent = 'AI Speaking notice: ';
    els.aiSpeakingNotice.appendChild(strong);
    els.aiSpeakingNotice.appendChild(document.createTextNode(pc.aiNotice));
  }

  function renderDetectUI() {
    if (!els.onDeviceDetect) return;
    els.onDeviceDetect.textContent = 'On-device speech API check: ';
    var strong = document.createElement('strong');
    strong.textContent = speechApiPresent
      ? 'browser exposes a speech API (on-device support NOT verified)'
      : 'no speech API detected in this browser';
    els.onDeviceDetect.appendChild(strong);
    els.onDeviceDetect.appendChild(document.createTextNode(' — feature locked, never called.'));
  }

  function renderTopicParents(topic) {
    els.topicAiNotice.textContent = '';
    var strong = document.createElement('strong');
    strong.textContent = 'AI Speaking notice: ';
    els.topicAiNotice.appendChild(strong);
    els.topicAiNotice.appendChild(document.createTextNode(state.data.meta.parentsCorner.aiNotice));

    els.topicWorkbook.textContent = '';
    var wb = topic.recommend && topic.recommend.workbook;
    if (wb) {
      els.topicWorkbook.appendChild(document.createTextNode('📚 Related workbook: '));
      var a = document.createElement('a');
      a.href = wb.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = wb.label;
      els.topicWorkbook.appendChild(a);
    }
    els.topicGuardian.textContent = topic.recommend ? topic.recommend.guardianNote : '';
  }

  /* ---------- events ---------- */

  function bindEvents() {
    els.muteBtn.addEventListener('click', function () {
      state.muted = !state.muted;
      EggmongAudio.init();
      EggmongAudio.setMuted(state.muted);
      if (state.muted) {
        stopSpeech();
        if (state.mode === 'say') { micToken++; clearTimers(); resetSayUI(); state.sayRunning = false; }
        if (state.mode === 'listen') { micToken++; clearTimers(); resetMicUI(); }
      } else {
        EggmongAudio.play('tap');
      }
      updateAudioUI();
      storeSet(STORE.muted, state.muted ? '1' : '0');
      announce(state.muted ? 'Sound muted' : 'Sound on');
    });

    els.volumeSlider.addEventListener('input', function () {
      var v = Math.max(0, Math.min(100, Number(els.volumeSlider.value))) / 100;
      state.volume = v;
      EggmongAudio.init();
      EggmongAudio.setVolume(v);
      els.volPct.textContent = Math.round(v * 100) + '%';
      els.volumeSlider.setAttribute('aria-valuetext', Math.round(v * 100) + ' percent');
      storeSet(STORE.volume, String(v));
    });

    els.homeBtn.addEventListener('click', function () {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      goHome();
    });

    els.gateBackBtn.addEventListener('click', function () {
      hideGate();
      announce('Back to topics');
    });

    els.modeListen.addEventListener('click', function () {
      if (state.mode !== 'listen') { EggmongAudio.init(); EggmongAudio.play('tap'); enterListen(); }
    });
    els.modeSay.addEventListener('click', function () {
      if (state.mode !== 'say') { EggmongAudio.init(); EggmongAudio.play('tap'); enterSay(null, false); }
    });
    els.modeQuiz.addEventListener('click', function () {
      if (state.mode !== 'quiz') { EggmongAudio.init(); EggmongAudio.play('tap'); enterQuiz(); }
    });

    els.stageHearSayBtn.addEventListener('click', function () {
      var topic = currentTopic();
      if (!topic || topic.status !== 'live') return;
      if (!selectedItem()) {
        EggmongAudio.init();
        EggmongAudio.play('tap');
        setHostSay('Tap a picture first, then tap Hear & Say to practice it with me! 👆');
        announce('Tap a picture first.');
        return;
      }
      EggmongAudio.init();
      EggmongAudio.play('tap');
      enterSay(state.selectedId, true);
    });

    els.hearSayBtn.addEventListener('click', function () {
      if (state.sayRunning) return;
      EggmongAudio.init();
      EggmongAudio.play('tap');
      runHearSay();
    });

    els.replayBtn.addEventListener('click', function () {
      var item = selectedItem();
      if (!item) return;
      EggmongAudio.init();
      clearTimers();
      micToken++;
      resetMicUI();
      stopSpeech();
      var dur = EggmongAudio.play(item.sound);
      var delay = dur > 0 ? Math.min(520, Math.max(220, dur * 0.4)) : 0;
      later(function () {
        if (state.selectedId === item.id && state.mode === 'listen') {
          speakText(item.lines[state.age], { rate: currentAgeObj().rate });
        }
      }, delay);
      setHostSay(item.sfxLabel + ' ' + item.word + '!');
      announce(item.lines[state.age]);
    });

    els.quizReplayBtn.addEventListener('click', function () {
      var topic = currentTopic();
      if (!topic || state.mode !== 'quiz' || !state.quiz.active) return;
      var round = topic.quiz.rounds[state.quiz.roundIndex];
      if (!round) return;
      EggmongAudio.init();
      els.quizReplayBtn.classList.remove('is-ringing');
      void els.quizReplayBtn.offsetWidth;
      els.quizReplayBtn.classList.add('is-ringing');
      later(function () { els.quizReplayBtn.classList.remove('is-ringing'); }, 900);
      playQuizPrompt(round, { manual: true });
    });

    els.quizAgainBtn.addEventListener('click', function () {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      startQuiz();
    });
    els.quizExploreBtn.addEventListener('click', function () {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      enterListen();
    });
    els.quizHomeBtn.addEventListener('click', function () {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      goHome();
    });

    // First user gesture unlocks the Web Audio context
    var unlock = function () { EggmongAudio.init(); };
    document.addEventListener('pointerdown', unlock, { once: true, passive: true });
    document.addEventListener('keydown', unlock, { once: true });

    // Stop speech/output when the page is hidden
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopSpeech();
        micToken++;
        clearTimers();
        state.sayRunning = false;
      }
    });
  }

  function showLoadError(err) {
    try { console.warn('Talk & Sound: data load failed', err); } catch (e) {}
    els.hostSayLauncher.textContent = 'Oh no! The pictures didn\'t load. Please refresh the page.';
    els.topicGrid.innerHTML = '';
  }

  /* ---------- boot ---------- */

  function boot() {
    speechApiPresent = detectSpeechApi();
    bindEvents();
    fetch(DATA_URL, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        state.data = data;
        applySettingsDefaults();
        EggmongAudio.setVolume(state.volume);
        EggmongAudio.setMuted(state.muted);
        updateAudioUI();
        loadProgress();
        updateProgressPill();
        renderTopics();
        renderAgePills();
        updateAgeUI();
        renderParentsLinks();
        renderDetectUI();
        if (!speechSupported && els.voiceNote) els.voiceNote.hidden = false;
        announce('Talk and Sound ready. Pick a topic.');
      })
      .catch(showLoadError);
  }

  /* ---------- debug hooks (used by QA scripts, no personal data) ---------- */

  window.EggmongTalk = {
    version: '2.0.0-internal',
    getState: function () {
      var topic = currentTopic();
      return {
        view: state.view,
        topicId: state.topicId,
        mode: state.mode,
        age: state.age,
        selectedId: state.selectedId,
        muted: state.muted,
        volume: state.volume,
        sayRunning: state.sayRunning,
        sayLabel: els.hearSayLabel ? els.hearSayLabel.textContent : '',
        sayCount: els.sayCount ? els.sayCount.textContent : '',
        quiz: {
          roundIndex: state.quiz.roundIndex,
          stars: state.quiz.stars,
          locked: state.quiz.locked,
          active: state.quiz.active,
          total: (topic && topic.quiz) ? topic.quiz.rounds.length : 0
        },
        dataLoaded: !!state.data,
        topicCount: state.data ? state.data.topics.length : 0
      };
    },
    getSpeech: function () {
      return { supported: speechSupported, lastSpoken: lastSpoken, speechCount: speechCount, muted: state.muted, voices: synthVoices.length };
    },
    getRecognition: function () {
      return { disabled: true, policyEnabled: false, apiDetected: speechApiPresent, calls: 0, mode: 'touch_tts_only' };
    },
    getProgress: function () { return JSON.parse(JSON.stringify(progress)); },
    getTopic: function () { return currentTopic(); },
    getTopicsSummary: function () {
      if (!state.data) return [];
      return state.data.topics.slice().sort(function (a, b) { return a.order - b.order; }).map(function (t) {
        return { id: t.id, name: t.name, status: t.status, items: t.items ? t.items.length : 0, gate: t.gate ? t.gate.code : null };
      });
    },
    getAudio: function () { return EggmongAudio.debug(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
