/* ============================================================
   EGGMONG GAMES 13–16 — shared UI + mission-pack engine
   Used by 14. Phonics Pop, 15. Shape Factory, 16. My Happy House.
   Game 13 (Shape & Color Match) reuses EGG.ui for home/done/parents.
   Flow: Home (age band + Play Now) -> 5 missions -> badge + praise.
   No timers, no penalties, no ads, no data leaves the device.
   ============================================================ */
(function (global) {
  'use strict';

  var EG = global.EG;
  var esc = EG.escapeHtml;

  var BANDS = [
    { id: 'baby', name: 'BABY', age: '2–3', full: 'BABY 2–3', hint: 'Listen & tap' },
    { id: 'kids', name: 'KIDS', age: '4–5', full: 'KIDS 4–5', hint: 'Sounds & words' },
    { id: 'junior', name: 'JUNIOR', age: '6–7', full: 'JUNIOR 6–7', hint: 'Read & think' },
    { id: 'explorer', name: 'EXPLORER', age: '8–11', full: 'EXPLORER 8–11', hint: 'Riddles & logic' }
  ];

  function bandIndex(bandId) {
    for (var i = 0; i < BANDS.length; i++) if (BANDS[i].id === bandId) return i;
    return 1;
  }
  function bandById(bandId) { return BANDS[bandIndex(bandId)]; }

  /* ---------------- Parents Corner HTML ---------------- */
  function resCard(r) {
    var links = (r.links || []).map(function (l) {
      return '<a class="link-chip" href="' + esc(l.href) + '" target="_blank" rel="noopener noreferrer">' + esc(l.label) + '</a>';
    }).join('');
    return '<div class="res-card"><div class="res-title">' + esc(r.title) + '</div>' +
      (r.meta ? '<div class="res-meta">' + esc(r.meta) + '</div>' : '') +
      (r.ko ? '<span class="pc-ko">' + esc(r.ko) + '</span>' : '') +
      (links ? '<div class="res-actions">' + links + '</div>' : '') +
      '</div>';
  }

  function parentsHtml(p) {
    var h = '';
    h += '<div class="pc-block"><h3>🎯 About this game</h3><p>' + p.about + '</p>' +
      (p.aboutKo ? '<span class="pc-ko">' + p.aboutKo + '</span>' : '') + '</div>';

    h += '<div class="pc-block"><h3>👶 Age levels (pick one, change any time)</h3><table class="pc-levels"><thead><tr><th>Level</th><th>Focus</th></tr></thead><tbody>';
    (p.levels || []).forEach(function (lv) {
      h += '<tr><td><b>' + esc(lv.band) + '</b></td><td>' + esc(lv.focus) + '</td></tr>';
    });
    h += '</tbody></table></div>';

    if ((p.books || []).length) {
      h += '<div class="pc-block"><h3>📚 Recommended EGGMONG workbook</h3>' + p.books.map(resCard).join('') + '</div>';
    }
    if ((p.free || []).length) {
      h += '<div class="pc-block"><h3>🖨️ Free worksheets & samples</h3>' + p.free.map(resCard).join('') + '</div>';
    }
    if ((p.tips || []).length) {
      h += '<div class="pc-block"><h3>💡 Parent tips</h3><ul>' + p.tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>';
    }
    h += '<div class="pc-block"><h3>🔒 Safety & privacy</h3><div class="pc-note">' + (p.privacy || [
      'No ads, no timers, no scores or penalties. Progress is encouragement only.',
      'No microphone, camera, name or birthday is requested. Nothing your child taps is sent anywhere.',
      'Only this device stores two tiny settings: sound volume/mute, and which badges were earned (localStorage).',
      'Sounds are synthesized in the browser (Web Audio). English voice is on-device text-to-speech (speechSynthesis). No speech recognition is implemented.'
    ]).join('<br>') + '</div></div>';
    h += '<div class="pc-block"><h3>⚠️ Prototype limits (not yet verified)</h3><div class="pc-warn">' + (p.limits || [
      'Internal test build (noindex, nofollow). Not published, not linked from eggmong.net.',
      'Real listening check of the TTS voice, real-device touch feel and iOS Safari have not been verified yet.',
      'English pronunciation and voice availability depend on the device / browser (speechSynthesis voices).'
    ]).join('<br>') + '</div></div>';
    return h;
  }

  /* ---------------- shared chrome (audio controls + parents modal) ---------------- */
  function mountChrome(config, parents) {
    EG.initAudioControls();
    if (!document.getElementById('parentsModal')) {
      var wrap = document.createElement('div');
      wrap.className = 'modal';
      wrap.id = 'parentsModal';
      wrap.hidden = true;
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-modal', 'true');
      wrap.setAttribute('aria-label', 'Parents Corner');
      wrap.innerHTML =
        '<div class="modal-card" role="document">' +
          '<div class="modal-head"><div class="mh-text"><h2>📖 Parents Corner</h2><span class="mh-sub">' + esc(config.title) + ' · internal test build</span></div>' +
          '<button class="modal-close" type="button" data-close-parents aria-label="Close Parents Corner">✕</button></div>' +
          '<div class="pc-body">' + parentsHtml(parents) + '</div>' +
        '</div>';
      document.body.appendChild(wrap);
      document.addEventListener('click', function (e) {
        if (e.target && e.target.closest && e.target.closest('[data-close-parents]')) EG.closeModal('parentsModal');
      });
    }
  }

  /* ---------------- Home screen ---------------- */
  function homeHtml(config, state, opts) {
    opts = opts || {};
    var band = bandById(state.band);
    var badges = EG.getBadges();
    var b = badges[config.id];
    var badgesHtml = b && b.earned
      ? '<div class="badge-shelf is-earned"><span class="bs-emoji">' + config.badge.emoji + '</span><span>My badge: <b>' + esc(config.badge.title) + '</b> — earned! · played ' + (b.plays || 1) + '×</span></div>'
      : '<div class="badge-shelf"><span class="bs-emoji">' + config.badge.emoji + '</span><span>My badge: <b>' + esc(config.badge.title) + '</b> — finish one play to earn it!</span></div>';

    var bandBtns = BANDS.map(function (bn) {
      var active = bn.id === state.band;
      return '<button class="band-btn' + (active ? ' is-active' : '') + '" type="button" data-band="' + bn.id + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
        '<b>' + bn.name + '</b><span>' + bn.age + '</span><small>' + esc(config.bandHints ? config.bandHints[bn.id] : bn.hint) + '</small></button>';
    }).join('');

    return '<section class="screen home">' +
      '<div class="hero-card">' +
        '<div class="hero-row">' +
          '<img class="mascot lg" src="' + esc(config.mascot.img) + '" alt="' + esc(config.mascot.name) + ' the EGGMONG character">' +
          '<div class="bubble">' + config.mascot.line + '</div>' +
        '</div>' +
        '<h1 class="hero-title">' + esc(config.title) + '</h1>' +
        '<p class="hero-sub">' + esc(config.subtitle) + ' · EGGMONG Theme ' + esc(config.themeNo) + '</p>' +
      '</div>' +
      '<section class="panel">' +
        '<h2><span class="step-no">1</span>Pick your age level</h2>' +
        '<div class="band-grid" id="bandGrid" role="group" aria-label="Age level">' + bandBtns + '</div>' +
        '<p class="band-note" id="bandNote">' + esc(config.bandNotes ? config.bandNotes[state.band] : (band.full + ' · ' + band.hint)) + '</p>' +
      '</section>' +
      '<section class="panel actions">' +
        '<h2><span class="step-no">2</span>Press Play!</h2>' +
        '<button id="playNow" class="primary-btn" type="button">▶ Play Now (' + band.name + ' · ' + opts.perSession + ' ' + esc(opts.unit) + ')</button>' +
        '<button id="parentsBtn" class="ghost-btn" type="button">📖 Parents Corner · books & free worksheets</button>' +
      '</section>' +
      badgesHtml +
      '<div class="launcher-info" style="margin-top:0">' +
        '<h2>🔒 Safe & calm by design</h2>' +
        '<ul><li>No timer, no countdown, no score, no penalty.</li>' +
        '<li>No ads. No microphone or camera. No speech recognition — English voice is text-to-speech only.</li>' +
        '<li>No child data is collected or uploaded. Only sound setting & badge stay on this device.</li></ul>' +
      '</div>' +
    '</section>';
  }

  function doneHtml(config, info) {
    var stars = '';
    for (var i = 0; i < 5; i++) stars += '<span>⭐️</span>';
    var helped = info.helped > 0 ? ' · ' + info.helped + ' with a little help' : '';
    return '<section class="screen done">' +
      '<div class="done-card">' +
        '<div class="stars-row" aria-hidden="true">' + stars + '</div>' +
        '<img class="mascot lg" src="' + esc(config.mascot.img) + '" alt="' + esc(config.mascot.name) + '">' +
        '<h2>You did it!</h2>' +
        '<div class="medal">' +
          '<span class="medal-emoji" aria-hidden="true">' + config.badge.emoji + '</span>' +
          '<span class="medal-ribbon">BADGE EARNED</span>' +
          '<div class="medal-title">' + esc(config.badge.title) + '</div>' +
        '</div>' +
        '<p class="done-sub">' + config.badge.line + '</p>' +
        '<p class="done-summary">' + info.count + ' ' + esc(info.unit) + ' done' + helped + ' · no timer, no penalty</p>' +
        '<button class="primary-btn" id="playAgain" type="button">▶ Play again</button>' +
        '<button class="ghost-btn" id="doneParents" type="button">📖 Parents Corner · books & free worksheets</button>' +
        '<a class="ghost-btn" href="../index.html">🏠 Back to Games</a>' +
      '</div>' +
    '</section>';
  }

  /* ---------------- Mission-pack game controller ---------------- */
  function startMissionGame(config) {
    var app = document.getElementById('app');
    var pack = config.pack;
    var unit = config.unit || 'missions';
    var perSession = config.perSession || 5;
    var parents = config.parents;
    var last = EG.getLast(config.id);
    var state = {
      screen: 'home',
      band: (function () {
        var known = BANDS.some(function (b) { return b.id === last.band; });
        return known ? last.band : (config.defaultBand || 'kids');
      })(),
      session: [],
      idx: 0,
      attempts: 0,
      busy: false,
      solved: false,
      helped: 0,
      helpMode: false
    };

    mountChrome(config, parents);

    function levelFor(bandId) {
      var idx = bandIndex(bandId);
      return pack.levels[Math.min(idx, pack.levels.length - 1)];
    }

    function renderHome() {
      state.screen = 'home';
      app.innerHTML = homeHtml(config, state, { perSession: perSession, unit: unit });
      app.querySelectorAll('.band-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.band = btn.getAttribute('data-band');
          EG.setLast(config.id, { band: state.band });
          EG.play('pop');
          EG.speak(bandById(state.band).full);
          renderHome();
        });
      });
      var play = document.getElementById('playNow');
      if (play) play.addEventListener('click', function () { EG.play('click'); startSession(); });
      var pBtn = document.getElementById('parentsBtn');
      if (pBtn) pBtn.addEventListener('click', function () { EG.play('click'); EG.openModal('parentsModal'); });
      window.scrollTo(0, 0);
    }

    function startSession() {
      var level = levelFor(state.band);
      var all = level.missions;
      var lastNow = EG.getLast(config.id);
      var cursors = Object.assign({}, lastNow.cursors || {});
      var startAt = (typeof cursors[state.band] === 'number') ? cursors[state.band] : 0;
      var session = [];
      for (var i = 0; i < perSession; i++) session.push(all[(startAt + i) % all.length]);
      cursors[state.band] = (startAt + perSession) % all.length;
      EG.setLast(config.id, { band: state.band, cursors: cursors });

      state.session = session;
      state.idx = 0;
      state.attempts = 0;
      state.helped = 0;
      state.solved = false;
      state.busy = false;
      state.helpMode = false;
      state.screen = 'play';
      renderPlay(true);
    }

    function progressHtml() {
      var dots = '';
      for (var i = 0; i < state.session.length; i++) {
        var cls = i < state.idx ? 'dot is-done' : (i === state.idx ? 'dot is-current' : 'dot');
        dots += '<span class="' + cls + '" data-dot="' + i + '" aria-hidden="true">' + (i < state.idx ? '★' : (i + 1)) + '</span>';
      }
      return '<div class="progress" role="group" aria-label="Progress">' + dots +
        '<span class="progress-label" id="progressLabel">' + (config.unitLabel || 'Mission') + ' ' + Math.min(state.idx + 1, state.session.length) + ' / ' + state.session.length + '</span></div>';
    }

    function choiceHtml(m, c, i) {
      var inner = config.optionHtml(m, c, state.band);
      return '<button class="choice" type="button" data-choice="' + esc(c) + '" data-idx="' + i + '" aria-label="' + esc(c) + '">' + inner + '</button>';
    }

    function renderPlay(first) {
      var m = state.session[state.idx];
      var band = bandById(state.band);
      var showText = m.screenText !== false && !!m.prompt;
      var promptInner = showText
        ? esc(m.prompt)
        : '<span>🎧 Listen and tap!</span>';
      var promptClass = showText ? 'prompt-text' : 'prompt-text is-listen';

      var choicesHtml = m.choices.map(function (c, i) { return choiceHtml(m, c, i); }).join('');
      var cols = m.choices.length === 2 ? 2 : 3;

      app.innerHTML =
        '<section class="screen play" data-screen="play">' +
          '<div class="play-top">' + progressHtml() +
            '<div class="play-tools">' +
              '<button class="tool-btn" id="hearBtn" type="button" aria-label="Hear it again">🔊 Hear it again</button>' +
              '<button class="tool-btn" id="changeBtn" type="button" aria-label="Change age level">↩ Change level</button>' +
            '</div>' +
          '</div>' +
          '<div class="mission-card">' +
            '<div class="prompt-row">' +
              '<img class="mascot" src="' + esc(config.mascot.img) + '" alt="' + esc(config.mascot.name) + '">' +
              '<div class="' + promptClass + '" id="promptText" lang="en">' + promptInner + '</div>' +
            '</div>' +
            '<div class="choices" id="choices" style="--cols:' + cols + '">' + choicesHtml + '</div>' +
          '</div>' +
          '<div class="hint-card" id="hintCard" role="status" aria-live="polite" hidden><span class="hint-emoji">💡</span><span id="hintText"></span></div>' +
          '<div class="praise-chip" id="praiseChip" role="status" aria-live="polite" hidden></div>' +
          '<p class="done-summary" style="text-align:center">' + band.full + ' · ' + esc(config.unitLabel || 'Mission') + ' ' + (state.idx + 1) + ' of ' + state.session.length + ' · take your time!</p>' +
        '</section>';

      document.getElementById('hearBtn').addEventListener('click', function () {
        EG.play('pop');
        EG.speak(m.speech);
      });
      document.getElementById('changeBtn').addEventListener('click', function () {
        EG.play('click');
        renderHome();
      });
      var choicesEl = document.getElementById('choices');
      choicesEl.querySelectorAll('.choice').forEach(function (btn) {
        btn.addEventListener('click', function () {
          onChoice(btn, btn.getAttribute('data-choice'), m);
        });
      });

      if (first) { window.scrollTo(0, 0); }
      // Auto-read the mission (after the user tapped Play — not autoplay on page load)
      setTimeout(function () { EG.speak(m.speech); }, first ? 300 : 180);
    }

    function showHint(html) {
      var card = document.getElementById('hintCard');
      var txt = document.getElementById('hintText');
      if (!card || !txt) return;
      card.hidden = false;
      txt.innerHTML = html;
    }

    function onChoice(btn, choice, m) {
      if (state.busy || state.solved) return;
      if (choice === m.answer) {
        // correct: either first try or after the "let's do it together" glow
        var helpedNow = state.attempts >= 3;
        if (helpedNow) state.helped++;
        state.solved = true;
        state.busy = true;
        btn.classList.remove('is-glow');
        btn.classList.add('is-correct');
        document.querySelectorAll('#choices .choice').forEach(function (b) {
          if (b !== btn) b.classList.add('is-eliminated');
          b.disabled = true;
        });
        var praise = helpedNow ? 'Yes! That\'s it!' : EG.pick(config.praises || ['Great job!', 'That\'s right!', 'Wonderful!', 'You did it!']);
        EG.play(helpedNow ? 'match' : (config.correctSound || 'correct'));
        EG.speak(praise);
        var chip = document.getElementById('praiseChip');
        if (chip) { chip.hidden = false; chip.textContent = '⭐ ' + praise; }
        var curDot = document.querySelector('.dot.is-current');
        if (curDot) { curDot.classList.remove('is-current'); curDot.classList.add('is-done'); curDot.textContent = '★'; }
        setTimeout(function () { advance(); }, 1000);
        return;
      }
      // gentle retry — no penalty, no red X, no sad buzzer
      state.attempts++;
      document.querySelectorAll('#choices .choice.is-wrong').forEach(function (b) { b.classList.remove('is-wrong'); });
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      EG.play('retry');

      if (state.attempts >= 3) {
        document.querySelectorAll('#choices .choice.is-wrong').forEach(function (b) { b.classList.remove('is-wrong'); });
        var correctBtn = document.querySelector('#choices .choice[data-choice="' + cssEscape(m.answer) + '"]');
        if (correctBtn) correctBtn.classList.add('is-glow');
        state.helpMode = true;
        showHint('<b>Let\'s do it together!</b> ' + esc(m.hint) + ' <br><small>Tap the glowing card.</small>');
        EG.speak("Let's do it together. Tap the glowing card.");
      } else {
        var extra = '';
        if (state.attempts === 2 && m.hintSteps && m.hintSteps.length) {
          extra = '<br><small>' + m.hintSteps.map(function (s) { return '• ' + esc(s); }).join(' ') + '</small>';
        }
        showHint(esc(m.hint) + extra);
        EG.speak(m.hint);
      }
    }

    function cssEscape(s) {
      return String(s).replace(/["\\]/g, '\\$&');
    }

    function advance() {
      state.attempts = 0;
      state.solved = false;
      state.busy = false;
      state.helpMode = false;
      state.idx++;
      if (state.idx >= state.session.length) { finish(); return; }
      renderPlay(false);
    }

    function finish() {
      state.screen = 'done';
      var earned = EG.awardBadge(config.id, { helped: state.helped });
      app.innerHTML = doneHtml(config, { count: state.session.length, unit: unit, helped: state.helped, plays: earned.plays });
      document.getElementById('playAgain').addEventListener('click', function () { EG.play('click'); startSession(); });
      document.getElementById('doneParents').addEventListener('click', function () { EG.play('click'); EG.openModal('parentsModal'); });
      EG.play('badge');
      EG.speak(config.badge.speech || ('Hooray! You finished ' + config.title + '! You are a ' + config.badge.title + '!'));
      EG.confetti(52);
      window.scrollTo(0, 0);
    }

    renderHome();

    var controller = {
      config: config,
      state: state,
      getState: function () {
        var m = state.session[state.idx] || null;
        return {
          id: config.id, screen: state.screen, band: state.band, idx: state.idx,
          total: state.session.length, attempts: state.attempts, helped: state.helped,
          solved: state.solved, currentId: m ? m.id : null
        };
      },
      getCurrent: function () {
        var m = state.session[state.idx] || null;
        if (!m) return null;
        return { id: m.id, prompt: m.prompt, speech: m.speech, choices: m.choices.slice(), answer: m.answer, hint: m.hint, kind: m.kind };
      },
      start: startSession,
      goHome: renderHome
    };
    global.EGG_GAME = controller;
    return controller;
  }

  global.EGG = {
    BANDS: BANDS,
    bandById: bandById,
    bandIndex: bandIndex,
    parentsHtml: parentsHtml,
    mountChrome: mountChrome,
    homeHtml: homeHtml,
    doneHtml: doneHtml,
    startMissionGame: startMissionGame
  };
})(window);
