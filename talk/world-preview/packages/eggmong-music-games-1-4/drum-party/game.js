/* ============================================================
   EGGMONG Music & Rhythm World 03 — DRUM PARTY
   6 synth drum pads (kick/snare/hihat/clap/tom/tamb) · Free Jam +
   Follow-the-Beat patterns · character dance + particles.
   No fail · no timer · no penalty · 4 exclusive age bands.
   ============================================================ */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initChrome();

  var GAME = 'drum-party';
  var BADGE = { emoji: '🥁', name: 'Drum Groove Hero' };

  var PAD_IDS = ['kick', 'snare', 'hihat', 'clap', 'tom', 'tamb'];
  var PAD_COLORS = { kick: '#EF4444', snare: '#F59E0B', hihat: '#0EA5E9', clap: '#8B5CF6', tom: '#22C55E', tamb: '#EC4899' };
  var PAD_SHORT = { kick: 'Kick', snare: 'Snare', hihat: 'Hi-Hat', clap: 'Clap', tom: 'Tom', tamb: 'Tamb' };

  /* ---------- age-exclusive levels: pattern = [step, pad] ---------- */
  var LEVELS = {
    baby: {
      label: 'BABY 2–3', bpm: 76, steps: 4, windowMs: 300, greatMs: 130,
      hits: [[0, 'kick'], [1, 'snare'], [2, 'kick'], [3, 'snare']],
      desc: '<b>Big slow beat — 4 steps at 76 BPM:</b> Kick · Snare · Kick · Snare. One pad on every beat. Listen to the demo loop, then tap the glowing pad!'
    },
    kids: {
      label: 'KIDS 4–5', bpm: 84, steps: 8, windowMs: 230, greatMs: 95,
      hits: [[0, 'kick'], [2, 'snare'], [4, 'kick'], [5, 'kick'], [6, 'snare']],
      desc: '<b>8 eighth-note steps at 84 BPM:</b> Kick · Snare · Kick-Kick · Snare. Two kicks in a row on beats 3 and “3 &amp;”.'
    },
    junior: {
      label: 'JUNIOR 6–7', bpm: 88, steps: 8, windowMs: 200, greatMs: 85,
      hits: [[0, 'kick'], [1, 'hihat'], [2, 'snare'], [3, 'hihat'], [4, 'kick'], [5, 'hihat'], [6, 'snare'], [7, 'hihat']],
      desc: '<b>Layered groove at 88 BPM:</b> Hi-Hat on every eighth step, with Kick and Snare on top. 8 hits per loop — keep the hi-hat steady!'
    },
    explorer: {
      label: 'EXPLORER 8–11', bpm: 100, steps: 16, windowMs: 170, greatMs: 75,
      hits: [[0, 'kick'], [2, 'hihat'], [3, 'hihat'], [4, 'snare'], [6, 'hihat'], [8, 'kick'], [10, 'kick'], [11, 'hihat'], [12, 'snare'], [13, 'clap'], [14, 'tamb'], [15, 'hihat']],
      desc: '<b>Two-bar syncopated pattern, 16 eighth steps at 100 BPM:</b> Kick · Hi-Hat · Snare · Kick · Kick · Hi-Hat · Snare · Clap · Tambourine · Hi-Hat. 12 hits per loop.'
    }
  };
  var LEVEL_IDS = ['baby', 'kids', 'junior', 'explorer'];
  var LOOPS_SCORED = 2;
  var LEAD_IN = 1.0;

  var state = { level: 'kids', mode: 'beat', phase: 'home', session: null, hits: 0, taps: 0, misses: 0, parentsReturn: 'scr-home' };

  var el = {};
  ['ageGrid', 'levelDesc', 'playBtn', 'jamBtn', 'badgeShelf', 'badgeState', 'parentsBtn', 'doneParentsBtn', 'parentsBackBtn',
    'changeLevelBtn', 'againBtn', 'pillLevel', 'pillTempo', 'pillLoop', 'modeBeat', 'modeJam', 'dpChars', 'dpMsg',
    'dpPatternWrap', 'pgrid', 'pads', 'dpFx', 'dpSub', 'doneBadge', 'doneTitle', 'doneMsg', 'doneStars', 'doneStats', 'doneConfetti'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  var padBtns = {};
  EG.$all('.pad', el.pads).forEach(function (b) { padBtns[b.getAttribute('data-pad')] = b; });

  /* ---------- home ---------- */
  function selectLevel(id) {
    if (!LEVELS[id]) return;
    state.level = id;
    EG.$all('.age-btn', el.ageGrid).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-level') === id ? 'true' : 'false');
    });
    var L = LEVELS[id];
    el.levelDesc.innerHTML = L.desc;
    el.playBtn.textContent = '▶ Play: Follow the Beat (' + L.label.split(' ')[0] + ' · ' + L.hits.length + ' hits)';
    el.playBtn.setAttribute('aria-label', 'Play Follow the Beat at ' + L.label);
    EG.storage.setLast(GAME, { level: id });
  }

  function refreshBadgeShelf() {
    var b = EG.storage.getBadge(GAME);
    if (b) {
      el.badgeShelf.classList.add('is-earned');
      el.badgeState.textContent = 'Earned! ×' + (b.plays || 1) + ' · last: ' + (b.extra && b.extra.level && LEVELS[b.extra.level] ? LEVELS[b.extra.level].label : '') + ' · ' + (b.at || '');
    } else {
      el.badgeShelf.classList.remove('is-earned');
      el.badgeState.textContent = 'Not earned yet — follow one beat pattern to earn it.';
    }
  }

  /* ---------- pattern grid ---------- */
  var gridCells = []; // gridCells[pad][step] = element
  function stepsPerBeat(L) { var beats = L.steps === 16 ? 8 : 4; return L.steps / beats; }

  function buildGrid() {
    var L = LEVELS[state.level];
    var spb = stepsPerBeat(L);
    el.pgrid.style.setProperty('--steps', String(L.steps));
    el.pgrid.innerHTML = '';
    gridCells = {};
    // header row
    var corner = document.createElement('div'); corner.className = 'pstepno'; corner.textContent = '♪';
    el.pgrid.appendChild(corner);
    for (var s = 0; s < L.steps; s++) {
      var h = document.createElement('div');
      h.className = 'pstepno';
      h.textContent = (s % spb === 0) ? String((Math.floor(s / spb) % 4) + 1) : '&';
      h.setAttribute('data-step', String(s));
      el.pgrid.appendChild(h);
    }
    var hitMap = {};
    L.hits.forEach(function (h) { hitMap[h[0] + ':' + h[1]] = true; });
    PAD_IDS.forEach(function (pad) {
      var lab = document.createElement('div');
      lab.className = 'plabel';
      lab.style.setProperty('--pc', PAD_COLORS[pad]);
      lab.textContent = PAD_SHORT[pad];
      el.pgrid.appendChild(lab);
      gridCells[pad] = [];
      for (var k = 0; k < L.steps; k++) {
        var c = document.createElement('div');
        c.className = 'pcell' + (hitMap[k + ':' + pad] ? ' on' : '');
        c.style.setProperty('--pc', PAD_COLORS[pad]);
        c.setAttribute('data-pad', pad);
        c.setAttribute('data-step', String(k));
        el.pgrid.appendChild(c);
        gridCells[pad].push(c);
      }
    });
  }

  function clearGridState() {
    EG.$all('.pcell', el.pgrid).forEach(function (c) { c.classList.remove('is-now', 'is-hit', 'is-glint'); });
  }

  /* ---------- transport ---------- */
  function buildPlan() {
    var L = LEVELS[state.level];
    var beatSec = 60 / L.bpm;
    var stepSec = beatSec / stepsPerBeat(L);
    var loopLen = stepSec * L.steps;
    var loops = [];
    for (var l = 0; l <= LOOPS_SCORED; l++) {
      loops.push({ idx: l, demo: l === 0, start: l * loopLen, end: (l + 1) * loopLen });
    }
    return { steps: L.steps, beatSec: beatSec, stepSec: stepSec, loopLen: loopLen, loops: loops, total: loopLen * (LOOPS_SCORED + 1) };
  }

  function scheduleAudio(se) {
    var L = LEVELS[state.level];
    var plan = se.plan;
    var t0 = se.t0;
    plan.loops.forEach(function (loop) {
      if (loop.demo) {
        L.hits.forEach(function (h) {
          EG.drum(h[1], t0 + loop.start + h[0] * plan.stepSec, h[1] === 'kick' ? 0.95 : 0.8);
        });
      }
      // soft metronome click on every beat keeps time in scored loops (and under the demo)
      var beats = plan.steps / stepsPerBeat(L);
      for (var b = 0; b < beats; b++) {
        var tb = t0 + loop.start + b * plan.beatSec;
        var accent = (b % 4 === 0);
        EG.tone({ t: tb, f: accent ? 1150 : 820, dur: 0.045, type: 'sine', peak: loop.demo ? 0.05 : (accent ? 0.09 : 0.055) });
      }
    });
  }

  function startBeat() {
    stopSession();
    var L = LEVELS[state.level];
    if (!EG.audio.isRunning()) EG.audio.unlock();
    buildGrid();
    var plan = buildPlan();
    var ctxNow = EG.audio.now();
    var se = {
      plan: plan, t0: ctxNow + LEAD_IN, t0Perf: performance.now() + LEAD_IN * 1000,
      loopIdx: -1, lastStep: -1, targets: [], raf: 0
    };
    plan.loops.forEach(function (loop) {
      if (loop.demo) return;
      L.hits.forEach(function (h) {
        se.targets.push({ loop: loop.idx, step: h[0], pad: h[1], time: se.t0 + loop.start + h[0] * plan.stepSec, hit: false, missed: false, quality: null });
      });
    });
    state.session = se;
    state.phase = 'playing';
    state.mode = 'beat';
    state.hits = 0; state.taps = 0; state.misses = 0;

    scheduleAudio(se);

    el.pillLevel.textContent = L.label;
    el.pillTempo.textContent = L.bpm + ' BPM';
    el.pillLoop.textContent = 'Get ready';
    el.dpMsg.textContent = 'Get ready…';
    el.dpSub.textContent = 'One demo loop first — watch the moving column, then join in.';
    el.dpPatternWrap.hidden = false;
    el.modeBeat.setAttribute('aria-pressed', 'true');
    el.modeJam.setAttribute('aria-pressed', 'false');
    clearGridState();
    EG.storage.setLast(GAME, { level: state.level });
    EG.showScreen('scr-play');
    se.raf = requestAnimationFrame(frame);
  }

  function startJam() {
    stopSession();
    state.phase = 'free'; state.mode = 'jam'; state.session = null;
    el.pillLevel.textContent = LEVELS[state.level].label;
    el.pillTempo.textContent = 'Free Jam';
    el.pillLoop.textContent = 'Any pad · any time';
    el.dpMsg.textContent = '🥁 Free Jam! Tap any pad — the band will dance!';
    el.dpSub.textContent = 'No pattern to follow here. Switch to “Follow the Beat” to try a groove.';
    el.dpPatternWrap.hidden = true;
    el.modeBeat.setAttribute('aria-pressed', 'false');
    el.modeJam.setAttribute('aria-pressed', 'true');
    if (!EG.audio.isRunning()) EG.audio.unlock();
    EG.showScreen('scr-play');
  }

  function stopSession() {
    if (state.session && state.session.raf) cancelAnimationFrame(state.session.raf);
    state.session = null;
  }

  function onLoopEnter(loopIdx) {
    var se = state.session; var plan = se.plan;
    clearGridState();
    var demo = plan.loops[loopIdx].demo;
    el.pillLoop.textContent = demo ? 'Demo · listen' : 'Loop ' + loopIdx + '/' + LOOPS_SCORED;
    el.dpMsg.textContent = demo ? '👀 Listen and watch the demo loop!' : '🥁 Tap the glowing pads in time!';
    el.dpSub.textContent = demo ? 'No tapping needed yet — the moving column shows when each pad sounds.' : (state.misses >= 2 ? 'Look for the gold glint hint on the next blocks.' : 'Missed a block? No problem — just catch the next one.');
    applyGlint();
  }

  function applyGlint() {
    var se = state.session; if (!se) return;
    EG.$all('.pcell.is-glint', el.pgrid).forEach(function (c) { c.classList.remove('is-glint'); });
    if (state.misses < 2) return;
    se.targets.forEach(function (t) {
      if (!t.hit && !t.missed && t.loop === se.loopIdx) {
        var c = gridCells[t.pad] && gridCells[t.pad][t.step];
        if (c) c.classList.add('is-glint');
      }
    });
  }

  function frame() {
    var se = state.session;
    if (!se || state.phase !== 'playing') return;
    var L = LEVELS[state.level]; var plan = se.plan;
    var now = EG.audio.now(); var gt = now - se.t0;
    if (gt >= plan.total + 0.45) { finishBeat(); return; }
    if (gt >= 0) {
      var loopIdx = Math.min(plan.loops.length - 1, Math.floor(gt / plan.loopLen));
      if (loopIdx !== se.loopIdx) { se.loopIdx = loopIdx; se.lastStep = -1; onLoopEnter(loopIdx); }
      var rel = gt - plan.loops[loopIdx].start;
      var stepF = rel / plan.stepSec; var step = Math.min(L.steps - 1, Math.floor(stepF));
      if (step !== se.lastStep) {
        se.lastStep = step;
        EG.$all('.pcell.is-now', el.pgrid).forEach(function (c) { c.classList.remove('is-now'); });
        PAD_IDS.forEach(function (p) { var c = gridCells[p] && gridCells[p][step]; if (c) c.classList.add('is-now'); });
      }
      var win = L.windowMs / 1000;
      for (var i = 0; i < se.targets.length; i++) {
        var t = se.targets[i];
        if (t.hit || t.missed) continue;
        if (now > t.time + win + 0.05) {
          t.missed = true; state.misses++;
          if (state.misses === 2) { el.dpMsg.textContent = '💡 Hint: the next blocks glow gold — tap those pads!'; applyGlint(); }
          else if (t.loop === se.loopIdx) { el.dpMsg.textContent = "It's okay! Catch the next block 🥁"; }
        }
      }
    }
    se.raf = requestAnimationFrame(frame);
  }

  /* ---------- pad feedback ---------- */
  var danceTimers = {};
  function charDance(pad) {
    var chars = EG.$all('.dp-char', el.dpChars);
    if (!chars.length) return;
    var picks = pad === 'kick' || pad === 'snare' ? chars.map(function (_, i) { return i; }) : [Math.floor(Math.random() * chars.length)];
    picks.forEach(function (i) {
      var c = chars[i]; if (!c) return;
      c.classList.remove('is-dance'); void c.offsetWidth; c.classList.add('is-dance');
      clearTimeout(danceTimers[i]);
      danceTimers[i] = setTimeout(function () { c.classList.remove('is-dance'); }, 440);
    });
  }

  function padPop(btn) {
    if (!btn) return;
    btn.classList.remove('is-pop'); void btn.offsetWidth; btn.classList.add('is-pop');
    btn.classList.add('is-down');
    setTimeout(function () { btn.classList.remove('is-down'); }, 120);
  }

  function particles(btn, pad) {
    var host = el.pads;
    var r = btn.getBoundingClientRect(); var h = host.getBoundingClientRect();
    var cx = r.left - h.left + r.width / 2; var cy = r.top - h.top + r.height / 2;
    var colors = [PAD_COLORS[pad], '#FFC93C', '#FFFFFF', '#22D3EE', '#FF7AC6', '#A3E635'];
    for (var i = 0; i < 8; i++) {
      var p = document.createElement('span');
      p.className = 'dp-particle';
      p.style.background = colors[i % colors.length];
      p.style.left = (cx - 5) + 'px'; p.style.top = (cy - 5) + 'px';
      var ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      var dist = 34 + Math.random() * 30;
      p.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(0) + 'px');
      p.style.setProperty('--dy', (Math.sin(ang) * dist - 12).toFixed(0) + 'px');
      host.appendChild(p);
      (function (node) { setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 680); })(p);
    }
  }

  /* ---------- pad input ---------- */
  var grooveMsgs = ['🥁 Keep the groove!', 'Nice drum! Catch the next block.', '🎵 Keep going!', '🥁 Cool beat!'];
  var grooveIdx = 0;

  function onPad(pad) {
    if (!EG.audio.isRunning()) EG.audio.unlock();
    var btn = padBtns[pad];
    var now = EG.audio.now();
    EG.drum(pad, now + 0.004, 1);
    EG.audio.recordOutput();
    padPop(btn); charDance(pad); particles(btn, pad);

    if (state.phase !== 'playing' || !state.session) return;
    var se = state.session; var L = LEVELS[state.level];
    if (se.loopIdx === 0) { return; } // demo loop: free drumming only, no scoring
    var win = L.windowMs / 1000, best = null, bestD = 1e9;
    for (var i = 0; i < se.targets.length; i++) {
      var t = se.targets[i];
      if (t.hit || t.missed || t.pad !== pad) continue;
      var d = Math.abs(t.time - now);
      if (d <= win && d < bestD) { best = t; bestD = d; }
    }
    if (best) {
      best.hit = true;
      best.quality = bestD <= L.greatMs / 1000 ? 'great' : 'good';
      state.hits++;
      el.dpMsg.textContent = best.quality === 'great' ? '⭐ Great hit!' : '👏 Nice hit!';
      if (best.loop === se.loopIdx) {
        var c = gridCells[best.pad] && gridCells[best.pad][best.step];
        if (c) { c.classList.add('is-hit'); c.classList.remove('is-glint'); }
      }
    } else {
      state.taps++;
      grooveIdx++;
      el.dpMsg.textContent = grooveMsgs[grooveIdx % grooveMsgs.length];
    }
  }

  EG.$all('.pad', el.pads).forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); onPad(b.getAttribute('data-pad')); });
    b.addEventListener('click', function (e) { if (e.detail === 0) onPad(b.getAttribute('data-pad')); }); // keyboard activation only
  });
  document.addEventListener('keydown', function (e) {
    if (state.phase !== 'playing' && state.phase !== 'free') return;
    var idx = ['1', '2', '3', '4', '5', '6'].indexOf(e.key);
    if (idx >= 0) { e.preventDefault(); onPad(PAD_IDS[idx]); }
  });

  /* ---------- finish ---------- */
  function finishBeat() {
    var se = state.session; var L = LEVELS[state.level];
    if (se && se.raf) cancelAnimationFrame(se.raf);
    state.phase = 'done';
    var total = se ? se.targets.length : 0;
    var ratio = total ? state.hits / total : 1;
    var stars = ratio >= 0.85 ? 5 : ratio >= 0.6 ? 4 : ratio >= 0.3 ? 3 : 2;
    var earned = EG.storage.earnBadge(GAME, { level: state.level, hits: state.hits, targets: total, taps: state.taps });

    el.doneBadge.textContent = BADGE.emoji;
    el.doneTitle.textContent = 'What a groove!';
    el.doneMsg.textContent = BADGE.name + ' badge earned! (' + L.label + ')';
    el.doneStars.innerHTML = '';
    for (var i = 0; i < 5; i++) {
      var st = document.createElement('span');
      st.className = 'star' + (i < stars ? ' on' : '');
      st.textContent = '⭐';
      st.style.animationDelay = (0.12 * i) + 's';
      el.doneStars.appendChild(st);
    }
    el.doneStars.setAttribute('aria-label', stars + ' of 5 stars');
    el.doneStats.textContent = L.label + ' · Hits ' + state.hits + ' / ' + total + ' blocks · Extra taps ' + state.taps + ' · Saved ×' + (earned.plays || 1);
    el.doneConfetti.innerHTML = '';
    EG.confetti(el.doneConfetti, 44);
    EG.sfx('badge');
    EG.say('Hooray! You earned the Drum Groove Hero badge!');
    refreshBadgeShelf();
    EG.showScreen('scr-done');
  }

  /* ---------- navigation ---------- */
  el.ageGrid.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.age-btn') : null;
    if (!b) return;
    selectLevel(b.getAttribute('data-level'));
    EG.sfx('click');
  });
  el.playBtn.addEventListener('click', function () { startBeat(); });
  el.jamBtn.addEventListener('click', function () { startJam(); });
  el.modeBeat.addEventListener('click', function () { startBeat(); });
  el.modeJam.addEventListener('click', function () { startJam(); });
  el.againBtn.addEventListener('click', function () { startBeat(); });
  el.changeLevelBtn.addEventListener('click', function () {
    stopSession(); state.phase = 'home'; state.mode = 'beat'; EG.showScreen('scr-home'); refreshBadgeShelf();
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
      var se = state.session;
      var out = { phase: state.phase, mode: state.mode, level: state.level, hits: state.hits, taps: state.taps, misses: state.misses };
      if (se) {
        out.loopIdx = se.loopIdx; out.now = EG.audio.now(); out.t0 = se.t0; out.total = se.plan.total; out.steps = se.plan.steps;
        out.targets = se.targets.map(function (t) { return { loop: t.loop, step: t.step, pad: t.pad, time: t.time, hit: t.hit, missed: t.missed, quality: t.quality }; });
      }
      return out;
    },
    nextUnhitTarget: function () {
      var se = state.session; if (!se) return null;
      for (var i = 0; i < se.targets.length; i++) {
        var t = se.targets[i];
        if (!t.hit && !t.missed) return { index: i, pad: t.pad, step: t.step, loop: t.loop, perfMs: se.t0Perf + (t.time - se.t0) * 1000, nowPerf: performance.now() };
      }
      return null;
    },
    audioMetrics: function () { return EG.audio.metrics(); }
  };
})();
