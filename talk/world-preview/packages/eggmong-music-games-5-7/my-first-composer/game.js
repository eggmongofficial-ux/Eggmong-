/* ============================================================
   EGGMONG Music & Rhythm World 07 — MY FIRST COMPOSER
   C-pentatonic (C4 D4 E4 G4 A4 C5) note blocks into a 4–8 slot
   grid → Web Audio loop playback (Play / Stop / Tempo / Clear /
   3 Presets / save up to 3 songs in localStorage).
   No fail · no timer · no penalty · 4 exclusive age bands.
   ============================================================ */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initChrome();

  var GAME = 'my-first-composer';
  var BADGE = { emoji: '🎼', name: 'Little Composer' };
  var LEVEL_IDS = ['baby', 'kids', 'junior', 'explorer'];
  var PENTATONIC = [60, 62, 64, 67, 69, 72];        // C4 D4 E4 G4 A4 C5
  var TEMPOS = {
    slow: { label: 'Slow', bpm: 80 },
    normal: { label: 'Normal', bpm: 104 },
    fast: { label: 'Fast', bpm: 132 }
  };
  var PRESETS = [
    { id: 'star', name: 'Star Steps', notes: [60, 60, 67, 67, 69, 69, 67, 67] },
    { id: 'rainbow', name: 'Rainbow Run', notes: [60, 62, 64, 67, 69, 72, 69, 67] },
    { id: 'bouncy', name: 'Bouncy Echo', notes: [64, 64, 67, 64, 62, 62, 64, 60] }
  ];
  var MAX_SAVED = 3;
  var SONGS_KEY = 'eggmong_music_5_7_v1_songs';

  var LEVELS = {
    baby: {
      label: 'BABY 2–3', slots: 4, harmony: false,
      desc: '<b>4-slot grid · 6 pentatonic notes.</b> Tap a note block to put it in the next slot, then press ▶ Play. Tap a filled slot to clear it. Any tune sounds nice!'
    },
    kids: {
      label: 'KIDS 4–5', slots: 6, harmony: false,
      desc: '<b>6-slot grid · loop playback.</b> Build a tune, press ▶ Play to hear it loop, and try 🐢 Slow · 🚶 Normal · 🐇 Fast. Save up to 3 songs on this device.'
    },
    junior: {
      label: 'JUNIOR 6–7', slots: 8, harmony: false,
      desc: '<b>8-slot grid (one full bar) · loop + presets.</b> Try a preset, change it, change the tempo, and save your own song. Press ✅ Finish to earn your badge.'
    },
    explorer: {
      label: 'EXPLORER 8–11', slots: 8, harmony: true,
      desc: '<b>8-slot grid + ✨ Harmony voice.</b> Turn Harmony on to double every note with the pentatonic note two steps up (C→E, D→G, E→A, G→C′, A→E′…). Compose, loop, save, finish.'
    }
  };

  var state = {
    level: 'kids', phase: 'home', parentsReturn: 'scr-home',
    notes: [], slots: 6, tempo: 'normal', loop: true, harmony: false,
    playing: false, currentStep: -1, loopCount: 0, loopsCompleted: 0, plays: 0, lastNote: null
  };
  var playRun = { token: 0, timers: [] };
  var danceTimer = null;

  var el = {};
  ['ageGrid', 'levelDesc', 'playBtn', 'badgeShelf', 'badgeState', 'parentsBtn', 'doneParentsBtn', 'parentsBackBtn',
    'changeLevelBtn', 'againBtn', 'pillLevel', 'pillSlots', 'pillTempo', 'pillMode', 'cpConfetti', 'cpChar', 'cpMsg',
    'cpPalette', 'cpGrid', 'cpPlayBtn', 'cpStopBtn', 'loopToggle', 'harmonyToggle', 'tempoSlow', 'tempoNormal', 'tempoFast',
    'clearBtn', 'saveBtn', 'finishBtn', 'cpPresets', 'cpSaved', 'doneBadge', 'doneTitle', 'doneMsg', 'doneStars',
    'doneStats', 'doneConfetti'
  ].forEach(function (id) { el[id] = document.getElementById(id); });

  function level() { return LEVELS[state.level]; }
  function countNotes() { return state.notes.filter(function (n) { return n != null; }).length; }
  function nextEmpty() { for (var i = 0; i < state.slots; i++) { if (state.notes[i] == null) return i; } return -1; }
  // extended pentatonic (two octaves up) so the partner stays inside the scale
  var PENT_EXT = [60, 62, 64, 67, 69, 72, 76, 79, 81, 84];
  function harmonyMidi(midi) {
    var idx = PENTATONIC.indexOf(midi);
    if (idx < 0) return midi;
    return PENT_EXT[idx + 2];
  }
  function setMsg(t) { el.cpMsg.textContent = t || ''; }

  /* ---------- storage: saved songs (max 3, this device only) ---------- */
  function loadSongs() {
    try {
      var raw = window.localStorage.getItem(SONGS_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function writeSongs(arr) {
    try { window.localStorage.setItem(SONGS_KEY, JSON.stringify(arr.slice(-MAX_SAVED))); return true; }
    catch (e) { return false; }
  }

  /* ---------- home ---------- */
  function selectLevel(id) {
    if (!LEVELS[id]) return;
    state.level = id;
    var S = LEVELS[id];
    state.slots = S.slots;
    state.notes = new Array(S.slots).fill(null);
    state.harmony = false;
    state.loopCount = 0; state.loopsCompleted = 0; state.plays = 0; state.lastNote = null; state.currentStep = -1;
    EG.$all('.age-btn', el.ageGrid).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-level') === id ? 'true' : 'false');
    });
    el.levelDesc.innerHTML = S.desc;
    el.playBtn.textContent = '▶ Open My Studio (' + S.label.split(' ')[0] + ' · ' + S.slots + ' slots)';
    el.playBtn.setAttribute('aria-label', 'Open My First Composer studio at ' + S.label);
    EG.storage.setLast(GAME, { level: id });
  }

  function refreshBadgeShelf() {
    var b = EG.storage.getBadge(GAME);
    if (b) {
      el.badgeShelf.classList.add('is-earned');
      el.badgeState.textContent = 'Earned! ×' + (b.plays || 1) + ' · last: ' + (b.extra && b.extra.level && LEVELS[b.extra.level] ? LEVELS[b.extra.level].label : '') + ' · ' + (b.at || '');
    } else {
      el.badgeShelf.classList.remove('is-earned');
      el.badgeState.textContent = 'Not earned yet — make a song with 3+ notes and finish it.';
    }
  }

  /* ---------- studio rendering ---------- */
  function renderPalette() {
    el.cpPalette.innerHTML = '';
    PENTATONIC.forEach(function (midi) {
      var info = EG.noteInfo(midi);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cp-note';
      b.setAttribute('data-midi', String(midi));
      b.setAttribute('aria-label', info.solfege + ' ' + info.name + ', ' + info.hz + ' hertz');
      b.style.setProperty('--nc', info.color);
      b.innerHTML = '<span class="cn-sol">' + info.solfege + '</span><span class="cn-let">' + info.name + '</span><span class="cn-hz">' + info.hz.toFixed(2) + ' Hz</span>';
      b.addEventListener('click', function () { addNote(midi, b); });
      el.cpPalette.appendChild(b);
    });
  }

  function renderGrid() {
    el.cpGrid.className = 'cp-grid slots-' + state.slots;
    el.cpGrid.innerHTML = '';
    var next = nextEmpty();
    for (var i = 0; i < state.slots; i++) {
      var midi = state.notes[i];
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-slot', String(i));
      b.className = 'cp-slot' + (midi != null ? ' is-filled' : '') +
        (i === state.currentStep ? ' is-now' : '') +
        (midi == null && i === next && !state.playing ? ' is-next' : '');
      if (midi != null) {
        var info = EG.noteInfo(midi);
        b.style.setProperty('--nc', info.color);
        b.innerHTML = '<span class="cs-no">' + (i + 1) + '</span><span class="cs-sol">' + info.solfege + '</span><span class="cs-let">' + info.name + '</span>';
        b.setAttribute('aria-label', 'Slot ' + (i + 1) + ': ' + info.solfege + ' ' + info.name + ' — tap to clear');
      } else {
        b.innerHTML = '<span class="cs-no">' + (i + 1) + '</span><span class="cs-empty">＋</span>';
        b.setAttribute('aria-label', 'Empty slot ' + (i + 1) + ' — tap a note to fill');
      }
      (function (idx) { b.addEventListener('click', function () { onSlot(idx); }); })(i);
      el.cpGrid.appendChild(b);
    }
  }

  function renderPresets() {
    el.cpPresets.innerHTML = '';
    PRESETS.forEach(function (p, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-preset', p.id);
      b.textContent = '🎵 ' + p.name;
      b.setAttribute('aria-label', 'Load preset ' + p.name);
      b.addEventListener('click', function () { loadPreset(i); });
      el.cpPresets.appendChild(b);
    });
  }

  function renderSaved() {
    var songs = loadSongs();
    el.cpSaved.innerHTML = '';
    if (!songs.length) {
      var p = document.createElement('p');
      p.className = 'cp-saved-empty';
      p.textContent = 'No saved songs yet — press 💾 Save song to keep up to 3 on this device.';
      el.cpSaved.appendChild(p);
      return;
    }
    songs.forEach(function (s, i) {
      var item = document.createElement('div');
      item.className = 'cp-saved-item';
      item.setAttribute('data-saved', String(i));
      var cnt = (s.notes || []).filter(function (n) { return n != null; }).length;
      var name = document.createElement('span');
      name.className = 'si-name';
      name.textContent = 'Song ' + (i + 1) + ' · ' + cnt + ' notes · ' + ((TEMPOS[s.tempo] || TEMPOS.normal).label) + ' · ' + (s.at || '');
      var loadB = document.createElement('button');
      loadB.type = 'button'; loadB.textContent = '▶ Load'; loadB.className = 'load-btn';
      loadB.setAttribute('aria-label', 'Load song ' + (i + 1));
      loadB.addEventListener('click', function () { loadSong(i); });
      var delB = document.createElement('button');
      delB.type = 'button'; delB.textContent = '✕'; delB.className = 'danger del-btn';
      delB.setAttribute('aria-label', 'Delete song ' + (i + 1));
      delB.addEventListener('click', function () { deleteSong(i); });
      item.appendChild(name); item.appendChild(loadB); item.appendChild(delB);
      el.cpSaved.appendChild(item);
    });
  }

  function updateTempoUI() {
    var t = state.tempo;
    el.tempoSlow.setAttribute('aria-pressed', t === 'slow' ? 'true' : 'false');
    el.tempoNormal.setAttribute('aria-pressed', t === 'normal' ? 'true' : 'false');
    el.tempoFast.setAttribute('aria-pressed', t === 'fast' ? 'true' : 'false');
    el.pillTempo.textContent = TEMPOS[t].label + ' · ' + TEMPOS[t].bpm + ' BPM';
    el.loopToggle.setAttribute('aria-pressed', state.loop ? 'true' : 'false');
    el.loopToggle.textContent = state.loop ? '🔁 Loop: On' : '🔁 Loop: Off';
    var hOk = !!level().harmony;
    el.harmonyToggle.hidden = !hOk;
    el.harmonyToggle.setAttribute('aria-pressed', state.harmony ? 'true' : 'false');
    el.harmonyToggle.textContent = state.harmony ? '✨ Harmony: On' : '✨ Harmony: Off';
    el.pillMode.textContent = state.playing ? '▶ Playing loop' : (countNotes() ? 'Ready' : 'Empty');
  }

  function updatePills() {
    var S = level();
    el.pillLevel.textContent = S.label;
    el.pillSlots.textContent = state.slots + ' slots';
    updateTempoUI();
  }

  function renderAll() {
    updatePills();
    renderGrid();
    renderSaved();
  }

  /* ---------- editing ---------- */
  function addNote(midi, btn) {
    if (state.phase !== 'edit') return;
    if (!EG.audio.isRunning()) EG.audio.unlock();
    EG.playNote('piano', midi, EG.audio.now() + 0.004, 0.9);
    EG.audio.recordOutput();
    if (btn) { btn.classList.add('is-down'); setTimeout(function () { btn.classList.remove('is-down'); }, 160); }
    if (state.playing) stopPlayback(true);
    var slot = nextEmpty();
    if (slot < 0) {
      EG.sfx('retry');
      setMsg('All ' + state.slots + ' slots are full — tap a filled slot to clear it, or press 🧹 Clear.');
      return;
    }
    state.notes[slot] = midi;
    state.lastNote = midi;
    EG.sfx('pop');
    renderGrid(); updateTempoUI();
    var info = EG.noteInfo(midi);
    setMsg('Added ' + info.solfege + ' (' + info.name + ') to slot ' + (slot + 1) + '. ' + countNotes() + ' / ' + state.slots + ' notes — press ▶ Play!');
  }

  function onSlot(idx) {
    if (state.phase !== 'edit') return;
    if (state.playing) stopPlayback(true);
    if (state.notes[idx] != null) {
      var info = EG.noteInfo(state.notes[idx]);
      state.notes[idx] = null;
      EG.sfx('click');
      renderGrid(); updateTempoUI();
      setMsg('Cleared slot ' + (idx + 1) + ' (was ' + info.solfege + '). ' + countNotes() + ' / ' + state.slots + ' notes.');
    } else if (state.lastNote != null) {
      state.notes[idx] = state.lastNote;
      EG.playNote('piano', state.lastNote, EG.audio.now() + 0.004, 0.9);
      EG.sfx('pop');
      renderGrid(); updateTempoUI();
      setMsg('Placed ' + EG.noteInfo(state.lastNote).solfege + ' in slot ' + (idx + 1) + '.');
    } else {
      setMsg('Pick a note block first, then it fills the next empty slot.');
    }
  }

  function loadPreset(i) {
    if (state.phase !== 'edit') return;
    stopPlayback(true);
    var p = PRESETS[i];
    state.notes = new Array(state.slots).fill(null);
    for (var k = 0; k < state.slots && k < p.notes.length; k++) state.notes[k] = p.notes[k];
    state.lastNote = p.notes[0];
    EG.sfx('chime');
    renderGrid(); updateTempoUI();
    setMsg('Loaded “' + p.name + '” — press ▶ Play, or change some notes!');
  }

  function clearGrid() {
    if (state.phase !== 'edit') return;
    stopPlayback(true);
    state.notes = new Array(state.slots).fill(null);
    EG.sfx('click');
    renderGrid(); updateTempoUI();
    setMsg('Cleared the grid — tap a note block to start again.');
  }

  function setTempo(t) {
    if (!TEMPOS[t]) return;
    var wasPlaying = state.playing;
    state.tempo = t;
    if (wasPlaying) { stopPlayback(true); startPlay(); }
    else { updateTempoUI(); EG.sfx('click'); }
    setMsg('Tempo: ' + TEMPOS[t].label + ' (' + TEMPOS[t].bpm + ' BPM).');
  }

  /* ---------- playback ---------- */
  function clearPlayTimers() {
    playRun.timers.forEach(function (id) { clearTimeout(id); });
    playRun.timers = [];
  }
  function stopPlayback(silent) {
    var was = state.playing;
    state.playing = false;
    playRun.token++;
    clearPlayTimers();
    state.currentStep = -1;
    if (danceTimer) { clearTimeout(danceTimer); danceTimer = null; }
    el.cpChar.classList.remove('is-dance');
    if (state.phase === 'edit') renderGrid();
    updateTempoUI();
    if (!silent && was) { setMsg('⏹ Stopped — press ▶ Play to hear it again.'); EG.sfx('click'); }
  }

  function startPlay() {
    if (state.phase !== 'edit') return;
    if (countNotes() === 0) { EG.sfx('retry'); setMsg('Add a note first — tap a note block!'); return; }
    if (!EG.audio.isRunning()) EG.audio.unlock();
    stopPlayback(true);
    playRun.token++;
    var token = playRun.token;
    state.playing = true;
    state.plays++;
    var startAt = EG.audio.now() + 0.14;
    updateTempoUI(); renderGrid();
    setMsg('▶ Playing your song — press ⏹ Stop to stop.');
    scheduleLoop(startAt, token);
    EG.sfx('click');
  }

  function scheduleLoop(startAt, token) {
    var stepSec = 60 / TEMPOS[state.tempo].bpm;
    var loopDur = state.slots * stepSec;
    // soft bass C3 + sparkle bell at the top of every loop
    EG.playNote('piano', 48, startAt, 0.30);
    if (state.harmony) EG.playNote('bell', 72, startAt, 0.22);
    for (var i = 0; i < state.slots; i++) {
      var midi = state.notes[i];
      if (midi == null) continue;
      var at = startAt + i * stepSec;
      EG.playNote('piano', midi, at, 0.95);
      if (state.harmony) EG.playNote('piano', harmonyMidi(midi), at + 0.012, 0.40);
      (function (idx, when) {
        playRun.timers.push(setTimeout(function () {
          if (playRun.token !== token || !state.playing) return;
          state.currentStep = idx;
          renderGrid();
          danceChar();
        }, Math.max(0, (when - EG.audio.now()) * 1000)));
      })(i, at);
    }
    playRun.timers.push(setTimeout(function () {
      if (playRun.token !== token || !state.playing) return;
      state.loopCount++;
      state.loopsCompleted++;
      if (state.loopsCompleted === 1) {
        EG.confetti(el.cpConfetti, 20);
        EG.say('Lovely! That is your song!');
        setMsg('🎉 Lovely! Your song is looping — press ✅ Finish & earn badge when you are happy with it.');
      }
      if (state.loop) scheduleLoop(startAt + loopDur, token);
      else stopPlayback();
    }, Math.max(0, (startAt + loopDur - EG.audio.now()) * 1000)));
  }

  function danceChar() {
    el.cpChar.classList.remove('is-dance');
    void el.cpChar.offsetWidth;
    el.cpChar.classList.add('is-dance');
    if (danceTimer) clearTimeout(danceTimer);
    danceTimer = setTimeout(function () { el.cpChar.classList.remove('is-dance'); danceTimer = null; }, 420);
  }

  /* ---------- save / load (max 3 songs, this device only) ---------- */
  function saveSong() {
    if (state.phase !== 'edit') return;
    if (countNotes() === 0) { EG.sfx('retry'); setMsg('Add a note before saving.'); return; }
    var songs = loadSongs();
    songs.push({
      notes: state.notes.slice(),
      tempo: state.tempo,
      level: state.level,
      harmony: !!state.harmony,
      at: new Date().toISOString().slice(0, 10)
    });
    while (songs.length > MAX_SAVED) songs.shift();
    if (writeSongs(songs)) {
      EG.sfx('correct');
      renderSaved();
      setMsg('💾 Saved on this device (' + Math.min(songs.length, MAX_SAVED) + ' / ' + MAX_SAVED + ' songs). A 4th save replaces the oldest.');
    } else {
      setMsg('Could not save on this device (storage is blocked).');
    }
  }

  function loadSong(i) {
    if (state.phase !== 'edit') return;
    var songs = loadSongs();
    var s = songs[i]; if (!s) return;
    stopPlayback(true);
    state.notes = new Array(state.slots).fill(null);
    for (var k = 0; k < state.slots && k < (s.notes || []).length; k++) {
      var m = s.notes[k];
      state.notes[k] = (typeof m === 'number' && PENTATONIC.indexOf(m) >= 0) ? m : null;
    }
    if (TEMPOS[s.tempo]) state.tempo = s.tempo;
    state.harmony = !!(level().harmony && s.harmony);
    state.lastNote = state.notes.filter(function (n) { return n != null; })[0] || null;
    EG.sfx('chime');
    renderGrid(); updateTempoUI();
    setMsg('Loaded Song ' + (i + 1) + ' — press ▶ Play!');
  }

  function deleteSong(i) {
    var songs = loadSongs();
    if (i < 0 || i >= songs.length) return;
    songs.splice(i, 1);
    writeSongs(songs);
    renderSaved();
    setMsg('Deleted Song ' + (i + 1) + '.');
  }

  /* ---------- studio / done screens ---------- */
  function enterStudio() {
    stopPlayback(true);
    state.phase = 'edit';
    if (!state.notes || state.notes.length !== state.slots) state.notes = new Array(state.slots).fill(null);
    el.cpChar.classList.remove('is-dance');
    setMsg('Tap a note, then press ▶ Play!');
    renderPalette();
    renderPresets();
    renderAll();
    if (!EG.audio.isRunning()) EG.audio.unlock();
    EG.showScreen('scr-play');
  }

  function finishSong() {
    if (state.phase !== 'edit') return;
    if (countNotes() < 3) { EG.sfx('retry'); setMsg('Add at least 3 notes to finish your song — you have ' + countNotes() + '.'); return; }
    stopPlayback(true);
    state.phase = 'done';
    var S = level();
    var stars = state.loopsCompleted >= 1 ? 5 : 4;
    var earned = EG.storage.earnBadge(GAME, { level: state.level, notes: countNotes(), tempo: state.tempo });
    el.doneBadge.textContent = BADGE.emoji;
    el.doneTitle.textContent = 'You are a composer!';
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
    el.doneStats.textContent = S.label + ' · ' + countNotes() + ' notes · ' + TEMPOS[state.tempo].label + ' (' + TEMPOS[state.tempo].bpm + ' BPM)' + (state.harmony ? ' · harmony on' : '') + ' · loops played ' + state.loopsCompleted + ' · saved songs ' + loadSongs().length + ' / ' + MAX_SAVED + ' · saved ×' + (earned.plays || 1);
    el.doneConfetti.innerHTML = '';
    EG.confetti(el.doneConfetti, 44);
    EG.sfx('badge');
    EG.say('Hooray! You earned the Little Composer badge!');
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
  el.playBtn.addEventListener('click', function () { enterStudio(); });
  el.againBtn.addEventListener('click', function () { enterStudio(); });
  el.cpPlayBtn.addEventListener('click', function () { startPlay(); });
  el.cpStopBtn.addEventListener('click', function () { stopPlayback(false); });
  el.loopToggle.addEventListener('click', function () {
    state.loop = !state.loop;
    updateTempoUI();
    EG.sfx('click');
    setMsg(state.loop ? '🔁 Loop is on — your song repeats.' : '🔁 Loop is off — your song plays once.');
  });
  el.harmonyToggle.addEventListener('click', function () {
    if (!level().harmony) return;
    state.harmony = !state.harmony;
    var was = state.playing;
    if (was) stopPlayback(true);
    updateTempoUI();
    EG.sfx('click');
    setMsg(state.harmony ? '✨ Harmony is on — each note is joined by a pentatonic partner.' : '✨ Harmony is off.');
    if (was) startPlay();
  });
  el.tempoSlow.addEventListener('click', function () { setTempo('slow'); });
  el.tempoNormal.addEventListener('click', function () { setTempo('normal'); });
  el.tempoFast.addEventListener('click', function () { setTempo('fast'); });
  el.clearBtn.addEventListener('click', clearGrid);
  el.saveBtn.addEventListener('click', saveSong);
  el.finishBtn.addEventListener('click', finishSong);
  el.changeLevelBtn.addEventListener('click', function () {
    stopPlayback(true);
    state.phase = 'home';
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
    pentatonic: PENTATONIC.slice(),
    tempos: JSON.parse(JSON.stringify(TEMPOS)),
    presets: JSON.parse(JSON.stringify(PRESETS)),
    maxSaved: MAX_SAVED,
    songsKey: SONGS_KEY,
    levelData: JSON.parse(JSON.stringify(LEVELS)),
    getLevel: function () { return state.level; },
    getPhase: function () { return state.phase; },
    getState: function () {
      var S = level();
      var stepSec = 60 / TEMPOS[state.tempo].bpm;
      return {
        phase: state.phase, level: state.level, label: S.label, slots: state.slots,
        notes: state.notes.slice(), count: countNotes(), nextEmpty: nextEmpty(),
        tempo: state.tempo, bpm: TEMPOS[state.tempo].bpm, stepSec: stepSec, loopDur: stepSec * state.slots,
        loop: state.loop, harmony: state.harmony, harmonySupported: !!S.harmony,
        playing: state.playing, currentStep: state.currentStep,
        loopCount: state.loopCount, loopsCompleted: state.loopsCompleted, plays: state.plays,
        lastNote: state.lastNote, savedCount: loadSongs().length, maxSaved: MAX_SAVED,
        presets: PRESETS.map(function (p) { return p.id; })
      };
    },
    savedSongs: function () { return loadSongs(); },
    harmonyMidi: harmonyMidi,
    audioMetrics: function () { return EG.audio.metrics(); }
  };
})();
