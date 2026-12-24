/* ============================================================
   EGGMONG Music & Rhythm World 06 — MUSIC MATH
   Fill one 4/4 measure with note blocks (whole 1, half 1/2,
   quarter 1/4, eighth 1/8) — live beat gauge + fraction sum —
   then hear the finished measure played as a rhythm.
   No fail · no timer · no penalty · 4 exclusive age bands.
   ============================================================ */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initChrome();

  var GAME = 'music-math';
  var BADGE = { emoji: '🍰', name: 'Measure Master' };
  var LEVEL_IDS = ['baby', 'kids', 'junior', 'explorer'];
  var BAR_BEATS = 4;

  var NOTE_TYPES = {
    whole:   { id: 'whole',   beats: 4,   frac: '1',   label: 'Whole',   sub: '4 beats',  color: '#6D5CE7', pitch: 60 },
    half:    { id: 'half',    beats: 2,   frac: '1/2', label: 'Half',    sub: '2 beats',  color: '#0EA5E9', pitch: 64 },
    quarter: { id: 'quarter', beats: 1,   frac: '1/4', label: 'Quarter', sub: '1 beat',   color: '#F59E0B', pitch: 67 },
    eighth:  { id: 'eighth',  beats: 0.5, frac: '1/8', label: 'Eighth',  sub: '0.5 beat', color: '#EC4899', pitch: 72 }
  };
  var TYPE_ORDER = ['whole', 'half', 'quarter', 'eighth'];
  var FRAC_OF_BEATS = { 0: '0', 0.5: '1/8', 1: '1/4', 1.5: '3/8', 2: '1/2', 2.5: '5/8', 3: '3/4', 3.5: '7/8', 4: '1' };

  var LEVELS = {
    baby: {
      label: 'BABY 2–3', palette: ['half', 'quarter'], bpm: 72, requireEighth: false,
      rounds: [{ pre: [], guide: ['half', 'half'] }, { pre: [], guide: ['quarter', 'quarter', 'quarter', 'quarter'] }, { pre: [], guide: ['half', 'quarter', 'quarter'] }],
      desc: '<b>Big 1-beat and 2-beat blocks · 3 bars.</b> Tap the big Half (2 beats) and Quarter (1 beat) blocks to fill all 4 beats. A ghost guide shows one way — any way to 4 beats works.'
    },
    kids: {
      label: 'KIDS 4–5', palette: ['half', 'quarter'], bpm: 84, requireEighth: false,
      rounds: [{ pre: [] }, { pre: [] }, { pre: [] }, { pre: [] }],
      desc: '<b>4/4 fractions · 4 bars.</b> Add Half (1/2 = 2 beats) and Quarter (1/4 = 1 beat) notes until the gauge reads exactly 4.0 / 4 beats. If a note is too big, the bar says “A bit full!”'
    },
    junior: {
      label: 'JUNIOR 6–7', palette: ['half', 'quarter', 'eighth'], bpm: 96, requireEighth: true,
      rounds: [{ pre: [] }, { pre: [] }, { pre: [] }, { pre: [] }],
      desc: '<b>Eighth notes included · 4 bars.</b> Fill 4 beats and use at least one ♪ eighth note (1/8 = 0.5 beat) in every bar. If a bar fills without an eighth, the ♪ block glows as a hint — tap ↩ Undo.'
    },
    explorer: {
      label: 'EXPLORER 8–11', palette: ['whole', 'half', 'quarter', 'eighth'], bpm: 100, requireEighth: false,
      rounds: [{ pre: ['half'] }, { pre: ['half', 'quarter'] }, { pre: ['quarter', 'quarter'] }, { pre: ['half', 'eighth'] }],
      desc: '<b>Fraction puzzle · 4 bars.</b> Each bar starts with locked notes and asks “what is missing?”. Add notes until the fraction sum equals 1 — e.g. 1/2 + 1/8 + ? = 1. Whole, half, quarter and eighth are all open.'
    }
  };

  var state = {
    level: 'kids', phase: 'home', parentsReturn: 'scr-home', notes: [], blockedNoEighth: false, session: null
  };

  var el = {};
  ['ageGrid', 'levelDesc', 'playBtn', 'badgeShelf', 'badgeState', 'parentsBtn', 'doneParentsBtn', 'parentsBackBtn',
    'changeLevelBtn', 'againBtn', 'pillLevel', 'pillRound', 'pillTime', 'mthDots', 'mthPuzzle', 'mthGaugeCard',
    'mthGaugeNum', 'mthGaugeFrac', 'mthGaugeFill', 'mthBar', 'mthEq', 'mthMsg', 'mthPalette', 'undoBtn', 'clearBtn',
    'hearBtn', 'nextBarBtn', 'mthConfetti', 'doneBadge', 'doneTitle', 'doneMsg', 'doneStars', 'doneStats', 'doneConfetti'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  function level() { return LEVELS[state.level]; }
  function session() { return state.session; }
  function sumBeats(notes) {
    return notes.reduce(function (a, n) { return a + NOTE_TYPES[n.type].beats; }, 0);
  }
  function hasEighth(notes) { return notes.some(function (n) { return n.type === 'eighth'; }); }
  function fracOf(beats) { return FRAC_OF_BEATS[beats] || (beats + ' beats'); }
  function fmtBeats(b) { return (Math.round(b * 10) / 10).toFixed(1); }

  /* ---------- SVG note blocks ---------- */
  function noteSvg(type) {
    if (type === 'whole') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><ellipse cx="32" cy="34" rx="20" ry="12.5" fill="none" stroke="currentColor" stroke-width="5.5" transform="rotate(-16 32 34)"/></svg>';
    }
    if (type === 'half') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><ellipse cx="27" cy="42" rx="16" ry="10.5" fill="#ffffff" stroke="currentColor" stroke-width="5" transform="rotate(-16 27 42)"/><rect x="41" y="10" width="5.5" height="32" rx="2" fill="currentColor"/></svg>';
    }
    if (type === 'quarter') {
      return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><ellipse cx="27" cy="42" rx="16" ry="10.5" fill="currentColor" transform="rotate(-16 27 42)"/><rect x="41" y="10" width="5.5" height="32" rx="2" fill="currentColor"/></svg>';
    }
    return '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><ellipse cx="27" cy="42" rx="16" ry="10.5" fill="currentColor" transform="rotate(-16 27 42)"/><rect x="41" y="10" width="5.5" height="32" rx="2" fill="currentColor"/><path d="M44 10 C54 14 59 21 57 31 C54 25 50 21 42 18 Z" fill="currentColor"/></svg>';
  }

  /* ---------- home ---------- */
  function selectLevel(id) {
    if (!LEVELS[id]) return;
    state.level = id;
    EG.$all('.age-btn', el.ageGrid).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-level') === id ? 'true' : 'false');
    });
    var S = LEVELS[id];
    el.levelDesc.innerHTML = S.desc;
    el.playBtn.textContent = '▶ Play: Build a 4/4 Bar (' + S.label.split(' ')[0] + ' · ' + S.rounds.length + ' bars)';
    el.playBtn.setAttribute('aria-label', 'Play Music Math at ' + S.label);
    EG.storage.setLast(GAME, { level: id });
  }

  function refreshBadgeShelf() {
    var b = EG.storage.getBadge(GAME);
    if (b) {
      el.badgeShelf.classList.add('is-earned');
      el.badgeState.textContent = 'Earned! ×' + (b.plays || 1) + ' · last: ' + (b.extra && b.extra.level && LEVELS[b.extra.level] ? LEVELS[b.extra.level].label : '') + ' · ' + (b.at || '');
    } else {
      el.badgeShelf.classList.remove('is-earned');
      el.badgeState.textContent = 'Not earned yet — fill one 4/4 bar to earn it.';
    }
  }

  function renderDots() {
    var se = session();
    el.mthDots.innerHTML = '';
    level().rounds.forEach(function (r, i) {
      var d = document.createElement('span');
      d.className = 'dot' + (se && i < se.doneRounds ? ' is-done' : (se && i === se.roundIndex ? ' is-now' : ''));
      d.textContent = String(i + 1);
      el.mthDots.appendChild(d);
    });
  }

  function renderPalette() {
    var S = level();
    el.mthPalette.innerHTML = '';
    TYPE_ORDER.forEach(function (type) {
      var T = NOTE_TYPES[type];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'note-block';
      b.setAttribute('data-type', type);
      b.setAttribute('aria-label', T.label + ' note, ' + T.sub + ', ' + T.frac + ' of the bar');
      b.style.setProperty('--nbc', T.color);
      b.innerHTML = '<span class="nb-svg">' + noteSvg(type) + '</span>' +
        '<span class="nb-frac">' + T.frac + '</span>' +
        '<span class="nb-name">' + T.label + '</span>' +
        '<span class="nb-val">' + T.sub + '</span>';
      b.hidden = S.palette.indexOf(type) < 0;
      b.addEventListener('click', function () { addNote(type); });
      el.mthPalette.appendChild(b);
    });
  }

  function renderBar() {
    el.mthBar.innerHTML = '';
    var cursor = 1;
    var sum = sumBeats(state.notes);
    el.mthBar.classList.toggle('is-full', sum >= BAR_BEATS - 1e-9);
    state.notes.forEach(function (n, i) {
      var T = NOTE_TYPES[n.type];
      var span = Math.round(T.beats * 2);
      var d = document.createElement('div');
      d.className = 'mth-note' + (n.locked ? ' is-locked' : '');
      d.setAttribute('data-idx', String(i));
      d.setAttribute('data-type', n.type);
      d.style.gridColumn = cursor + ' / span ' + span;
      d.style.gridRow = '1';
      d.style.setProperty('--nbc', T.color);
      d.innerHTML = noteSvg(n.type) + '<span class="mn-frac">' + T.frac + '</span>';
      d.setAttribute('aria-label', (n.locked ? 'locked ' : '') + T.label + ' note, ' + T.sub);
      el.mthBar.appendChild(d);
      cursor += span;
    });
  }

  function equation() {
    if (!state.notes.length) return '0 = 0';
    var lhs = state.notes.map(function (n) { return NOTE_TYPES[n.type].frac; }).join(' + ');
    var sum = sumBeats(state.notes);
    if (sum >= BAR_BEATS - 1e-9) return lhs + ' = 1 ✓';
    return lhs + ' = ' + fracOf(sum) + ' of the bar';
  }

  function updateGauge() {
    var sum = sumBeats(state.notes);
    var pct = Math.min(100, sum / BAR_BEATS * 100);
    var full = sum >= BAR_BEATS - 1e-9 && !state.blockedNoEighth;
    var blocked = sum >= BAR_BEATS - 1e-9 && !!state.blockedNoEighth;
    el.mthGaugeNum.textContent = fmtBeats(sum) + ' / 4 beats';
    el.mthGaugeNum.classList.toggle('is-full', full);
    el.mthGaugeFrac.textContent = fracOf(Math.round(sum * 2) / 2) + ' of the bar';
    el.mthGaugeFill.style.width = pct + '%';
    el.mthGaugeFill.classList.toggle('is-full', full);
    el.mthGaugeFill.classList.toggle('is-over', blocked);
    el.mthBar.classList.toggle('is-full', full);
    el.mthEq.textContent = equation();
  }

  function updatePuzzle() {
    var S = level();
    var R = S.rounds[session().roundIndex];
    var pre = R.pre || [];
    if (state.level === 'baby' && R.guide) {
      var g = R.guide.map(function (t) { return NOTE_TYPES[t].beats; }).join(' + ');
      el.mthPuzzle.innerHTML = 'Try: ' + g + ' = 4 beats <small>Any way to 4 beats works — tap the big blocks!</small>';
    } else if (state.level === 'kids') {
      el.mthPuzzle.innerHTML = 'Fill the bar: 1/2 + 1/2 = 1 or 1/4 × 4 = 1 <small>Watch the gauge until it reads 4.0 / 4 beats</small>';
    } else if (state.level === 'junior') {
      el.mthPuzzle.innerHTML = 'Fill 4 beats + at least one ♪ eighth note (1/8 = 0.5 beat) <small>Longer notes are lower bells · eighth notes are quick ticks</small>';
    } else {
      var lhs = pre.map(function (t) { return NOTE_TYPES[t].frac; }).join(' + ');
      var preSum = pre.reduce(function (a, t) { return a + NOTE_TYPES[t].beats; }, 0);
      var missing = BAR_BEATS - preSum;
      el.mthPuzzle.innerHTML = lhs + ' + ▢ = 1 <small>Missing ' + fracOf(missing) + ' of the bar (' + fmtBeats(missing) + ' beats) — locked notes stay put</small>';
    }
  }

  function setMsg(t, warn) {
    el.mthMsg.textContent = t || '';
    el.mthMsg.classList.toggle('is-warn', !!warn);
  }

  function shakeGauge() {
    el.mthGaugeCard.classList.remove('is-shake');
    void el.mthGaugeCard.offsetWidth;
    el.mthGaugeCard.classList.add('is-shake');
    setTimeout(function () { el.mthGaugeCard.classList.remove('is-shake'); }, 400);
  }

  function hintEighth() {
    var b = el.mthPalette.querySelector('.note-block[data-type="eighth"]');
    if (b) b.classList.add('is-hint');
  }
  function clearHint() {
    EG.$all('.note-block.is-hint', el.mthPalette).forEach(function (b) { b.classList.remove('is-hint'); });
  }

  function clearTimers() {
    var se = session(); if (!se) return;
    (se.timers || []).forEach(function (id) { clearTimeout(id); });
    se.timers = [];
  }

  /* ---------- rhythm playback (Web Audio) ---------- */
  function playRhythm() {
    var se = session();
    var S = level();
    var beatSec = 60 / S.bpm;
    if (!EG.audio.isRunning()) EG.audio.unlock();
    var t0 = EG.audio.now() + 0.20;
    var cursor = 0;
    // metronome click on each of the 4 beats (beat 1 stronger)
    for (var b = 0; b < 4; b++) {
      EG.tone({ t: t0 + b * beatSec, f: b === 0 ? 1250 : 880, type: 'sine', dur: 0.05, peak: 0.055, attack: 0.002 });
    }
    state.notes.forEach(function (n, i) {
      var T = NOTE_TYPES[n.type];
      var at = t0 + cursor * beatSec;
      if (n.type === 'whole') {
        EG.playNote('bell', T.pitch, at, 0.9);
        EG.tone({ t: at, f: EG.freq(48), type: 'sine', dur: T.beats * beatSec * 0.92, peak: 0.09, attack: 0.02, hold: T.beats * beatSec * 0.4 });
      } else if (n.type === 'half') {
        EG.playNote('bell', T.pitch, at, 0.75);
      } else if (n.type === 'quarter') {
        EG.playNote('xylophone', T.pitch, at, 0.95);
      } else {
        EG.playNote('xylophone', T.pitch, at, 0.8);
        EG.drum('hihat', at, 0.45);
      }
      var ms = Math.max(0, (at - EG.audio.now()) * 1000);
      var durMs = T.beats * beatSec * 1000;
      se.timers.push(setTimeout(function () {
        var node = el.mthBar.querySelector('.mth-note[data-idx="' + i + '"]');
        if (node) node.classList.add('is-now');
        se.timers.push(setTimeout(function () { if (node) node.classList.remove('is-now'); }, Math.max(60, durMs * 0.88)));
      }, ms));
      cursor += T.beats;
    });
    se.plays++;
    return BAR_BEATS * beatSec;
  }

  /* ---------- building the bar ---------- */
  function addNote(type) {
    if (state.phase !== 'edit') return;
    var S = level();
    if (S.palette.indexOf(type) < 0) return;
    var T = NOTE_TYPES[type];
    var cur = sumBeats(state.notes);
    if (cur + T.beats > BAR_BEATS + 1e-9) {
      state.session.overFull++;
      EG.sfx('oops');
      setMsg('A bit full! Try a smaller note.', true);
      shakeGauge();
      return;
    }
    state.notes.push({ type: type, locked: false });
    state.blockedNoEighth = false;
    clearHint();
    EG.sfx('pop');
    EG.audio.recordOutput();
    renderBar();
    updateGauge();
    var nowSum = sumBeats(state.notes);
    if (nowSum >= BAR_BEATS - 1e-9) {
      if (S.requireEighth && !hasEighth(state.notes)) {
        state.blockedNoEighth = true;
        state.session.helped = true;
        EG.sfx('retry');
        setMsg('So close! This JUNIOR bar needs at least one ♪ eighth note — tap ↩ Undo, then add a ♪.', true);
        updateGauge();
        hintEighth();
        return;
      }
      completeBar();
    } else {
      setMsg('Keep going — ' + fmtBeats(nowSum) + ' of 4 beats. (' + equation() + ')');
    }
  }

  function undo() {
    if (state.phase !== 'edit') return;
    var idx = -1;
    for (var i = state.notes.length - 1; i >= 0; i--) {
      if (!state.notes[i].locked) { idx = i; break; }
    }
    if (idx < 0) { setMsg('Nothing to undo — locked notes stay put.'); return; }
    state.notes.splice(idx, 1);
    state.blockedNoEighth = false;
    clearHint();
    EG.sfx('click');
    renderBar(); updateGauge();
    setMsg('Undone — ' + fmtBeats(sumBeats(state.notes)) + ' of 4 beats.');
  }

  function clearBar() {
    if (state.phase !== 'edit') return;
    state.notes = state.notes.filter(function (n) { return n.locked; });
    state.blockedNoEighth = false;
    clearHint();
    EG.sfx('click');
    renderBar(); updateGauge();
    setMsg('Cleared — ' + fmtBeats(sumBeats(state.notes)) + ' of 4 beats.');
  }

  function completeBar() {
    var se = session();
    var S = level();
    state.phase = 'playing';
    clearHint();
    EG.sfx('correct');
    EG.confetti(el.mthConfetti, 24);
    setMsg('🎉 4 beats! Listen to your rhythm!');
    el.hearBtn.hidden = true;
    el.nextBarBtn.hidden = true;
    renderBar();
    var dur = playRhythm();
    se.timers.push(setTimeout(function () {
      if (state.session !== se || state.phase !== 'playing') return;
      state.phase = 'barDone';
      se.doneRounds++;
      renderDots();
      EG.sfx('chime');
      setMsg('⭐ Perfect measure! ' + equation());
      el.hearBtn.hidden = false;
      el.nextBarBtn.hidden = false;
      var next = se.roundIndex + 1;
      se.timers.push(setTimeout(function () {
        if (state.session !== se || state.phase !== 'barDone') return;
        advance(next);
      }, 2400));
    }, dur * 1000 + 260));
  }

  function advance(next) {
    var se = session();
    var S = level();
    if (next < S.rounds.length) beginRound(next);
    else finishSession();
  }

  function beginRound(idx) {
    var se = session();
    var S = level();
    var R = S.rounds[idx];
    clearTimers();
    clearHint();
    se.roundIndex = idx;
    state.phase = 'edit';
    state.blockedNoEighth = false;
    state.notes = (R.pre || []).map(function (t) { return { type: t, locked: true }; });
    el.pillRound.textContent = 'Bar ' + (idx + 1) + ' / ' + S.rounds.length;
    el.hearBtn.hidden = true;
    el.nextBarBtn.hidden = true;
    renderDots();
    renderPalette();
    renderBar();
    updateGauge();
    updatePuzzle();
    setMsg(idx === 0 ? 'Tap a note block to fill the bar.' : 'New bar! Tap a note block to add it.');
  }

  function startSession() {
    var S = level();
    state.session = { roundIndex: 0, doneRounds: 0, plays: 0, overFull: 0, helped: false, timers: [] };
    el.pillLevel.textContent = S.label;
    el.pillTime.textContent = '4/4 · 4 beats · ' + S.bpm + ' BPM';
    if (!EG.audio.isRunning()) EG.audio.unlock();
    EG.showScreen('scr-play');
    beginRound(0);
  }

  function finishSession() {
    var se = session();
    var S = level();
    clearTimers();
    clearHint();
    state.phase = 'done';
    var stars = se.helped ? 4 : 5;
    var totalNotes = se.doneRounds; // bars completed
    var earned = EG.storage.earnBadge(GAME, { level: state.level, bars: se.doneRounds });
    el.doneBadge.textContent = BADGE.emoji;
    el.doneTitle.textContent = 'Perfect measures!';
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
    el.doneStats.textContent = S.label + ' · ' + se.doneRounds + ' bars filled · rhythms played ' + se.plays + ' · over-full tries ' + se.overFull + (se.helped ? ' · with eighth-note hint' : '') + ' · saved ×' + (earned.plays || 1);
    el.doneConfetti.innerHTML = '';
    EG.confetti(el.doneConfetti, 44);
    EG.sfx('badge');
    EG.say('Hooray! You earned the Measure Master badge!');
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
  el.undoBtn.addEventListener('click', undo);
  el.clearBtn.addEventListener('click', clearBar);
  el.hearBtn.addEventListener('click', function () {
    if (state.phase === 'barDone') { clearTimers(); playRhythm(); }
  });
  el.nextBarBtn.addEventListener('click', function () {
    if (state.phase === 'barDone') { var next = session().roundIndex + 1; clearTimers(); advance(next); }
  });
  el.changeLevelBtn.addEventListener('click', function () {
    if (state.session) clearTimers();
    state.session = null; state.phase = 'home'; state.notes = []; clearHint();
    EG.showScreen('scr-home'); refreshBadgeShelf();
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
    noteTypes: JSON.parse(JSON.stringify(NOTE_TYPES)),
    typeOrder: TYPE_ORDER.slice(),
    levelData: JSON.parse(JSON.stringify(LEVELS)),
    getLevel: function () { return state.level; },
    getPhase: function () { return state.phase; },
    getState: function () {
      var se = session();
      var S = level();
      var sum = sumBeats(state.notes);
      var out = {
        phase: state.phase, level: state.level, label: S.label, bpm: S.bpm,
        roundCount: S.rounds.length, palette: S.palette.slice(), requireEighth: !!S.requireEighth,
        sum: sum, sumText: fmtBeats(sum) + ' / 4 beats', equation: equation(),
        hasEighth: hasEighth(state.notes), blockedNoEighth: state.blockedNoEighth,
        notes: state.notes.map(function (n) { return { type: n.type, beats: NOTE_TYPES[n.type].beats, locked: !!n.locked }; })
      };
      if (se) {
        out.roundIndex = se.roundIndex;
        out.doneRounds = se.doneRounds;
        out.plays = se.plays;
        out.overFull = se.overFull;
        out.helped = se.helped;
        var pre = S.rounds[se.roundIndex].pre || [];
        out.roundPre = pre.slice();
        out.missingBeats = BAR_BEATS - pre.reduce(function (a, t) { return a + NOTE_TYPES[t].beats; }, 0);
      }
      return out;
    },
    audioMetrics: function () { return EG.audio.metrics(); }
  };
})();
