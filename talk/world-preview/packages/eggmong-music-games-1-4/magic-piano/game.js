/* ============================================================
   EGGMONG Music & Rhythm World 02 — MAGIC PIANO
   Rainbow keyboard on real pitches (C4 261.63 Hz → C5 523.25 Hz)
   Free play + follow-along with PUBLIC-DOMAIN melodies only.
   No fail · no timer · no penalty · 4 exclusive age bands.
   ============================================================ */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initChrome();

  var GAME = 'magic-piano';
  var BADGE = { emoji: '🎹', name: 'Melody Maker' };

  var LMAP = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71, C5: 72 };
  function toMidi(arr) { return arr.map(function (s) { return LMAP[s]; }); }

  /* ---------- age-exclusive levels: one public-domain song each ---------- */
  var LEVELS = {
    baby: {
      label: 'BABY 2–3', fiveKeys: true, alwaysHint: true, bpm: 120,
      title: 'Mary Had a Little Lamb', short: 'Mary’s Lamb', source: 'Traditional (Sarah Josepha Hale, 1830s)',
      lines: [toMidi(['E', 'D', 'C', 'D', 'E', 'E', 'E', 'D', 'D', 'D', 'E', 'G', 'G']),
              toMidi(['E', 'D', 'C', 'D', 'E', 'E', 'E', 'E', 'D', 'D', 'E', 'D', 'C'])],
      desc: '<b>5 keys C–G · Mary Had a Little Lamb.</b> The next key always glows. Listen to the demo, then tap the glowing keys in order — wrong keys are just for fun, never a penalty.'
    },
    kids: {
      label: 'KIDS 4–5', fiveKeys: false, alwaysHint: false, bpm: 126,
      title: 'Twinkle, Twinkle, Little Star', short: 'Twinkle', source: 'French folk tune “Ah! vous dirai-je, maman” (18th c.)',
      lines: [toMidi(['C', 'C', 'G', 'G', 'A', 'A', 'G']),
              toMidi(['F', 'F', 'E', 'E', 'D', 'D', 'C'])],
      desc: '<b>8 keys C4–C5 · Twinkle, Twinkle, Little Star.</b> Listen once, then tap the notes in order. After 2 wrong tries the correct key glows as a hint.'
    },
    junior: {
      label: 'JUNIOR 6–7', fiveKeys: false, alwaysHint: false, bpm: 132,
      title: 'Ode to Joy', short: 'Ode to Joy', source: 'Ludwig van Beethoven, Symphony No. 9 (1824)',
      lines: [toMidi(['E', 'E', 'F', 'G', 'G', 'F', 'E', 'D']),
              toMidi(['C', 'C', 'D', 'E', 'E', 'D', 'D'])],
      desc: '<b>8 keys C4–C5 · Ode to Joy (Beethoven).</b> Two longer lines. Listen, then play the melody — the glowing key helps after 2 wrong tries.'
    },
    explorer: {
      label: 'EXPLORER 8–11', fiveKeys: false, alwaysHint: false, bpm: 138,
      title: 'Row, Row, Row Your Boat', short: 'Row Your Boat', source: 'Traditional (1852)',
      lines: [toMidi(['C', 'C', 'C', 'D', 'E', 'E', 'D', 'E', 'F', 'G']),
              toMidi(['C5', 'C5', 'C5', 'G', 'G', 'G', 'E', 'E', 'E', 'C'])],
      desc: '<b>8 keys C4–C5 (+ optional ♯ sharps) · Row, Row, Row Your Boat.</b> Line 2 jumps up to the octave C5. Try the ♯ Sharps switch for extra notes in free play.'
    }
  };
  var LEVEL_IDS = ['baby', 'kids', 'junior', 'explorer'];
  var WHITE_5 = [60, 62, 64, 65, 67];
  var WHITE_8 = [60, 62, 64, 65, 67, 69, 71, 72];
  var SHARPS = [61, 63, 66, 68, 70];

  var state = {
    level: 'kids', mode: 'follow', phase: 'home',
    showSharps: false, showSol: true,
    session: null, parentsReturn: 'scr-home'
  };

  var el = {};
  ['ageGrid', 'levelDesc', 'playBtn', 'freeBtn', 'badgeShelf', 'badgeState', 'parentsBtn', 'doneParentsBtn', 'parentsBackBtn',
    'changeLevelBtn', 'againBtn', 'pillLevel', 'pillMode', 'pillSong', 'modeFollow', 'modeFree', 'mpFollowPanel', 'mpSongName',
    'mpLineInfo', 'mpTokens', 'mpMsg', 'listenBtn', 'restartLineBtn', 'mpFreeMsg', 'mpKeysWrap', 'keys', 'keysSharps', 'mpFx',
    'sharpToggle', 'solToggle', 'mpLegend', 'doneBadge', 'doneTitle', 'doneMsg', 'doneStars', 'doneStats', 'doneConfetti', 'mpConfetti'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  function song() { return LEVELS[state.level]; }
  function keysFor(midis) { return midis.map(function (m) { return EG.noteInfo(m); }); }

  /* ---------- home ---------- */
  function selectLevel(id) {
    if (!LEVELS[id]) return;
    state.level = id;
    EG.$all('.age-btn', el.ageGrid).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-level') === id ? 'true' : 'false');
    });
    var S = LEVELS[id];
    el.levelDesc.innerHTML = S.desc;
    el.playBtn.textContent = '▶ Play: Follow the Song (' + S.label.split(' ')[0] + ' · ' + S.short + ')';
    el.playBtn.setAttribute('aria-label', 'Play follow the song at ' + S.label + ': ' + S.title);
    el.freeBtn.textContent = '🎹 Free Play (' + (S.fiveKeys ? '5 keys C–G' : '8 keys C4–C5') + ')';
    if (S.fiveKeys) { state.showSharps = false; }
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
      el.badgeState.textContent = 'Not earned yet — follow one song to earn it.';
    }
  }

  /* ---------- keyboard ---------- */
  function keyButton(info, extraClass) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'key' + (extraClass ? ' ' + extraClass : '');
    b.setAttribute('data-midi', String(info.midi));
    b.setAttribute('aria-label', info.solfege + ' ' + info.name + ', ' + info.hz + ' hertz');
    b.style.setProperty('--kc', info.color);
    var sol = document.createElement('span'); sol.className = 'k-sol'; sol.textContent = info.isSharp ? '♯' : info.solfege;
    var let_ = document.createElement('span'); let_.className = 'k-let'; let_.textContent = info.name;
    b.appendChild(sol); b.appendChild(let_);
    var lastPd = 0;
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); lastPd = performance.now(); pressKey(info.midi, b); });
    b.addEventListener('click', function () { if (performance.now() - lastPd < 700) return; pressKey(info.midi, b); });
    return b;
  }

  function renderKeyboard() {
    var S = song();
    var midis = S.fiveKeys ? WHITE_5 : WHITE_8;
    el.keys.innerHTML = '';
    el.keys.className = 'keys' + (midis.length === 8 ? ' keys-8' : '');
    keysFor(midis).forEach(function (info) { el.keys.appendChild(keyButton(info)); });

    var showSharps = state.showSharps && !S.fiveKeys;
    el.keysSharps.hidden = !showSharps;
    el.keysSharps.innerHTML = '';
    if (showSharps) keysFor(SHARPS).forEach(function (info) { el.keysSharps.appendChild(keyButton(info, 'sharp')); });

    el.sharpToggle.hidden = !!S.fiveKeys;
    el.sharpToggle.setAttribute('aria-pressed', showSharps ? 'true' : 'false');
    el.sharpToggle.textContent = showSharps ? 'Sharp keys: On' : 'Sharp keys: Off';
    el.solToggle.setAttribute('aria-pressed', state.showSol ? 'true' : 'false');
    el.solToggle.textContent = 'Do-Re-Mi labels: ' + (state.showSol ? 'On' : 'Off');
    el.mpKeysWrap.classList.toggle('hide-sol', !state.showSol);

    var lo = EG.noteInfo(midis[0]), hi = EG.noteInfo(midis[midis.length - 1]);
    el.mpLegend.textContent = lo.name + ' ' + lo.hz.toFixed(2) + ' Hz → ' + hi.name + ' ' + hi.hz.toFixed(2) + ' Hz · A4 = 440 Hz equal temperament · ' + midis.length + ' keys' + (showSharps ? ' + 5 sharps' : '');
  }

  function keyEl(midi) {
    return el.mpKeysWrap.querySelector('.key[data-midi="' + midi + '"]');
  }

  /* ---------- visual helpers ---------- */
  function releaseKey(btn) {
    if (!btn) return;
    btn.classList.add('is-down');
    setTimeout(function () { btn.classList.remove('is-down'); }, 160);
  }

  function spawnNoteFx(btn, midi) {
    var info = EG.noteInfo(midi);
    var wrap = el.mpKeysWrap;
    var r = btn ? btn.getBoundingClientRect() : null;
    var w = wrap.getBoundingClientRect();
    var s = document.createElement('span');
    s.className = 'fx-note';
    s.textContent = info.isSharp ? '♯' : '♪';
    s.style.color = info.color;
    s.style.left = r ? (r.left - w.left + r.width / 2 - 10) + 'px' : '50%';
    s.style.top = r ? (r.top - w.top - 8) + 'px' : '20px';
    s.style.setProperty('--fx', (Math.random() * 40 - 20).toFixed(0) + 'px');
    wrap.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 950);
  }

  function clearHints() {
    EG.$all('.key.is-hint', el.mpKeysWrap).forEach(function (k) { k.classList.remove('is-hint'); });
  }

  /* ---------- follow-along ---------- */
  function line() { return state.session ? song().lines[state.session.lineIndex] : []; }

  function renderTokens() {
    var se = state.session; if (!se) return;
    var ln = line();
    el.mpTokens.innerHTML = '';
    ln.forEach(function (midi, i) {
      var info = EG.noteInfo(midi);
      var t = document.createElement('span');
      t.className = 'token' + (i < se.noteIndex ? ' is-done' : (i === se.noteIndex ? ' is-now' : ''));
      t.style.setProperty('--tc', info.color);
      t.textContent = info.name;
      t.setAttribute('aria-label', info.solfege + ' ' + info.name);
      if (i === se.noteIndex && se.wrongInLine >= 2) t.classList.add('is-hint');
      el.mpTokens.appendChild(t);
    });
    var S = song();
    el.mpLineInfo.textContent = 'Line ' + (se.lineIndex + 1) + ' of ' + S.lines.length + ' · ' + se.noteIndex + '/' + ln.length + ' notes';
  }

  function updateHint() {
    var se = state.session; if (!se) return;
    clearHints();
    if (state.phase !== 'follow' || state.mode !== 'follow') return;
    var ln = line();
    if (se.noteIndex >= ln.length) return;
    var S = song();
    if (S.alwaysHint || se.wrongInLine >= 2) {
      var k = keyEl(ln[se.noteIndex]);
      if (k) k.classList.add('is-hint');
    }
  }

  function setMsg(t) { el.mpMsg.textContent = t || ''; }

  function clearTimers() {
    var se = state.session; if (!se) return;
    (se.timers || []).forEach(function (id) { clearTimeout(id); });
    se.timers = [];
  }

  function beginLine(idx) {
    var se = state.session;
    se.lineIndex = idx;
    se.noteIndex = 0;
    se.wrongInLine = 0;
    el.mpLineInfo.textContent = 'Line ' + (idx + 1) + ' of ' + song().lines.length;
    playDemo();
  }

  function playDemo() {
    var se = state.session; if (!se) return;
    clearTimers();
    clearHints();
    state.phase = 'demo';
    se.noteIndex = 0; se.wrongInLine = 0;
    renderTokens();
    var S = song(); var ln = line();
    var beat = 60 / S.bpm;
    if (!EG.audio.isRunning()) EG.audio.unlock();
    var t0 = EG.audio.now() + 0.2;
    setMsg('👀 Listen first…');
    ln.forEach(function (midi, i) {
      EG.playNote('piano', midi, t0 + i * beat, 0.95);
      var id = setTimeout(function () {
        if (state.session !== se || state.phase !== 'demo') return;
        var k = keyEl(midi); releaseKey(k);
        renderTokens();
      }, 200 + i * beat * 1000);
      se.timers.push(id);
    });
    var endId = setTimeout(function () {
      if (state.session !== se || state.phase !== 'demo') return;
      state.phase = 'follow';
      setMsg(S.alwaysHint ? '👏 Your turn! Tap the glowing key.' : '👏 Your turn! Tap the notes in order.');
      renderTokens(); updateHint();
      EG.say('Your turn!');
    }, 200 + ln.length * beat * 1000 + 150);
    se.timers.push(endId);
  }

  function startFollowSession() {
    state.mode = 'follow'; state.phase = 'demo';
    state.session = { lineIndex: 0, noteIndex: 0, wrongInLine: 0, wrongTotal: 0, correctNotes: 0, helped: false, timers: [] };
    el.pillLevel.textContent = song().label;
    renderKeyboard();
    el.pillMode.textContent = 'Follow the Song';
    el.modeFollow.setAttribute('aria-pressed', 'true');
    el.modeFree.setAttribute('aria-pressed', 'false');
    el.mpFollowPanel.hidden = false;
    el.mpFreeMsg.hidden = true;
    var S = song();
    el.pillSong.textContent = S.short;
    el.mpSongName.textContent = S.title;
    if (!EG.audio.isRunning()) EG.audio.unlock();
    EG.showScreen('scr-play');
    beginLine(0);
  }

  function startFree() {
    state.mode = 'free'; state.phase = 'free';
    state.session = null;
    el.pillMode.textContent = 'Free Play';
    el.pillLevel.textContent = song().label;
    renderKeyboard();
    el.modeFollow.setAttribute('aria-pressed', 'false');
    el.modeFree.setAttribute('aria-pressed', 'true');
    el.mpFollowPanel.hidden = true;
    el.mpFreeMsg.hidden = false;
    el.pillSong.textContent = song().short;
    clearHints();
    if (!EG.audio.isRunning()) EG.audio.unlock();
    EG.showScreen('scr-play');
  }

  /* ---------- key press ---------- */
  function pressKey(midi, btn) {
    if (!EG.audio.isRunning()) EG.audio.unlock();
    var now = EG.audio.now();
    EG.playNote('piano', midi, now + 0.004, 0.95);
    EG.audio.recordOutput();
    releaseKey(btn);
    spawnNoteFx(btn, midi);

    if (state.mode !== 'follow' || state.phase !== 'follow' || !state.session) return;
    var se = state.session; var ln = line();
    var target = ln[se.noteIndex];
    if (midi === target) {
      se.correctNotes++;
      se.noteIndex++;
      se.wrongInLine = 0;
      var praise = ['⭐ Perfect!', '🎵 Nice!', '👏 Great!', '🌟 Beautiful!'];
      setMsg(praise[(se.correctNotes - 1) % praise.length]);
      renderTokens(); updateHint();
      if (se.noteIndex >= ln.length) lineComplete();
    } else {
      se.wrongInLine++; se.wrongTotal++;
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
        setMsg('🤝 Let’s tap it together — press the glowing ' + t2.solfege + ' key.');
      }
      renderTokens(); updateHint();
    }
  }

  function lineComplete() {
    var se = state.session;
    var S = song();
    state.phase = 'lineEnd';
    clearHints();
    EG.sfx('chime');
    EG.confetti(el.mpConfetti, 20);
    setMsg('🎉 Line complete!');
    var next = se.lineIndex + 1;
    var id = setTimeout(function () {
      if (state.session !== se) return;
      if (next < S.lines.length) beginLine(next);
      else finishSession();
    }, 1100);
    se.timers.push(id);
  }

  function finishSession() {
    var se = state.session; var S = song();
    clearTimers(); clearHints();
    state.phase = 'done';
    var stars = se.helped ? 4 : 5;
    var earned = EG.storage.earnBadge(GAME, { level: state.level, song: S.title, notes: se.correctNotes });
    el.doneBadge.textContent = BADGE.emoji;
    el.doneTitle.textContent = 'What a melody!';
    el.doneMsg.textContent = BADGE.name + ' badge earned! (' + S.title + ')';
    el.doneStars.innerHTML = '';
    for (var i = 0; i < 5; i++) {
      var st = document.createElement('span');
      st.className = 'star' + (i < stars ? ' on' : '');
      st.textContent = '⭐';
      st.style.animationDelay = (0.12 * i) + 's';
      el.doneStars.appendChild(st);
    }
    el.doneStars.setAttribute('aria-label', stars + ' of 5 stars');
    el.doneStats.textContent = S.label + ' · ' + S.title + ' · notes played ' + se.correctNotes + ' · wrong-key attempts ' + se.wrongTotal + (se.helped ? ' · with glow help' : '') + ' · saved ×' + (earned.plays || 1);
    el.doneConfetti.innerHTML = '';
    EG.confetti(el.doneConfetti, 44);
    EG.sfx('badge');
    EG.say('Hooray! You earned the Melody Maker badge!');
    refreshBadgeShelf();
    EG.showScreen('scr-done');
  }

  /* ---------- navigation & controls ---------- */
  el.ageGrid.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.age-btn') : null;
    if (!b) return;
    selectLevel(b.getAttribute('data-level'));
    EG.sfx('click');
  });
  el.playBtn.addEventListener('click', function () { startFollowSession(); });
  el.freeBtn.addEventListener('click', function () { startFree(); });
  el.modeFollow.addEventListener('click', function () { startFollowSession(); });
  el.modeFree.addEventListener('click', function () { startFree(); });
  el.listenBtn.addEventListener('click', function () { if (state.mode === 'follow' && state.session) playDemo(); });
  el.restartLineBtn.addEventListener('click', function () { if (state.mode === 'follow' && state.session) playDemo(); });
  el.againBtn.addEventListener('click', function () { startFollowSession(); });
  el.changeLevelBtn.addEventListener('click', function () {
    if (state.session) clearTimers();
    state.session = null; state.phase = 'home'; state.mode = 'follow'; clearHints();
    EG.showScreen('scr-home'); refreshBadgeShelf();
  });
  el.sharpToggle.addEventListener('click', function () {
    if (song().fiveKeys) return;
    state.showSharps = !state.showSharps;
    renderKeyboard(); updateHint();
  });
  el.solToggle.addEventListener('click', function () {
    state.showSol = !state.showSol;
    renderKeyboard(); updateHint();
  });
  function openParents(from) { state.parentsReturn = from; EG.showScreen('scr-parents'); EG.updateAudioPanels(); }
  el.parentsBtn.addEventListener('click', function () { openParents('scr-home'); });
  el.doneParentsBtn.addEventListener('click', function () { openParents('scr-done'); });
  el.parentsBackBtn.addEventListener('click', function () { EG.showScreen(state.parentsReturn); });

  /* ---------- init ---------- */
  var last = EG.storage.getLast(GAME);
  selectLevel(last.level && LEVELS[last.level] ? last.level : 'kids');
  refreshBadgeShelf();

  /* ---------- QA / debug hook (read-only state) ---------- */
  window.EG_GAME = {
    game: GAME,
    levels: LEVEL_IDS.slice(),
    getLevel: function () { return state.level; },
    getMode: function () { return state.mode; },
    getPhase: function () { return state.phase; },
    getState: function () {
      var se = state.session; var S = song();
      var out = { phase: state.phase, mode: state.mode, level: state.level, song: S.title, lineCount: S.lines.length, keys: (S.fiveKeys ? WHITE_5 : WHITE_8).slice() };
      if (se) {
        out.lineIndex = se.lineIndex; out.noteIndex = se.noteIndex; out.line = S.lines[se.lineIndex].slice();
        out.wrongInLine = se.wrongInLine; out.wrongTotal = se.wrongTotal; out.correctNotes = se.correctNotes; out.helped = se.helped;
        out.expected = (state.phase === 'follow' && se.noteIndex < out.line.length) ? out.line[se.noteIndex] : null;
      }
      return out;
    },
    audioMetrics: function () { return EG.audio.metrics(); }
  };
})();
