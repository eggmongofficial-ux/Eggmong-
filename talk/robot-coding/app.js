/* ============================================================
   EGGMONG · Robot Coding — direction-command robot engine
   ------------------------------------------------------------
   Static prototype: inline SVG robot/star/obstacles + local
   buddy images (../../img/char-*.jpg) + Web Audio playful robot
   beeps/boops/chimes + window.speechSynthesis read-aloud +
   optional "Say it!" voice coding
   (window.SpeechRecognition || window.webkitSpeechRecognition).

   - 4 age bands (BABY 2–4 · KIDS 4–6 · JUNIOR 6–8 · EXPLORER 8–12)
   - 3 grid puzzles each (4×4 grid, 5×5 for Explorer)
   - Tap arrows -> visual Command Queue -> ▶️ Run! -> robot animates
   - Gentle, no-timer, no-buzzer feedback; queue is kept on bumps
   - Say "up" / "down" / "left" / "right" / "run" / "go" / "clear"
   - No backend, no accounts, no storage of any child data.
     Speech is matched in the browser only — zero voice storage.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 9 EGGMONG buddies (local images only) ---------- */
  var BUDDIES = {
    eggmong:     { name: 'Eggmong',     img: '../../img/char-eggmong.jpg',     w: 480, h: 526 },
    bemong:      { name: 'Bemong',      img: '../../img/char-bemong.jpg',      w: 480, h: 491 },
    qumong:      { name: 'Qumong',      img: '../../img/char-qumong.jpg',      w: 480, h: 644 },
    raramong:    { name: 'Raramong',    img: '../../img/char-raramong.jpg',    w: 480, h: 509 },
    shumong:     { name: 'Shumong',     img: '../../img/char-shumong.jpg',     w: 480, h: 482 },
    jjamong:     { name: 'Jjamong',     img: '../../img/char-jjamong.jpg',     w: 480, h: 482 },
    byeolsarang: { name: 'Byeolsarang', img: '../../img/char-byeolsarang.jpg', w: 480, h: 686 },
    tamong:      { name: 'Tamong',      img: '../../img/char-tamong.jpg',      w: 480, h: 480 },
    rocco:       { name: 'Rocco',       img: '../../img/char-rocco.jpg',       w: 480, h: 656 }
  };

  /* ---------- directions ---------- */
  var DIR_INFO = {
    up:    { word: 'Up',    glyph: '\u2191', dr: -1, dc: 0,  fx: 'beepUp' },
    down:  { word: 'Down',  glyph: '\u2193', dr: 1,  dc: 0,  fx: 'beepDown' },
    left:  { word: 'Left',  glyph: '\u2190', dr: 0,  dc: -1, fx: 'beepLeft' },
    right: { word: 'Right', glyph: '\u2192', dr: 0,  dc: 1,  fx: 'beepRight' }
  };

  /* ---------- 4 age bands × 3 puzzles ---------- */
  var BANDS = [
    {
      id: 'baby', label: 'BABY 2\u20134', age: '2\u20134', size: 4,
      blurb: 'Easy 2\u20133 step straight paths to the Star',
      prompt: 'Guide the robot to the Star! Tap the arrows, then tap Run!',
      puzzles: [
        { id: 'baby-1', size: 4, start: { r: 3, c: 0 }, goal: { r: 3, c: 2 }, obstacles: [], bonus: null, solution: ['right', 'right'] },
        { id: 'baby-2', size: 4, start: { r: 1, c: 0 }, goal: { r: 1, c: 3 }, obstacles: [], bonus: null, solution: ['right', 'right', 'right'] },
        { id: 'baby-3', size: 4, start: { r: 0, c: 2 }, goal: { r: 3, c: 2 }, obstacles: [], bonus: null, solution: ['down', 'down', 'down'] }
      ]
    },
    {
      id: 'kids', label: 'KIDS 4\u20136', age: '4\u20136', size: 4,
      blurb: '3\u20134 step L-turns around 1 cute rock',
      prompt: 'Guide the robot around the rock to the Star! Tap arrows, then Run!',
      puzzles: [
        { id: 'kids-1', size: 4, start: { r: 0, c: 0 }, goal: { r: 2, c: 1 }, obstacles: [{ r: 1, c: 1, type: 'rock' }], bonus: null, solution: ['down', 'down', 'right'] },
        { id: 'kids-2', size: 4, start: { r: 0, c: 3 }, goal: { r: 2, c: 2 }, obstacles: [{ r: 1, c: 3, type: 'rock' }], bonus: null, solution: ['left', 'down', 'down'] },
        { id: 'kids-3', size: 4, start: { r: 0, c: 0 }, goal: { r: 3, c: 1 }, obstacles: [{ r: 1, c: 0, type: 'rock' }], bonus: null, solution: ['right', 'down', 'down', 'down'] }
      ]
    },
    {
      id: 'junior', label: 'JUNIOR 6\u20138', age: '6\u20138', size: 4,
      blurb: '4\u20136 step maze \u00b7 2 obstacles + bonus battery',
      prompt: 'Dodge the obstacles and reach the Star! Tap arrows, then Run!',
      puzzles: [
        { id: 'junior-1', size: 4, start: { r: 0, c: 0 }, goal: { r: 2, c: 3 }, obstacles: [{ r: 1, c: 1, type: 'rock' }, { r: 3, c: 2, type: 'cone' }], bonus: { r: 0, c: 2, type: 'battery' }, solution: ['right', 'right', 'right', 'down', 'down'] },
        { id: 'junior-2', size: 4, start: { r: 0, c: 3 }, goal: { r: 3, c: 1 }, obstacles: [{ r: 1, c: 2, type: 'rock' }, { r: 2, c: 1, type: 'cone' }], bonus: { r: 2, c: 3, type: 'battery' }, solution: ['down', 'down', 'down', 'left', 'left'] },
        { id: 'junior-3', size: 4, start: { r: 0, c: 0 }, goal: { r: 3, c: 3 }, obstacles: [{ r: 1, c: 2, type: 'rock' }, { r: 2, c: 1, type: 'cone' }], bonus: { r: 2, c: 0, type: 'battery' }, solution: ['down', 'down', 'down', 'right', 'right', 'right'] }
      ]
    },
    {
      id: 'explorer', label: 'EXPLORER 8\u201312', age: '8\u201312', size: 5,
      blurb: '5\u20138 step grid \u00b7 3 obstacles + bonus gem',
      prompt: 'Solve the 5 by 5 maze! Dodge 3 obstacles and reach the Star!',
      puzzles: [
        { id: 'explorer-1', size: 5, start: { r: 0, c: 0 }, goal: { r: 2, c: 3 }, obstacles: [{ r: 1, c: 1, type: 'rock' }, { r: 1, c: 2, type: 'cone' }, { r: 2, c: 1, type: 'rock' }], bonus: { r: 0, c: 2, type: 'gem' }, solution: ['right', 'right', 'right', 'down', 'down'] },
        { id: 'explorer-2', size: 5, start: { r: 4, c: 0 }, goal: { r: 1, c: 3 }, obstacles: [{ r: 2, c: 1, type: 'rock' }, { r: 3, c: 1, type: 'cone' }, { r: 0, c: 2, type: 'rock' }], bonus: { r: 1, c: 1, type: 'gem' }, solution: ['up', 'up', 'up', 'right', 'right', 'right'] },
        { id: 'explorer-3', size: 5, start: { r: 0, c: 0 }, goal: { r: 4, c: 4 }, obstacles: [{ r: 4, c: 1, type: 'rock' }, { r: 3, c: 1, type: 'cone' }, { r: 3, c: 3, type: 'rock' }], bonus: { r: 2, c: 1, type: 'gem' }, solution: ['down', 'down', 'right', 'right', 'down', 'down', 'right', 'right'] }
      ]
    }
  ];

  var MAX_QUEUE = 12;
  var STEP_MS = 420;
  var SPEECH_RATE = 0.92;
  var CONFETTI_COLORS = ['#FFC93C', '#3F9BFF', '#2BBF9C', '#FF8A3D', '#FF9DB5', '#8B6CF6', '#FFE45C', '#6FE7FF'];
  var VOICE_GUIDE = '\ud83c\udfa4 Listening... say \u201cUp\u201d, \u201cDown\u201d, \u201cLeft\u201d, \u201cRight\u201d, \u201cRun\u201d or \u201cClear\u201d!';

  /* ---------- state ---------- */
  var state = {
    phase: 'pick',            /* pick | maze | celebrate */
    buddy: null,
    bandKey: null,
    puzzleIndex: 0,
    solvedInBand: 0,
    solvedFlags: [false, false, false],
    queue: [],
    robot: { r: 0, c: 0 },
    running: false,
    token: 0,
    activePill: -1,
    bonusGot: false,
    bonusCount: 0,
    bumpCount: 0,
    runCount: 0,
    stepCount: 0,
    muted: false,
    micActive: false,
    lastFx: null,
    fxCount: 0,
    celebrateOpen: false,
    confettiTimer: null,
    runTimer: null,
    solveTimer: null,
    robotFxTimer: null
  };

  /* ---------- tiny DOM helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function qsa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function prefersReduced() {
    try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    catch (e) { return false; }
  }
  function flash(node) {
    if (!node) return;
    node.classList.remove('attention');
    void node.offsetWidth;
    node.classList.add('attention');
    setTimeout(function () { node.classList.remove('attention'); }, 1900);
  }
  function setSay(target, text) {
    if (!target) return;
    target.textContent = text;
    target.classList.remove('pop');
    void target.offsetWidth;
    target.classList.add('pop');
  }
  function bandByKey(key) {
    for (var i = 0; i < BANDS.length; i++) if (BANDS[i].id === key) return BANDS[i];
    return null;
  }
  function getBand() { return bandByKey(state.bandKey); }
  function currentPuzzle() {
    var b = getBand();
    if (!b) return null;
    return b.puzzles[state.puzzleIndex] || null;
  }

  /* ============================================================
     AUDIO — playful robot Web Audio beeps + speech synthesis
     ============================================================ */
  var audioCtx = null;
  function getAudioCtx() {
    if (state.muted) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended' && audioCtx.resume) { try { audioCtx.resume(); } catch (e) {} }
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, start, dur, type, gain, slideTo) {
    var c = getAudioCtx();
    if (!c) return;
    try {
      var o = c.createOscillator();
      var g = c.createGain();
      o.type = type || 'sine';
      var t0 = c.currentTime + (start || 0);
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.1, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.06);
    } catch (e) {}
  }
  var AudioFX = {
    tick: function () { tone(880, 0, 0.09, 'triangle', 0.08); },
    plop: function () { tone(520, 0, 0.12, 'sine', 0.09, 760); },
    boop: function () {
      tone(392, 0, 0.16, 'sine', 0.08, 330);
      tone(294, 0.15, 0.22, 'sine', 0.07, 262);
    },
    /* one playful beep per arrow direction */
    beepUp: function () { tone(660, 0, 0.11, 'triangle', 0.09, 990); },
    beepDown: function () { tone(990, 0, 0.11, 'triangle', 0.09, 660); },
    beepLeft: function () { tone(880, 0, 0.11, 'triangle', 0.09, 587); },
    beepRight: function () { tone(587, 0, 0.11, 'triangle', 0.09, 880); },
    step: function () { tone(520, 0, 0.1, 'triangle', 0.085, 720); },
    bonus: function () {
      tone(1318.5, 0, 0.12, 'triangle', 0.11);
      tone(1760, 0.09, 0.18, 'triangle', 0.11);
    },
    clear: function () {
      tone(880, 0, 0.08, 'triangle', 0.08);
      tone(659.25, 0.07, 0.08, 'triangle', 0.08);
      tone(523.25, 0.14, 0.12, 'triangle', 0.08);
    },
    /* gentle low boop — never a harsh buzzer */
    bump: function () { tone(330, 0, 0.18, 'sine', 0.07, 240); },
    goal: function () {
      tone(1046.5, 0, 0.14, 'triangle', 0.11);
      tone(1318.5, 0.1, 0.14, 'triangle', 0.11);
      tone(1568, 0.2, 0.26, 'triangle', 0.12);
      tone(2093, 0.36, 0.34, 'sine', 0.09);
    },
    fanfare: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        tone(f, i * 0.13, i === 4 ? 0.5 : 0.22, 'triangle', 0.12);
      });
      tone(1568, 0.62, 0.55, 'sine', 0.08);
    }
  };
  function playFx(name) {
    if (state.muted) return;
    try {
      if (AudioFX[name]) {
        AudioFX[name]();
        state.lastFx = name;
        state.fxCount += 1;
      }
    } catch (e) {}
  }
  function playDirBeep(dir) {
    var info = DIR_INFO[dir];
    if (info) playFx(info.fx);
  }

  function cancelSpeech() {
    try { if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (e) {}
  }
  function speak(text) {
    if (!text || state.muted) return;
    try {
      if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance === 'undefined') return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = SPEECH_RATE;
      u.pitch = 1.06;
      u.volume = 1;
      if (window.speechSynthesis.getVoices) {
        var voices = window.speechSynthesis.getVoices() || [];
        for (var i = 0; i < voices.length; i++) {
          if (voices[i] && /^en[-_]US/i.test(voices[i].lang || '')) { u.voice = voices[i]; break; }
        }
      }
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function readAloud(text) {
    if (state.muted) return;
    cancelSpeech();
    speak(text);
  }

  /* ============================================================
     OPTIONAL VOICE CODING — "🎤 Say it!"
     Saying "up", "down", "left", "right" adds that arrow to the
     Command Queue; "run" / "go" runs the robot; "clear" clears
     the queue; "undo" removes the last arrow.
     Nothing is recorded, stored or sent.
     ============================================================ */
  var mic = { rec: null, timer: null };

  function getSpeechRecognition() {
    try { return window.SpeechRecognition || window.webkitSpeechRecognition || null; }
    catch (e) { return null; }
  }
  function normalizeSpeech(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function dirFromToken(t) {
    if (t === 'up' || t === 'upp') return 'up';
    if (t === 'down' || t === 'dowm' || t === 'town') return 'down';
    if (t === 'left' || t === 'leftt' || t === 'lft') return 'left';
    if (t === 'right' || t === 'write' || t === 'rite' || t === 'wright') return 'right';
    return null;
  }
  /* Turns a spoken phrase into a list of {type:'add'|'run'|'clear'|'undo'} */
  function parseVoiceCommands(transcript) {
    var text = normalizeSpeech(transcript);
    if (!text) return [];
    var tokens = text.split(' ');
    var cmds = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t === 'go') {
        var next = tokens[i + 1];
        if (next && dirFromToken(next)) continue; /* "go right" -> right */
        cmds.push({ type: 'run', word: t });
        continue;
      }
      var d = dirFromToken(t);
      if (d) { cmds.push({ type: 'add', dir: d, word: t }); continue; }
      if (t === 'run' || t === 'start' || t === 'play' || t === 'launch' || t === 'move') { cmds.push({ type: 'run', word: t }); continue; }
      if (t === 'clear' || t === 'reset' || t === 'erase') { cmds.push({ type: 'clear', word: t }); continue; }
      if (t === 'undo' || t === 'back' || t === 'backspace') { cmds.push({ type: 'undo', word: t }); continue; }
    }
    return cmds;
  }

  function setMicNote(text, tone) {
    var el = $('micNote');
    if (!el) return;
    if (!text) { el.hidden = true; el.textContent = ''; el.className = 'mic-note'; return; }
    el.hidden = false;
    el.textContent = text;
    el.className = 'mic-note' + (tone ? ' is-' + tone : '');
  }
  function setMicButton(listening) {
    var btn = $('micBtn'), lbl = $('micLabel');
    if (!btn) return;
    btn.classList.toggle('is-listening', !!listening);
    btn.setAttribute('aria-pressed', listening ? 'true' : 'false');
    btn.setAttribute('aria-label', listening ? 'Listening. Tap to stop.' : 'Say it! Say Up, Down, Left, Right, Run or Clear');
    if (lbl) lbl.textContent = listening ? 'Listening…' : 'Say it!';
  }
  function stopMic(silent) {
    clearTimeout(mic.timer); mic.timer = null;
    var rec = mic.rec;
    mic.rec = null; state.micActive = false;
    if (rec) {
      try { rec.onresult = null; rec.onerror = null; rec.onend = null; } catch (e) {}
      try { if (rec.abort) rec.abort(); else if (rec.stop) rec.stop(); } catch (e) {}
    }
    setMicButton(false);
    if (!silent) setMicNote('', '');
  }

  function handleSayResult(alts) {
    var best = null, i;
    for (i = 0; i < alts.length; i++) {
      var cmds = parseVoiceCommands(alts[i]);
      if (cmds.length && (!best || cmds.length > best.cmds.length)) {
        best = { cmds: cmds, heard: String(alts[i] || '').trim() };
      }
    }
    if (!best) {
      var clean = String(alts[0] || '').trim();
      playFx('boop');
      setMicNote(clean
        ? 'I heard “' + clean + '”. Try saying “Up”, “Down”, “Left”, “Right”, “Run”, or “Clear”!'
        : 'I did not catch that. Tap 🎤 and say “Right”, “Up”, “Run”, or “Clear”!', 'soft');
      return;
    }
    if (state.phase !== 'maze') return;
    if (state.running) {
      playFx('boop');
      setMicNote('You said “' + best.heard + '”! The robot is moving — wait a moment, then say it again.', 'listen');
      return;
    }
    var added = 0, ran = false, cleared = false, undone = false, lastAdded = null, ranTried = false;
    for (var j = 0; j < best.cmds.length; j++) {
      var cmd = best.cmds[j];
      if (ran) break;
      if (cmd.type === 'add') {
        if (addCommand(cmd.dir, { silent: true })) { added += 1; lastAdded = cmd.dir; }
      } else if (cmd.type === 'clear') {
        if (clearQueue(true)) cleared = true;
      } else if (cmd.type === 'undo') {
        if (undoCommand(true)) undone = true;
      } else if (cmd.type === 'run') {
        ranTried = true;
        runProgram();
        ran = state.running;
      }
    }
    var heard = best.heard || 'your voice';
    if (ran) {
      setMicNote('You said “' + heard + '”! ▶️ Run! The robot is on its way!', 'good');
    } else if (ranTried && !state.running) {
      setMicNote('You said “' + heard + '”! Add an arrow first, then say “Run”!', 'soft');
    } else if (added) {
      var d = DIR_INFO[lastAdded];
      setMicNote('You said “' + heard + '”! ' + d.glyph + ' ' + d.word + (added > 1 ? ' + ' + (added - 1) + ' more arrow' + (added > 2 ? 's' : '') : ' arrow') + ' added!', 'good');
      setSay($('mazeSay'), 'You said “' + heard + '”! ' + d.glyph + ' ' + d.word + ' added! Tap ▶️ Run! when the robot is ready.');
    } else if (cleared) {
      setMicNote('You said “' + heard + '”! Queue cleared!', 'good');
      setSay($('mazeSay'), 'All clear! Tap the arrows to build a new path.');
    } else if (undone) {
      setMicNote('You said “' + heard + '”! Last arrow undone.', 'good');
    } else if (cleared || undone) {
      setMicNote('You said “' + heard + '”! Nothing to clear yet.', 'soft');
    }
    var sr = $('srStatus');
    if (sr) sr.textContent = 'Voice command: ' + heard;
  }

  function onMicClick() {
    if (state.micActive) { stopMic(false); return; }
    if (state.phase !== 'maze') return;
    if (state.running) {
      playFx('boop');
      setMicNote('The robot is moving! Wait a moment, then tap 🎤.', 'listen');
      return;
    }
    var SR = getSpeechRecognition();
    if (!SR) {
      playFx('boop');
      setMicNote('The microphone is not available in this browser. Tap the arrows to code the robot!', 'soft');
      return;
    }
    cancelSpeech();
    var rec;
    try { rec = new SR(); }
    catch (e) {
      playFx('boop');
      setMicNote('The microphone could not start here. Tap the arrows to code the robot!', 'soft');
      return;
    }
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 4;
    mic.rec = rec;
    state.micActive = true;
    setMicButton(true);
    setMicNote(VOICE_GUIDE, 'listen');
    rec.onresult = function (ev) {
      var alts = [];
      try {
        var res = ev.results[ev.results.length - 1];
        for (var i = 0; i < res.length; i++) alts.push(res[i].transcript || '');
      } catch (e) {}
      stopMic(true);
      handleSayResult(alts);
    };
    rec.onerror = function (ev) {
      var code = (ev && ev.error) ? ev.error : '';
      stopMic(true);
      try { playFx('boop'); } catch (e) {}
      if (code === 'no-speech' || code === 'aborted') {
        setMicNote('I did not hear anything. Tap 🎤 and say “Right”, “Up”, “Run”, or “Clear”!', 'soft');
      } else if (code === 'not-allowed' || code === 'service-not-allowed') {
        setMicNote('The microphone is off. Ask a grown-up to allow it, or just tap the arrows!', 'soft');
      } else if (code === 'network') {
        setMicNote('The microphone needs the internet here. You can still tap the arrows!', 'soft');
      } else {
        setMicNote('Oops! I could not hear that. Tap 🎤 to try again, or tap the arrows!', 'soft');
      }
    };
    rec.onend = function () {
      if (state.micActive) {
        stopMic(true);
        if (!state.muted) {
          setMicNote('I did not hear anything. Tap 🎤 and say “Right”, “Up”, “Run”, or “Clear”!', 'soft');
        }
      }
    };
    try {
      rec.start();
      clearTimeout(mic.timer);
      mic.timer = setTimeout(function () {
        if (!state.micActive) return;
        stopMic(true);
        setMicNote('Tap 🎤 to try again, or tap the arrows!', 'soft');
      }, 9000);
    } catch (e) {
      stopMic(true);
      setMicNote('The microphone is busy. Try again in a second!', 'soft');
    }
  }

  /* ============================================================
     STEP 1 · PICK BUDDY & AGE BAND
     ============================================================ */
  function updateStart() {
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    var band = state.bandKey ? getBand() : null;
    var sub = $('startSub'), btn = $('startBtn');
    if (b && band) {
      sub.textContent = b.name + ' is ready to code ' + band.label + '!';
      btn.classList.add('is-ready');
    } else if (b) {
      sub.textContent = b.name + ' is ready — pick an age band!';
      btn.classList.remove('is-ready');
    } else if (band) {
      sub.textContent = 'Pick a buddy first ☝️';
      btn.classList.remove('is-ready');
    } else {
      sub.textContent = 'Pick a buddy and an age band first';
      btn.classList.remove('is-ready');
    }
  }
  function selectBuddy(key, opts) {
    if (!BUDDIES[key]) return;
    state.buddy = key;
    qsa('.buddy[data-buddy]').forEach(function (btn) {
      var on = btn.getAttribute('data-buddy') === key;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var pill = $('pickedPill');
    if (pill) { pill.hidden = false; pill.textContent = 'Buddy: ' + BUDDIES[key].name; }
    updateStart();
    var b = BUDDIES[key];
    if (state.bandKey) setSay($('pickSay'), 'Hi! I am ' + b.name + '! ' + getBand().label + ' is selected — tap Start Coding!');
    else setSay($('pickSay'), 'Hi! I am ' + b.name + '! Now pick an age band below!');
    if (!(opts && opts.silent)) playFx('plop');
  }
  function selectBand(key, opts) {
    var band = bandByKey(key);
    if (!band) return;
    state.bandKey = key;
    qsa('.level-card[data-band]').forEach(function (btn) {
      var on = btn.getAttribute('data-band') === key;
      btn.classList.toggle('is-picked', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    updateStart();
    var b = state.buddy ? BUDDIES[state.buddy] : null;
    setSay($('pickSay'), (b ? b.name + ' says: ' : '') + band.label + '! ' + band.blurb + '. ' + (b ? 'Tap Start Coding!' : 'Now pick a buddy!'));
    if (!(opts && opts.silent)) playFx('tick');
  }
  function onStart() {
    if (!state.buddy && !state.bandKey) {
      playFx('boop'); flash($('buddyGrid')); flash($('bandGrid'));
      setSay($('pickSay'), 'Pick a buddy and an age band first! Tap a friend, then choose a band.');
      return;
    }
    if (!state.buddy) {
      playFx('boop'); flash($('buddyGrid'));
      setSay($('pickSay'), 'Pick a buddy first! Tap a friend below, then tap Start Coding!');
      return;
    }
    if (!state.bandKey) {
      playFx('boop'); flash($('bandGrid'));
      setSay($('pickSay'), 'Pick an age band first! Tap one of the 4 cards.');
      return;
    }
    startBand();
  }
  function startBand() {
    if (state.micActive) stopMic(true);
    cancelSpeech();
    clearTimeout(state.runTimer); clearTimeout(state.solveTimer);
    state.phase = 'maze';
    state.puzzleIndex = 0;
    state.solvedInBand = 0;
    state.solvedFlags = [false, false, false];
    state.bonusCount = 0; state.bumpCount = 0; state.runCount = 0; state.stepCount = 0;
    $('pick').hidden = true;
    $('mazeSec').hidden = false;
    enterPuzzle();
  }
  function backToPick() {
    if (state.micActive) stopMic(true);
    cancelSpeech();
    clearTimeout(state.runTimer); clearTimeout(state.solveTimer);
    state.token += 1;
    state.running = false;
    setRunningUI(false);
    state.phase = 'pick';
    $('mazeSec').hidden = true;
    $('pick').hidden = false;
    setMicNote('', '');
    updateStart();
    setSay($('pickSay'), (state.buddy ? BUDDIES[state.buddy].name + ' is ready! ' : '') + 'Pick a buddy and an age band, then tap Start Coding!');
    window.scrollTo(0, 0);
  }

  /* ============================================================
     STEP 2 · INTERACTIVE GRID MAZE
     ============================================================ */
  function obstacleAt(p, r, c) {
    if (!p || !p.obstacles) return null;
    for (var i = 0; i < p.obstacles.length; i++) {
      if (p.obstacles[i].r === r && p.obstacles[i].c === c) return p.obstacles[i];
    }
    return null;
  }
  function cellAt(r, c) {
    return document.querySelector('#maze .cell[data-r="' + r + '"][data-c="' + c + '"]');
  }
  function pills() { return qsa('#queuePills .q-pill'); }

  function syncHud() {
    var band = getBand();
    if (!band) return;
    var total = band.puzzles.length;
    if ($('puzzlePill')) $('puzzlePill').textContent = 'Puzzle ' + (state.puzzleIndex + 1) + ' of ' + total;
    if ($('bandPill')) $('bandPill').textContent = band.label;
    if ($('solveText')) $('solveText').textContent = state.solvedInBand + ' / ' + total + ' solved';
    var sp = $('solvePill');
    if (sp) sp.classList.toggle('is-complete', state.solvedInBand >= total);
  }

  function renderQueue(animateNew) {
    var wrap = $('queuePills');
    if (!wrap) return;
    wrap.innerHTML = '';
    if (!state.queue.length) {
      var empty = document.createElement('span');
      empty.className = 'queue-empty';
      empty.textContent = 'Tap the arrows to add commands!';
      wrap.appendChild(empty);
      return;
    }
    state.queue.forEach(function (dir, i) {
      var info = DIR_INFO[dir];
      var pill = document.createElement('span');
      pill.className = 'q-pill' + (animateNew && i === state.queue.length - 1 ? ' is-new' : '');
      pill.setAttribute('role', 'listitem');
      pill.setAttribute('data-dir', dir);
      pill.setAttribute('aria-label', info.word + ' arrow');
      pill.textContent = info.glyph;
      wrap.appendChild(pill);
    });
  }
  function clearPillsState() {
    state.activePill = -1;
    pills().forEach(function (el) { el.classList.remove('is-active', 'is-done', 'is-bad', 'is-new'); });
  }
  function markActivePill(i) {
    state.activePill = i;
    pills().forEach(function (el, idx) {
      el.classList.remove('is-bad');
      el.classList.toggle('is-active', idx === i);
      el.classList.toggle('is-done', idx < i);
    });
  }
  function markBadPill(i) {
    state.activePill = i;
    pills().forEach(function (el, idx) {
      el.classList.toggle('is-bad', idx === i);
      el.classList.remove('is-active');
      el.classList.toggle('is-done', idx < i);
    });
  }

  function layoutRobot(animate) {
    var maze = $('maze'), robot = $('robot');
    if (!maze || !robot) return;
    var p = currentPuzzle();
    if (!p) return;
    var w = maze.clientWidth;
    if (!w) return;
    var cs = window.getComputedStyle(maze);
    var pad = parseFloat(cs.paddingLeft) || 6;
    var gap = parseFloat(cs.columnGap) || 6;
    var n = p.size;
    var inner = w - pad * 2;
    var cell = (inner - gap * (n - 1)) / n;
    if (cell <= 0) return;
    robot.style.width = cell + 'px';
    robot.style.height = cell + 'px';
    var x = pad + state.robot.c * (cell + gap);
    var y = pad + state.robot.r * (cell + gap);
    if (!animate) {
      robot.classList.add('no-anim');
      robot.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
      void robot.offsetWidth;
      robot.classList.remove('no-anim');
    } else {
      robot.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)';
    }
  }

  function robotFx(cls, ms) {
    var r = $('robot');
    if (!r) return;
    r.classList.remove('is-step', 'is-bump', 'is-goal');
    void r.offsetWidth;
    r.classList.add(cls);
    clearTimeout(state.robotFxTimer);
    state.robotFxTimer = setTimeout(function () { r.classList.remove(cls); }, ms);
  }
  function setRunningUI(on) {
    var btn = $('runBtn');
    if (btn) {
      btn.classList.toggle('is-running', !!on);
      btn.setAttribute('aria-busy', on ? 'true' : 'false');
    }
  }

  function renderPuzzle() {
    var band = getBand(), p = currentPuzzle();
    if (!band || !p) return;
    var maze = $('maze'), robot = $('robot');
    maze.style.setProperty('--n', p.size);
    maze.setAttribute('aria-label', p.size + ' by ' + p.size + ' robot maze grid');
    qsa('#maze .cell').forEach(function (c) { c.remove(); });
    for (var r = 0; r < p.size; r++) {
      for (var c = 0; c < p.size; c++) {
        var cell = document.createElement('div');
        cell.className = 'cell' + ((r + c) % 2 ? ' alt' : '');
        cell.setAttribute('data-r', r);
        cell.setAttribute('data-c', c);
        var label = '';
        if (p.goal.r === r && p.goal.c === c) {
          cell.classList.add('is-goal');
          cell.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#art-star"/></svg>';
          label = 'Goal Star';
        } else {
          var ob = obstacleAt(p, r, c);
          if (ob) {
            cell.classList.add('is-' + ob.type);
            cell.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#art-' + ob.type + '"/></svg>';
            label = ob.type === 'rock' ? 'Rock obstacle' : 'Cone obstacle';
          } else if (p.bonus && p.bonus.r === r && p.bonus.c === c) {
            cell.classList.add('is-bonus');
            cell.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><use href="#art-' + p.bonus.type + '"/></svg>';
            label = p.bonus.type === 'battery' ? 'Bonus battery' : 'Bonus gem';
          }
        }
        if (p.start.r === r && p.start.c === c) cell.classList.add('is-start');
        cell.setAttribute('aria-label', label || ('Row ' + (r + 1) + ', column ' + (c + 1)));
        maze.insertBefore(cell, robot);
      }
    }
    state.robot = { r: p.start.r, c: p.start.c };
    state.bonusGot = false;
    var b = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var img = $('robotBuddyImg');
    if (img) { img.src = b.img; img.width = b.w; img.height = b.h; img.alt = b.name; }
    renderQueue(false);
    layoutRobot(false);
    try { window.requestAnimationFrame(function () { layoutRobot(false); }); } catch (e) {}
  }

  function enterPuzzle() {
    state.token += 1;
    state.running = false;
    state.queue = [];
    state.activePill = -1;
    setRunningUI(false);
    setMicNote('', '');
    renderPuzzle();
    syncHud();
    var band = getBand();
    setSay($('mazeSay'), band.prompt);
    readAloud(band.prompt);
    window.scrollTo(0, 0);
  }

  function pulseDirBtn(dir) {
    var btn = document.querySelector('.dir-btn[data-dir="' + dir + '"]');
    if (!btn) return;
    btn.classList.add('is-press');
    setTimeout(function () { btn.classList.remove('is-press'); }, 140);
  }

  function addCommand(dir, opts) {
    if (!DIR_INFO[dir]) return false;
    if (state.phase !== 'maze' || state.running) return false;
    if (state.queue.length >= MAX_QUEUE) {
      playFx('boop'); flash($('queueStrip'));
      setSay($('mazeSay'), 'The command queue is full! Tap ▶️ Run! or Clear.');
      return false;
    }
    state.queue.push(dir);
    playDirBeep(dir);
    renderQueue(true);
    if (!(opts && opts.silent)) {
      setSay($('mazeSay'), 'Added ' + DIR_INFO[dir].glyph + ' ' + DIR_INFO[dir].word + '! Tap ▶️ Run! when the robot is ready.');
    }
    return true;
  }
  function undoCommand(silent) {
    if (state.phase !== 'maze' || state.running) return false;
    if (!state.queue.length) { playFx('boop'); return false; }
    var d = state.queue.pop();
    playFx('tick');
    renderQueue(false);
    if (!silent) setSay($('mazeSay'), 'Removed ' + DIR_INFO[d].glyph + ' ' + DIR_INFO[d].word + '!');
    return true;
  }
  function clearQueue(silent) {
    if (state.phase !== 'maze' || state.running) return false;
    if (!state.queue.length) { playFx('boop'); return false; }
    state.queue = [];
    playFx('clear');
    renderQueue(false);
    if (!silent) setSay($('mazeSay'), 'All clear! Tap the arrows to build a new path.');
    return true;
  }

  /* ---------- ▶️ Run! — step-by-step robot animation ---------- */
  function runProgram() {
    if (state.phase !== 'maze' || state.running) return;
    if (!state.queue.length) {
      playFx('boop'); flash($('dpad'));
      setSay($('mazeSay'), 'Add some arrows first! Tap ⬆️ ⬇️ ⬅️ ➡️, then tap ▶️ Run!');
      return;
    }
    state.running = true;
    state.runCount += 1;
    var token = ++state.token;
    var p = currentPuzzle();
    state.robot = { r: p.start.r, c: p.start.c };
    state.bonusGot = false;
    qsa('#maze .cell.is-collected').forEach(function (c) { c.classList.remove('is-collected'); });
    layoutRobot(false);
    setRunningUI(true);
    clearPillsState();
    playFx('tick');
    state.runTimer = setTimeout(function () { executeStep(0, token); }, 250);
  }

  function executeStep(i, token) {
    if (state.token !== token || state.phase !== 'maze') return;
    var p = currentPuzzle();
    if (i >= state.queue.length) { stopShort(token); return; }
    var dir = state.queue[i];
    var nr = state.robot.r + DIR_INFO[dir].dr;
    var nc = state.robot.c + DIR_INFO[dir].dc;
    markActivePill(i);
    if (nr < 0 || nc < 0 || nr >= p.size || nc >= p.size) { fail('wall', i, token); return; }
    var ob = obstacleAt(p, nr, nc);
    if (ob) { fail(ob.type, i, token); return; }
    state.robot = { r: nr, c: nc };
    layoutRobot(true);
    robotFx('is-step', 320);
    playFx('step');
    state.stepCount += 1;
    if (p.bonus && !state.bonusGot && p.bonus.r === nr && p.bonus.c === nc) {
      state.bonusGot = true;
      state.bonusCount += 1;
      var cell = cellAt(nr, nc);
      if (cell) cell.classList.add('is-collected');
      playFx('bonus');
      var bonusText = p.bonus.type === 'battery' ? '⚡ Sparkle bonus! Battery collected!' : '💎 Sparkle bonus! Gem collected!';
      setSay($('mazeSay'), bonusText);
      readAloud(bonusText);
    }
    if (nr === p.goal.r && nc === p.goal.c) { onGoal(token); return; }
    state.runTimer = setTimeout(function () { executeStep(i + 1, token); }, STEP_MS);
  }

  function fail(why, i, token) {
    state.running = false;
    setRunningUI(false);
    state.bumpCount += 1;
    var msg = why === 'rock' ? 'Oops, bumped a rock! Try a different turn!'
      : why === 'cone' ? 'Oops, bumped a cone! Try a different turn!'
      : 'Oops, that is the edge of the map! Try a different turn!';
    playFx('bump');
    robotFx('is-bump', 520);
    markBadPill(i);
    setSay($('mazeSay'), msg);
    readAloud(msg);
    var p = currentPuzzle();
    state.runTimer = setTimeout(function () {
      if (state.token !== token) return;
      state.robot = { r: p.start.r, c: p.start.c };
      layoutRobot(true);
      state.runTimer = setTimeout(function () {
        if (state.token === token) clearPillsState();
      }, 440);
    }, 950);
  }

  function stopShort(token) {
    state.running = false;
    setRunningUI(false);
    state.bumpCount += 1;
    var msg = 'So close! The robot stopped before the Star. Add or change an arrow!';
    playFx('boop');
    robotFx('is-bump', 520);
    clearPillsState();
    setSay($('mazeSay'), msg);
    readAloud(msg);
    var p = currentPuzzle();
    state.runTimer = setTimeout(function () {
      if (state.token !== token) return;
      state.robot = { r: p.start.r, c: p.start.c };
      layoutRobot(true);
    }, 950);
  }

  function onGoal(token) {
    var band = getBand();
    var total = band.puzzles.length;
    var last = state.puzzleIndex >= total - 1;
    /* keep running=true to lock input until the next puzzle appears */
    markActivePill(state.queue.length - 1);
    robotFx('is-goal', 850);
    playFx('goal');
    popConfetti(64);
    setSay($('mazeSay'), 'Goal Reached! ⭐ Great coding!');
    readAloud('Goal reached! Great coding!');
    state.solvedInBand = Math.min(total, state.solvedInBand + 1);
    state.solvedFlags[state.puzzleIndex] = true;
    syncHud();
    clearTimeout(state.solveTimer);
    state.solveTimer = setTimeout(function () {
      if (state.token !== token || state.phase !== 'maze') return;
      if (last) finishBand();
      else { state.puzzleIndex += 1; enterPuzzle(); }
    }, 1750);
  }

  /* ============================================================
     STEP 3 · ROBOT CODER! CELEBRATION MODAL
     ============================================================ */
  function finishBand() {
    state.running = false;
    setRunningUI(false);
    state.phase = 'celebrate';
    syncHud();
    openCelebration();
  }
  function openCelebration() {
    var b = BUDDIES[state.buddy] || BUDDIES.eggmong;
    var band = getBand();
    var total = band.puzzles.length;
    var idx = BANDS.indexOf(band);
    var next = BANDS[(idx + 1) % BANDS.length];
    var img = $('celebBuddyImg');
    img.src = b.img; img.alt = b.name + ' waving'; img.width = b.w; img.height = b.h;
    $('celebBuddyName').textContent = b.name;
    $('celebStarsText').textContent = state.solvedInBand + ' / ' + total + ' puzzles solved!';
    $('celebText').textContent = 'You guided the helper robot to all ' + total + ' Stars in ' + band.label + '!';
    $('celebNext').textContent = idx === BANDS.length - 1
      ? 'Top level cleared! Try Next Level to replay BABY 2–4.'
      : 'Next up: ' + next.label + ' · ' + next.blurb;
    state.celebrateOpen = true;
    $('celebration').hidden = false;
    document.body.classList.add('modal-open');
    popConfetti(70);
    playFx('fanfare');
    readAloud('Hooray! You solved all ' + total + ' puzzles! You are a Robot Coder!');
    setTimeout(function () {
      try { if (!$('celebration').hidden) $('playAgainBtn').focus({ preventScroll: true }); } catch (e) {}
    }, 80);
  }
  function closeCelebration() {
    $('celebration').hidden = true;
    document.body.classList.remove('modal-open');
    state.celebrateOpen = false;
    var layer = $('confettiLayer');
    if (layer) layer.innerHTML = '';
    clearTimeout(state.confettiTimer);
    state.confettiTimer = null;
    cancelSpeech();
  }
  function onPlayAgain() {
    closeCelebration();
    state.phase = 'maze';
    state.puzzleIndex = 0;
    state.solvedInBand = 0;
    state.solvedFlags = [false, false, false];
    enterPuzzle();
  }
  function onNextLevel() {
    closeCelebration();
    var idx = BANDS.indexOf(getBand());
    var next = BANDS[(idx + 1) % BANDS.length];
    selectBand(next.id, { silent: true });
    state.phase = 'maze';
    state.puzzleIndex = 0;
    state.solvedInBand = 0;
    state.solvedFlags = [false, false, false];
    enterPuzzle();
  }

  /* ============================================================
     CONFETTI
     ============================================================ */
  function popConfetti(count) {
    var layer = $('confettiLayer');
    if (!layer || prefersReduced()) return;
    for (var i = 0; i < count; i++) {
      var c = document.createElement('span');
      c.className = 'confetti';
      c.style.left = (Math.random() * 100).toFixed(2) + '%';
      c.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      c.style.width = (6 + Math.random() * 7).toFixed(1) + 'px';
      c.style.height = (10 + Math.random() * 9).toFixed(1) + 'px';
      c.style.borderRadius = Math.random() < 0.4 ? '50%' : '3px';
      c.style.animationDelay = (Math.random() * 0.55).toFixed(2) + 's';
      c.style.animationDuration = (1.9 + Math.random() * 1.3).toFixed(2) + 's';
      layer.appendChild(c);
    }
    clearTimeout(state.confettiTimer);
    state.confettiTimer = setTimeout(function () { layer.innerHTML = ''; }, 4400);
  }

  /* ============================================================
     MUTE
     ============================================================ */
  function onMuteToggle() {
    state.muted = !state.muted;
    var btn = $('muteBtn');
    btn.setAttribute('aria-pressed', state.muted ? 'true' : 'false');
    btn.setAttribute('aria-label', state.muted ? 'Muted. Tap to turn sound on.' : 'Sound on. Tap to mute.');
    btn.classList.toggle('is-muted', state.muted);
    $('muteLabel').textContent = state.muted ? 'Muted' : 'Sound On';
    if (state.muted) {
      cancelSpeech();
      stopMic(true);
      setMicNote('', '');
    } else {
      playFx('tick');
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  var resizeTimer = null;
  function init() {
    qsa('.buddy[data-buddy]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectBuddy(btn.getAttribute('data-buddy')); });
    });
    qsa('.level-card[data-band]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectBand(btn.getAttribute('data-band')); });
    });
    $('startBtn').addEventListener('click', onStart);

    qsa('.dir-btn[data-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = btn.getAttribute('data-dir');
        if (addCommand(dir)) pulseDirBtn(dir);
        else if (state.running) playFx('boop');
      });
    });
    $('clearBtn').addEventListener('click', function () { clearQueue(false); });
    $('undoBtn').addEventListener('click', function () { undoCommand(false); });
    $('runBtn').addEventListener('click', runProgram);
    $('micBtn').addEventListener('click', onMicClick);
    $('muteBtn').addEventListener('click', onMuteToggle);
    $('changeBuddyBtn').addEventListener('click', backToPick);
    $('playAgainBtn').addEventListener('click', onPlayAgain);
    $('nextLevelBtn').addEventListener('click', onNextLevel);

    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (state.phase === 'maze') layoutRobot(false);
      }, 80);
    });

    document.addEventListener('keydown', function (ev) {
      if (!ev || state.phase !== 'maze') return;
      var k = ev.key;
      var map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
      if (map[k]) {
        ev.preventDefault();
        if (addCommand(map[k])) pulseDirBtn(map[k]);
      } else if (k === 'Backspace') {
        var tag = (ev.target && ev.target.tagName) || '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') { ev.preventDefault(); undoCommand(false); }
      } else if (k === 'Escape' || k === 'Esc') {
        if (state.micActive) stopMic(false);
      }
    });

    var params = {};
    try {
      var qs = new URLSearchParams(window.location.search);
      params.buddy = qs.get('buddy');
      params.band = qs.get('band');
    } catch (e) {}
    if (params.buddy && BUDDIES[params.buddy]) selectBuddy(params.buddy, { silent: true });
    if (params.band && bandByKey(params.band)) selectBand(params.band, { silent: true });
    updateStart();
  }

  /* ---------- small QA hook (read-only state snapshot) ---------- */
  function shortestSteps(p) {
    var dirs = ['up', 'down', 'left', 'right'];
    var startKey = p.start.r + ',' + p.start.c;
    var goalKey = p.goal.r + ',' + p.goal.c;
    var queue = [{ r: p.start.r, c: p.start.c, d: 0 }];
    var seen = {};
    seen[startKey] = true;
    while (queue.length) {
      var cur = queue.shift();
      if (cur.r + ',' + cur.c === goalKey) return cur.d;
      for (var i = 0; i < dirs.length; i++) {
        var info = DIR_INFO[dirs[i]];
        var nr = cur.r + info.dr, nc = cur.c + info.dc;
        if (nr < 0 || nc < 0 || nr >= p.size || nc >= p.size) continue;
        var key = nr + ',' + nc;
        if (seen[key] || obstacleAt(p, nr, nc)) continue;
        seen[key] = true;
        queue.push({ r: nr, c: nc, d: cur.d + 1 });
      }
    }
    return -1;
  }

  window.RobotCoding = {
    hasSpeechRecognition: function () { return !!getSpeechRecognition(); },
    getBands: function () {
      return BANDS.map(function (b) {
        return { id: b.id, label: b.label, age: b.age, size: b.size, blurb: b.blurb, prompt: b.prompt, puzzles: b.puzzles.length };
      });
    },
    getState: function () {
      var band = getBand();
      var p = currentPuzzle();
      return {
        phase: state.phase,
        buddy: state.buddy,
        band: state.bandKey,
        puzzleIndex: state.puzzleIndex,
        puzzleTotal: band ? band.puzzles.length : 0,
        queue: state.queue.slice(),
        robot: { r: state.robot.r, c: state.robot.c },
        running: state.running,
        solvedInBand: state.solvedInBand,
        solvedFlags: state.solvedFlags.slice(),
        bonusGot: state.bonusGot,
        bonusCount: state.bonusCount,
        bumpCount: state.bumpCount,
        runCount: state.runCount,
        stepCount: state.stepCount,
        muted: state.muted,
        micActive: state.micActive,
        lastFx: state.lastFx,
        fxCount: state.fxCount,
        celebrationOpen: state.celebrateOpen,
        currentPuzzle: p ? {
          id: p.id,
          size: p.size,
          start: { r: p.start.r, c: p.start.c },
          goal: { r: p.goal.r, c: p.goal.c },
          obstacles: p.obstacles.map(function (o) { return { r: o.r, c: o.c, type: o.type }; }),
          bonus: p.bonus ? { r: p.bonus.r, c: p.bonus.c, type: p.bonus.type } : null,
          solution: p.solution.slice(),
          minSteps: shortestSteps(p)
        } : null
      };
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
