/* ============================================================
   EGGMONG Music & Rhythm World 01 — RHYTHM CHALLENGE
   Tap the beat · Web Audio metronome + drum groove · visual beat track
   No fail · no timer · no penalty. 4 exclusive age bands.
   ============================================================ */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initChrome();

  var GAME = 'rhythm-challenge';
  var BADGE = { emoji: '🎵', name: 'Rhythm Star' };

  /* ---------- age-exclusive levels ---------- */
  var LEVELS = {
    baby: {
      label: 'BABY 2–3', bpm: 66, grid: 4, free: true, windowMs: 280, greatMs: 120,
      bars: [
        { patt: [1, 1, 1, 1], accent: [0], demo: true },
        { patt: [1, 1, 1, 1], accent: [0] },
        { patt: [1, 1, 1, 1], accent: [0] }
      ],
      desc: '<b>Free tap!</b> A slow 4-beat pulse at 66 BPM. Tap whenever you feel like it — every tap makes a happy sound and counts as a star.'
    },
    kids: {
      label: 'KIDS 4–5', bpm: 84, grid: 4, windowMs: 210, greatMs: 90,
      bars: [
        { patt: [1, 1, 1, 1], accent: [0, 2], demo: true },
        { patt: [1, 1, 1, 1], accent: [0, 2] },
        { patt: [1, 1, 1, 1], accent: [0, 2] }
      ],
      desc: '<b>4-beat accent tap.</b> Tap all four beats at 84 BPM — beats 1 and 3 are the strong, accented beats (kick), beats 2 and 4 are softer (snare).'
    },
    junior: {
      label: 'JUNIOR 6–7', bpm: 84, grid: 8, windowMs: 180, greatMs: 80,
      bars: [
        { patt: [1, 1, 1, 1, 1, 1, 1, 1], accent: [0, 4], demo: true },
        { patt: [1, 1, 1, 1, 1, 1, 1, 1], accent: [0, 4] },
        { patt: [1, 0, 1, 1, 1, 0, 1, 1], accent: [0, 4] }
      ],
      desc: '<b>Eighth-note pattern.</b> Each beat splits in two: “1 &amp; 2 &amp; 3 &amp; 4 &amp;” at 84 BPM. Bar 2 is all eighth notes; the next bar leaves two gaps — keep the beat going!'
    },
    explorer: {
      label: 'EXPLORER 8–11', bpm: 96, grid: 8, windowMs: 160, greatMs: 70,
      bars: [
        { patt: [1, 0, 1, 1, 0, 1, 1, 0], accent: [0, 4], demo: true, bpm: 96 },
        { patt: [1, 0, 1, 1, 0, 1, 1, 0], accent: [0, 4], bpm: 96, stage: 1 },
        { patt: [1, 0, 0, 1, 0, 1, 1, 0], accent: [0, 4], bpm: 104, stage: 2 },
        { patt: [1, 1, 0, 1, 1, 0, 1, 0], accent: [0, 4], bpm: 112, stage: 3 }
      ],
      desc: '<b>Syncopation + tempo stages.</b> Taps fall between the main beats. Listen once at 96 BPM, then play 3 bars as the tempo climbs: 96 → 104 → 112 BPM.'
    }
  };
  var LEVEL_IDS = ['baby', 'kids', 'junior', 'explorer'];

  var state = { level: 'kids', phase: 'home', session: null, hits: 0, taps: 0, misses: 0, parentsReturn: 'scr-home' };

  var el = {
    ageGrid: document.getElementById('ageGrid'),
    levelDesc: document.getElementById('levelDesc'),
    playBtn: document.getElementById('playBtn'),
    badgeShelf: document.getElementById('badgeShelf'),
    badgeState: document.getElementById('badgeState'),
    parentsBtn: document.getElementById('parentsBtn'),
    doneParentsBtn: document.getElementById('doneParentsBtn'),
    parentsBackBtn: document.getElementById('parentsBackBtn'),
    changeLevelBtn: document.getElementById('changeLevelBtn'),
    againBtn: document.getElementById('againBtn'),
    pillLevel: document.getElementById('pillLevel'),
    pillTempo: document.getElementById('pillTempo'),
    pillBar: document.getElementById('pillBar'),
    rcStatus: document.getElementById('rcStatus'),
    rcStage: document.getElementById('rcStage'),
    rcRing: document.getElementById('rcRing'),
    rcCount: document.getElementById('rcCount'),
    rcTrack: document.getElementById('rcTrack'),
    rcSub: document.getElementById('rcSub'),
    rcFx: document.getElementById('rcFx'),
    tapBtn: document.getElementById('tapBtn'),
    rcFeedback: document.getElementById('rcFeedback'),
    doneBadge: document.getElementById('doneBadge'),
    doneTitle: document.getElementById('doneTitle'),
    doneMsg: document.getElementById('doneMsg'),
    doneStars: document.getElementById('doneStars'),
    doneStats: document.getElementById('doneStats'),
    doneConfetti: document.getElementById('doneConfetti')
  };

  /* ---------- home ---------- */
  function selectLevel(id) {
    if (!LEVELS[id]) return;
    state.level = id;
    EG.$all('.age-btn', el.ageGrid).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-level') === id ? 'true' : 'false');
    });
    var L = LEVELS[id];
    el.levelDesc.innerHTML = L.desc;
    var scored = L.bars.filter(function (b) { return !b.demo; }).length;
    var suffix = id === 'explorer' ? scored + ' tempo stages' : scored + ' bars';
    el.playBtn.textContent = '▶ Play Now (' + L.label.split(' ')[0] + ' · ' + suffix + ')';
    el.playBtn.setAttribute('aria-label', 'Play Rhythm Challenge at ' + L.label);
    EG.storage.setLast(GAME, { level: id });
  }

  function refreshBadgeShelf() {
    var b = EG.storage.getBadge(GAME);
    if (b) {
      el.badgeShelf.classList.add('is-earned');
      el.badgeState.textContent = 'Earned! ×' + (b.plays || 1) + ' · last: ' + (b.extra && b.extra.level ? LEVELS[b.extra.level].label : '') + ' · ' + (b.at || '');
    } else {
      el.badgeShelf.classList.remove('is-earned');
      el.badgeState.textContent = 'Not earned yet — finish one round to earn it.';
    }
  }

  /* ---------- transport plan ---------- */
  function buildPlan(levelId) {
    var L = LEVELS[levelId];
    var bars = [], t = 0;
    L.bars.forEach(function (b, i) {
      var bpm = b.bpm || L.bpm;
      var beatSec = 60 / bpm;
      var stepSec = beatSec / L.grid;
      var barLen = beatSec * 4;
      var events = [];
      for (var s = 0; s < L.grid; s++) {
        events.push({ step: s, off: t + s * stepSec, hit: !!b.patt[s], accent: b.accent.indexOf(s) >= 0, demo: !!b.demo });
      }
      bars.push({ idx: i, bpm: bpm, beatSec: beatSec, stepSec: stepSec, barLen: barLen, start: t, end: t + barLen, demo: !!b.demo, patt: b.patt, accent: b.accent, events: events, stage: b.stage || null });
      t += barLen;
    });
    return { bars: bars, total: t, grid: L.grid };
  }

  /* ---------- audio ---------- */
  function clickSoft(t, accent) {
    EG.tone({ t: t, f: accent ? 1250 : 880, dur: 0.05, type: 'sine', peak: accent ? 0.12 : 0.07 });
    EG.tone({ t: t, f: accent ? 2500 : 1760, dur: 0.02, type: 'sine', peak: 0.028 });
  }
  function hitAt(accent, onBeat, t, g) {
    g = g == null ? 1 : g;
    if (accent) {
      EG.drum('kick', t, 0.85 * g);
      EG.tone({ t: t, f: 1318.5, dur: 0.07, type: 'sine', peak: 0.05 * g });
    } else if (onBeat) {
      EG.drum('snare', t, 0.5 * g);
    } else {
      EG.drum('hihat', t, 0.75 * g);
      EG.tone({ t: t, f: 1046.5, dur: 0.04, type: 'triangle', peak: 0.06 * g });
    }
  }

  function scheduleAudio(se) {
    var L = LEVELS[state.level];
    var t0 = se.t0;
    var grid = se.plan.grid;
    se.plan.bars.forEach(function (bar) {
      for (var b = 0; b < 4; b++) {
        var bt = t0 + bar.start + b * bar.beatSec;
        var accentBeat = (b === 0 || b === 2);
        if (state.level === 'baby') {
          EG.playNote('xylophone', [60, 64, 67, 72][b], bt, 0.6);
          EG.tone({ t: bt, f: 900, dur: 0.03, type: 'sine', peak: 0.035 });
        } else {
          clickSoft(bt, accentBeat);
          if (b === 0 || b === 2) EG.drum('kick', bt, 0.5);
          if (b === 1 || b === 3) EG.drum('snare', bt, 0.28);
          if (state.level !== 'kids') {
            EG.drum('hihat', bt, 0.2);
            EG.drum('hihat', bt + bar.beatSec / 2, 0.14);
          }
        }
      }
      bar.events.forEach(function (ev) {
        if (!ev.hit) return;
        var tt = t0 + ev.off;
        if (bar.demo) {
          hitAt(ev.accent, ev.step % (grid / 4) === 0, tt, 0.95);
        } else if (grid === 8 && !(ev.step % 2 === 0)) {
          // quiet woodblock guide so the off-beat eighth targets are audible too
          EG.tone({ t: tt, f: 1050, dur: 0.035, type: 'sine', peak: 0.05 });
        }
      });
    });
  }

  /* ---------- visuals ---------- */
  function setFeedback(text) { el.rcFeedback.textContent = text || ''; }

  function pulseRing(accent) {
    el.rcRing.classList.remove('is-pulse', 'is-pulse-accent');
    void el.rcRing.offsetWidth;
    el.rcRing.classList.add(accent ? 'is-pulse-accent' : 'is-pulse');
  }

  function spawnSpark() {
    var s = document.createElement('span');
    s.className = 'rc-spark';
    var colors = ['#F0508A', '#FFC93C', '#6D5CE7', '#12A06A', '#0E8FA8', '#FF7AC6'];
    s.style.background = colors[Math.floor(Math.random() * colors.length)];
    s.style.left = (28 + Math.random() * 44).toFixed(0) + '%';
    s.style.top = (30 + Math.random() * 30).toFixed(0) + '%';
    s.style.setProperty('--sx', (Math.random() * 120 - 60).toFixed(0) + 'px');
    s.style.setProperty('--sy', (-40 - Math.random() * 50).toFixed(0) + 'px');
    el.rcFx.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 750);
  }

  function renderBar(barIdx) {
    var se = state.session;
    var bar = se.plan.bars[barIdx];
    var grid = se.plan.grid;
    el.rcTrack.innerHTML = '';
    for (var s = 0; s < grid; s++) {
      var cell = document.createElement('div');
      cell.className = 'beat-cell';
      cell.setAttribute('data-step', String(s));
      var no = document.createElement('span');
      no.className = 'beat-no';
      if (grid === 4) no.textContent = String(s + 1);
      else no.textContent = (s % 2 === 0) ? String(s / 2 + 1) : '&';
      cell.appendChild(no);
      if (bar.patt[s]) {
        var mk = document.createElement('span');
        mk.className = 'tap-mark';
        mk.textContent = '👏';
        cell.appendChild(mk);
      }
      var fill = document.createElement('span');
      fill.className = 'fill';
      cell.appendChild(fill);
      el.rcTrack.appendChild(cell);
    }
    applyGlint(barIdx);
  }

  function applyGlint(barIdx) {
    var se = state.session; if (!se) return;
    var cells = el.rcTrack.children;
    for (var i = 0; i < cells.length; i++) cells[i].classList.remove('is-glint');
    if (state.misses < 2 || LEVELS[state.level].free) return;
    se.targets.forEach(function (t) {
      if (t.barIdx === barIdx && !t.hit && !t.missed) {
        var c = cells[t.step];
        if (c) c.classList.add('is-glint');
      }
    });
  }

  function onBarEnter(bi) {
    var se = state.session; var bar = se.plan.bars[bi]; var L = LEVELS[state.level];
    renderBar(bi);
    el.pillTempo.textContent = bar.bpm + ' BPM';
    if (bar.demo) {
      el.pillBar.textContent = 'Demo · listen first';
      el.rcStatus.textContent = '👀 Listen and watch the beat!';
      el.rcSub.textContent = 'The bar shows where the beat is. No tapping needed yet.';
    } else {
      var scored = se.plan.bars.filter(function (b) { return !b.demo; });
      var n = 1; for (var k = 0; k < scored.length; k++) if (scored[k].idx === bi) n = k + 1;
      if (L.bars[bi].stage) el.pillBar.textContent = 'Tempo stage ' + L.bars[bi].stage + '/3';
      else el.pillBar.textContent = 'Bar ' + n + '/' + scored.length;
      el.rcStatus.textContent = L.free ? '👏 Tap anytime — every tap is a hit!' : '👏 Tap on the 👏 beats!';
      el.rcSub.textContent = L.free ? 'Free tap mode: no wrong tap.' : (state.misses >= 2 ? 'Look for the gold glint hint on the next beat.' : 'Missed a beat? No problem — just catch the next one.');
    }
  }

  function onBeat(beatIdx, bar, isAccentBeat) {
    el.rcCount.innerHTML = (beatIdx + 1) + '<small>' + (bar.demo ? 'LISTEN' : 'TAP') + '</small>';
    el.rcRing.classList.remove('is-rest');
    pulseRing(isAccentBeat);
  }

  /* ---------- session ---------- */
  function stopSession() {
    if (state.session && state.session.raf) cancelAnimationFrame(state.session.raf);
    state.session = null;
  }

  function startSession() {
    stopSession();
    var L = LEVELS[state.level];
    if (!EG.audio.isRunning()) EG.audio.unlock();
    var plan = buildPlan(state.level);
    var se = {
      plan: plan,
      t0: EG.audio.now() + 0.75,
      barIndex: -1, lastBeat: -1, lastBeatBar: -1,
      targets: [], raf: 0
    };
    var ctxNow = EG.audio.now();
    se.t0 = ctxNow + 0.75;
    se.t0Perf = performance.now() + (se.t0 - ctxNow) * 1000;
    plan.bars.forEach(function (bar, bi) {
      if (bar.demo) return;
      bar.events.forEach(function (ev) {
        if (!ev.hit) return;
        se.targets.push({
          barIdx: bi, step: ev.step, time: se.t0 + ev.off,
          accent: ev.accent, onBeat: ev.step % (plan.grid / 4) === 0,
          hit: false, missed: false, quality: null
        });
      });
    });
    state.session = se;
    state.phase = 'running';
    state.hits = 0; state.taps = 0; state.misses = 0;

    scheduleAudio(se);

    el.pillLevel.textContent = L.label;
    el.pillTempo.textContent = L.bpm + ' BPM';
    el.pillBar.textContent = 'Get ready';
    el.rcStatus.textContent = 'Get ready…';
    el.rcCount.innerHTML = '–<small>READY</small>';
    el.rcSub.textContent = 'Listen for the beat.';
    el.rcTrack.innerHTML = '';
    setFeedback('');
    el.rcRing.classList.remove('is-pulse', 'is-pulse-accent');
    EG.storage.setLast(GAME, { level: state.level });
    EG.showScreen('scr-play');
    se.raf = requestAnimationFrame(frame);
  }

  function frame() {
    var se = state.session;
    if (!se || state.phase !== 'running') return;
    var L = LEVELS[state.level];
    var now = EG.audio.now();
    var gt = now - se.t0;

    if (gt >= se.plan.total + 0.55) { finishSession(); return; }

    if (gt >= 0) {
      var bi = se.barIndex < 0 ? 0 : se.barIndex;
      while (bi < se.plan.bars.length - 1 && gt >= se.plan.bars[bi].end) bi++;
      if (bi !== se.barIndex) { se.barIndex = bi; se.lastBeat = -1; onBarEnter(bi); }
      var bar = se.plan.bars[bi];
      var rel = Math.max(0, gt - bar.start);
      var stepF = rel / bar.stepSec;
      var step = Math.min(se.plan.grid - 1, Math.floor(stepF));
      var frac = stepF - step; if (frac < 0) frac = 0; if (frac > 1) frac = 1;
      var cells = el.rcTrack.children;
      for (var i = 0; i < cells.length; i++) {
        if (i === step) {
          cells[i].classList.add('is-current');
          cells[i].style.setProperty('--prog', (frac * 100).toFixed(0) + '%');
        } else {
          cells[i].classList.remove('is-current');
        }
      }
      var beatIdx = Math.min(3, Math.floor(rel / bar.beatSec));
      if (beatIdx !== se.lastBeat) {
        se.lastBeat = beatIdx;
        onBeat(beatIdx, bar, beatIdx === 0 || beatIdx === 2);
      }
      if (!L.free) {
        var win = L.windowMs / 1000;
        for (var k = 0; k < se.targets.length; k++) {
          var t = se.targets[k];
          if (t.hit || t.missed) continue;
          if (now > t.time + win + 0.05) {
            t.missed = true;
            state.misses++;
            if (state.misses === 2) {
              setFeedback('💡 Hint: watch for the gold glow on the next beat!');
              applyGlint(se.barIndex);
            } else if (t.barIdx === se.barIndex) {
              setFeedback("It's okay! Catch the next beat 👏");
            }
          }
        }
      }
    }
    se.raf = requestAnimationFrame(frame);
  }

  function finishSession() {
    var se = state.session; var L = LEVELS[state.level];
    if (se && se.raf) cancelAnimationFrame(se.raf);
    state.phase = 'done';
    var total = se ? se.targets.length : 0;
    var ratio = total ? state.hits / total : 1;
    var stars = L.free ? (state.taps >= 6 ? 5 : state.taps >= 3 ? 4 : 3)
      : (ratio >= 0.85 ? 5 : ratio >= 0.6 ? 4 : ratio >= 0.3 ? 3 : 2);
    var earned = EG.storage.earnBadge(GAME, { level: state.level, hits: state.hits, targets: total, taps: state.taps });

    el.doneBadge.textContent = BADGE.emoji;
    el.doneTitle.textContent = 'You kept the beat!';
    el.doneMsg.textContent = BADGE.name + ' badge earned! (' + L.label + ')';
    el.doneStars.innerHTML = '';
    for (var i = 0; i < 5; i++) {
      var s = document.createElement('span');
      s.className = 'star' + (i < stars ? ' on' : '');
      s.textContent = '⭐';
      s.style.animationDelay = (0.12 * i) + 's';
      el.doneStars.appendChild(s);
    }
    el.doneStars.setAttribute('aria-label', stars + ' of 5 stars');
    el.doneStats.textContent = L.label + ' · Hits ' + state.hits + (total ? ' / ' + total + ' targets' : ' taps') + ' · Taps ' + state.taps + ' · Saved ×' + (earned.plays || 1);

    el.doneConfetti.innerHTML = '';
    EG.confetti(el.doneConfetti, 44);
    EG.sfx('badge');
    EG.say('Hooray! You earned the Rhythm Star badge!');
    refreshBadgeShelf();
    EG.showScreen('scr-done');
  }

  /* ---------- input ---------- */
  function flashTap() {
    el.tapBtn.classList.add('is-down');
    setTimeout(function () { el.tapBtn.classList.remove('is-down'); }, 110);
  }

  function handleTap() {
    if (state.phase !== 'running' || !state.session) return;
    if (!EG.audio.isRunning()) { EG.audio.unlock(); return; }
    var L = LEVELS[state.level];
    var se = state.session;
    var now = EG.audio.now();
    if (now - se.t0 < 0) return;
    flashTap();

    if (L.free) {
      var note = [60, 64, 67, 72][state.taps % 4];
      EG.playNote('xylophone', note, now + 0.005, 0.8);
      EG.audio.recordOutput();
      state.taps++; state.hits++;
      setFeedback(['⭐ Yay!', '👏 Great!', '🌟 Nice!', '🎵 Fun!'][state.taps % 4]);
      spawnSpark(); pulseRing(state.taps % 4 === 0);
      return;
    }

    var win = L.windowMs / 1000, best = null, bestD = 1e9;
    for (var i = 0; i < se.targets.length; i++) {
      var t = se.targets[i];
      if (t.hit || t.missed) continue;
      var d = Math.abs(t.time - now);
      if (d <= win && d < bestD) { best = t; bestD = d; }
    }
    if (best) {
      best.hit = true;
      best.quality = bestD <= L.greatMs / 1000 ? 'great' : 'good';
      state.hits++; state.taps++;
      hitAt(best.accent, best.onBeat, now + 0.005, 1);
      EG.audio.recordOutput();
      setFeedback(best.quality === 'great' ? '⭐ Great!' : '👏 Nice!');
      if (best.barIdx === se.barIndex) {
        var cell = el.rcTrack.children[best.step];
        if (cell) { cell.classList.add('is-hit'); cell.classList.remove('is-glint'); }
      }
      spawnSpark(); pulseRing(best.accent);
    } else {
      EG.drum('hihat', now, 0.5);
      EG.audio.recordOutput();
      state.taps++;
      setFeedback('Keep the beat! 👂');
    }
  }

  el.tapBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); handleTap(); });
  el.rcStage.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.closest && e.target.closest('#tapBtn')) return;
    handleTap();
  });
  document.addEventListener('keydown', function (e) {
    if (state.phase !== 'running') return;
    if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handleTap(); }
  });

  /* ---------- navigation ---------- */
  el.ageGrid.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.age-btn') : null;
    if (!b) return;
    selectLevel(b.getAttribute('data-level'));
    EG.sfx('click');
  });
  el.playBtn.addEventListener('click', function () { startSession(); });
  el.againBtn.addEventListener('click', function () { startSession(); });
  el.changeLevelBtn.addEventListener('click', function () {
    stopSession(); state.phase = 'home'; EG.showScreen('scr-home'); refreshBadgeShelf();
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
    getPhase: function () { return state.phase; },
    getState: function () {
      var se = state.session;
      var out = { phase: state.phase, level: state.level, hits: state.hits, taps: state.taps, misses: state.misses, barIndex: se ? se.barIndex : -1, targets: [] };
      if (se) {
        out.t0 = se.t0;
        out.total = se.plan.total;
        out.now = EG.audio.now();
        out.grid = se.plan.grid;
        out.bars = se.plan.bars.map(function (b) { return { idx: b.idx, bpm: b.bpm, demo: b.demo, start: b.start, end: b.end, patt: b.patt.slice() }; });
        out.targets = se.targets.map(function (t) { return { barIdx: t.barIdx, step: t.step, time: t.time, hit: t.hit, missed: t.missed, quality: t.quality, accent: t.accent, onBeat: t.onBeat }; });
      }
      return out;
    },
    nextUnhitTarget: function () {
      var se = state.session; if (!se) return null;
      for (var i = 0; i < se.targets.length; i++) {
        var t = se.targets[i];
        if (!t.hit && !t.missed) {
          return { index: i, step: t.step, barIdx: t.barIdx, perfMs: se.t0Perf + (t.time - se.t0) * 1000, nowPerf: performance.now() };
        }
      }
      return null;
    },
    audioMetrics: function () { return EG.audio.metrics(); }
  };
})();
