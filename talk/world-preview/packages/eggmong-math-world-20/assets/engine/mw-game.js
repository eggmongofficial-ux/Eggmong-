/* ============================================================
   EGGMONG Math World 20 — shared NEW GAME engine
   Rule-based visual-math engine (4 exclusive age bands, no timer, no penalty).
   Reads window.MW_DECK (built from Math 800 bank + per-game generator) and
   window.MW_GAME ({id, no, mech}). No network, no microphone, no timer.
   ============================================================ */
(function () {
  'use strict';

  function boot(cfg) {
    var deck = window.MW_DECK;
    var mech = cfg.mech || {};
    var MW = window.MW;
    var esc = MW.esc;
    var app = document.getElementById('app');
    var confettiLayer = document.getElementById('confettiLayer');
    var srLive = document.getElementById('srLive');
    var muteBtn = document.getElementById('muteBtn');

    var PER_SESSION = 5;
    var bands = deck.bands;
    var items = deck.items;

    var rec = MW.getGameRec(cfg.id) || {};
    var state = {
      screen: 'home',
      band: rec.band || 'kids',
      session: [],
      idx: 0,
      locked: false,
      wrongInQ: 0,
      helpedInRound: 0,
      starsEarned: 0,
      firstTryCorrect: 0,
      answers: []
    };
    var validBand = false;
    for (var bi = 0; bi < bands.length; bi++) if (bands[bi].id === state.band) validBand = true;
    if (!validBand) state.band = 'kids';

    function bandObj(id) {
      for (var i = 0; i < bands.length; i++) if (bands[i].id === id) return bands[i];
      return bands[0];
    }
    function bandLabel(id) { return bandObj(id).label; }
    function deckFor(band) { return items.filter(function (it) { return it.band === band; }); }
    function current() { return state.session[state.idx] || null; }
    function same(a, b) { return String(a) === String(b); }

    function syncMute() {
      if (!muteBtn) return;
      var m = MW.isMuted();
      muteBtn.textContent = m ? '🔇 Sound off' : '🔊 Sound on';
      muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
      muteBtn.setAttribute('aria-label', m ? 'Sound is off. Tap to turn on.' : 'Sound is on. Tap to mute.');
    }

    /* ---------- HOME ---------- */
    function renderHome() {
      state.screen = 'home';
      MW.stopSpeak();
      var bandsHtml = bands.map(function (b) {
        var on = b.id === state.band;
        return '<button class="band-btn' + (on ? ' is-on' : '') + '" type="button" data-band="' + b.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="band-name">' + esc(b.label) + '</span>' +
          '<span class="band-note">' + esc(deck.bandNotes[b.id] || '') + '</span>' +
          '</button>';
      }).join('');
      var r = MW.getGameRec(cfg.id) || {};
      var stars = r.stars || 0, rounds = r.rounds || 0;
      var badges = (r.badges || []);
      var stats = deck.stats;
      var sourceLine = stats.linked > 0
        ? 'Math 8 books · ' + stats.linked + ' linked bank questions + ' + stats.generated + ' interactive mechanic items (' + stats.total + ' total)'
        : 'Interactive mechanic generator · ' + stats.total + ' items linked to Book ' + deck.books.join(' & Book ');

      app.innerHTML =
        '<section class="screen" data-screen="home">' +
          '<div class="hero card">' +
            '<img class="mascot" src="' + esc(deck.mascot.img) + '" alt="' + esc(deck.mascot.name) + ' the EGGMONG friend" width="96" height="96">' +
            '<p class="kicker">' + esc(deck.kicker) + '</p>' +
            '<h1>' + esc(deck.title) + '</h1>' +
            '<p class="sub">' + esc(deck.subtitle) + '</p>' +
            '<p class="mascot-line">' + esc(deck.mascot.line) + '</p>' +
          '</div>' +
          '<section class="panel card" aria-labelledby="bandH">' +
            '<h2 id="bandH">1. Pick your level</h2>' +
            '<p class="panel-note">Ages are only a guide. No birthday is asked and nothing is uploaded.</p>' +
            '<div class="band-grid" role="group" aria-label="Age level">' + bandsHtml + '</div>' +
            '<p class="band-current" id="bandCurrent">Selected: <b>' + esc(bandLabel(state.band)) + '</b> · ' + deckFor(state.band).length + ' items · ' + PER_SESSION + ' per round · ' + bandObj(state.band).choices + ' choices</p>' +
            '<button class="btn-gold btn-play" id="playBtn" type="button">▶ Play Now (' + esc(bandLabel(state.band)) + ' · ' + PER_SESSION + ')</button>' +
          '</section>' +
          '<section class="panel card" aria-labelledby="howH">' +
            '<h2 id="howH">2. How it works</h2>' +
            '<ul class="tips">' +
              '<li><b>Tap and move:</b> each game has its own hands-on picture — tap slices, coins, arrows, plates or numbers to find the answer.</li>' +
              '<li><b>No timer, no penalty:</b> a wrong tap only shows a gentle hint. On the second try the answer glows and we finish it together.</li>' +
              '<li><b>5 questions per round:</b> finish a round to earn 5 stars and a badge, then play again for 5 new questions.</li>' +
              '<li><b>Voice and sound:</b> the prompt can be read aloud (device speech) — use the Sound button to mute everything.</li>' +
            '</ul>' +
            '<p class="fine">Local prototype · no ads · no data uploaded · no microphone · no accounts. Stars, badges and the chosen level stay in this device\'s single localStorage key only.</p>' +
          '</section>' +
          '<section class="panel card progress-card" aria-labelledby="progH">' +
            '<h2 id="progH">Your progress on this device</h2>' +
            '<p class="progress-line">⭐ ' + stars + ' stars · 🎯 ' + rounds + ' rounds · 🏅 ' + (badges.length ? esc(badges.join(', ')) : 'No badge yet') + '</p>' +
            '<p class="fine">' + esc(sourceLine) + '</p>' +
          '</section>' +
          '<p class="foot-note"><a class="btn-soft" href="../../index.html">🏠 Back to the Math World 20 launcher</a></p>' +
        '</section>';

      var bandBtns = app.querySelectorAll('.band-btn');
      Array.prototype.forEach.call(bandBtns, function (btn) {
        btn.addEventListener('click', function () {
          state.band = btn.getAttribute('data-band');
          MW.updateGame(cfg.id, { band: state.band });
          MW.SFX.tap();
          renderHome();
        });
      });
      var playBtn = document.getElementById('playBtn');
      if (playBtn) playBtn.addEventListener('click', startSession);
    }

    /* ---------- session ---------- */
    function startSession() {
      var src = deckFor(state.band);
      var r = MW.getGameRec(cfg.id) || {};
      var cursors = r.cursors || {};
      var start = (cursors[state.band] || 0) % src.length;
      state.session = [];
      for (var i = 0; i < PER_SESSION; i++) state.session.push(src[(start + i) % src.length]);
      cursors[state.band] = (start + PER_SESSION) % src.length;
      MW.updateGame(cfg.id, { band: state.band, cursors: cursors });
      state.idx = 0;
      state.helpedInRound = 0;
      state.starsEarned = 0;
      state.firstTryCorrect = 0;
      state.answers = [];
      MW.emit('round_started', {
        game_id: cfg.id, band: state.band, band_label: bandLabel(state.band),
        session_len: PER_SESSION, auto_next_ready: true
      });
      renderPlay();
    }

    function choiceList(q) {
      var b = bandObj(state.band);
      var ch = MW.shuffle(q.choices || []);
      var want = Math.min(b.choices, ch.length);
      var out = [];
      var hasAns = false;
      for (var i = 0; i < ch.length && out.length < want; i++) {
        if (i === 0 && !same(ch[i], q.answer)) {
          // always keep room for the correct answer
          continue;
        }
        out.push(ch[i]);
        if (same(ch[i], q.answer)) hasAns = true;
      }
      if (!hasAns) out[0] = q.answer;
      if (out.length < want) {
        for (var j = 0; j < ch.length && out.length < want; j++) {
          if (out.indexOf(ch[j]) === -1) out.push(ch[j]);
        }
      }
      return MW.shuffle(out);
    }

    function renderPlay() {
      state.screen = 'play';
      state.locked = false;
      state.wrongInQ = 0;
      var q = current();
      var b = bandObj(state.band);
      var dots = '';
      for (var i = 0; i < state.session.length; i++) {
        dots += (i < state.idx ? '●' : (i === state.idx ? '◉' : '○'));
      }
      var selfAnswer = !!q.selfAnswer || !!mech.selfAnswer;
      var choicesHtml = '';
      if (!selfAnswer) {
        var opts = choiceList(q);
        choicesHtml = opts.map(function (v) {
          var inner = mech.choiceHtml ? mech.choiceHtml(v, q) : '<span class="opt-label">' + esc(v) + '</span>';
          var extra = mech.choiceClass ? ' ' + mech.choiceClass(v, q) : '';
          return '<button class="option' + extra + '" type="button" data-choice-value="' + esc(v) + '" aria-label="Answer ' + esc(v) + '">' + inner + '</button>';
        }).join('');
      }
      app.innerHTML =
        '<section class="screen" data-screen="play" data-band="' + esc(state.band) + '">' +
          '<div class="play-head">' +
            '<span class="progress" aria-label="Question ' + (state.idx + 1) + ' of ' + state.session.length + '">' + dots + '</span>' +
            '<span class="band-pill">' + esc(b.label) + '</span>' +
            '<span class="q-count">' + (state.idx + 1) + ' / ' + state.session.length + '</span>' +
          '</div>' +
          '<div class="prompt-card card">' +
            '<p class="prompt-text" id="promptText">' + esc(q.prompt) + '</p>' +
            '<button class="btn-blue hear-btn" id="hearBtn" type="button">🔊 Hear it again</button>' +
          '</div>' +
          '<div class="stage card" id="stage" data-viz="' + esc((q.viz && q.viz.kind) || 'none') + '"></div>' +
          (selfAnswer ? '' : '<div class="options" id="choices" data-count="' + Math.min(b.choices, (q.choices || []).length) + '" role="group" aria-label="Answer choices">' + choicesHtml + '</div>') +
          '<p class="hint" id="hintMsg" role="status" aria-live="polite"></p>' +
          '<div class="play-foot"><button class="btn-soft" id="leaveBtn" type="button">↩ Change level</button></div>' +
        '</section>';

      var stageEl = document.getElementById('stage');
      var api = {
        band: state.band, bandLabel: b.label,
        answer: submit,
        isLocked: function () { return state.locked; },
        wrongCount: function () { return state.wrongInQ; },
        sound: function (name) { if (MW.SFX[name]) MW.SFX[name](); else MW.SFX.tap(); },
        speak: MW.speak, esc: esc
      };
      try {
        if (mech.mountStage) mech.mountStage(stageEl, q, api);
      } catch (e) {
        stageEl.innerHTML = '<p class="stage-fallback">Visual helper unavailable — use the answer cards below.</p>';
      }

      var optBtns = app.querySelectorAll('.option');
      Array.prototype.forEach.call(optBtns, function (btn) {
        btn.addEventListener('click', function () {
          if (state.locked) return;
          var val = btn.getAttribute('data-choice-value');
          if (mech.onChoiceTap) { try { mech.onChoiceTap(btn, val, q, api); } catch (e) {} }
          submit(val, btn);
        });
      });
      var hearBtn = document.getElementById('hearBtn');
      if (hearBtn) hearBtn.addEventListener('click', function () {
        MW.SFX.tap();
        MW.speak(q.speech || q.prompt);
      });
      var leaveBtn = document.getElementById('leaveBtn');
      if (leaveBtn) leaveBtn.addEventListener('click', function () { MW.stopSpeak(); renderHome(); });
      window.setTimeout(function () { if (state.screen === 'play') MW.speak(q.speech || q.prompt); }, 220);
    }

    var PRAISE = ['Yes! Great job!', 'Well done!', 'Awesome thinking!', 'You got it!', 'Super work!'];

    function submit(value, btn) {
      if (state.locked) return;
      var q = current();
      if (!q) return;
      if (same(value, q.answer)) {
        onCorrect(q, value, btn);
      } else {
        onWrong(q, value, btn);
      }
    }

    function onCorrect(q, value, btn) {
      state.locked = true;
      if (btn) { btn.classList.add('is-correct'); btn.setAttribute('aria-pressed', 'true'); }
      var stageEl = document.getElementById('stage');
      if (stageEl && mech.onCorrect) { try { mech.onCorrect(stageEl, q); } catch (e) {} }
      MW.SFX.correct();
      MW.confetti(confettiLayer, 14);
      state.starsEarned += 1;
      var firstTry = state.wrongInQ === 0;
      if (firstTry) state.firstTryCorrect += 1;
      else state.helpedInRound += 1;
      state.answers.push({
        question_id: q.question_id || q.id, book_id: q.book, source_type: q.sourceType,
        skill: q.skill, first_try_correct: firstTry, hint_used: !firstTry, attempts: state.wrongInQ + 1
      });
      MW.emit('answer', {
        game_id: cfg.id, band: state.band, book_id: q.book, question_id: q.question_id || q.id,
        source_type: q.sourceType, skill: q.skill, first_try_correct: firstTry, hint_used: !firstTry,
        attempts: state.wrongInQ + 1, answered_at: new Date().toISOString()
      });
      var line = PRAISE[state.idx % PRAISE.length];
      var hintEl = document.getElementById('hintMsg');
      if (hintEl) { hintEl.textContent = '✅ ' + line + ' ' + (q.explanation || ''); hintEl.className = 'hint is-good'; }
      if (srLive) srLive.textContent = line;
      MW.speak(line);
      window.setTimeout(function () {
        state.idx += 1;
        if (state.idx >= state.session.length) finishSession();
        else renderPlay();
      }, 1250);
    }

    function onWrong(q, value, btn) {
      state.wrongInQ += 1;
      if (btn) {
        btn.classList.add('is-wrong');
        window.setTimeout(function () { btn.classList.remove('is-wrong'); }, 500);
      }
      MW.SFX.wrong();
      var h = document.getElementById('hintMsg');
      var stageEl = document.getElementById('stage');
      if (state.wrongInQ === 1) {
        if (h) { h.className = 'hint is-try'; h.textContent = '💡 Try again! ' + (q.hint || ''); }
        if (stageEl && mech.onWrong) { try { mech.onWrong(stageEl, q, 1); } catch (e) {} }
        MW.speak('Try again! ' + (q.hint || ''));
      } else {
        if (h) { h.className = 'hint is-glow-text'; h.textContent = '✨ Let\'s do it together. ' + (q.hint || '') + ' Tap the glowing answer.'; }
        var correctBtn = app.querySelector('.option[data-choice-value="' + String(q.answer).replace(/"/g, '\\"') + '"]');
        if (correctBtn) correctBtn.classList.add('is-glow');
        if (stageEl && mech.showCorrect) { try { mech.showCorrect(stageEl, q); } catch (e) {} }
        MW.speak('Let us do it together. ' + (q.hint || ''));
      }
      if (srLive) srLive.textContent = h ? h.textContent : '';
    }

    /* ---------- DONE ---------- */
    function finishSession() {
      state.screen = 'done';
      MW.SFX.win();
      MW.confetti(confettiLayer, 30);
      var r = MW.getGameRec(cfg.id) || {};
      var badges = (r.badges || []).slice();
      if (badges.indexOf(deck.badge.title) === -1) badges.push(deck.badge.title);
      var next = MW.updateGame(cfg.id, {
        band: state.band,
        rounds: (r.rounds || 0) + 1,
        stars: (r.stars || 0) + state.starsEarned,
        badges: badges,
        bestFirstTry: Math.max(r.bestFirstTry || 0, state.firstTryCorrect),
        lastPlayedAt: new Date().toISOString()
      });
      MW.emit('round_completed', {
        game_id: cfg.id, band: state.band, band_label: bandLabel(state.band),
        questions: state.answers.slice(),
        first_try_correct_count: state.firstTryCorrect, hint_used_count: state.helpedInRound,
        stars: state.starsEarned, badge: deck.badge.title,
        completed_at: new Date().toISOString(), auto_next_ready: true
      });

      var starSvg = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.2l3 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.4 6 20.6l1.2-6.7L2.3 9.2 9 8.3z" fill="#FFD54F" stroke="#F2B705" stroke-width="1.2" stroke-linejoin="round"/></svg>';
      var starRow = '';
      for (var i = 0; i < state.session.length; i++) {
        starRow += '<span class="star' + (i < state.starsEarned ? '' : ' star-empty') + '">' + starSvg + '</span>';
      }

      app.innerHTML =
        '<section class="screen" data-screen="done">' +
          '<div class="done-card card">' +
            '<p class="kicker">' + esc(deck.kicker) + '</p>' +
            '<div class="star-row" aria-label="' + state.starsEarned + ' stars">' + starRow + '</div>' +
            '<h2>🎉 Hooray! You did it!</h2>' +
            '<p class="badge-medal">' + esc(deck.badge.emoji) + ' ' + esc(deck.badge.title) + '</p>' +
            '<p class="done-line">' + esc(deck.badge.line) + '</p>' +
            '<p class="done-stars">' + state.starsEarned + ' / ' + state.session.length + ' stars this round · ' + state.firstTryCorrect + ' first try correct · ' + state.helpedInRound + ' with a hint</p>' +
            '<p class="done-total">Total on this device: ' + next.stars + ' ⭐ · ' + next.rounds + ' rounds</p>' +
            '<div class="done-actions">' +
              '<button class="btn-gold" id="againBtn" type="button">▶ Play again</button>' +
              '<button class="btn-soft" id="changeBtn" type="button">↩ Change level</button>' +
              '<a class="btn-soft" href="../../index.html">🏠 Back to Home</a>' +
            '</div>' +
          '</div>' +
        '</section>';

      MW.speak(deck.badge.speech);
      document.getElementById('againBtn').addEventListener('click', function () { MW.SFX.tap(); startSession(); });
      document.getElementById('changeBtn').addEventListener('click', function () { MW.SFX.tap(); renderHome(); });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', function () {
        var m = MW.setMuted(!MW.isMuted());
        syncMute();
        if (!m) MW.SFX.tap();
      });
    }
    syncMute();
    renderHome();

    var api = {
      state: state,
      goHome: function () { MW.stopSpeak(); renderHome(); },
      startSession: startSession,
      submit: submit,
      current: current
    };
    window.MW_GAME_INSTANCE = api;
    window.MW20 = {
      version: '1.0',
      storageKey: MW.STORE_KEY,
      gameId: cfg.id,
      getState: function () {
        var q = current();
        return {
          screen: state.screen, band: state.band, idx: state.idx, sessionLen: state.session.length,
          wrongInQ: state.wrongInQ, locked: state.locked, starsEarned: state.starsEarned,
          firstTryCorrect: state.firstTryCorrect,
          q: q ? { id: q.id, question_id: q.question_id, prompt: q.prompt, answer: q.answer, choices: q.choices,
                   book: q.book, skill: q.skill, sourceType: q.sourceType, viz: q.viz, selfAnswer: !!q.selfAnswer } : null,
          session: state.session.map(function (s) { return { id: s.id, question_id: s.question_id, answer: s.answer }; })
        };
      },
      getEvents: MW.getEvents,
      startSession: startSession
    };
    return api;
  }

  window.MWGame = { boot: boot };
})();
