/* ============================================================
   EGGMONG Theme Learning 12 — shared client script
   - Single localStorage key: eggmong_tl12_v1 (window.TL12)
   - No network calls, no cookies, no microphone, no speech recognition
   - speechSynthesis is the browser's built-in voice (rule-based TTS)
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'eggmong_tl12_v1';
  var VERSION = '1.0';
  var BAND_IDS = ['BABY', 'KIDS', 'JUNIOR', 'EXPLORER'];
  var BAND_LABELS = {
    BABY: 'BABY 2–3', KIDS: 'KIDS 4–5', JUNIOR: 'JUNIOR 6–7', EXPLORER: 'EXPLORER 8–11'
  };
  var BAND_DESC = {
    BABY: 'First steps · listen, tap, point',
    KIDS: 'Early letters, numbers & words',
    JUNIOR: 'Sentences, clues & first reading',
    EXPLORER: 'Longer sentences & reasoning'
  };

  /* ---------- small helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function nowIso() { try { return new Date().toISOString(); } catch (e) { return ''; } }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- state (single key) ---------- */
  function blankState() {
    return { schemaVersion: VERSION, band: 'KIDS', themes: {}, lastActivity: null, updatedAt: null };
  }
  function readState() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return blankState();
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return blankState();
      if (!s.themes || typeof s.themes !== 'object') s.themes = {};
      if (BAND_IDS.indexOf(s.band) < 0) s.band = 'KIDS';
      if (!s.schemaVersion) s.schemaVersion = VERSION;
      return s;
    } catch (e) { return blankState(); }
  }
  function writeState(s) {
    s.schemaVersion = VERSION;
    s.updatedAt = nowIso();
    try { window.localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
  }
  function getThemeState(state, no) {
    if (!state.themes[no] || typeof state.themes[no] !== 'object') {
      state.themes[no] = { visited: {}, listen: {}, speak: {}, quiz: {}, games: {}, sing: {}, worksheet: {}, book: {} };
    }
    var t = state.themes[no];
    ['visited', 'listen', 'speak', 'quiz', 'games', 'sing', 'worksheet', 'book'].forEach(function (k) {
      if (!t[k] || typeof t[k] !== 'object') t[k] = {};
    });
    if (!Array.isArray(t.sing.opened)) t.sing.opened = [];
    return t;
  }
  function emit(type, payload) {
    try {
      var detail = { type: type, at: nowIso(), storageKey: KEY };
      if (payload) Object.keys(payload).forEach(function (k) { detail[k] = payload[k]; });
      var ev;
      if (typeof window.CustomEvent === 'function') ev = new window.CustomEvent('tl12:event', { detail: detail });
      else { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('tl12:event', false, false, detail); }
      document.dispatchEvent(ev);
    } catch (e) { /* noop */ }
  }
  function touch(state, theme, section) {
    state.lastActivity = { theme: theme, section: section, at: nowIso() };
    writeState(state);
  }

  /* ---------- browser TTS (no recording, no recognition) ---------- */
  function speak(text) {
    try {
      if (!('speechSynthesis' in window) || typeof window.SpeechSynthesisUtterance !== 'function') return false;
      var v = String(text || '').trim();
      if (!v) return false;
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(v);
      u.lang = 'en-US';
      u.rate = 0.9;
      u.pitch = 1.05;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- public API ---------- */
  var api = {
    storageKey: KEY,
    version: VERSION,
    getState: readState,
    getBand: function () { return readState().band; },
    setBand: function (band) {
      if (BAND_IDS.indexOf(band) < 0) return false;
      var s = readState();
      s.band = band;
      writeState(s);
      emit('band_changed', { band: band });
      return true;
    },
    getTheme: function (no) {
      var s = readState();
      return getThemeState(s, String(no).padStart ? String(no).padStart(2, '0') : ('0' + no).slice(-2));
    },
    getCurrentQuestion: function () { return currentQuestion; },
    speak: speak
  };
  window.TL12 = api;

  /* ============================================================
     HUB
     ============================================================ */
  function initHub() {
    var state = readState();
    var band = state.band;

    function applyBand(b) {
      band = b;
      $all('.band-btn[data-band]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-band') === b ? 'true' : 'false');
      });
      $all('.theme-card[data-theme]').forEach(function (card) {
        var line = $('.band-line', card);
        var txt = card.getAttribute('data-band-' + b.toLowerCase());
        if (line && txt) line.textContent = txt;
        var base = card.getAttribute('data-href') || card.getAttribute('href');
        if (base) {
          card.setAttribute('data-href', base.split('?')[0]);
          card.setAttribute('href', base.split('?')[0] + '?band=' + b);
        }
      });
      var note = $('#hubBandNote');
      if (note) note.textContent = 'Selected: ' + BAND_LABELS[b] + ' · ' + BAND_DESC[b] +
        ' — each of the 11 active themes shows its 16 missions and 16 quiz questions for this band only.';
      var gate = $('#hubBandGate');
      if (gate) gate.textContent = 'Bands are exclusive: ' + BAND_LABELS[b] + ' uses only its own 16 missions per theme. Theme 09 stays locked for every band.';
    }
    $all('.band-btn[data-band]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var b = btn.getAttribute('data-band');
        if (BAND_IDS.indexOf(b) < 0) return;
        api.setBand(b);
        applyBand(b);
      });
    });
    applyBand(band);
  }

  /* ============================================================
     THEME PAGE
     ============================================================ */
  var currentQuestion = null;

  function initTheme() {
    var T = window.TL12_THEME;
    if (!T || T.status !== 'active') return;
    var themeNo = T.no;
    var state = readState();
    var query = {};
    try {
      (window.location.search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
        if (!kv) return; var p = kv.split('='); query[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
      });
    } catch (e) { query = {}; }
    var band = (query.band && BAND_IDS.indexOf(query.band) >= 0) ? query.band : state.band;

    var quiz = { band: band, idx: 0, firstTry: 0, answered: false, triedWrong: false, wrongChoice: null };

    /* ---------------- band ---------------- */
    function setBand(b) {
      if (BAND_IDS.indexOf(b) < 0) return;
      band = b;
      var s = readState(); s.band = b; writeState(s);
      api.setBand(b);
      syncBandUI();
      renderActive();
    }
    function syncBandUI() {
      $all('.band-btn[data-band]').forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.getAttribute('data-band') === band ? 'true' : 'false');
      });
      var note = $('#bandNote');
      if (note) note.textContent = BAND_LABELS[band] + ' · ' + BAND_DESC[band] +
        ' · 16 missions · 16 quiz questions — only this band is used (exclusive).';
      var label = $('#bandLabel');
      if (label) label.textContent = BAND_LABELS[band];
    }
    $all('.band-btn[data-band]').forEach(function (btn) {
      btn.addEventListener('click', function () { setBand(btn.getAttribute('data-band')); });
    });

    /* ---------------- tabs ---------------- */
    var activeTab = 'listen';
    function markVisited(tab) {
      var s = readState(); var t = getThemeState(s, themeNo);
      t.visited[tab] = (t.visited[tab] || 0) + 1;
      touch(s, themeNo, tab);
      emit('section_viewed', { theme: themeNo, section: tab, band: band });
    }
    function renderActive() {
      if (activeTab === 'listen') renderListen();
      else if (activeTab === 'speak') renderSpeak();
      else if (activeTab === 'quiz') renderQuiz();
    }
    $all('.tab[data-tab]').forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        var tab = tabBtn.getAttribute('data-tab');
        activeTab = tab;
        $all('.tab[data-tab]').forEach(function (b) {
          var on = b.getAttribute('data-tab') === tab;
          b.setAttribute('aria-selected', on ? 'true' : 'false');
          b.setAttribute('tabindex', on ? '0' : '-1');
        });
        $all('.panel[data-panel]').forEach(function (p) {
          if (p.getAttribute('data-panel') === tab) p.removeAttribute('hidden');
          else p.setAttribute('hidden', '');
        });
        markVisited(tab);
        if (tab === 'listen') renderListen();
        else if (tab === 'speak') renderSpeak();
        else if (tab === 'quiz') renderQuiz();
        else if (tab === 'game') renderGame();
        else if (tab === 'sing') renderSing();
        else if (tab === 'worksheet') renderWorksheet();
        else if (tab === 'book') renderBook();
        if (tab === 'quiz' && quiz.band !== band) resetQuiz();
      });
    });

    /* ---------------- band items / questions ---------------- */
    function items() { return T.bands[band].items; }
    function questions() { return T.bands[band].questions; }
    function resetQuiz() {
      quiz = { band: band, idx: 0, firstTry: 0, answered: false, triedWrong: false, wrongChoice: null };
      currentQuestion = null;
    }

    /* ---------------- Listen & Learn ---------------- */
    function renderListen() {
      var p = $('#panel-listen');
      var list = items();
      var html = '' +
        '<div class="panel-head"><div><h2>🎧 Listen &amp; Learn</h2>' +
        '<p class="panel-sub">' + esc(BAND_LABELS[band]) + ' · 16 real missions from the 768-mission bank · tap 🔊 Listen to hear each line.</p></div>' +
        '<span class="chip chip--blue">16 items · ' + esc(band) + '</span></div>' +
        '<p class="panel-note">The browser\'s built-in voice (speechSynthesis) reads the real mission text. This is <b>not</b> the recorded EGGMONG song audio — recorded audio files are not bundled in this prototype. No microphone, no recording, no network.</p>' +
        '<div class="item-grid">';
      list.forEach(function (it, i) {
        html += '<article class="item-card">' +
          '<div class="item-top"><span class="item-num">' + (i + 1) + '</span>' +
          (it.sayWord ? '<span class="item-word">' + esc(it.sayWord) + '</span>' : '') +
          '</div>' +
          '<p class="item-text">' + esc(it.text) + '</p>' +
          (it.bookRef ? '<p class="item-meta">' + esc(it.bookRef) + '</p>' : '') +
          '<div class="btn-row"><button class="btn btn-blue" type="button" data-speak-item="' + i + '">🔊 Listen</button></div>' +
          '</article>';
      });
      html += '</div>';
      p.innerHTML = html;
      $all('[data-speak-item]', p).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var it = list[parseInt(btn.getAttribute('data-speak-item'), 10)];
          if (it) speak(it.text);
          var s = readState(); var t = getThemeState(s, themeNo);
          t.listen = t.listen || {}; t.listen[band] = (t.listen[band] || 0) + 1;
          writeState(s);
          emit('listen_played', { theme: themeNo, section: 'listen', band: band, itemId: it.id });
        });
      });
    }

    /* ---------------- Speak & Repeat ---------------- */
    function renderSpeak() {
      var p = $('#panel-speak');
      var list = items();
      var s0 = readState(); var t0 = getThemeState(s0, themeNo);
      var doneIds = t0.speak[band] || [];
      var html = '' +
        '<div class="panel-head"><div><h2>🗣️ Speak &amp; Repeat</h2>' +
        '<p class="panel-sub">' + esc(BAND_LABELS[band]) + ' · hear the line, say it aloud, then tap “I said it”. Self-check only.</p></div>' +
        '<span class="chip chip--warn">PARTIAL · no microphone</span></div>' +
        '<p class="panel-note panel-note--warn"><b>Not Yet Available — microphone &amp; speech recognition.</b> This prototype never opens the microphone and cannot hear, score or record a child\'s voice. The child listens, repeats aloud, and taps “I said it” to keep track.</p>' +
        '<div class="item-grid" id="speakGrid">';
      list.forEach(function (it, i) {
        var done = doneIds.indexOf(it.id) >= 0;
        var line = it.say || it.text;
        html += '<article class="item-card' + (done ? ' is-done' : '') + '" data-speak-card="' + esc(it.id) + '">' +
          '<div class="item-top"><span class="item-num">' + (i + 1) + '</span>' +
          (it.sayWord ? '<span class="item-word">' + esc(it.sayWord) + '</span>' : '') +
          '</div>' +
          '<p class="item-text">' + esc(line) + '</p>' +
          '<div class="btn-row">' +
          '<button class="btn btn-blue" type="button" data-speak-hear="' + i + '">🔊 Hear it</button>' +
          '<button class="btn ' + (done ? 'btn-gold' : 'btn-soft') + '" type="button" aria-pressed="' + (done ? 'true' : 'false') + '" data-speak-done="' + i + '">' + (done ? '✓ Said it!' : 'I said it') + '</button>' +
          '</div></article>';
      });
      html += '</div>';
      p.innerHTML = html;
      $all('[data-speak-hear]', p).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var it = list[parseInt(btn.getAttribute('data-speak-hear'), 10)];
          if (it) speak(it.say || it.text);
        });
      });
      $all('[data-speak-done]', p).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var it = list[parseInt(btn.getAttribute('data-speak-done'), 10)];
          var s = readState(); var t = getThemeState(s, themeNo);
          var arr = t.speak[band] || [];
          var on = btn.getAttribute('aria-pressed') === 'true';
          if (on) arr = arr.filter(function (x) { return x !== it.id; });
          else if (arr.indexOf(it.id) < 0) arr.push(it.id);
          t.speak[band] = arr;
          touch(s, themeNo, 'speak');
          btn.setAttribute('aria-pressed', on ? 'false' : 'true');
          btn.textContent = on ? 'I said it' : '✓ Said it!';
          btn.className = 'btn ' + (on ? 'btn-soft' : 'btn-gold');
          var card = btn.closest('.item-card'); if (card) card.className = 'item-card' + (on ? '' : ' is-done');
          emit('speak_marked', { theme: themeNo, section: 'speak', band: band, itemId: it.id, done: !on, count: arr.length });
        });
      });
    }

    /* ---------------- Quiz Time ---------------- */
    function renderQuiz() {
      var p = $('#panel-quiz');
      if (quiz.band !== band) resetQuiz();
      var qs = questions();
      if (quiz.idx >= qs.length) { renderQuizDone(p); return; }
      var q = qs[quiz.idx];
      currentQuestion = { id: q.id, band: band, choices: q.choices, answer: q.answer };
      var qText = q.prompt || q.speech;
      var html = '' +
        '<div class="panel-head"><div><h2>✅ Quiz Time</h2>' +
        '<p class="panel-sub">' + esc(BAND_LABELS[band]) + ' · question ' + (quiz.idx + 1) + ' of ' + qs.length + ' · real missions only · no penalty for a wrong tap.</p></div>' +
        '<span class="chip chip--mint">' + esc(band) + ' only</span></div>' +
        '<div class="quiz-shell">' +
        '<div class="quiz-top"><span class="quiz-progress">Question ' + (quiz.idx + 1) + ' / ' + qs.length + '</span>' +
        '<button class="btn btn-blue" type="button" id="quizHear">🔊 Hear it</button></div>' +
        '<div class="quiz-bar"><i style="width:' + Math.round((quiz.idx / qs.length) * 100) + '%"></i></div>' +
        '<div class="quiz-q"><p class="q-label">' + esc(BAND_LABELS[band]) + ' · ' + esc(q.kind || 'mission') + '</p>' +
        '<p class="q-text">' + esc(qText) + '</p>' +
        (q.sayWord ? '<p class="q-say">Key word: ' + esc(q.sayWord) + '</p>' : '') + '</div>' +
        '<div class="choices" id="quizChoices">';
      q.choices.forEach(function (ch, i) {
        var extra = q.choices.length === 2 ? ' choice--wide' : '';
        html += '<button class="choice' + extra + '" type="button" data-choice="' + esc(ch) + '">' + esc(ch) + '</button>';
      });
      html += '</div><div id="quizFeedback" aria-live="polite"></div>' +
        '<div class="btn-row" id="quizNextRow"></div></div>';
      p.innerHTML = html;
      $('#quizHear', p).addEventListener('click', function () { speak(q.speech || q.prompt); });

      $all('.choice', p).forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (quiz.answered) return;
          var chosen = btn.getAttribute('data-choice');
          var fb = $('#quizFeedback', p);
          var nextRow = $('#quizNextRow', p);
          if (chosen === q.answer) {
            quiz.answered = true;
            if (!quiz.triedWrong) quiz.firstTry += 1;
            btn.className = btn.className.replace(/\s*is-wrong/, '') + ' is-right';
            $all('.choice', p).forEach(function (b) { if (b !== btn) b.disabled = true; });
            fb.innerHTML = '<div class="feedback feedback--ok" data-feedback="right"><b>Great! ⭐</b> ' +
              (q.hint ? 'Tip: ' + esc(q.hint) : '') + '</div>';
            var last = quiz.idx === qs.length - 1;
            nextRow.innerHTML = '<button class="btn btn-gold" type="button" id="quizNext">' + (last ? 'See my score ▶' : 'Next ▶') + '</button>';
            $('#quizNext', nextRow).addEventListener('click', function () {
              quiz.idx += 1; quiz.answered = false; quiz.triedWrong = false; quiz.wrongChoice = null;
              renderQuiz();
              emit('quiz_answered', { theme: themeNo, band: band, qid: q.id, firstTry: true, index: quiz.idx });
              if (quiz.idx >= qs.length) saveQuiz();
            });
            speak(q.answer ? 'Yes! ' + q.answer : 'Yes!');
          } else if (!quiz.triedWrong) {
            quiz.triedWrong = true;
            quiz.wrongChoice = chosen;
            btn.className += ' is-wrong';
            fb.innerHTML = '<div class="feedback feedback--try" data-feedback="try"><b>Try again — no penalty.</b> ' +
              esc(q.hint || q.speech || 'Listen again and tap the right answer.') + '</div>';
            emit('quiz_answered', { theme: themeNo, band: band, qid: q.id, firstTry: false, index: quiz.idx });
          } else {
            btn.className += ' is-wrong';
            btn.disabled = true;
            fb.innerHTML = '<div class="feedback feedback--try" data-feedback="try"><b>Listen once more.</b> ' +
              esc(q.hint2 || q.hint || q.speech || '') + '</div>';
          }
        });
      });
    }

    function saveQuiz() {
      var s = readState(); var t = getThemeState(s, themeNo);
      var qs = questions();
      var prev = t.quiz[band] || { attempts: 0, best: 0, last: null };
      prev.attempts = (prev.attempts || 0) + 1;
      prev.last = quiz.firstTry;
      prev.best = Math.max(prev.best || 0, quiz.firstTry);
      prev.total = qs.length;
      t.quiz[band] = prev;
      touch(s, themeNo, 'quiz');
      emit('quiz_completed', { theme: themeNo, band: band, score: quiz.firstTry, total: qs.length });
    }

    function renderQuizDone(p) {
      currentQuestion = null;
      var qs = questions();
      var score = quiz.firstTry;
      var stars = score === qs.length ? '⭐⭐⭐' : score >= Math.ceil(qs.length * 0.75) ? '⭐⭐' : '⭐';
      var s = readState(); var t = getThemeState(s, themeNo);
      var rec = t.quiz[band] || { best: 0, attempts: 0 };
      p.innerHTML = '' +
        '<div class="panel-head"><div><h2>✅ Quiz Time — done!</h2>' +
        '<p class="panel-sub">' + esc(BAND_LABELS[band]) + ' · ' + qs.length + ' questions finished.</p></div>' +
        '<span class="chip chip--ok">Saved to eggmong_tl12_v1</span></div>' +
        '<div class="quiz-done">' +
        '<div class="stars" aria-label="stars">' + stars + '</div>' +
        '<p class="score">' + score + ' / ' + qs.length + '</p>' +
        '<p>First-try correct answers · best for ' + esc(band) + ': <b>' + esc(rec.best) + ' / ' + qs.length + '</b> · attempts: ' + esc(rec.attempts) + '</p>' +
        '<div class="btn-row" style="justify-content:center">' +
        '<button class="btn btn-gold" type="button" id="quizAgain">Play again</button>' +
        '<a class="btn btn-soft" href="../index.html">Back to all themes</a>' +
        '</div></div>';
      $('#quizAgain', p).addEventListener('click', function () { resetQuiz(); renderQuiz(); });
    }

    /* ---------------- Play a Game ---------------- */
    function renderGame() {
      var p = $('#panel-game');
      var html = '' +
        '<div class="panel-head"><div><h2>🎮 Play a Game</h2>' +
        '<p class="panel-sub">Real EGGMONG games reused from English World 20 — nothing rebuilt.</p></div>' +
        '<span class="chip chip--mint">' + T.games.length + ' game' + (T.games.length > 1 ? 's' : '') + '</span></div>' +
        '<p class="panel-note">Live games open on <b>eggmong.net</b> in a new tab. Completed games open from a <b>byte-identical local copy</b> inside this folder. Game files are unchanged from English World 20.</p>' +
        '<div class="game-list">';
      T.games.forEach(function (g) {
        var href = g.external ? g.href : ('../' + g.href);
        var target = ' target="_blank" rel="noopener noreferrer"';
        var label = g.external ? 'Open live game ↗' : 'Open local copy →';
        html += '<article class="game-card" data-game="' + esc(g.id) + '">' +
          '<div class="item-top"><span class="chip chip--' + (g.chip === 'Live' ? 'blue' : g.chip === 'Ready' ? 'mint' : 'peach') + '">' + esc(g.chip) + '</span>' +
          '<span class="chip">' + esc(g.status) + '</span></div>' +
          '<h3>' + esc(g.name) + '</h3>' +
          '<p class="blurb">' + esc(g.blurb) + '</p>' +
          '<p class="reuse">Reuse: ' + esc(g.reuse) + '</p>' +
          '<div class="btn-row"><a class="btn btn-gold" href="' + esc(href) + '"' + target + ' data-game-link="' + esc(g.id) + '">' + label + '</a>' +
          (g.external ? '<span class="chip chip--warn">external · eggmong.net</span>' : '<span class="chip chip--ok">local copy</span>') +
          '</div></article>';
      });
      html += '</div>' +
        '<p class="panel-note" style="margin-top:12px">Theme 09 (Emotion Detective) holds <b>EMO-GATE-01</b> and is <b>not</b> present in this folder. Other live games (Dinosaur World, Space Race, etc.) are English World 20 extras and are not part of a Theme Learning section.</p>';
      p.innerHTML = html;
      $all('[data-game-link]', p).forEach(function (a) {
        a.addEventListener('click', function () {
          var gid = a.getAttribute('data-game-link');
          var s = readState(); var t = getThemeState(s, themeNo);
          t.games[gid] = (t.games[gid] || 0) + 1;
          touch(s, themeNo, 'game');
          emit('game_opened', { theme: themeNo, section: 'game', band: band, game: gid });
        });
      });
    }

    /* ---------------- Sing Along ---------------- */
    function renderSing() {
      var p = $('#panel-sing');
      var so = T.songs;
      var chips = '';
      if (so.albumStatus === 'no_album') {
        chips += '<span class="chip chip--warn">No album · chant scripts only</span>';
      } else {
        chips += '<span class="chip chip--ok">10 tracks · Drive files confirmed</span>';
      }
      if (so.streamingStatus === 'confirmed') chips += '<span class="chip chip--ok">Streaming confirmed · Audiomack</span>';
      else if (so.streamingStatus === 'not_confirmed') chips += '<span class="chip chip--warn">Streaming Not Yet Confirmed (Audit Tracked)</span>';
      else chips += '<span class="chip chip--warn">Not Yet Available — no album</span>';
      chips += '<span class="chip chip--warn">Playback here: Not Yet Available</span>';

      var links = '';
      if (so.audiomackUrl) links += '<a class="btn btn-soft" href="' + esc(so.audiomackUrl) + '" target="_blank" rel="noopener noreferrer">Audiomack @eggmong ↗ (external)</a>';
      if (so.siteAudioUrl) links += '<a class="btn btn-soft" href="' + esc(so.siteAudioUrl) + '" target="_blank" rel="noopener noreferrer">eggmong.net #audio · 2 snippets ↗ (external)</a>';

      var html = '' +
        '<div class="panel-head"><div><h2>🎵 Sing Along</h2>' +
        '<p class="panel-sub">Verified track list from the 110-song audit. No audio file is bundled in this prototype.</p></div>' +
        '<span class="chip chip--warn">PARTIAL · list only</span></div>' +
        '<div class="song-chips">' + chips + '</div>' +
        '<p class="panel-note panel-note--warn"><b>Not Yet Available — song playback.</b> ' + esc(so.note) +
        ' Streaming: ' + esc(so.streamingLabel) + (so.streamingAlbum ? ' (' + esc(so.streamingAlbum) + ' · ' + esc(so.streamingReleased) + ')' : '') +
        '. Lyrics: ' + esc(so.lyrics) + '.</p>' +
        (links ? '<div class="btn-row" style="margin-bottom:10px">' + links + '</div>' : '') +
        (so.siteAudioNote ? '<p class="panel-note">' + esc(so.siteAudioNote) + '</p>' : '') +
        '<div class="song-list">';
      so.list.forEach(function (song, i) {
        var meta = [];
        if (song.bookPage) meta.push('Book p.' + song.bookPage);
        if (song.file) meta.push('File: ' + song.file);
        if (song.use) meta.push('Use: ' + song.use);
        if (song.verifiedFrom) meta.push('Verified from: ' + song.verifiedFrom);
        html += '<div class="song-row">' +
          '<button class="song-btn" type="button" aria-expanded="false" data-song="' + i + '">' +
          '<span class="code">' + esc(song.code) + '</span>' +
          '<span class="song-title">' + esc(song.title) + '</span>' +
          '<span class="arrow">▾</span></button>' +
          '<div class="song-detail" id="song-detail-' + i + '" hidden>' +
          '<p>' + esc(meta.join(' · ')) + '</p>' +
          (song.matched ? '<p>Matched to <b>' + song.matched + '</b> mission' + (song.matched > 1 ? 's' : '') + ' via songMatch.</p>' : '') +
          (song.lines && song.lines.length ?
            '<ol class="song-lines">' + song.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>' +
            '<div class="btn-row" style="margin-top:8px"><button class="btn btn-blue" type="button" data-chant-speak="' + i + '">🔊 Read this chant (browser TTS)</button></div>'
            : '<p>Lyrics: not available (official lyrics 0 files; this prototype shows metadata only).</p>') +
          '</div></div>';
      });
      html += '</div>';
      p.innerHTML = html;

      $all('.song-btn', p).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var i = btn.getAttribute('data-song');
          var d = $('#song-detail-' + i, p);
          var open = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', open ? 'false' : 'true');
          if (open) d.setAttribute('hidden', ''); else d.removeAttribute('hidden');
          $('.arrow', btn).textContent = open ? '▾' : '▴';
          if (!open) {
            var s = readState(); var t = getThemeState(s, themeNo);
            var code = so.list[parseInt(i, 10)].code;
            if (t.sing.opened.indexOf(code) < 0) t.sing.opened.push(code);
            touch(s, themeNo, 'sing');
            emit('song_opened', { theme: themeNo, section: 'sing', band: band, song: code });
          }
        });
      });
      $all('[data-chant-speak]', p).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var song = so.list[parseInt(btn.getAttribute('data-chant-speak'), 10)];
          if (song) speak(song.lines.join(' '));
        });
      });
    }

    /* ---------------- Worksheet ---------------- */
    function renderWorksheet() {
      var p = $('#panel-worksheet');
      var w = T.worksheet;
      var s0 = readState(); var t0 = getThemeState(s0, themeNo);
      var done = !!(t0.worksheet && t0.worksheet.done);
      var html = '' +
        '<div class="panel-head"><div><h2>📄 Worksheet</h2>' +
        '<p class="panel-sub">Real free 2-page sample from the printed workbook · preview + PDF.</p></div>' +
        '<span class="chip chip--warn">PARTIAL · 2-page sample</span></div>' +
        '<p class="panel-note">' + esc(w.note) + '</p>' +
        '<div class="worksheet-previews">' +
        '<figure><img src="../' + esc(w.previews[0]) + '" alt="Theme ' + esc(themeNo) + ' free sample — page 1 preview">' +
        '<figcaption>Preview · page 1</figcaption></figure>' +
        '<figure><img src="../' + esc(w.previews[1]) + '" alt="Theme ' + esc(themeNo) + ' free sample — page 2 preview">' +
        '<figcaption>Preview · page 2</figcaption></figure></div>' +
        '<div class="btn-row">' +
        '<a class="btn btn-gold" href="../' + esc(w.pdf) + '" target="_blank" rel="noopener" data-worksheet-pdf="1">Open free sample PDF (2 pages)</a>' +
        '<button class="btn ' + (done ? 'btn-gold' : 'btn-soft') + '" type="button" id="wsDone" aria-pressed="' + (done ? 'true' : 'false') + '">' + (done ? '✓ Worksheet done' : 'Mark worksheet as done') + '</button>' +
        '</div>' +
        '<p class="panel-note panel-note--warn" style="margin-top:12px"><b>Not Yet Available — full worksheet pack.</b> The full 80-page (or 58-page) workbook worksheets and answer pages are not in this prototype; parents can use the Etsy link in the “For Parents Only” section below.</p>';
      p.innerHTML = html;
      var pdf = $('[data-worksheet-pdf]', p);
      if (pdf) pdf.addEventListener('click', function () {
        var s = readState(); var t = getThemeState(s, themeNo);
        t.worksheet = t.worksheet || {}; t.worksheet.opened = (t.worksheet.opened || 0) + 1;
        touch(s, themeNo, 'worksheet');
        emit('worksheet_opened', { theme: themeNo, section: 'worksheet', band: band });
      });
      var btn = $('#wsDone', p);
      if (btn) btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-pressed') === 'true';
        var s = readState(); var t = getThemeState(s, themeNo);
        t.worksheet = t.worksheet || {}; t.worksheet.done = !on;
        touch(s, themeNo, 'worksheet');
        btn.setAttribute('aria-pressed', on ? 'false' : 'true');
        btn.textContent = on ? 'Mark worksheet as done' : '✓ Worksheet done';
        btn.className = 'btn ' + (on ? 'btn-soft' : 'btn-gold');
        emit('worksheet_done', { theme: themeNo, section: 'worksheet', band: band, done: !on });
      });
    }

    /* ---------------- Explore the Book ---------------- */
    function renderBook() {
      var p = $('#panel-book');
      var b = T.book;
      var html = '' +
        '<div class="panel-head"><div><h2>📖 Explore the Book</h2>' +
        '<p class="panel-sub">Verified metadata from the real workbook — ' + esc(T.bookTitle) + '.</p></div>' +
        '<span class="chip chip--warn">PARTIAL · full PDF not bundled</span></div>' +
        '<p class="panel-note">Book facts below were verified against the real workbook PDF (pymupdf text extraction, 2026-12-22). The <b>full book PDF is Not Yet Available</b> in this prototype — only the 2-page free sample is bundled.</p>' +
        '<div class="book-meta">' +
        '<div><b>Pages</b><span>' + esc(b.pages) + ' pages</span></div>' +
        '<div><b>Age (book)</b><span>' + esc(b.age) + '</span></div>' +
        '<div><b>Source file</b><span>' + esc(b.file) + '</span></div>' +
        '</div>' +
        '<div class="book-block"><h3>Book parts (' + b.parts.length + ')</h3><div class="parts-list">' +
        b.parts.map(function (pt) {
          return '<div class="part-row"><b>' + esc(pt.part) + '</b> <small>p.' + esc(pt.pages) +
            (pt.words ? ' · ' + esc(pt.words.join(', ')) : '') +
            (pt.note ? ' · ' + esc(pt.note) : '') +
            (pt.tracks ? ' · ' + esc(pt.tracks) : '') + '</small></div>';
        }).join('') +
        '</div></div>';
      b.groups.forEach(function (g) {
        if (g.kind === 'text') {
          html += '<div class="book-block"><h3>' + esc(g.label) + '</h3><p>' + esc(g.items.join(' ')) + '</p></div>';
        } else {
          html += '<div class="book-block"><h3>' + esc(g.label) + ' (' + g.items.length + ')</h3><div class="chips">' +
            g.items.map(function (x) { return '<span class="word-chip">' + esc(x) + '</span>'; }).join('') +
            '</div></div>';
        }
      });
      if (b.pageRefsUsed.length) {
        html += '<div class="book-block"><h3>Page references used by the 64 missions</h3><ul class="ref-list">' +
          b.pageRefsUsed.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>';
      }
      html += '<p class="panel-note" style="margin-top:12px">Verified: ' + esc(b.verified) + '</p>';
      p.innerHTML = html;
    }

    /* ---------------- boot ---------------- */
    syncBandUI();
    markVisited('listen');
    renderListen();
    // keep state note that the theme page opened
    var s = readState(); var t = getThemeState(s, themeNo);
    t.visited.theme = (t.visited.theme || 0) + 1; writeState(s);
    emit('theme_opened', { theme: themeNo, band: band });
  }

  function boot() {
    if (document.body.classList.contains('hub')) initHub();
    else if (document.body.classList.contains('theme-page') && !document.body.classList.contains('lock-page')) initTheme();
    // lock-page: intentionally no activity script runs (no TTS, no quiz, no games)
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
