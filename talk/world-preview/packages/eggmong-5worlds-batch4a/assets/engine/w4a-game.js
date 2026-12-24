/* ============================================================
   EGGMONG 5 Worlds Batch 4A — shared GAME shell
   4 exclusive age bands · 5 rounds per session · no timer · no penalty
   Every game supplies its own hands-on mechanic in game.js and calls ctx.complete().
   No network, no microphone, no forced timers, single localStorage key.
   ============================================================ */
(function () {
  'use strict';

  var PRAISES = ['Wonderful! ⭐', 'Great job! 🎉', 'You did it! 🌟', 'Amazing! ✨', 'Super! 🏆'];

  function boot(cfg) {
    var W = window.W54A;
    var esc = W.esc;
    var app = document.getElementById('app');
    var confettiLayer = document.getElementById('confettiLayer');
    var srLive = document.getElementById('srLive');
    var muteBtn = document.getElementById('muteBtn');
    var voiceBtn = document.getElementById('voiceBtn');
    var PER = 5;
    /* QA-only accelerator: ?qaspeed=1 shortens animation/advance waits (never used by the normal pages). */
    var QA_SPEED = (typeof window.location !== 'undefined' && window.location.search.indexOf('qaspeed=1') !== -1) ? 0.2 : 1;

    var state = {
      screen: 'home',
      band: W.getBand(),
      rounds: [],
      idx: 0,
      locked: false,
      done: false,
      stars: 0,
      hintsUsed: 0,
      firstTry: 0,
      attemptsThisRound: 0,
      token: 0,
      timers: [],
      results: []
    };

    function clearTimers() {
      for (var i = 0; i < state.timers.length; i++) window.clearTimeout(state.timers[i]);
      state.timers = [];
    }
    function later(fn, ms) {
      var d = ms * QA_SPEED;
      if (QA_SPEED < 1) d = Math.max(d, ms >= 800 ? 1000 : (ms >= 400 ? 260 : 8));
      d = Math.max(1, Math.round(d));
      var t = window.setTimeout(fn, d);
      state.timers.push(t);
      return t;
    }

    function syncToggles() {
      if (muteBtn) {
        var m = W.isMuted();
        muteBtn.textContent = m ? '🔇 Sound off' : '🔊 Sound on';
        muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
        muteBtn.setAttribute('aria-label', m ? 'Sound is off. Tap to turn sounds on.' : 'Sound is on. Tap to mute sounds.');
      }
      if (voiceBtn) {
        var v = W.isVoiceOn();
        voiceBtn.textContent = v ? '🗣 Voice on' : '🗣 Voice off';
        voiceBtn.setAttribute('aria-pressed', v ? 'true' : 'false');
        voiceBtn.setAttribute('aria-label', v ? 'Voice guide is on. Tap to turn the voice guide off.' : 'Voice guide is off. Tap to turn it on.');
      }
    }
    if (muteBtn) muteBtn.addEventListener('click', function () {
      W.setMuted(!W.isMuted()); syncToggles(); if (!W.isMuted()) W.SFX.tap();
    });
    if (voiceBtn) voiceBtn.addEventListener('click', function () {
      W.setVoice(!W.isVoiceOn()); syncToggles(); if (W.isVoiceOn()) W.speak('Voice guide on');
    });

    function bandObj(id) { return W.bandObj(id); }
    function bandLabel(id) { return bandObj(id).label; }

    /* ================= HOME ================= */
    function renderHome() {
      state.screen = 'home';
      clearTimers();
      W.stopSpeak();
      var rec = W.getGameRec(cfg.id) || {};
      var bandsHtml = W.BANDS.map(function (b) {
        var on = b.id === state.band;
        return '<button class="band-btn' + (on ? ' is-on' : '') + '" type="button" data-band="' + b.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="band-name">' + esc(b.label) + '</span>' +
          '<span class="band-note">' + esc((cfg.bandNotes && cfg.bandNotes[b.id]) || '') + '</span>' +
          '</button>';
      }).join('');
      var how = (cfg.howTo || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      var stars = rec.stars || 0, rounds = rec.rounds || 0;
      var badges = rec.badges || [];

      app.innerHTML =
        '<section class="screen" data-screen="home" data-game="' + esc(cfg.id) + '">' +
          '<div class="hero card">' +
            '<img class="mascot" src="../../assets/chars/' + esc(cfg.mascot) + '" alt="' + esc(cfg.mascotName || 'EGGMONG friend') + '" width="96" height="96">' +
            '<p class="kicker">' + esc(cfg.kicker) + '</p>' +
            '<h1>' + esc(cfg.title) + '</h1>' +
            '<p class="sub">' + esc(cfg.sub) + '</p>' +
            '<p class="mascot-line">' + esc(cfg.mascotLine || '') + '</p>' +
          '</div>' +
          '<section class="panel card" aria-labelledby="bandH">' +
            '<h2 id="bandH">1. Pick your level</h2>' +
            '<p class="panel-note">Ages are only a guide (BABY [2,4) · KIDS [4,6) · JUNIOR [6,8) · EXPLORER [8,12)). No birthday is asked and nothing is uploaded.</p>' +
            '<div class="band-grid" role="group" aria-label="Age level">' + bandsHtml + '</div>' +
            '<p class="band-current" id="bandCurrent">Selected: <b>' + esc(bandLabel(state.band)) + '</b> · 4 exclusive levels · ' + PER + ' rounds per play</p>' +
            '<button class="btn-gold btn-play" id="playBtn" type="button">▶ Play Now (' + esc(bandObj(state.band).short) + ')</button>' +
          '</section>' +
          '<section class="panel card" aria-labelledby="howH">' +
            '<h2 id="howH">2. How it works</h2>' +
            '<ul class="tips">' + how + '</ul>' +
            '<p class="fine">Local prototype · $0 · no ads · no accounts · no data uploaded · no microphone · no forced timer. One localStorage key (eggmong_5w4a_v1) remembers stars on this device only.</p>' +
          '</section>' +
          '<section class="panel card" aria-labelledby="progH">' +
            '<h2 id="progH">Your progress on this device</h2>' +
            '<p class="progress-line" id="progressLine">⭐ ' + stars + ' stars · 🎯 ' + rounds + ' rounds · 🏅 ' + (badges.length ? esc(badges.join(', ')) : 'No badge yet') + '</p>' +
            '<p class="fine">' + esc(cfg.factNote || '') + '</p>' +
          '</section>' +
          '<p class="foot-note"><a class="btn-soft" href="../../index.html">🏠 Back to the Batch 4A hub</a></p>' +
        '</section>';

      Array.prototype.forEach.call(app.querySelectorAll('.band-btn'), function (btn) {
        btn.addEventListener('click', function () {
          state.band = btn.getAttribute('data-band');
          W.setBand(state.band);
          W.SFX.tap();
          renderHome();
          W.speak(bandObj(state.band).label);
        });
      });
      var playBtn = document.getElementById('playBtn');
      if (playBtn) playBtn.addEventListener('click', startSession);
    }

    /* ================= SESSION ================= */
    function startSession() {
      clearTimers();
      state.rounds = cfg.rounds(state.band) || [];
      state.idx = 0; state.stars = 0; state.hintsUsed = 0; state.firstTry = 0;
      state.results = [];
      W.emit('round_started', {
        game_id: cfg.id, band: state.band, band_label: bandLabel(state.band),
        session_len: state.rounds.length, auto_next_ready: true
      });
      state.screen = 'play';
      renderRound();
    }

    function roundProgressText() {
      var dots = '';
      for (var i = 0; i < state.rounds.length; i++) dots += (i < state.idx ? '●' : (i === state.idx ? '◉' : '○'));
      return dots;
    }

    function speakRound() {
      var r = state.rounds[state.idx];
      var text = (r && r.speech) ? r.speech : (r ? r.prompt : '');
      W.speak(text, { lang: (r && r.lang) || 'en-US' });
    }

    function renderRound() {
      clearTimers();
      W.stopSpeak();
      state.locked = false; state.done = false;
      state.attemptsThisRound = 0;
      var token = ++state.token;
      var round = state.rounds[state.idx];
      var band = bandObj(state.band);

      app.innerHTML =
        '<section class="screen" data-screen="play" data-game="' + esc(cfg.id) + '" data-band="' + esc(state.band) + '" data-round="' + (state.idx + 1) + '">' +
          '<div class="play-head">' +
            '<span class="progress" id="progressDots" aria-hidden="true">' + roundProgressText() + '</span>' +
            '<span class="band-pill" id="bandPill">' + esc(band.label) + '</span>' +
            '<span class="q-count" id="roundCount">' + (state.idx + 1) + ' / ' + state.rounds.length + '</span>' +
          '</div>' +
          '<div class="prompt-card card">' +
            '<p class="prompt-text" id="promptText">' + esc(round.prompt) + '</p>' +
            '<div class="prompt-row">' +
              '<button class="btn-blue hear-btn" id="hearBtn" type="button">🔊 Hear it</button>' +
              '<button class="hint-btn" id="hintBtn" type="button">💡 Hint</button>' +
            '</div>' +
          '</div>' +
          '<p class="hint-bubble" id="hintLine" role="status" hidden></p>' +
          '<div class="stage card" id="stage" data-game="' + esc(cfg.id) + '" data-round="' + (state.idx + 1) + '"></div>' +
          '<p class="praise-banner" id="praiseBanner" role="status" hidden></p>' +
          '<p class="foot-note"><a class="btn-soft" href="../../index.html">🏠 Hub</a></p>' +
        '</section>' +
        '<div id="srLive2" class="sr-only" aria-live="polite"></div>';

      var stage = document.getElementById('stage');
      var promptEl = document.getElementById('promptText');
      var hintLine = document.getElementById('hintLine');
      var praiseEl = document.getElementById('praiseBanner');

      function setHint(text, cls) {
        if (!text) return;
        hintLine.textContent = text;
        hintLine.hidden = false;
        hintLine.dataset.kind = cls || 'try';
      }

      var ctx = {
        gameId: cfg.id,
        band: state.band,
        bandLabel: band.label,
        round: round,
        roundNo: state.idx,
        total: state.rounds.length,
        stage: stage,
        promptEl: promptEl,
        W: W,
        esc: esc,
        shuffle: W.shuffle,
        speak: function (text, lang) { return W.speak(text, { lang: lang || 'en-US' }); },
        sfx: function (name) { if (W.SFX[name]) W.SFX[name](); },
        setPrompt: function (text) { promptEl.textContent = text; if (round) round.prompt = text; },
        setSpeech: function (text, lang) { round.speech = text; if (lang) round.lang = lang; },
        setHint: function (text) { round.hint = text; },
        hint: function () {
          var h = typeof round.hint === 'function' ? round.hint() : (round.hint || round.speech || round.prompt || 'Look closely and try again.');
          state.hintsUsed += 1;
          state.attemptsThisRound += 1;
          W.SFX.tap();
          setHint(h, 'hint');
          W.speak(h);
          return h;
        },
        oops: function (msg, speakIt) {
          state.attemptsThisRound += 1;
          W.SFX.oops();
          if (msg) setHint(msg, 'try');
          if (speakIt) W.speak(msg);
          return false;
        },
        note: function (msg) { if (msg) setHint(msg, 'try'); return false; },
        say: function (text, lang) { return W.speak(text, { lang: lang || 'en-US' }); },
        later: function (fn, ms) {
          return later(function () { if (token === state.token) fn(); }, ms);
        },
        lock: function () { state.locked = true; },
        unlock: function () { state.locked = false; },
        isLocked: function () { return state.locked; },
        isDone: function () { return state.done; },
        complete: function (opt) {
          if (state.done) return;
          state.done = true; state.locked = true;
          var o = opt || {};
          var praise = o.praise || PRAISES[state.idx % PRAISES.length];
          var firstTry = state.attemptsThisRound === 0;
          if (firstTry) state.firstTry += 1;
          state.stars += 1;
          praiseEl.textContent = praise;
          praiseEl.hidden = false;
          if (stage) stage.classList.add('is-done');
          W.SFX.correct();
          later(function () { W.SFX.win(); }, 260);
          W.confetti(confettiLayer, 30);
          var live = document.getElementById('srLive2');
          if (live) live.textContent = praise;
          state.results.push({
            round: state.idx + 1, first_try: firstTry, attempts: state.attemptsThisRound + 1,
            hint_used: state.attemptsThisRound > 0,
            round_id: round.qaId || (cfg.id + '-' + state.band + '-' + (state.idx + 1))
          });
          W.emit('answer', {
            game_id: cfg.id, band: state.band, band_label: band.label,
            question_id: round.qaId || (cfg.id + '-' + state.band + '-' + (state.idx + 1)),
            round_no: state.idx + 1, first_try_correct: firstTry,
            hint_used: state.attemptsThisRound > 0, attempts: state.attemptsThisRound + 1,
            answered_at: new Date().toISOString()
          });
          later(function () {
            if (state.idx + 1 < state.rounds.length) {
              state.idx += 1;
              renderRound();
            } else {
              finishSession();
            }
          }, o.delay == null ? 1050 : o.delay);
        }
      };

      var hearBtn = document.getElementById('hearBtn');
      if (hearBtn) hearBtn.addEventListener('click', function () { speakRound(); W.SFX.tap(); });
      var hintBtn = document.getElementById('hintBtn');
      if (hintBtn) hintBtn.addEventListener('click', function () { ctx.hint(); });

      try {
        cfg.render(ctx);
      } catch (err) {
        if (window.console && console.error) console.error('game render error', err);
        stage.innerHTML = '<p class="stage-caption">Something went wrong in this round.</p>';
      }
      if (cfg.autoSpeak !== false) {
        later(function () { speakRound(); }, 250);
      }
    }

    /* ================= COMPLETE ================= */
    function finishSession() {
      state.screen = 'complete';
      clearTimers();
      W.stopSpeak();
      var rec = W.getGameRec(cfg.id) || {};
      var totalStars = (rec.stars || 0) + state.stars;
      var badge = typeof cfg.badge === 'function' ? cfg.badge(state.band) : (cfg.badge || 'World Explorer');
      var badges = (rec.badges || []).slice();
      if (badges.indexOf(badge) === -1) badges.push(badge);
      var bandsPlayed = (rec.bandsPlayed || []).slice();
      if (bandsPlayed.indexOf(state.band) === -1) bandsPlayed.push(state.band);
      W.updateGame(cfg.id, {
        rounds: (rec.rounds || 0) + 1,
        stars: totalStars,
        badges: badges,
        bandsPlayed: bandsPlayed,
        bestFirstTry: Math.max(rec.bestFirstTry || 0, state.firstTry),
        lastBand: state.band,
        lastPlayedAt: new Date().toISOString()
      });
      W.emit('round_completed', {
        game_id: cfg.id, band: state.band, band_label: bandLabel(state.band),
        questions: state.results, first_try_correct_count: state.firstTry,
        hint_used_count: state.results.length - state.firstTry,
        stars: state.stars, badge: badge, completed_at: new Date().toISOString(),
        auto_next_ready: true
      });
      W.SFX.win();
      W.confetti(confettiLayer, 36);

      var starSvg = '<span class="star"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFD54F" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg></span>';
      var starRow = '';
      for (var i = 0; i < state.rounds.length; i++) starRow += starSvg;
      var fact = (cfg.completeFact && cfg.completeFact(state.band)) || '';

      app.innerHTML =
        '<section class="screen" data-screen="complete" data-game="' + esc(cfg.id) + '" data-band="' + esc(state.band) + '">' +
          '<div class="card done-card">' +
            '<p class="kicker">' + esc(cfg.kicker) + '</p>' +
            '<h2 id="doneTitle">🎉 ' + esc(cfg.title) + ' — complete!</h2>' +
            '<div class="star-row" id="starRow" aria-label="5 of 5 stars">' + starRow + '</div>' +
            '<p class="badge-medal" id="badgeMedal">🏅 ' + esc(badge) + '</p>' +
            '<p class="done-line" id="doneLine">' + state.rounds.length + ' of ' + state.rounds.length + ' rounds · ' + esc(bandLabel(state.band)) + ' · ' + state.stars + ' stars</p>' +
            '<p class="done-stars">First-try stars: ' + state.firstTry + ' / ' + state.rounds.length + ' · Hints used: ' + state.hintsUsed + '</p>' +
            '<p class="done-total">⭐ ' + totalStars + ' total stars for this game on this device</p>' +
            (fact ? '<p class="done-fact">' + esc(fact) + '</p>' : '') +
            '<div class="done-actions">' +
              '<button class="btn-gold" id="playAgainBtn" type="button">▶ Play again</button>' +
              '<button class="btn-blue" id="changeLevelBtn" type="button">↩ Change level</button>' +
              '<a class="btn-soft" href="../../index.html" id="backHomeBtn">🏠 Back to the Batch 4A hub</a>' +
            '</div>' +
          '</div>' +
        '</section>';

      var again = document.getElementById('playAgainBtn');
      if (again) again.addEventListener('click', function () { W.SFX.tap(); startSession(); });
      var change = document.getElementById('changeLevelBtn');
      if (change) change.addEventListener('click', function () { W.SFX.tap(); renderHome(); });
    }

    /* ================= boot ================= */
    if (cfg.world === 'brain' || cfg.world === 'science' || cfg.world === 'life') document.body.classList.add(cfg.world);
    if (cfg.promptTitle && document.title.indexOf(cfg.title) === -1) document.title = cfg.title + ' · ' + document.title;
    syncToggles();

    window.W54AGAME = {
      id: cfg.id, no: cfg.no, world: cfg.world,
      version: '1.0',
      getState: function () {
        return {
          screen: state.screen, band: state.band, round: state.idx + 1,
          total: state.rounds.length, stars: state.stars,
          hintsUsed: state.hintsUsed, firstTry: state.firstTry,
          results: state.results.slice(), done: state.done, locked: state.locked
        };
      },
      goHome: renderHome,
      start: startSession
    };

    renderHome();
  }

  window.W54AGame = { boot: boot };
})();
