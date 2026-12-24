/* ============================================================
   EGGMONG English World 20 — shared NEW GAME engine
   Rule-based tap-and-choose game (4 exclusive age bands).
   Reads window.EW_DECK (built from English 768 mission data) and
   window.EW_GAME_CONFIG. No network, no microphone, no timer.
   ============================================================ */
(function () {
  'use strict';

  var EW = window.EW;
  var esc = EW.esc;

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function boot(cfg) {
    var deck = window.EW_DECK;
    var app = document.getElementById('app');
    var confettiLayer = document.getElementById('confettiLayer');
    var srLive = document.getElementById('srLive');
    var muteBtn = document.getElementById('muteBtn');

    var PER_SESSION = 5;
    var bands = deck.bands;
    var items = deck.items;

    var state = {
      screen: 'home',
      band: EW.storeGet('band:' + cfg.id, 'kids'),
      session: [],
      idx: 0,
      locked: false,
      wrongInMission: 0,
      helped: 0,
      starsEarned: 0
    };
    if (!bands.some(function (b) { return b.id === state.band; })) state.band = 'kids';

    function bandObj(id) {
      for (var i = 0; i < bands.length; i++) if (bands[i].id === id) return bands[i];
      return bands[0];
    }
    function bandLabel(id) { return bandObj(id).label; }
    function deckFor(band) { return items.filter(function (it) { return it.band === band; }); }

    function syncMute() {
      if (!muteBtn) return;
      var m = EW.isMuted();
      muteBtn.textContent = m ? '🔇 Sound off' : '🔊 Sound on';
      muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
      muteBtn.setAttribute('aria-label', m ? 'Sound is off. Tap to turn on.' : 'Sound is on. Tap to mute.');
    }

    /* ---------- HOME ---------- */
    function renderHome() {
      state.screen = 'home';
      var bandsHtml = bands.map(function (b) {
        var on = b.id === state.band;
        return '<button class="band-btn' + (on ? ' is-on' : '') + '" type="button" data-band="' + b.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="band-name">' + esc(b.label) + '</span>' +
          '<span class="band-note">' + esc(deck.bandNotes[b.id] || '') + '</span>' +
          '</button>';
      }).join('');

      var p = cfg.parents;
      var booksHtml = p.books.map(function (b) {
        return '<li class="book-item"><strong>' + esc(b.title) + '</strong><span class="book-meta">' + esc(b.meta) + '</span>' +
          (b.href ? '<a class="btn-link" href="' + esc(b.href) + '" target="_blank" rel="noopener">' + esc(b.linkLabel) + ' ↗</a>' : '') + '</li>';
      }).join('');
      var freeHtml = p.free.map(function (f) {
        return '<li class="book-item"><strong>' + esc(f.title) + '</strong><span class="book-meta">' + esc(f.meta) + '</span>' +
          (f.href ? '<a class="btn-link" href="' + esc(f.href) + '" target="_blank" rel="noopener">' + esc(f.linkLabel) + ' ↗</a>' : '') + '</li>';
      }).join('');
      var tipsHtml = p.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');

      app.innerHTML =
        '<section class="screen" data-screen="home">' +
          '<div class="hero card">' +
            '<img class="mascot" src="' + esc(deck.mascot.img) + '" alt="' + esc(deck.mascot.name) + ' the EGGMONG friend" width="96" height="96">' +
            '<p class="kicker">' + esc(cfg.kicker) + '</p>' +
            '<h1>' + esc(deck.title) + '</h1>' +
            '<p class="sub">' + esc(deck.subtitle) + '</p>' +
            '<p class="mascot-line">' + esc(deck.mascot.line) + '</p>' +
          '</div>' +
          '<section class="panel card" aria-labelledby="bandH">' +
            '<h2 id="bandH">1. Pick your level</h2>' +
            '<p class="panel-note">Ages are only a guide. No birthday is asked and nothing is uploaded.</p>' +
            '<div class="band-grid" role="group" aria-label="Age level">' + bandsHtml + '</div>' +
            '<p class="band-current" id="bandCurrent">Selected: <b>' + esc(bandLabel(state.band)) + '</b> · ' + deckFor(state.band).length + ' missions · ' + PER_SESSION + ' per round</p>' +
            '<button class="btn-gold btn-play" id="playBtn" type="button">▶ Play Now (' + esc(bandObj(state.band).id.toUpperCase()) + ' · ' + PER_SESSION + ')</button>' +
          '</section>' +
          '<details class="panel card parents" id="parentsPanel">' +
            '<summary>👨‍👩‍👧 Parents Corner</summary>' +
            '<p class="parents-about">' + esc(p.about) + '</p>' +
            '<h3>Workbook</h3><ul class="book-list">' + booksHtml + '</ul>' +
            '<h3>Free at home</h3><ul class="book-list">' + freeHtml + '</ul>' +
            '<h3>Play tips</h3><ul class="tips">' + tipsHtml + '</ul>' +
            '<p class="fine">Local prototype · no ads · no data uploaded · voice uses the device\'s English speech synthesis · no microphone is used.</p>' +
          '</details>' +
          '<p class="foot-note"><a class="btn-soft" href="../../index.html">🏠 Back to the English World 20 launcher</a></p>' +
        '</section>';

      var bandBtns = app.querySelectorAll('.band-btn');
      Array.prototype.forEach.call(bandBtns, function (btn) {
        btn.addEventListener('click', function () {
          state.band = btn.getAttribute('data-band');
          EW.storeSet('band:' + cfg.id, state.band);
          EW.SFX.tap();
          renderHome();
        });
      });
      var playBtn = document.getElementById('playBtn');
      if (playBtn) playBtn.addEventListener('click', startSession);
    }

    /* ---------- PLAY ---------- */
    function startSession() {
      var src = deckFor(state.band);
      var cursorKey = 'cursor:' + cfg.id + ':' + state.band;
      var start = EW.storeGet(cursorKey, 0) % src.length;
      state.session = [];
      for (var i = 0; i < PER_SESSION; i++) state.session.push(src[(start + i) % src.length]);
      EW.storeSet(cursorKey, (start + PER_SESSION) % src.length);
      state.idx = 0;
      state.helped = 0;
      state.starsEarned = 0;
      renderPlay();
    }

    function renderPlay() {
      state.screen = 'play';
      state.locked = false;
      state.wrongInMission = 0;
      var m = state.session[state.idx];
      var b = bandObj(state.band);
      var dots = '';
      for (var i = 0; i < state.session.length; i++) {
        dots += (i < state.idx ? '●' : (i === state.idx ? '◉' : '○'));
      }
      var opts = shuffle(m.options);
      var optsHtml = opts.map(function (o) {
        return '<button class="option' + (m.band === 'baby' ? ' option--pic' : '') + '" type="button" data-opt="' + esc(o.id) + '">' +
          '<span class="opt-emoji" aria-hidden="true">' + esc(o.emoji) + '</span>' +
          '<span class="opt-label">' + esc(o.label) + '</span>' +
          '</button>';
      }).join('');
      var promptHtml = m.band === 'baby'
        ? '<p class="listen-only">🎧 Listen and tap!</p>'
        : '<p class="prompt-text">' + esc(m.prompt) + '</p>';

      app.innerHTML =
        '<section class="screen" data-screen="play">' +
          '<div class="play-head">' +
            '<span class="progress" aria-label="Mission ' + (state.idx + 1) + ' of ' + state.session.length + '">' + dots + '</span>' +
            '<span class="band-pill">' + esc(b.label) + '</span>' +
            '<span class="mission-count">' + (state.idx + 1) + ' / ' + state.session.length + '</span>' +
          '</div>' +
          '<div class="prompt-card card">' +
            promptHtml +
            '<button class="btn-blue" id="hearBtn" type="button">🔊 Hear it again</button>' +
          '</div>' +
          '<div class="options" data-count="' + m.options.length + '" role="group" aria-label="Choices">' + optsHtml + '</div>' +
          '<p class="hint" id="hintMsg" role="status" aria-live="polite"></p>' +
          '<div class="play-foot"><button class="btn-soft" id="leaveBtn" type="button">↩ Change level</button></div>' +
        '</section>';

      var optBtns = app.querySelectorAll('.option');
      Array.prototype.forEach.call(optBtns, function (btn) {
        btn.addEventListener('click', function () { onPick(btn, m); });
      });
      document.getElementById('hearBtn').addEventListener('click', function () {
        EW.SFX.tap();
        if (m.band === 'baby') EW.speak(m.speech);
        else EW.speak(m.prompt);
      });
      document.getElementById('leaveBtn').addEventListener('click', function () {
        EW.stopSpeak();
        renderHome();
      });
      window.setTimeout(function () { EW.speak(m.speech); }, 220);
    }

    function praise(m) {
      var ans = m.options.filter(function (o) { return o.id === m.answer; })[0];
      var word = ans ? ans.label : '';
      var lines = ['Yes! ' + word + '!', 'Great job! ' + word + '!', 'Well done! ' + word + '!'];
      return lines[state.idx % lines.length];
    }

    function onPick(btn, m) {
      if (state.locked) return;
      if (btn.getAttribute('data-opt') === m.answer) {
        state.locked = true;
        btn.classList.add('is-correct');
        btn.setAttribute('aria-pressed', 'true');
        EW.SFX.correct();
        EW.confetti(confettiLayer, 14);
        state.starsEarned += 1;
        var line = praise(m);
        var hintEl = document.getElementById('hintMsg');
        if (hintEl) { hintEl.textContent = '✅ ' + line; hintEl.className = 'hint is-good'; }
        if (srLive) srLive.textContent = line;
        EW.speak(line);
        window.setTimeout(function () {
          state.idx += 1;
          if (state.idx >= state.session.length) finishSession();
          else renderPlay();
        }, 1100);
      } else {
        state.wrongInMission += 1;
        btn.classList.add('is-wrong');
        window.setTimeout(function () { btn.classList.remove('is-wrong'); }, 500);
        EW.SFX.wrong();
        var h = document.getElementById('hintMsg');
        if (h) {
          h.className = 'hint is-try';
          if (state.wrongInMission === 1) {
            h.textContent = '💡 Try again! ' + m.hint;
          } else {
            var correctBtn = app.querySelector('.option[data-opt="' + m.answer + '"]');
            if (correctBtn) correctBtn.classList.add('is-glow');
            h.textContent = '✨ Let\'s do it together. Tap the glowing card.';
            state.helped += 1;
          }
        }
        EW.speak(state.wrongInMission === 1 ? 'Try again!' : 'Tap the glowing card.');
      }
    }

    /* ---------- DONE ---------- */
    function finishSession() {
      state.screen = 'done';
      EW.SFX.win();
      EW.confetti(confettiLayer, 30);
      var badges = EW.storeGet('badges', {}) || {};
      var list = badges[cfg.id] || [];
      if (list.indexOf(deck.badge.title) === -1) list.push(deck.badge.title);
      badges[cfg.id] = list;
      EW.storeSet('badges', badges);
      var stars = EW.storeGet('stars', {}) || {};
      stars[cfg.id] = (stars[cfg.id] || 0) + state.starsEarned;
      EW.storeSet('stars', stars);

      var starSvg = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.2l3 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.4 6 20.6l1.2-6.7L2.3 9.2 9 8.3z" fill="#FFD54F" stroke="#F2B705" stroke-width="1.2" stroke-linejoin="round"/></svg>';
      var starRow = '';
      for (var i = 0; i < state.session.length; i++) starRow += '<span class="star">' + starSvg + '</span>';

      app.innerHTML =
        '<section class="screen" data-screen="done">' +
          '<div class="done-card card">' +
            '<p class="kicker">' + esc(cfg.kicker) + '</p>' +
            '<div class="star-row" aria-label="' + state.starsEarned + ' stars">' + starRow + '</div>' +
            '<h2>🎉 Hooray! You did it!</h2>' +
            '<p class="badge-medal">' + esc(deck.badge.emoji) + ' ' + esc(deck.badge.title) + '</p>' +
            '<p class="done-line">' + esc(deck.badge.line) + '</p>' +
            '<p class="done-stars">' + state.starsEarned + ' / ' + state.session.length + ' stars this round</p>' +
            '<div class="done-actions">' +
              '<button class="btn-gold" id="againBtn" type="button">▶ Play again</button>' +
              '<button class="btn-soft" id="changeBtn" type="button">↩ Change level</button>' +
              '<a class="btn-soft" href="../../index.html">🏠 Back to Home</a>' +
            '</div>' +
          '</div>' +
        '</section>';

      EW.speak(deck.badge.speech);
      document.getElementById('againBtn').addEventListener('click', function () {
        EW.SFX.tap();
        startSession();
      });
      document.getElementById('changeBtn').addEventListener('click', function () {
        EW.SFX.tap();
        renderHome();
      });
    }

    function setScreenHome() {
      EW.stopSpeak();
      renderHome();
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', function () {
        var m = EW.setMuted(!EW.isMuted());
        syncMute();
        if (!m) EW.SFX.tap();
      });
    }
    syncMute();
    renderHome();

    var api = {
      state: state,
      goHome: setScreenHome,
      startSession: startSession
    };
    window.EW_GAME_INSTANCE = api;
    return api;
  }

  window.EWGame = { boot: boot };
})();
