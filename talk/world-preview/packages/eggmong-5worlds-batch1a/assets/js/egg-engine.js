/* ============================================================
   EGGMONG 5 Worlds Batch 1A — shared game shell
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
       speakTask(task) -> string (optional)
     }
   No network. Storage: single key eggmong_5w1a_v1.
   ============================================================ */
(function () {
  'use strict';

  var EGG = window.EGG5W;
  var esc = EGG.esc;
  var PER_SESSION = 3;

  var BANDS = [
    { id: 'baby', label: 'BABY', ages: '2–4' },
    { id: 'kids', label: 'KIDS', ages: '4–6' },
    { id: 'junior', label: 'JUNIOR', ages: '6–8' },
    { id: 'explorer', label: 'EXPLORER', ages: '8–12' }
  ];

  var PRAISE = ['정말 잘했어요!', '멋져요! 딱 맞았어요!', '와, 해냈어요!', '최고예요!', '짝짝짝! 완벽해요!'];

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
      muteBtn.textContent = m ? '🔇 소리 꺼짐' : '🔊 소리 켜짐';
      muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
      muteBtn.setAttribute('aria-label', m ? '소리가 꺼져 있어요. 누르면 켭니다.' : '소리가 켜져 있어요. 누르면 끕니다.');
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
            '<img class="mascot" src="' + esc(cfg.mascot.img) + '" alt="' + esc(cfg.mascot.name) + ' 공식 캐릭터" width="96" height="96">' +
            '<p class="kicker">' + esc(cfg.kicker) + '</p>' +
            '<h1>' + esc(cfg.title) + '</h1>' +
            '<p class="sub">' + esc(cfg.subtitle) + '</p>' +
            '<p class="mascot-line">' + esc(cfg.mascot.line) + '</p>' +
          '</div>' +
          '<section class="panel card" aria-labelledby="bandH">' +
            '<h2 id="bandH">1. 나이 단계를 골라요</h2>' +
            '<p class="panel-note">나이는 기준일 뿐이에요. 생일은 묻지 않고, 아무것도 서버로 보내지 않아요.</p>' +
            '<div class="band-grid" role="group" aria-label="나이 단계">' + bandsHtml + '</div>' +
            '<p class="band-current" id="bandCurrent">고른 단계: <b>' + esc(bandLabel(state.band)) + '</b> · 이 단계 놀이 ' + tasksFor(state.band).length + '가지 · 한 판 ' + PER_SESSION + '가지</p>' +
            '<button class="btn-gold btn-play" id="playBtn" type="button">▶ 시작하기 (' + esc(bandObj(state.band).label) + ' · ' + PER_SESSION + '판)</button>' +
          '</section>' +
          '<section class="panel card howto" aria-labelledby="howH">' +
            '<h2 id="howH">2. 이렇게 놀아요</h2>' +
            '<ol class="how-list">' + howHtml + '</ol>' +
            '<p class="panel-note">⏱️ 강제 타이머 없음 · 틀려도 벌점 없음 · 언제든 다시 해요.</p>' +
          '</section>' +
          '<details class="panel card parents" id="parentsPanel">' +
            '<summary>👨‍👩‍👧 부모님 코너 · 배움 목표와 출처</summary>' +
            '<p class="parents-about">' + esc(cfg.about) + '</p>' +
            '<h3>배움 목표</h3><ul class="tips">' + learnHtml + '</ul>' +
            '<h3>교육 사실 출처</h3><ul class="tips source-list">' + srcHtml + '</ul>' +
            '<p class="fine">로컬 시제품 · 광고 없음 · 아동 데이터 수집/업로드 없음 · 소리는 기기 음성 합성(speechSynthesis)과 Web Audio로만 만들어요 · 마이크 사용 안 함 · 모든 기록은 이 기기의 localStorage 한 키(eggmong_5w1a_v1)에만 저장돼요.</p>' +
          '</details>' +
          '<p class="foot-note"><a class="btn-soft" href="../../index.html">🏠 5 Worlds Batch 1A 홈으로</a></p>' +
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
      var b = bandObj(state.band);
      var dots = '';
      for (var i = 0; i < state.session.length; i++) {
        dots += (i < state.idx ? '●' : (i === state.idx ? '◉' : '○'));
      }
      var instruction = task.instruction || '';
      var speakText = (cfg.speakTask ? cfg.speakTask(task, state.band) : '') || instruction;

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
              '<button class="btn-blue btn-mini" id="hearBtn" type="button">🔊 다시 듣기</button>' +
              '<button class="btn-soft btn-mini" id="hintBtn" type="button">💡 힌트</button>' +
            '</div>' +
          '</div>' +
          '<div class="stage card" id="stage"></div>' +
          '<p class="hint" id="hintMsg" role="status" aria-live="polite"></p>' +
          '<div class="play-foot"><button class="btn-soft" id="leaveBtn" type="button">↩ 레벨 바꾸기</button></div>' +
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
            setHint('✨ 같이 해봐요! ' + msg + ' 반짝이는 곳을 살펴봐요.', 'try');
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
        setHint('💡 ' + (task.hint || '천천히 다시 살펴봐요.'), 'try');
        env.glow();
        EGG.speak(task.hint || '천천히 다시 살펴봐요.');
      });
      document.getElementById('leaveBtn').addEventListener('click', function () {
        EGG.stopSpeak();
        renderHome();
      });

      window.EGG_CURRENT = { task: task, env: env, band: state.band, idx: state.idx, locked: function () { return state.locked; } };

      try {
        cfg.renderTask(task, env);
      } catch (e) {
        setHint('이 놀이를 그리는 중 문제가 생겼어요: ' + e.message, 'try');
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
            '<div class="star-row" id="starRow" aria-label="별 ' + PER_SESSION + '개">' + starRow + '</div>' +
            '<h2>🎉 와! 다 해냈어요!</h2>' +
            '<p class="badge-medal" id="badgeMedal">' + esc(cfg.badge.emoji) + ' ' + esc(cfg.badge.title) + '</p>' +
            '<p class="done-line">' + esc(cfg.badge.line) + '</p>' +
            '<p class="done-stars">이번 판 별 ' + PER_SESSION + ' / ' + PER_SESSION + '</p>' +
            '<div class="done-actions">' +
              '<button class="btn-gold" id="againBtn" type="button">▶ 한 번 더</button>' +
              '<button class="btn-soft" id="changeBtn" type="button">↩ 레벨 바꾸기</button>' +
              '<a class="btn-soft" href="../../index.html">🏠 홈으로</a>' +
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
    window.EGG_GAME = api;
    return api;
  }

  window.EGGEngine = { boot: boot, BANDS: BANDS, PER_SESSION: PER_SESSION };
})();
