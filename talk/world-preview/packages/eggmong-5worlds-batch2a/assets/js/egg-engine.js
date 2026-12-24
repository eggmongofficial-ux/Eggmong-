/* ============================================================
   EGGMONG 5 Worlds Batch 2A — shared game shell
   - 4 exclusive age bands (BABY/KIDS/JUNIOR/EXPLORER)
   - 3 tasks per round, no timer, no penalty
   - hint / second-chance glow / praise / stars / badge
   - each game supplies window.EGG_GAME_CONFIG = {
       id, no, world, worldLabel, title, subtitle, kicker,
       mascot: {img, name, line},
       howTo: [..], bandNotes: {baby,kids,junior,explorer},
       learning: [..], sources: [{label, text}], about,
       badge: {emoji, title, line, speech},
       buildTasks(band) -> [task, ...],
       renderTask(task, env) -> void,
       speakTask(task, band) -> string (optional)
     }
   No network. Storage: single key eggmong_5w2a_v1. Events: egg5w2a:event.
   ============================================================ */
(function () {
  'use strict';

  var EGG = window.EGG5W2A;
  var esc = EGG.esc;
  var PER_SESSION = 3;

  var BANDS = [
    { id: 'baby', label: 'BABY', ages: '2–4' },
    { id: 'kids', label: 'KIDS', ages: '4–6' },
    { id: 'junior', label: 'JUNIOR', ages: '6–8' },
    { id: 'explorer', label: 'EXPLORER', ages: '8–12' }
  ];

  var PRAISE = ['Great job!', 'Awesome! Just right!', 'Wow, you did it!', 'You are the best!', 'Clap clap! Perfect!'];

  function boot(cfg) {
    var app = document.getElementById('app');
    var confettiLayer = document.getElementById('confettiLayer');
    var srLive = document.getElementById('srLive');
    var muteBtn = document.getElementById('muteBtn');
    var world = cfg.world || 'brain';

    document.body.setAttribute('data-world', world);
    document.body.setAttribute('data-game', cfg.id);

    var taskCache = {};
    var state = {
      screen: 'home',
      band: EGG.storeGet('band:' + cfg.id, 'kids'),
      session: [],
      idx: 0,
      locked: false,
      misses: 0,
      stars: 0,
      roundNo: 0
    };
    if (!BANDS.some(function (b) { return b.id === state.band; })) state.band = 'kids';

    function bandObj(id) {
      for (var i = 0; i < BANDS.length; i++) if (BANDS[i].id === id) return BANDS[i];
      return BANDS[1];
    }
    function bandLabel(id) {
      var b = bandObj(id);
      return b.label + ' ' + b.ages;
    }
    function tasksFor(band) {
      if (!taskCache[band]) {
        var t = [];
        try { t = cfg.buildTasks(band) || []; } catch (e) { t = []; }
        taskCache[band] = t;
      }
      return taskCache[band];
    }

    function syncMute() {
      if (!muteBtn) return;
      var m = EGG.isMuted();
      muteBtn.textContent = m ? '🔇 Sound off' : '🔊 Sound on';
      muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
      muteBtn.setAttribute('aria-label', m ? 'Sound is off. Tap to turn sounds on.' : 'Sound is on. Tap to mute sounds.');
    }

    /* ---------------- HOME ---------------- */
    function renderHome() {
      state.screen = 'home';
      state.locked = false;
      var bandsHtml = BANDS.map(function (b) {
        var on = b.id === state.band;
        var note = (cfg.bandNotes && cfg.bandNotes[b.id]) || '';
        return '<button class="band-btn' + (on ? ' is-on' : '') + '" type="button" data-band="' + b.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="band-name">' + esc(b.label) + ' <small>' + esc(b.ages) + '</small></span>' +
          '<span class="band-note">' + esc(note) + '</span>' +
          '</button>';
      }).join('');

      var howHtml = (cfg.howTo || []).map(function (h, i) {
        return '<li><span class="step-no">' + (i + 1) + '</span><span>' + esc(h) + '</span></li>';
      }).join('');
      var learnHtml = (cfg.learning || []).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
      var srcHtml = (cfg.sources || []).map(function (s) {
        return '<li><strong>' + esc(s.label) + '</strong> — ' + esc(s.text) + '</li>';
      }).join('');

      app.innerHTML =
        '<section class="screen" data-screen="home">' +
          '<div class="hero card">' +
            '<img class="mascot" src="' + esc(cfg.mascot.img) + '" alt="' + esc(cfg.mascot.name) + ' official character" width="96" height="96">' +
            '<p class="kicker">' + esc(cfg.kicker) + '</p>' +
            '<h1>' + esc(cfg.title) + '</h1>' +
            '<p class="sub">' + esc(cfg.subtitle) + '</p>' +
            '<p class="mascot-line">' + esc(cfg.mascot.line) + '</p>' +
          '</div>' +
          '<section class="panel card" aria-labelledby="bandH">' +
            '<h2 id="bandH">1. Choose an age band</h2>' +
            '<p class="panel-note">Age is only a guide. We do not ask for birthdays, and nothing is sent to a server.</p>' +
            '<div class="band-grid" role="group" aria-label="Age band">' + bandsHtml + '</div>' +
            '<p class="band-current" id="bandCurrent">Selected band: <b>' + esc(bandLabel(state.band)) + '</b> · ' + tasksFor(state.band).length + ' games in this band · ' + PER_SESSION + ' per round</p>' +
            '<button class="btn-gold btn-play" id="playBtn" type="button">▶ Start (' + esc(bandObj(state.band).label) + ' · ' + PER_SESSION + ' plays)</button>' +
          '</section>' +
          '<section class="panel card howto" aria-labelledby="howH">' +
            '<h2 id="howH">2. How to play</h2>' +
            '<ol class="how-list">' + howHtml + '</ol>' +
            '<p class="panel-note">⏱️ No forced timer · No penalty for wrong tries · Play again any time.</p>' +
          '</section>' +
          '<details class="panel card parents" id="parentsPanel">' +
            '<summary>👨‍👩‍👧 Parents Corner · Learning goals and sources</summary>' +
            '<p class="parents-about">' + esc(cfg.about) + '</p>' +
            '<h3>Learning goals</h3><ul class="tips">' + learnHtml + '</ul>' +
            '<h3>Fact sources</h3><ul class="tips source-list">' + srcHtml + '</ul>' +
            '<p class="fine">Local prototype · No ads · No child data collected or uploaded · Sounds are made only with device speech synthesis (speechSynthesis) and Web Audio · No microphone used · All records are stored only on this device under one localStorage key (eggmong_5w2a_v1).</p>' +
          '</details>' +
          '<p class="foot-note"><a class="btn-soft" href="../../index.html">🏠 5 Worlds Batch 2A home</a></p>' +
        '</section>';

      var bandBtns = app.querySelectorAll('.band-btn');
      Array.prototype.forEach.call(bandBtns, function (btn) {
        btn.addEventListener('click', function () {
          state.band = btn.getAttribute('data-band');
          EGG.storeSet('band:' + cfg.id, state.band);
          EGG.SFX.tap();
          renderHome();
        });
      });
      var playBtn = document.getElementById('playBtn');
      if (playBtn) playBtn.addEventListener('click', function () { EGG.SFX.tap(); startSession(); });
    }

    /* ---------------- PLAY ---------------- */
    function startSession() {
      var src = tasksFor(state.band);
      if (!src.length) return;
      var cursorKey = 'cursor:' + cfg.id + ':' + state.band;
      var start = EGG.storeGet(cursorKey, 0) % src.length;
      state.session = [];
      for (var i = 0; i < PER_SESSION; i++) state.session.push(src[(start + i) % src.length]);
      EGG.storeSet(cursorKey, (start + PER_SESSION) % src.length);
      state.idx = 0;
      state.stars = 0;
      state.roundNo += 1;
      EGG.emit('round_started', {
        game_id: cfg.id, world: world, band: state.band, band_label: bandLabel(state.band),
        session_len: PER_SESSION, auto_next_ready: true
      });
      renderTask();
    }

    function renderTask() {
      state.screen = 'play';
      state.locked = false;
      state.misses = 0;
      var task = state.session[state.idx];
      var dots = '';
      for (var i = 0; i < state.session.length; i++) {
        dots += (i < state.idx ? '●' : (i === state.idx ? '◉' : '○'));
      }
      var instruction = task.instruction || '';
      var speakText = (cfg.speakTask ? cfg.speakTask(task, state.band) : '') || task.speak || instruction;

      app.innerHTML =
        '<section class="screen" data-screen="play" data-task-index="' + state.idx + '" data-solved="0">' +
          '<div class="play-head">' +
            '<span class="progress" id="progressDots" aria-label="' + (state.idx + 1) + ' / ' + state.session.length + '">' + dots + '</span>' +
            '<span class="band-pill" id="bandPill">' + esc(bandLabel(state.band)) + '</span>' +
            '<span class="mission-count" id="missionCount">' + (state.idx + 1) + ' / ' + state.session.length + '</span>' +
          '</div>' +
          '<div class="prompt-card card">' +
            '<p class="prompt-text" id="promptText">' + esc(instruction) + '</p>' +
            '<div class="prompt-actions">' +
              '<button class="btn-blue btn-mini" id="hearBtn" type="button">🔊 Hear again</button>' +
              '<button class="btn-soft btn-mini" id="hintBtn" type="button">💡 Hint</button>' +
            '</div>' +
          '</div>' +
          '<div class="stage card" id="stage"></div>' +
          '<p class="hint" id="hintMsg" role="status" aria-live="polite"></p>' +
          '<div class="play-foot"><button class="btn-soft" id="leaveBtn" type="button">↩ Change level</button></div>' +
        '</section>';

      var stage = document.getElementById('stage');
      var hintEl = document.getElementById('hintMsg');

      function setHint(msg, kind) {
        if (!hintEl) return;
        hintEl.textContent = msg;
        hintEl.className = 'hint' + (kind ? ' is-' + kind : '');
      }

      var env = {
        stage: stage,
        band: state.band,
        task: task,
        index: state.idx,
        total: state.session.length,
        sfx: EGG.SFX,
        esc: esc,
        say: function (t) { EGG.speak(t); },
        setHint: setHint,
        confetti: function (n) { EGG.confetti(confettiLayer, n || 14); },
        _glow: null,
        onGlow: function (fn) { env._glow = fn; },
        glow: function () { if (typeof env._glow === 'function') { try { env._glow(); } catch (e) {} } },
        miss: function (msg) {
          if (state.locked) return;
          state.misses += 1;
          EGG.SFX.wrong();
          setHint('💡 ' + msg, 'try');
          if (state.misses === 2) {
            env.glow();
            setHint('✨ Let us try together! ' + msg + ' Look at the glowing spot.', 'try');
          }
          EGG.speak(msg);
        },
        solve: function (praiseText) {
          if (state.locked) return;
          state.locked = true;
          state.stars = state.idx + 1;
          var line = praiseText || PRAISE[state.idx % PRAISE.length];
          var sec = app.querySelector('.screen[data-screen="play"]');
          if (sec) sec.setAttribute('data-solved', '1');
          EGG.SFX.correct();
          EGG.confetti(confettiLayer, 18);
          setHint('✅ ' + line, 'good');
          if (srLive) srLive.textContent = line;
          EGG.speak(line);
          EGG.emit('task_completed', {
            game_id: cfg.id, world: world, band: state.band,
            task_id: task.id || ('task-' + state.idx), task_index: state.idx,
            attempts: state.misses + 1, hint_used: state.misses > 0,
            first_try_correct: state.misses === 0
          });
          window.setTimeout(function () {
            state.idx += 1;
            if (state.idx >= state.session.length) finishSession();
            else renderTask();
          }, 1000);
        }
      };

      document.getElementById('hearBtn').addEventListener('click', function () {
        EGG.SFX.tap();
        EGG.speak(speakText);
      });
      document.getElementById('hintBtn').addEventListener('click', function () {
        EGG.SFX.tap();
        setHint('💡 ' + (task.hint || 'Take a slow look again.'), 'try');
        env.glow();
        EGG.speak(task.hint || 'Take a slow look again.');
      });
      document.getElementById('leaveBtn').addEventListener('click', function () {
        EGG.stopSpeak();
        renderHome();
      });

      window.EGG2A_CURRENT = { task: task, env: env, band: state.band, idx: state.idx, locked: function () { return state.locked; } };

      try {
        cfg.renderTask(task, env);
      } catch (e) {
        setHint('Something went wrong while drawing this game: ' + e.message, 'try');
      }

      window.setTimeout(function () { EGG.speak(speakText); }, 220);
    }

    /* ---------------- DONE ---------------- */
    function finishSession() {
      state.screen = 'done';
      EGG.SFX.win();
      EGG.confetti(confettiLayer, 30);
      var badges = EGG.storeGet('badges', {}) || {};
      var list = badges[cfg.id] || [];
      if (list.indexOf(cfg.badge.title) === -1) list.push(cfg.badge.title);
      badges[cfg.id] = list;
      EGG.storeSet('badges', badges);
      var stars = EGG.storeGet('stars', {}) || {};
      stars[cfg.id] = (stars[cfg.id] || 0) + PER_SESSION;
      EGG.storeSet('stars', stars);
      var rounds = EGG.storeGet('rounds', {}) || {};
      rounds[cfg.id] = (rounds[cfg.id] || 0) + 1;
      EGG.storeSet('rounds', rounds);
      EGG.emit('round_completed', {
        game_id: cfg.id, world: world, band: state.band, band_label: bandLabel(state.band),
        session_len: PER_SESSION, stars: PER_SESSION, badge: cfg.badge.title,
        auto_next_ready: true
      });

      var starSvg = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.2l3 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.4 6 20.6l1.2-6.7L2.3 9.2 9 8.3z" fill="#FFD54F" stroke="#F2B705" stroke-width="1.2" stroke-linejoin="round"/></svg>';
      var starRow = '';
      for (var i = 0; i < PER_SESSION; i++) starRow += '<span class="star">' + starSvg + '</span>';

      app.innerHTML =
        '<section class="screen" data-screen="done">' +
          '<div class="done-card card">' +
            '<p class="kicker">' + esc(cfg.worldLabel) + ' · ' + esc(bandLabel(state.band)) + '</p>' +
            '<div class="star-row" id="starRow" aria-label="' + PER_SESSION + ' stars">' + starRow + '</div>' +
            '<h2>🎉 Wow! You did it all!</h2>' +
            '<p class="badge-medal" id="badgeMedal">' + esc(cfg.badge.emoji) + ' ' + esc(cfg.badge.title) + '</p>' +
            '<p class="done-line">' + esc(cfg.badge.line) + '</p>' +
            '<p class="done-stars">This round: ' + PER_SESSION + ' / ' + PER_SESSION + ' stars</p>' +
            '<div class="done-actions">' +
              '<button class="btn-gold" id="againBtn" type="button">▶ Play again</button>' +
              '<button class="btn-soft" id="changeBtn" type="button">↩ Change level</button>' +
              '<a class="btn-soft" href="../../index.html">🏠 Home</a>' +
            '</div>' +
          '</div>' +
        '</section>';

      EGG.speak(cfg.badge.speech || cfg.badge.title);
      document.getElementById('againBtn').addEventListener('click', function () { EGG.SFX.tap(); startSession(); });
      document.getElementById('changeBtn').addEventListener('click', function () { EGG.SFX.tap(); renderHome(); });
    }

    function setScreenHome() { EGG.stopSpeak(); renderHome(); }

    if (muteBtn) {
      muteBtn.addEventListener('click', function () {
        var m = EGG.setMuted(!EGG.isMuted());
        syncMute();
        if (!m) EGG.SFX.tap();
      });
    }
    syncMute();
    renderHome();

    var api = {
      cfg: cfg,
      state: state,
      goHome: setScreenHome,
      startSession: startSession,
      tasksFor: tasksFor
    };
    window.EGG2A_GAME = api;
    return api;
  }

  window.EGG2AEngine = { boot: boot, BANDS: BANDS, PER_SESSION: PER_SESSION };
})();
