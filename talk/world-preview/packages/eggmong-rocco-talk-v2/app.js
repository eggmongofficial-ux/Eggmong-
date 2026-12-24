/* ============================================================
   EGGMONG Rocco Talk v2 — 10-topic English conversation playground
   Static only. Rule-based scripted replies (no model, no API).
   Voice out: browser speechSynthesis only.
   No microphone access, no speech recognition, no generative AI,
   no analytics, no uploads. Progress -> localStorage (1 key).
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'eggmong_rocco_talk_v2';
  var RATE_NORMAL = 0.95;
  var RATE_SLOW = 0.62;
  var AGES = ['baby', 'kids', 'junior', 'explorer'];
  var AGE_NOTES = {
    baby: 'BABY 2–3 · 2 picture choices per step, short words and sounds, 2–4 steps.',
    kids: 'KIDS 4–5 · 3 picture choices per step, short sentences, 4 steps.',
    junior: 'JUNIOR 6–7 · 3 picture choices per step, questions and answers, 4 steps.',
    explorer: 'EXPLORER 8–11 · 3 picture choices per step, full sentences and plans, 4 steps.'
  };

  var data = null;
  var topicsById = {};
  var scenariosById = {};
  var store = null;

  var state = {
    view: 'hub',
    age: 'kids',
    topicId: null,
    scenario: null,
    stepId: null,
    selectedId: null,
    replyShown: false,
    saidDone: false,
    stepIndex: 0,
    visited: [],
    countdownTimer: null
  };

  var debug = { speakCount: 0, lastSpoken: '', lastRate: 0, spokenLog: [] };
  var eventLog = [];

  function emit(type, payload) {
    var ev = { type: type, at: new Date().toISOString() };
    if (payload) { Object.keys(payload).forEach(function (k) { ev[k] = payload[k]; }); }
    eventLog.push(ev);
    if (eventLog.length > 120) eventLog.shift();
    try { document.dispatchEvent(new window.CustomEvent('rocco:event', { detail: ev })); } catch (e) {}
  }

  // ---------------------------------------------------------- DOM helpers
  function $(id) { return document.getElementById(id); }
  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }
  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }
  function show(node) { if (node) node.hidden = false; }
  function hide(node) { if (node) node.hidden = true; }

  // ---------------------------------------------------------- storage
  function defaultStore() {
    return { schemaVersion: '1.0', age: 'kids', rate: 'normal', progress: {}, sessions: [] };
  }
  function normalizeStore(s) {
    if (!s || typeof s !== 'object') return defaultStore();
    s.schemaVersion = '1.0';
    if (!s.progress || typeof s.progress !== 'object') s.progress = {};
    if (!Array.isArray(s.sessions)) s.sessions = [];
    if (AGES.indexOf(s.age) === -1) s.age = 'kids';
    if (s.rate !== 'slow') s.rate = 'normal';
    return s;
  }
  function loadStore() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeStore(JSON.parse(raw));
    } catch (e) {}
    return defaultStore();
  }
  function saveStore() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  // ---------------------------------------------------------- voice out (TTS only)
  function utter(text, rate) {
    debug.speakCount += 1;
    debug.lastSpoken = text;
    debug.lastRate = rate;
    debug.spokenLog.push({ text: text, rate: rate, at: Date.now() });
    if (debug.spokenLog.length > 80) debug.spokenLog.shift();
    try {
      if (typeof window.speechSynthesis === 'undefined' || typeof window.SpeechSynthesisUtterance === 'undefined') return false;
      var u = new window.SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = rate;
      u.pitch = 1.05;
      u.volume = 1;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function currentRate() { return state.rate === 'slow' ? RATE_SLOW : RATE_NORMAL; }
  function speak(text) {
    if (!text) return;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    utter(text, currentRate());
  }
  function speakSeq(list) {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    list.forEach(function (t) { if (t) utter(t, currentRate()); });
  }

  // ---------------------------------------------------------- data
  function loadData() {
    return fetch('./data/rocco_scenarios.json')
      .then(function (r) { if (!r.ok) throw new Error('data HTTP ' + r.status); return r.json(); })
      .then(function (json) {
        data = json;
        data.meta.topics.forEach(function (t) { topicsById[t.id] = t; });
        data.scenarios.forEach(function (s) { scenariosById[s.id] = s; });
      });
  }
  function topicOf(scenario) { return topicsById[scenario.topicId]; }
  function ageMeta(ageId) {
    return data.meta.ageLevels.filter(function (a) { return a.id === ageId; })[0];
  }
  function ageLabel(ageId) { var a = ageMeta(ageId); return a.label + ' ' + a.range; }
  function progressOf(scenarioId) { return store.progress[scenarioId] || null; }

  // ---------------------------------------------------------- views
  function setView(view) {
    state.view = view;
    hide($('hubView')); hide($('playView')); hide($('summaryView'));
    if (view === 'hub') show($('hubView'));
    if (view === 'play') show($('playView'));
    if (view === 'summary') show($('summaryView'));
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
  }

  // ---------------------------------------------------------- hub
  function renderAgeRow(container, onPick) {
    clear(container);
    data.meta.ageLevels.forEach(function (a) {
      var b = el('button', 'age-btn');
      b.type = 'button';
      b.setAttribute('data-age', a.id);
      b.setAttribute('aria-pressed', state.age === a.id ? 'true' : 'false');
      b.setAttribute('aria-label', a.label + ' ' + a.range + ' years old');
      b.appendChild(el('span', 'age-label', a.label));
      b.appendChild(el('span', 'age-range', a.range));
      b.addEventListener('click', function () { onPick(a.id); });
      container.appendChild(b);
    });
  }

  function renderHub() {
    setView('hub');
    state.scenario = null; state.stepId = null; state.selectedId = null; state.replyShown = false; state.saidDone = false;
    clearCountdown();

    var am = ageMeta(state.age);

    renderAgeRow($('ageRow'), function (age) { setAge(age); });
    $('agePicked').textContent = am.label + ' ' + am.range;
    $('ageNote').textContent = AGE_NOTES[state.age] || '';

    var grid = $('topicGrid');
    clear(grid);
    var doneCount = 0;
    data.meta.topics.forEach(function (t) {
      var sc = scenariosById[t.id + '-' + state.age];
      var p = progressOf(sc.id);
      if (p && p.completed) doneCount += 1;

      var card = el('button', 'topic-card');
      card.type = 'button';
      card.setAttribute('data-topic', t.id);
      card.setAttribute('data-scenario', sc.id);
      card.setAttribute('aria-label', 'Topic ' + t.index + ': ' + t.title + ' — ' + sc.title + (p && p.completed ? ' (completed: ' + p.badge + ')' : ''));

      var art = el('span', 'topic-art');
      var img = el('img');
      img.src = 'assets/illustrations/' + t.icon + '.svg';
      img.alt = '';
      img.width = 62; img.height = 62;
      art.appendChild(img);
      card.appendChild(art);

      card.appendChild(el('span', 'topic-index', '0' + t.index));
      card.appendChild(el('span', 'topic-title', t.title));
      card.appendChild(el('span', 'topic-sub', t.subtitle));
      card.appendChild(el('span', 'topic-tag', t.tagline));

      var st = el('span', 'topic-state' + (p && p.completed ? ' is-done' : ''));
      st.textContent = (p && p.completed) ? ('🎖 ' + p.badge) : '▶ Start';
      card.appendChild(st);

      card.addEventListener('click', function () { startScenario(t.id); });
      grid.appendChild(card);
    });

    $('hubProgress').textContent = '⭐ ' + doneCount + ' / ' + data.meta.topics.length;
  }

  function setAge(age) {
    if (AGES.indexOf(age) === -1) return;
    state.age = age;
    store.age = age;
    saveStore();
    if (state.view === 'hub') renderHub();
    else if (state.view === 'summary') renderSummary();
  }

  // ---------------------------------------------------------- play
  function startScenario(topicId) {
    var sc = scenariosById[topicId + '-' + state.age];
    if (!sc) return;
    state.topicId = topicId;
    state.scenario = sc;
    state.stepId = sc.start;
    state.selectedId = null;
    state.replyShown = false;
    state.saidDone = false;
    state.stepIndex = 0;
    state.visited = [];
    hide($('completeModal'));
    document.body.classList.remove('modal-open');
    setView('play');
    renderStep();
    emit('rocco:started', { scenarioId: sc.id, topicId: sc.topicId, age: sc.age, stepCount: sc.stepCount });
  }

  function clearCountdown() {
    if (state.countdownTimer) { clearInterval(state.countdownTimer); state.countdownTimer = null; }
  }

  function selectedOption() {
    if (!state.scenario || !state.selectedId) return null;
    var st = state.scenario.steps[state.stepId];
    var found = st.options.filter(function (o) { return o.id === state.selectedId; });
    return found.length ? found[0] : null;
  }

  function renderStep() {
    var sc = state.scenario;
    var topic = topicOf(sc);
    var st = sc.steps[state.stepId];

    $('playTitle').textContent = topic.title;
    $('playSub').textContent = sc.title + ' · ' + sc.goal;
    $('playAgePill').textContent = ageLabel(state.age);

    // step dots (based on the scenario's longest path length)
    var dots = $('stepDots');
    clear(dots);
    var total = Math.max(sc.stepCount, state.stepIndex + 1);
    for (var i = 0; i < total; i++) {
      var li = el('li', i < state.stepIndex ? 'is-done' : (i === state.stepIndex ? 'is-now' : ''));
      li.textContent = String(i + 1);
      dots.appendChild(li);
    }

    $('roccoSay').textContent = st.say;
    $('stepAsk').textContent = st.ask;

    var grid = $('optGrid');
    clear(grid);
    st.options.forEach(function (op) {
      var b = el('button', 'opt');
      b.type = 'button';
      b.setAttribute('data-opt', op.id);
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', op.label);
      var img = el('img');
      img.src = op.img;
      img.alt = '';
      img.width = 108; img.height = 108;
      b.appendChild(img);
      b.appendChild(el('span', 'opt-label', op.label));
      b.addEventListener('click', function () { chooseOption(op.id); });
      grid.appendChild(b);
    });

    hide($('replyWrap'));
    $('replyText').textContent = '';
    hide($('practiceCard'));
    $('practiceTarget').textContent = '';
    hide($('countdown'));
    hide($('btnISaidIt'));
    $('countNum').textContent = '3';
    $('countMsg').textContent = '';
    hide($('nextWrap'));
    clearCountdown();
    syncSpeedButton();
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { try { window.scrollTo(0, 0); } catch (e2) {} }
  }

  function chooseOption(optId) {
    var sc = state.scenario;
    var st = sc.steps[state.stepId];
    var op = st.options.filter(function (o) { return o.id === optId; })[0];
    if (!op) return;

    state.selectedId = optId;
    state.replyShown = true;
    state.saidDone = false;

    Array.prototype.forEach.call($('optGrid').children, function (btn) {
      var on = btn.getAttribute('data-opt') === optId;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.classList.toggle('is-dim', !on);
    });

    $('replyText').textContent = op.reply;
    show($('replyWrap'));
    $('practiceTarget').textContent = op.speech;
    show($('practiceCard'));
    hide($('countdown'));
    hide($('btnISaidIt'));
    clearCountdown();
    $('btnNext').textContent = op.next ? 'Next →' : 'Finish ⭐';
    show($('nextWrap'));

    // rule-based reply: read the chosen phrase, then Rocco's scripted reply
    speakSeq([op.speech, op.reply]);
    emit('rocco:option_selected', { scenarioId: sc.id, stepId: state.stepId, optionId: optId, best: !!op.best, next: op.next || null });
  }

  function syncSpeedButton() {
    var b = $('btnSpeed');
    var slow = state.rate === 'slow';
    b.setAttribute('aria-pressed', slow ? 'true' : 'false');
    b.textContent = slow ? '🐢 Slow: On' : '🐢 Slow: Off';
  }

  function goNext() {
    var op = selectedOption();
    if (!op || !state.replyShown) return;
    emit('rocco:step_completed', { scenarioId: state.scenario.id, stepId: state.stepId, optionId: op.id, next: op.next || null });
    if (op.next) {
      state.visited.push(state.stepId);
      state.stepId = op.next;
      state.stepIndex += 1;
      state.selectedId = null;
      state.replyShown = false;
      state.saidDone = false;
      clearCountdown();
      renderStep();
    } else {
      finishScenario();
    }
  }

  function finishScenario() {
    var sc = state.scenario;
    var topic = topicOf(sc);
    var now = new Date().toISOString();
    var p = store.progress[sc.id] || { plays: 0 };
    p.completed = true;
    p.badge = sc.badge.label;
    p.badgeId = sc.badge.id;
    p.stars = 3;
    p.plays = (p.plays || 0) + 1;
    p.lastAt = now;
    p.phrases = sc.reviewPhrases.slice();
    store.progress[sc.id] = p;

    store.sessions.push({
      at: now, scenarioId: sc.id, topicId: sc.topicId, age: sc.age,
      steps: state.visited.length + 1
    });
    if (store.sessions.length > 60) store.sessions = store.sessions.slice(-60);
    saveStore();

    $('completeStars').textContent = '⭐⭐⭐';
    $('completeKicker').textContent = 'Conversation complete!';
    $('completeTitle').textContent = sc.title;
    $('completeBadge').textContent = '🎖 ' + sc.badge.label;
    $('completeLine').textContent = topic.title + ' · ' + ageLabel(state.age) + ' — ' + sc.goal;

    var phrasesEl = $('completePhrases');
    clear(phrasesEl);
    sc.reviewPhrases.forEach(function (ph) { phrasesEl.appendChild(el('span', '', ph)); });

    show($('completeModal'));
    document.body.classList.add('modal-open');
    state.replyShown = false;
    emit('rocco:scenario_completed', {
      scenarioId: sc.id, topicId: sc.topicId, age: sc.age,
      badge: sc.badge.label, badgeId: sc.badge.id, steps: state.visited.length + 1
    });
  }

  function closeModal() {
    hide($('completeModal'));
    document.body.classList.remove('modal-open');
  }

  // ---------------------------------------------------------- summary (parent review)
  function renderSummary() {
    setView('summary');
    renderAgeRow($('summaryAgeRow'), function (age) { setAge(age); });
    sceneAgeLabel();

    var age = state.age;
    var topics = data.meta.topics;
    var doneTopics = 0, phraseCount = 0, badgeCount = 0;
    topics.forEach(function (t) {
      var p = progressOf(t.id + '-' + age);
      if (p && p.completed) {
        doneTopics += 1;
        badgeCount += 1;
        phraseCount += (p.phrases ? p.phrases.length : 0);
      }
    });
    var sessionCount = store.sessions.filter(function (s) { return s.age === age; }).length;

    var stats = $('summaryStats');
    clear(stats);
    [
      { num: doneTopics + ' / ' + topics.length, label: 'Topics completed (' + ageLabel(age) + ')' },
      { num: String(badgeCount), label: 'Badges earned' },
      { num: String(phraseCount), label: 'Review phrases' },
      { num: String(sessionCount), label: 'Conversations completed' }
    ].forEach(function (s) {
      var card = el('div', 'stat');
      card.appendChild(el('span', 'stat-num', s.num));
      card.appendChild(el('span', 'stat-label', s.label));
      stats.appendChild(card);
    });

    var list = $('reviewList');
    clear(list);
    topics.forEach(function (t) {
      var sc = scenariosById[t.id + '-' + age];
      var p = progressOf(sc.id);
      var card = el('article', 'topic-review');
      card.setAttribute('data-topic', t.id);

      var head = el('div', 'tr-head');
      head.appendChild(el('h3', 'tr-title', '0' + t.index + ' · ' + t.title + ' — ' + sc.title));
      var status = el('span', 'tr-status' + (p && p.completed ? ' is-done' : ''));
      if (p && p.completed) {
        status.textContent = '🎖 ' + p.badge + ' · ' + fmtDate(p.lastAt);
      } else {
        status.textContent = 'Not yet';
      }
      head.appendChild(status);
      card.appendChild(head);

      var meta = p && p.completed
        ? (t.subtitle + ' · ' + ageLabel(age) + ' · completed ' + fmtDate(p.lastAt) + ' · plays ' + p.plays)
        : (t.subtitle + ' · ' + ageLabel(age) + ' · ' + sc.goal);
      card.appendChild(el('p', 'tr-meta', meta));

      var ul = el('ul', 'tr-phrases');
      if (p && p.completed) {
        sc.reviewPhrases.forEach(function (ph) { ul.appendChild(el('li', '', ph)); });
      } else {
        card.appendChild(el('p', 'tr-empty', 'Play this topic to collect review phrases for ' + ageLabel(age) + '.'));
      }
      if (ul.children.length) card.appendChild(ul);
      list.appendChild(card);
    });

    hide($('resetConfirm'));
    hide($('resetDone'));
  }

  function sceneAgeLabel() { /* placeholder for symmetry; label rendered in stats */ }

  function buildParentSummary(age) {
    age = age || state.age;
    var topics = data.meta.topics.map(function (t) {
      var sc = scenariosById[t.id + '-' + age];
      var p = progressOf(sc.id);
      return {
        topicId: t.id, index: t.index, title: t.title, subtitle: t.subtitle,
        scenarioId: sc.id, done: !!(p && p.completed), badge: (p && p.badge) || null,
        lastAt: (p && p.lastAt) || null, plays: (p && p.plays) || 0,
        reviewPhrases: sc.reviewPhrases.slice()
      };
    });
    var done = topics.filter(function (t) { return t.done; });
    return {
      reportType: 'rocco_talk_parent_summary', schemaVersion: '1.0',
      age: age, ageLabel: ageLabel(age), generatedAt: new Date().toISOString(),
      topicsCompleted: done.length, topicsTotal: topics.length,
      badgesEarned: done.length,
      reviewPhraseCount: done.reduce(function (n, t) { return n + t.reviewPhrases.length; }, 0),
      sessions: store.sessions.filter(function (s) { return s.age === age; }).length,
      topics: topics, storageKey: STORAGE_KEY
    };
  }

  function fmtDate(iso) {
    try {
      var d = new Date(iso);
      var y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
      var hh = ('0' + d.getHours()).slice(-2), mm = ('0' + d.getMinutes()).slice(-2);
      return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + day).slice(-2) + ' ' + hh + ':' + mm;
    } catch (e) { return ''; }
  }

  // ---------------------------------------------------------- events
  function bind() {
    $('btnHomeTop').addEventListener('click', function () { closeModal(); renderHub(); });
    $('btnBack').addEventListener('click', function () { closeModal(); renderHub(); });
    $('btnSummaryTop').addEventListener('click', function () { closeModal(); renderSummary(); });
    $('btnSummaryHub').addEventListener('click', function () { closeModal(); renderSummary(); });
    $('btnSummaryBack').addEventListener('click', function () { closeModal(); renderHub(); });

    $('btnListenRocco').addEventListener('click', function () {
      var st = state.scenario.steps[state.stepId];
      speak(st.say + ' ' + st.ask);
    });
    $('btnListenReply').addEventListener('click', function () {
      var op = selectedOption();
      if (op) speak(op.reply);
    });
    $('btnSayListen').addEventListener('click', function () {
      var op = selectedOption();
      if (op) speak(op.speech);
    });
    $('btnSpeed').addEventListener('click', function () {
      state.rate = state.rate === 'slow' ? 'normal' : 'slow';
      store.rate = state.rate;
      saveStore();
      syncSpeedButton();
      var op = state.scenario && state.view === 'play' && state.replyShown ? selectedOption() : null;
      if (op) speak(op.speech);
    });
    $('btnSayIt').addEventListener('click', function () {
      var op = selectedOption();
      if (op) speak(op.speech);
      startCountdown();
    });
    $('btnISaidIt').addEventListener('click', function () {
      state.saidDone = true;
      $('countNum').textContent = '⭐';
      $('countMsg').textContent = 'Great job! Say it one more time if you like.';
      hide($('btnISaidIt'));
    });
    $('btnNext').addEventListener('click', goNext);

    $('btnPlayAgain').addEventListener('click', function () { closeModal(); startScenario(state.topicId); });
    $('btnModalHome').addEventListener('click', function () { closeModal(); renderHub(); });

    $('btnReset').addEventListener('click', function () { show($('resetConfirm')); });
    $('btnResetNo').addEventListener('click', function () { hide($('resetConfirm')); });
    $('btnResetYes').addEventListener('click', function () {
      var age = state.age;
      store = defaultStore();
      store.age = age;
      saveStore();
      renderSummary();
      show($('resetDone'));
      emit('rocco:progress_reset', { age: age });
    });
  }

  function startCountdown() {
    clearCountdown();
    var box = $('countdown');
    show(box);
    hide($('btnISaidIt'));
    $('countNum').textContent = '3';
    $('countMsg').textContent = 'Get ready…';
    var n = 3;
    state.countdownTimer = setInterval(function () {
      n -= 1;
      if (n > 0) {
        $('countNum').textContent = String(n);
        $('countMsg').textContent = n === 1 ? 'Almost…' : 'Get ready…';
      } else {
        clearCountdown();
        $('countNum').textContent = '🗣️';
        $('countMsg').textContent = 'Your turn! Say it out loud!';
        show($('btnISaidIt'));
      }
    }, 900);
  }

  // ---------------------------------------------------------- boot
  function boot() {
    store = loadStore();
    state.age = store.age;
    state.rate = store.rate;

    loadData().then(function () {
      bind();
      var params = null;
      try { params = new window.URLSearchParams(window.location.search); } catch (e) {}
      var wantAge = params && params.get('age');
      if (wantAge && AGES.indexOf(wantAge) !== -1) { state.age = wantAge; store.age = wantAge; saveStore(); }
      renderHub();
      window.RoccoTalk.ready = true;
      var deepTopic = params && params.get('topic');
      if (deepTopic && topicsById[deepTopic]) { startScenario(deepTopic); }
    }).catch(function (err) {
      var grid = $('topicGrid');
      if (grid) {
        clear(grid);
        grid.appendChild(el('p', 'tr-empty', 'Rocco could not load his conversation data (' + err.message + '). Please open this page from a local web server.'));
      }
      window.RoccoTalk.ready = false;
    });
  }

  // public API (QA + 김실장 integration hooks)
  window.RoccoTalk = {
    version: '1.0',
    storageKey: STORAGE_KEY,
    ready: false,
    getData: function () { return data; },
    getState: function () {
      return {
        view: state.view, age: state.age,
        topicId: state.topicId,
        scenarioId: state.scenario ? state.scenario.id : null,
        stepId: state.stepId,
        selectedId: state.selectedId,
        replyShown: state.replyShown,
        saidDone: state.saidDone,
        stepIndex: state.stepIndex,
        visited: state.visited.slice(),
        rate: state.rate
      };
    },
    getStore: function () { return JSON.parse(JSON.stringify(store)); },
    getParentSummary: function (age) { return data ? buildParentSummary(age) : null; },
    getEvents: function () { return eventLog.slice(); },
    getDebug: function () {
      return {
        speakCount: debug.speakCount, lastSpoken: debug.lastSpoken,
        lastRate: debug.lastRate, spokenLog: debug.spokenLog.slice(-40)
      };
    },
    resetAll: function () {
      store = defaultStore(); store.age = state.age; saveStore(); renderHub();
    },
    goHome: function () { closeModal(); renderHub(); },
    openTopic: function (topicId) { startScenario(topicId); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
