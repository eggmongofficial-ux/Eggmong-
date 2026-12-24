/* ============================================================
   EGGMONG Music & Rhythm World 05 — MELODY MEMORY
   Listen to a short C-pentatonic melody on the rainbow keyboard,
   then tap the keys back from memory.
   Real equal-temperament pitches (C4 261.63 Hz → C5 523.25 Hz)
   No fail · no timer · no penalty · 4 exclusive age bands.
   ============================================================ */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initChrome();

  var GAME = 'melody-memory';
  var BADGE = { emoji: '🎧', name: 'Echo Buddy' };
  var LEVEL_IDS = ['baby', 'kids', 'junior', 'explorer'];
  var KEYS_5 = [60, 62, 64, 65, 67];              // C4 D4 E4 F4 G4  (C–G)
  var KEYS_8 = [60, 62, 64, 65, 67, 69, 71, 72];  // C4–C5 white keys
  var PENTATONIC = [60, 62, 64, 67, 69, 72];      // C4 D4 E4 G4 A4 C5

  /* ---------- age-exclusive levels: fixed melodies (all C pentatonic) ---------- */
  var LEVELS = {
    baby: {
      label: 'BABY 2–3', fiveKeys: true, alwaysHint: true, noteSec: 0.74, keys: KEYS_5,
      rounds: [[64, 67], [67, 64], [60, 64, 67]],
      desc: '<b>5 keys C–G · 2–3 notes · 3 rounds.</b> Listen to the short tune, then tap the glowing keys in order. The next key always glows, and every key you press plays its own sound.'
    },
    kids: {
      label: 'KIDS 4–5', fiveKeys: false, alwaysHint: false, noteSec: 0.66, keys: KEYS_8,
      rounds: [[60, 64, 67], [67, 64, 60], [62, 64, 67, 69], [60, 62, 64, 60]],
      desc: '<b>8 keys C4–C5 · 3–4 notes · 4 rounds.</b> Listen once, then echo the melody from memory. After 2 wrong tries the next key glows as a hint.'
    },
    junior: {
      label: 'JUNIOR 6–7', fiveKeys: false, alwaysHint: false, noteSec: 0.60, keys: KEYS_8,
      rounds: [[60, 64, 67, 72], [72, 67, 64, 60], [62, 64, 67, 69, 67], [64, 67, 69, 72, 69, 67]],
      desc: '<b>8 keys C4–C5 · 4–6 notes · 4 rounds.</b> Longer melodies with a leap up to the octave C5. Listen, then tap the notes in order — the glowing key helps after 2 wrong tries.'
    },
    explorer: {
      label: 'EXPLORER 8–11', fiveKeys: false, alwaysHint: false, noteSec: 0.54, keys: KEYS_8,
      rounds: [[60, 62, 64, 67, 69], [72, 69, 67, 64, 62, 60], [64, 67, 69, 72, 69, 67, 64], [60, 64, 67, 64, 72, 69, 67, 64]],
      desc: '<b>8 keys C4–C5 · 5–8 notes · 4 rounds.</b> The longest melodies. Turn on <b>🔁 Repeat demo</b> to hear the tune twice before you echo it.'
    }
  };

  var state = {
    level: 'kids', phase: 'home', repeatOn: false, parentsReturn: 'scr-home', session: null
  };

  var el = {};
  ['ageGrid', 'levelDesc', 'playBtn', 'badgeShelf', 'badgeState', 'parentsBtn', 'doneParentsBtn', 'parentsBackBtn',
    'changeLevelBtn', 'againBtn', 'pillLevel', 'pillRound', 'pillKeys', 'mmDots', 'mmListenInfo', 'mmTokens', 'mmMsg',
    'listenBtn', 'repeatToggle', 'restartBtn', 'mmKeysWrap', 'keys', 'mmFx', 'mmLegend', 'mmConfetti',
    'doneBadge', 'doneTitle', 'doneMsg', 'doneStars', 'doneStats', 'doneConfetti'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  function level() { return LEVELS[state.level]; }
  function session() { return state.session; }

  /* ---------- home ---------- */
  function selectLevel(id) {
    if (!LEVELS[id]) return;
    state.level = id;
    EG.$all('.age-btn', el.ageGrid).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-level') === id ? 'true' : 'false');
    });
    var S = LEVELS[id];
    el.levelDesc.innerHTML = S.desc;
    el.playBtn.textContent = '▶ Play: Echo the Melody (' + S.label.split(' ')[0] + ' · ' + S.rounds.length + ' rounds)';
    el.playBtn.setAttribute('aria-label', 'Play Melody Memory at ' + S.label);
    renderKeyboard();
    EG.storage.setLast(GAME, { level: id });
  }

  function refreshBadgeShelf() {
    var b = EG.storage.getBadge(GAME);
    if (b) {
      el.badgeShelf.classList.add('is-earned');
      el.badgeState.textContent = 'Earned! ×' + (b.plays || 1) + ' · last: ' + (b.extra && b.extra.level && LEVELS[b.extra.level] ? LEVELS[b.extra.level].label : '') + ' · ' + (b.at || '');
    } else {
      el.badgeShelf.classList.remove('is-earned');
      el.badgeState.textContent = 'Not earned yet — echo one melody to earn it.';
    }
  }

  /* ---------- keyboard (rainbow keys reused from the 1–4 design) ---------- */
  function keyButton(info) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'key';
    b.setAttribute('data-midi', String(info.midi));
    b.setAttribute('aria-label', info.solfege + ' ' + info.name + ', ' + info.hz + ' hertz');
    b.style.setProperty('--kc', info.color);
    var sol = document.createElement('span'); sol.className = 'k-sol'; sol.textContent = info.solfege;
    var let_ = document.createElement('span'); let_.className = 'k-let'; let_.textContent = info.name;
    b.appendChild(sol); b.appendChild(let_);
    var lastPd = 0;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); lastPd = performance.now(); pressKey(info.midi, b); });
    b.addEventListener('click', function () { if (performance.now() - lastPd < 700) return; pressKey(info.midi, b); });
    return b;
  }

  function renderKeyboard() {
    var S = level();
    var midis = S.keys;
    el.keys.innerHTML = '';
    el.keys.className = 'keys' + (midis.length === 8 ? ' keys-8' : '');
    midis.forEach(function (m) { el.keys.appendChild(keyButton(EG.noteInfo(m))); });
    var lo = EG.noteInfo(midis[0]), hi = EG.noteInfo(midis[midis.length - 1]);
    el.mmLegend.textContent = lo.name + ' ' + lo.hz.toFixed(2) + ' Hz → ' + hi.name + ' ' + hi.hz.toFixed(2) + ' Hz · A4 = 440 Hz equal temperament · ' + midis.length + ' keys';
  }

  function keyEl(midi) { return el.mmKeysWrap.querySelector('.key[data-midi="' + midi + '"]'); }

  function releaseKey(btn) {
    if (!btn) return;
    btn.classList.add('is-down');
    setTimeout(function () { btn.classList.remove('is-down'); }, 170);
  }

  function spawnNoteFx(btn, midi) {
    var info = EG.noteInfo(midi);
    var wrap = el.mmKeysWrap;
    var r = btn ? btn.getBoundingClientRect() : null;
    var w = wrap.getBoundingClientRect();
    var s = document.createElement('span');
    s.className = 'fx-note';
    s.textContent = '♪';
    s.style.color = info.color;
    s.style.left = r ? (r.left - w.left + r.width / 2 - 10) + 'px' : '50%';
    s.style.top = r ? (r.top - w.top - 8) + 'px' : '20px';
    s.style.setProperty('--fx', (Math.random() * 40 - 20).toFixed(0) + 'px');
    wrap.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 950);
  }

  function clearHints() {
    EG.$all('.key.is-hint', el.mmKeysWrap).forEach(function (k) { k.classList.remove('is-hint'); });
  }

  function updateHint() {
    var se = session(); if (!se) return;
    clearHints();
    if (state.phase !== 'recall') return;
    if (se.noteIndex >= se.melody.length) return;
    var S = level();
    if (S.alwaysHint || se.wrongInLine >= 2) {
      var k = keyEl(se.melody[se.noteIndex]);
      if (k) k.classList.add('is-hint');
    }
  }

  function setMsg(t) { el.mmMsg.textContent = t || ''; }
  function setListenInfo(t) { el.mmListenInfo.textContent = t || ''; }

  function renderDots() {
    var se = session();
    el.mmDots.innerHTML = '';
    level().rounds.forEach(function (r, i) {
      var d = document.createElement('span');
      d.className = 'dot' + (se && i < se.roundIndex ? ' is-done' : (se && i === se.roundIndex ? ' is-now' : ''));
      d.textContent = String(i + 1);
      d.setAttribute('aria-label', 'Round ' + (i + 1) + (se && i < se.roundIndex ? ' done' : ''));
      el.mmDots.appendChild(d);
    });
  }

  function renderTokens(activeIdx) {
    var se = session(); if (!se) return;
    el.mmTokens.innerHTML = '';
    se.melody.forEach(function (midi, i) {
      var info = EG.noteInfo(midi);
      var t = document.createElement('span');
      var cls = 'token';
      var txt = '♪';
      if (state.phase === 'demo') {
        if (i === activeIdx) { cls += ' is-now'; txt = info.solfege; t.style.setProperty('--tc', info.color); }
        else cls += ' is-hidden';
      } else {
        if (i < se.noteIndex) { cls += ' is-done'; txt = ''; t.style.setProperty('--tc', info.color); }
        else if (i === se.noteIndex) { cls += ' is-now is-hidden'; txt = '?'; }
        else cls += ' is-hidden';
      }
      t.className = cls;
      t.textContent = txt;
      t.setAttribute('aria-label', 'note ' + (i + 1) + (i < se.noteIndex && state.phase !== 'demo' ? ' done' : ''));
      el.mmTokens.appendChild(t);
    });
  }

  function clearTimers() {
    var se = session(); if (!se) return;
    (se.timers || []).forEach(function (id) { clearTimeout(id); });
    se.timers = [];
  }

  /* ---------- demo playback ---------- */
  function playDemo(keepProgress) {
    var se = session(); if (!se) return;
    clearTimers();
    clearHints();
    var S = level();
    if (!keepProgress) { se.noteIndex = 0; se.wrongInLine = 0; }
    state.phase = 'demo';
    if (!EG.audio.isRunning()) EG.audio.unlock();
    var melody = se.melody;
    var noteSec = S.noteSec;
    var gap = 0.34;
    var passes = state.repeatOn ? 2 : 1;
    var t0 = EG.audio.now() + 0.40;
    se.demoPlays = (se.demoPlays || 0) + passes;
    setMsg(passes === 2 ? '👀 Listen twice…' : '👀 Listen…');
    renderTokens(-1);
    setListenInfo('Listen… ' + melody.length + ' notes' + (passes === 2 ? ' × 2' : ''));
    for (var p = 0; p < passes; p++) {
      var pStart = t0 + p * (melody.length * noteSec + gap);
      for (var i = 0; i < melody.length; i++) {
        (function (midi, idx, at, pass) {
          EG.playNote('piano', midi, at, 0.95);
          var ms = Math.max(0, (at - EG.audio.now()) * 1000);
          se.timers.push(setTimeout(function () {
            if (state.session !== se || state.phase !== 'demo') return;
            releaseKey(keyEl(midi));
            renderTokens(idx);
            setListenInfo('Listening… note ' + (idx + 1) + ' of ' + melody.length + (passes === 2 ? ' · pass ' + (pass + 1) + ' of 2' : ''));
          }, ms));
        })(melody[i], i, pStart + i * noteSec, p);
      }
    }
    var endAt = t0 + passes * (melody.length * noteSec + gap);
    var endMs = Math.max(0, (endAt - EG.audio.now()) * 1000) + 160;
    se.timers.push(setTimeout(function () {
      if (state.session !== se || state.phase !== 'demo') return;
      state.phase = 'recall';
      renderTokens(-1);
      setListenInfo(se.noteIndex > 0 ? 'Your turn — continue the melody.' : 'Your turn — tap the keys you heard.');
      setMsg(S.alwaysHint ? '👏 Your turn! Tap the glowing key.' : '👏 Your turn! Tap the notes in order.');
      updateHint();
      EG.say('Your turn!');
    }, endMs));
  }

  /* ---------- session ---------- */
  function beginRound(idx) {
    var se = session();
    var S = level();
    se.roundIndex = idx;
    se.melody = S.rounds[idx].slice();
    se.noteIndex = 0;
    se.wrongInLine = 0;
    el.pillRound.textContent = 'Round ' + (idx + 1) + ' / ' + S.rounds.length;
    renderDots();
    playDemo(false);
  }

  function startSession() {
    var S = level();
    state.session = {
      roundIndex: 0, melody: S.rounds[0].slice(), noteIndex: 0, wrongInLine: 0, wrongTotal: 0,
      correctNotes: 0, helped: false, demoPlays: 0, timers: []
    };
    el.pillLevel.textContent = S.label;
    el.pillKeys.textContent = S.keys.length + ' keys';
    el.repeatToggle.setAttribute('aria-pressed', state.repeatOn ? 'true' : 'false');
    el.repeatToggle.textContent = state.repeatOn ? '🔁 Repeat demo: On' : '🔁 Repeat demo: Off';
    renderKeyboard();
    if (!EG.audio.isRunning()) EG.audio.unlock();
    EG.showScreen('scr-play');
    beginRound(0);
  }

  /* ---------- key press ---------- */
  function pressKey(midi, btn) {
    if (!EG.audio.isRunning()) EG.audio.unlock();
    var now = EG.audio.now();
    EG.playNote('piano', midi, now + 0.004, 0.95);
    EG.audio.recordOutput();
    releaseKey(btn);
    spawnNoteFx(btn, midi);

    var se = session();
    if (!se || state.phase !== 'recall') return;
    var target = se.melody[se.noteIndex];
    if (target === undefined) return;
    if (midi === target) {
      se.correctNotes++;
      se.noteIndex++;
      se.wrongInLine = 0;
      var praise = ['⭐ Perfect!', '🎵 Nice echo!', '👏 Great!', '🌟 Beautiful!'];
      setMsg(praise[(se.correctNotes - 1) % praise.length]);
      renderTokens(-1);
      updateHint();
      if (se.noteIndex >= se.melody.length) roundComplete();
    } else {
      se.wrongInLine++;
      se.wrongTotal++;
      var info = EG.noteInfo(midi);
      EG.sfx('retry');
      if (se.wrongInLine === 1) {
        setMsg('Oops — that was ' + info.name + '. Try the next note!');
      } else if (se.wrongInLine === 2) {
        var t = EG.noteInfo(target);
        setMsg('💡 Hint: tap the glowing key — ' + t.solfege + ' (' + t.name + ')!');
      } else {
        se.helped = true;
        var t2 = EG.noteInfo(target);
        setMsg('🤝 Let\'s tap it together — press the glowing ' + t2.solfege + ' key.');
      }
      renderTokens(-1);
      updateHint();
    }
  }

  function roundComplete() {
    var se = session();
    var S = level();
    state.phase = 'roundEnd';
    clearHints();
    EG.sfx('chime');
    EG.confetti(el.mmConfetti, 22);
    setMsg('🎉 Round complete!');
    setListenInfo('Round ' + (se.roundIndex + 1) + ' of ' + S.rounds.length + ' done.');
    var next = se.roundIndex + 1;
    se.timers.push(setTimeout(function () {
      if (state.session !== se) return;
      if (next < S.rounds.length) beginRound(next);
      else finishSession();
    }, 1000));
  }

  function finishSession() {
    var se = session();
    var S = level();
    clearTimers();
    clearHints();
    state.phase = 'done';
    var stars = se.helped ? 4 : 5;
    var earned = EG.storage.earnBadge(GAME, { level: state.level, rounds: S.rounds.length, notes: se.correctNotes });
    el.doneBadge.textContent = BADGE.emoji;
    el.doneTitle.textContent = 'Memory magic!';
    el.doneMsg.textContent = BADGE.name + ' badge earned! (' + S.label + ')';
    el.doneStars.innerHTML = '';
    for (var i = 0; i < 5; i++) {
      var st = document.createElement('span');
      st.className = 'star' + (i < stars ? ' on' : '');
      st.textContent = '⭐';
      st.style.animationDelay = (0.12 * i) + 's';
      el.doneStars.appendChild(st);
    }
    el.doneStars.setAttribute('aria-label', stars + ' of 5 stars');
    el.doneStats.textContent = S.label + ' · ' + S.rounds.length + ' rounds · notes echoed ' + se.correctNotes + ' · wrong-key attempts ' + se.wrongTotal + (se.helped ? ' · with glow help' : '') + ' · saved ×' + (earned.plays || 1);
    el.doneConfetti.innerHTML = '';
    EG.confetti(el.doneConfetti, 44);
    EG.sfx('badge');
    EG.say('Hooray! You earned the Echo Buddy badge!');
    refreshBadgeShelf();
    EG.showScreen('scr-done');
  }

  /* ---------- controls ---------- */
  el.ageGrid.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.age-btn') : null;
    if (!b) return;
    selectLevel(b.getAttribute('data-level'));
    EG.sfx('click');
  });
  el.playBtn.addEventListener('click', function () { startSession(); });
  el.againBtn.addEventListener('click', function () { startSession(); });
  el.listenBtn.addEventListener('click', function () {
    if (state.session && (state.phase === 'recall' || state.phase === 'demo')) playDemo(true);
  });
  el.restartBtn.addEventListener('click', function () {
    if (state.session && (state.phase === 'recall' || state.phase === 'demo')) playDemo(false);
  });
  el.repeatToggle.addEventListener('click', function () {
    state.repeatOn = !state.repeatOn;
    el.repeatToggle.setAttribute('aria-pressed', state.repeatOn ? 'true' : 'false');
    el.repeatToggle.textContent = state.repeatOn ? '🔁 Repeat demo: On' : '🔁 Repeat demo: Off';
    EG.storage.setLast(GAME, { level: state.level, repeatOn: state.repeatOn });
    EG.sfx('click');
  });
  el.changeLevelBtn.addEventListener('click', function () {
    if (state.session) clearTimers();
    state.session = null; state.phase = 'home'; clearHints();
    EG.showScreen('scr-home'); refreshBadgeShelf();
  });

  function openParents(from) { state.parentsReturn = from; EG.showScreen('scr-parents'); EG.updateAudioPanels(); }
  el.parentsBtn.addEventListener('click', function () { openParents('scr-home'); });
  el.doneParentsBtn.addEventListener('click', function () { openParents('scr-done'); });
  el.parentsBackBtn.addEventListener('click', function () { EG.showScreen(state.parentsReturn); });

  /* ---------- init ---------- */
  var last = EG.storage.getLast(GAME);
  state.repeatOn = !!last.repeatOn;
  selectLevel(last.level && LEVELS[last.level] ? last.level : 'kids');
  refreshBadgeShelf();

  /* ---------- QA / debug hook (read-only state) ---------- */
  window.EG_GAME = {
    game: GAME,
    levels: LEVEL_IDS.slice(),
    pentatonic: PENTATONIC.slice(),
    roundData: JSON.parse(JSON.stringify(LEVELS)),
    getLevel: function () { return state.level; },
    getPhase: function () { return state.phase; },
    getState: function () {
      var se = session();
      var S = level();
      var out = {
        phase: state.phase, level: state.level, label: S.label, repeatOn: state.repeatOn,
        roundCount: S.rounds.length, roundLengths: S.rounds.map(function (r) { return r.length; }),
        keyCount: S.keys.length, keys: S.keys.slice(), alwaysHint: !!S.alwaysHint,
        totalNotes: S.rounds.reduce(function (a, r) { return a + r.length; }, 0)
      };
      if (se) {
        out.roundIndex = se.roundIndex;
        out.melody = se.melody.slice();
        out.melodyLength = se.melody.length;
        out.noteIndex = se.noteIndex;
        out.wrongInLine = se.wrongInLine;
        out.wrongTotal = se.wrongTotal;
        out.correctNotes = se.correctNotes;
        out.helped = se.helped;
        out.demoPlays = se.demoPlays;
        out.expected = (state.phase === 'recall' && se.noteIndex < se.melody.length) ? se.melody[se.noteIndex] : null;
      }
      return out;
    },
    audioMetrics: function () { return EG.audio.metrics(); }
  };
})();
