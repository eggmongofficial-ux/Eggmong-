/* ============================================================
   EGGMONG TALK & SOUND — app.js (private MVP prototype)
   Static only. No accounts, no ads, no voice uploads.
   - Tap pictures: Web Speech API words + synthesized Web Audio SFX
   - Speak & Repeat: Listen & Repeat fallback (mic OFF) in this
     prototype. Real SpeechRecognition code exists behind a hard
     lock (CONSENT_APPROVED = false) until guardian consent and a
     privacy review are complete. Success is never faked.
   - Listen & Find quiz: 1 set for Fruits, 1 set for Vehicles
   ============================================================ */
(function () {
  'use strict';

  var DATA_URL = './data/topics.json';
  var CONSENT_APPROVED = false; // HARD LOCK — do not enable without guardian consent + privacy review
  var STORE = { age: 'eggmong_ts_age', volume: 'eggmong_ts_volume', muted: 'eggmong_ts_muted' };
  var AGE_IDS = ['baby', 'kids', 'junior', 'explorer'];
  var GRID_TITLES = { fruits: 'Tap a fruit!', vehicles: 'Tap a vehicle!' };

  function $(id) { return document.getElementById(id); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  var els = {
    app: $('app'),
    topicTabs: $('topicTabs'),
    hostSay: $('hostSay'),
    controlsRow: $('controlsRow'),
    ageRow: $('ageRow'),
    ageHint: $('ageHint'),
    modeExplore: $('modeExplore'),
    modeQuiz: $('modeQuiz'),
    comingSoon: $('comingSoon'),
    soonEmoji: $('soonEmoji'),
    soonName: $('soonName'),
    soonKicker: $('soonKicker'),
    soonSummary: $('soonSummary'),
    soonChips: $('soonChips'),
    soonBackBtn: $('soonBackBtn'),
    exploreView: $('exploreView'),
    speakStage: $('speakStage'),
    stageArt: $('stageArt'),
    stageEmoji: $('stageEmoji'),
    selectedImg: $('selectedImg'),
    selectedWord: $('selectedWord'),
    selectedSfx: $('selectedSfx'),
    selectedLine: $('selectedLine'),
    replayBtn: $('replayBtn'),
    voiceNote: $('voiceNote'),
    micBtn: $('micBtn'),
    micCount: $('micCount'),
    micLabel: $('micLabel'),
    micSticker: $('micSticker'),
    micStatus: $('micStatus'),
    itemGrid: $('itemGrid'),
    gridTitle: $('gridTitle'),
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
    recommendHeading: $('recommendHeading'),
    recWorksheetLink: $('recWorksheetLink'),
    recGuardianNote: $('recGuardianNote'),
    quizAgainBtn: $('quizAgainBtn'),
    quizExploreBtn: $('quizExploreBtn'),
    muteBtn: $('muteBtn'),
    volumeSlider: $('volumeSlider'),
    volPct: $('volPct'),
    fxLayer: $('fxLayer'),
    confettiLayer: $('confettiLayer'),
    srStatus: $('srStatus')
  };

  var state = {
    data: null,
    topicId: null,
    age: 'kids',
    mode: 'explore',
    selectedId: null,
    muted: false,
    volume: 0.7,
    quiz: { roundIndex: 0, stars: 0, locked: false, active: false }
  };

  var timers = new Set();
  var micToken = 0;
  var lastMicMode = 'none';
  var lastSpoken = '';
  var speechCount = 0;

  var speechSupported = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  var synthVoices = [];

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
    if (!state.data) return null;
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

  /* ---------- tabs, age pills, host bubble ---------- */

  function renderTabs() {
    els.topicTabs.innerHTML = '';
    var topics = state.data.topics.slice().sort(function (a, b) { return a.order - b.order; });
    topics.forEach(function (topic) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab' + (topic.status === 'coming-soon' ? ' is-soon' : '');
      btn.id = 'tab-' + topic.id;
      btn.dataset.topic = topic.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', 'false');
      btn.setAttribute('aria-controls', topic.status === 'live' ? 'exploreView' : 'comingSoon');
      btn.innerHTML = '<span class="tab-emoji" aria-hidden="true">' + topic.emoji + '</span><span class="tab-name"></span>' +
        (topic.status === 'coming-soon' ? '<span class="soon-mini">Soon</span>' : '');
      btn.querySelector('.tab-name').textContent = topic.name;
      btn.addEventListener('click', function () { switchTopic(topic.id); });
      els.topicTabs.appendChild(btn);
    });
  }

  function updateTabsUI() {
    $all('.tab').forEach(function (tab) {
      var active = tab.dataset.topic === state.topicId;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
  }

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
    if (item && state.mode === 'explore') {
      els.selectedLine.textContent = item.lines[age];
    }
    if (fromClick) {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      setHostSay('Age level: ' + level.label + ' ' + level.range + ' · ' + level.hint + '!');
    }
    announce('Age level ' + level.label + ' ' + level.range);
  }

  function setHostSay(text) {
    els.hostSay.textContent = text;
    els.hostSay.classList.remove('pop');
    void els.hostSay.offsetWidth;
    els.hostSay.classList.add('pop');
  }

  /* ---------- topic switching ---------- */

  function switchTopic(id, opts) {
    opts = opts || {};
    if (!state.data) return;
    var topic = state.data.topics.filter(function (t) { return t.id === id; })[0];
    if (!topic) return;

    clearTimers();
    micToken++;
    stopSpeech();
    state.topicId = id;
    state.selectedId = null;
    state.mode = 'explore';
    state.quiz = { roundIndex: 0, stars: 0, locked: false, active: false };

    document.documentElement.style.setProperty('--topic', topic.color);
    document.documentElement.style.setProperty('--topic-soft', topic.soft);
    document.documentElement.style.setProperty('--topic-deep', darken(topic.color, -0.22));

    updateTabsUI();

    if (topic.status === 'live') {
      els.comingSoon.hidden = true;
      els.quizView.hidden = true;
      els.exploreView.hidden = false;
      els.controlsRow.hidden = false;
      els.gridTitle.textContent = GRID_TITLES[topic.id] || 'Tap a picture!';
      renderItems(topic);
      resetSpeakStage(topic);
      updateModeButtons();
      setHostSay(topic.hostLine);
    } else {
      els.exploreView.hidden = true;
      els.quizView.hidden = true;
      els.controlsRow.hidden = true;
      els.comingSoon.hidden = false;
      els.soonEmoji.textContent = topic.emoji;
      els.soonName.textContent = topic.name;
      els.soonKicker.textContent = topic.kicker;
      els.soonSummary.textContent = topic.summary;
      els.soonChips.innerHTML = '';
      (topic.plannedItems || []).forEach(function (name) {
        var chip = document.createElement('span');
        chip.className = 'soon-chip';
        chip.textContent = name;
        els.soonChips.appendChild(chip);
      });
      setHostSay(topic.name + ' is coming soon! Fruits and Vehicles are open right now. Pick one!');
    }

    if (!opts.initial) {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }
    announce(topic.name + (topic.status === 'live' ? ' selected' : ' — coming soon'));
  }

  function updateModeButtons() {
    var explore = state.mode === 'explore';
    els.controlsRow.classList.toggle('is-quiz', !explore);
    els.modeExplore.classList.toggle('is-active', explore);
    els.modeExplore.setAttribute('aria-pressed', String(explore));
    els.modeQuiz.classList.toggle('is-active', !explore);
    els.modeQuiz.setAttribute('aria-pressed', String(!explore));
  }

  /* ---------- explore: items & speak stage ---------- */

  function renderItems(topic) {
    els.itemGrid.innerHTML = '';
    topic.items.forEach(function (item) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'item-card';
      btn.dataset.item = item.id;
      btn.style.setProperty('--tile', item.tile);
      btn.setAttribute('aria-label', item.word + '. Tap to hear it.');
      btn.innerHTML =
        '<span class="fx-siren" aria-hidden="true"><i class="r"></i><i class="b"></i></span>' +
        '<span class="item-art"><img src="' + item.image + '" width="240" height="240" alt="" draggable="false"></span>' +
        '<span class="item-name"></span>' +
        '<span class="item-sfx"></span>';
      btn.querySelector('.item-name').textContent = item.word;
      btn.querySelector('.item-sfx').textContent = '🔊 ' + item.sfxLabel;
      btn.addEventListener('click', function () { onItemTap(item.id); });
      els.itemGrid.appendChild(btn);
    });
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
    resetMicUI();
    state.selectedId = id;

    $all('.item-card').forEach(function (c) {
      c.classList.toggle('is-selected', c.dataset.item === id);
    });

    // stage
    els.stageEmoji.hidden = true;
    els.selectedImg.hidden = false;
    els.selectedImg.src = item.image;
    els.selectedImg.alt = item.word;
    els.selectedImg.classList.remove('is-bounce');
    void els.selectedImg.offsetWidth;
    els.selectedImg.classList.add('is-bounce');
    els.speakStage.style.setProperty('--stage-tile', item.tile);
    els.speakStage.style.setProperty('--stage-accent', item.accent);
    els.selectedWord.textContent = item.word;
    els.selectedWord.classList.remove('pop');
    void els.selectedWord.offsetWidth;
    els.selectedWord.classList.add('pop');
    els.selectedLine.textContent = item.lines[state.age];
    els.selectedSfx.textContent = '🔊 ' + item.sfxLabel;
    els.selectedSfx.classList.remove('is-ring');
    void els.selectedSfx.offsetWidth;
    els.selectedSfx.classList.add('is-ring');
    els.replayBtn.disabled = false;
    els.speakStage.classList.remove('is-pop');
    void els.speakStage.offsetWidth;
    els.speakStage.classList.add('is-pop');

    // card bounce + effects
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

    setHostSay(item.sfxLabel + ' ' + item.word + '! Tap the big mic to say it with me! 🎤');

    // sound effect first, then the English line
    EggmongAudio.init();
    var dur = EggmongAudio.play(item.sound);
    var delay = dur > 0 ? Math.min(650, Math.max(280, dur * 0.45)) : 0;
    later(function () {
      if (state.selectedId === id && state.mode === 'explore') {
        speakText(item.lines[state.age], { rate: currentAgeObj().rate });
      }
    }, delay);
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
      default:
        spawnSparkles(cx, cy, 7);
    }
  }

  /* ---------- Speak & Repeat (mic) ---------- */

  function hideSticker() {
    els.micSticker.classList.remove('is-show');
    els.micSticker.hidden = true;
  }
  function showSticker(text) {
    els.micSticker.textContent = text;
    els.micSticker.hidden = false;
    window.requestAnimationFrame(function () { els.micSticker.classList.add('is-show'); });
  }

  function resetMicUI() {
    els.micBtn.classList.remove('is-wave', 'is-count', 'is-live');
    els.micCount.textContent = '';
    els.micLabel.textContent = 'Speak & Repeat';
    els.micStatus.classList.remove('is-live');
    els.micStatus.textContent = 'Listen & Repeat mode · microphone OFF — no voice is recorded, checked, or sent.';
    hideSticker();
  }

  function handleMic() {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    var item = selectedItem();
    if (!item) {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      setHostSay('Tap a picture first, then tap the big mic to say it with me! 👆');
      announce('Tap a picture first.');
      return;
    }
    EggmongAudio.init();
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var recognitionAvailable = !!SR;
    var policyOpen = !!(state.data.meta.voiceRecognitionEnabled && CONSENT_APPROVED);
    if (policyOpen && recognitionAvailable) {
      lastMicMode = 'recognition';
      startRealRecognition(item, SR);
    } else {
      lastMicMode = 'listen-repeat';
      runListenRepeat(item, recognitionAvailable ? 'locked' : 'unsupported');
    }
  }

  // Listen & Repeat: never touches the microphone. Never claims success.
  function runListenRepeat(item, reason) {
    micToken++;
    var token = micToken;
    clearTimers();
    stopSpeech();
    hideSticker();
    els.micBtn.classList.remove('is-count');
    els.micBtn.classList.add('is-wave', 'is-live');
    els.micLabel.textContent = 'Listen & Repeat';
    els.micStatus.classList.add('is-live');
    els.micStatus.textContent = reason === 'unsupported'
      ? 'Listen & Repeat mode · microphone is not supported in this browser. Listen and say it out loud!'
      : 'Listen & Repeat mode · microphone OFF — no voice is recorded, checked, or sent.';

    setHostSay('Listen carefully… ' + item.word + '! 👂');
    speakText('Listen... ' + item.word + '. ' + item.word + '.', { rate: 0.72 });
    announce('Listen and repeat: ' + item.word);

    later(function () {
      if (token !== micToken) return;
      var n = 3;
      els.micBtn.classList.remove('is-wave');
      els.micBtn.classList.add('is-count');
      els.micCount.textContent = String(n);
      els.micLabel.textContent = 'Your turn!';
      els.micStatus.textContent = 'Your turn! Say "' + item.word + '" out loud. (No microphone is used — practice only.)';
      var tick = function () {
        if (token !== micToken) return;
        n--;
        if (n > 0) {
          els.micCount.textContent = String(n);
          later(tick, 700);
        } else {
          els.micBtn.classList.remove('is-count');
          els.micBtn.classList.add('is-wave');
          els.micCount.textContent = '';
          els.micLabel.textContent = 'Say it!';
          setHostSay('Say it loud and proud: ' + item.word + '! 🗣️');
          speakText(item.word + '!', { rate: 0.8 });
          later(function () {
            if (token !== micToken) return;
            finishListenRepeat(item);
          }, 1300);
        }
      };
      later(tick, 700);
    }, 1900);
  }

  function finishListenRepeat(item) {
    els.micBtn.classList.remove('is-count', 'is-wave');
    els.micLabel.textContent = 'Say it again';
    els.micStatus.classList.add('is-live');
    els.micStatus.textContent = 'Practice done! Listen & Repeat used no microphone — your voice was not recorded, checked, or sent. Tap the mic to practice again.';
    showSticker('👏 Practice star!');
    setHostSay('Great practice! Tap another picture, or try the Listen & Find quiz! ⭐');
    if (!state.muted) {
      EggmongAudio.play('star');
      spawnSparklesAround(els.micBtn, 6);
    }
    announce('Listen and repeat practice finished. No microphone was used.');
  }

  // Real recognition — only reachable after guardian consent + privacy review.
  // Kept behind CONSENT_APPROVED = false in this prototype. Never fakes success.
  function startRealRecognition(item, SR) {
    micToken++;
    var token = micToken;
    clearTimers();
    stopSpeech();
    hideSticker();
    var rec;
    try { rec = new SR(); } catch (e) {
      els.micStatus.textContent = 'Speech recognition could not start. Listen & Repeat is still available.';
      return;
    }
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.continuous = false;

    els.micBtn.classList.add('is-wave', 'is-live');
    els.micLabel.textContent = 'Listening…';
    els.micStatus.classList.add('is-live');
    els.micStatus.textContent = 'Listening… say "' + item.word + '"';
    var done = false;

    rec.onresult = function (ev) {
      if (token !== micToken) return;
      done = true;
      var alts = [];
      try {
        var res = ev.results[ev.results.length - 1];
        for (var i = 0; i < res.length; i++) alts.push(res[i].transcript);
      } catch (e) {}
      var matched = alts.some(function (t) { return matchTarget(t, item.word); });
      els.micBtn.classList.remove('is-wave', 'is-live');
      if (matched) {
        els.micLabel.textContent = 'You said it!';
        els.micStatus.textContent = 'You said "' + item.word + '"! 🎉';
        showSticker('⭐ You said it!');
        EggmongAudio.play('correct');
        spawnSparklesAround(els.micBtn, 8);
        launchConfetti(24);
        setHostSay('You said ' + item.word + '! Great job! ⭐');
        announce('You said ' + item.word + '. Great job!');
      } else {
        els.micLabel.textContent = 'Try again';
        els.micStatus.textContent = 'I heard "' + (alts[0] || 'something') + '". Let\'s try "' + item.word + '" again!';
        EggmongAudio.play('wrong');
        setHostSay('Almost! Listen and try again: ' + item.word + ' 🎤');
        announce('Try again.');
      }
    };
    rec.onerror = function (ev) {
      if (token !== micToken) return;
      done = true;
      els.micBtn.classList.remove('is-wave', 'is-live');
      els.micLabel.textContent = 'Try again';
      var code = ev && ev.error ? ev.error : '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        els.micStatus.textContent = 'Microphone permission was blocked. Listen & Repeat is still available.';
      } else if (code === 'no-speech') {
        els.micStatus.textContent = 'I didn\'t hear anything. Tap the mic and try again.';
      } else if (code === 'network') {
        els.micStatus.textContent = 'Speech recognition needs internet in this browser. Listen & Repeat is still available.';
      } else {
        els.micStatus.textContent = 'Speech recognition stopped (' + (code || 'error') + '). Tap the mic to try again.';
      }
    };
    rec.onend = function () {
      if (token !== micToken || done) return;
      els.micBtn.classList.remove('is-wave', 'is-live');
      els.micLabel.textContent = 'Try again';
      els.micStatus.textContent = 'I didn\'t hear you. Tap the mic and try again!';
    };
    try { rec.start(); } catch (e) {
      els.micBtn.classList.remove('is-wave', 'is-live');
      els.micStatus.textContent = 'Speech recognition could not start. Listen & Repeat is still available.';
    }
  }

  function normalizeWords(s) {
    return String(s || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
  }
  function matchTarget(transcript, target) {
    var t = normalizeWords(target);
    var h = normalizeWords(transcript);
    if (!t.length || !h.length) return false;
    var joinedT = t.join(' ');
    var joinedH = h.join(' ');
    if (joinedH.indexOf(joinedT) >= 0) return true;
    var variants = t.map(function (w) { return w.charAt(w.length - 1) === 's' ? w.slice(0, -1) : w + 's'; });
    if (joinedH.indexOf(variants.join(' ')) >= 0) return true;
    if (t.length === 1) {
      return h.some(function (w) { return w === t[0] || variants.indexOf(w) >= 0; });
    }
    return false;
  }

  /* ---------- Listen & Find quiz ---------- */

  function enterQuiz() {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    clearTimers();
    micToken++;
    stopSpeech();
    resetMicUI();
    state.mode = 'quiz';
    state.selectedId = null;
    $all('.item-card').forEach(function (c) { c.classList.remove('is-selected'); });
    resetSpeakStage(topic);
    els.exploreView.hidden = true;
    els.comingSoon.hidden = true;
    els.quizView.hidden = false;
    updateModeButtons();
    startQuiz();
    setHostSay('Listen and find! Tap 🔊 to hear the word, then tap the picture! 🎧');
    try { els.quizView.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }

  function enterExplore() {
    var topic = currentTopic();
    clearTimers();
    micToken++;
    stopSpeech();
    resetMicUI();
    state.mode = 'explore';
    state.quiz.active = false;
    els.quizView.hidden = true;
    els.comingSoon.hidden = true;
    els.exploreView.hidden = false;
    updateModeButtons();
    if (topic && topic.status === 'live') setHostSay(topic.hostLine);
    try { els.exploreView.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  }

  function startQuiz() {
    var topic = currentTopic();
    if (!topic || topic.status !== 'live') return;
    state.quiz = { roundIndex: 0, stars: 0, locked: false, active: true };
    els.quizComplete.hidden = true;
    els.quizPlay.hidden = false;
    renderQuizRound();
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
        speakText(round.prompt, { rate: 0.85 });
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
    els.recGuardianNote.textContent = topic.recommend.guardianNote;

    launchConfetti(60);
    later(function () { launchConfetti(40); }, 380);
    EggmongAudio.init();
    EggmongAudio.play('complete');
    speakText('Hooray! ' + topic.quiz.completeLine, { rate: 0.86 });
    setHostSay('Hooray! You found every ' + topic.name.toLowerCase() + '! ⭐');
    announce(topic.quiz.completeTitle);
    try { els.quizComplete.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
  }

  /* ---------- events ---------- */

  function bindEvents() {
    els.muteBtn.addEventListener('click', function () {
      state.muted = !state.muted;
      EggmongAudio.init();
      EggmongAudio.setMuted(state.muted);
      if (state.muted) {
        stopSpeech();
        if (state.mode === 'explore') { micToken++; clearTimers(); resetMicUI(); }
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

    els.modeExplore.addEventListener('click', function () { if (state.mode !== 'explore') enterExplore(); });
    els.modeQuiz.addEventListener('click', function () { if (state.mode !== 'quiz') enterQuiz(); });
    els.soonBackBtn.addEventListener('click', function () { switchTopic('fruits'); });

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
        if (state.selectedId === item.id && state.mode === 'explore') {
          speakText(item.lines[state.age], { rate: currentAgeObj().rate });
        }
      }, delay);
      setHostSay(item.sfxLabel + ' ' + item.word + '!');
      announce(item.lines[state.age]);
    });

    els.micBtn.addEventListener('click', handleMic);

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
      speakText(round.prompt, { rate: 0.85 });
    });

    els.quizAgainBtn.addEventListener('click', function () {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      startQuiz();
    });
    els.quizExploreBtn.addEventListener('click', function () {
      EggmongAudio.init();
      EggmongAudio.play('tap');
      enterExplore();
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
        if (state.mode === 'explore') clearTimers();
      }
    });
  }

  function showLoadError(err) {
    try { console.warn('Talk & Sound: data load failed', err); } catch (e) {}
    els.hostSay.textContent = 'Oh no! The pictures didn\'t load. Please refresh the page.';
    els.exploreView.hidden = true;
  }

  /* ---------- boot ---------- */

  function boot() {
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
        renderTabs();
        renderAgePills();
        updateAgeUI();
        if (!speechSupported && els.voiceNote) els.voiceNote.hidden = false;
        switchTopic('fruits', { initial: true });
      })
      .catch(showLoadError);
  }

  /* ---------- debug hooks (used by QA scripts, no personal data) ---------- */

  window.EggmongTalk = {
    version: '1.0.0-mvp',
    getState: function () {
      return {
        topicId: state.topicId,
        age: state.age,
        mode: state.mode,
        selectedId: state.selectedId,
        muted: state.muted,
        volume: state.volume,
        quiz: { roundIndex: state.quiz.roundIndex, stars: state.quiz.stars, locked: state.quiz.locked, active: state.quiz.active, total: (currentTopic() && currentTopic().quiz) ? currentTopic().quiz.rounds.length : 0 },
        dataLoaded: !!state.data
      };
    },
    getSpeech: function () {
      return { supported: speechSupported, lastSpoken: lastSpoken, speechCount: speechCount, muted: state.muted, voices: synthVoices.length };
    },
    getRecognition: function () {
      return {
        locked: true,
        consentApproved: CONSENT_APPROVED,
        policyEnabled: !!(state.data && state.data.meta.voiceRecognitionEnabled),
        available: !!(window.SpeechRecognition || window.webkitSpeechRecognition),
        lastMode: lastMicMode
      };
    },
    matchTarget: matchTarget,
    normalizeWords: normalizeWords,
    getTopic: function () { return currentTopic(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
