/* ============================================================
   EGGMONG MUSIC & RHYTHM WORLD 1–4 — shared core (music-core.js)
   - One Web Audio engine: unlock on first gesture, master volume,
     mute, and a small input→schedule latency meter (QA + Parents Corner)
   - All sounds are synthesized live in the browser (no audio files,
     no network, no microphone, no recording, no generative AI)
   - Local-only settings / badges / last-position (3 localStorage keys)
   - Shared small helpers: screens, confetti, TTS (speechSynthesis), SVG icons
   ============================================================ */
(function (global) {
  'use strict';

  var NS = 'eggmong_music_1_4_v1_';
  var KEY = {
    settings: NS + 'settings',
    badges: NS + 'badges',
    last: NS + 'last'
  };
  var BANNER_TEXT = 'INTERNAL TEST ONLY · Script/Rule-based Music Game Prototype (NOT Generative AI) · No ads or data uploaded';

  /* ---------------- tiny storage ---------------- */
  function readJson(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return (v && typeof v === 'object') ? v : fallback;
    } catch (e) { return fallback; }
  }
  function writeJson(key, value) {
    try { global.localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  var settings = readJson(KEY.settings, { muted: false, volume: 0.7 });
  if (typeof settings.volume !== 'number' || isNaN(settings.volume)) settings.volume = 0.7;
  settings.volume = Math.max(0, Math.min(1, settings.volume));
  settings.muted = !!settings.muted;

  /* ---------------- music theory data ---------------- */
  var A4 = 440;
  function freq(midi) { return A4 * Math.pow(2, (midi - 69) / 12); }

  var SOLFEGE = ['do', 'di', 're', 'ri', 'mi', 'fa', 'fi', 'sol', 'si', 'la', 'li', 'ti'];
  var LETTERS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  // rainbow colours for the 8 diatonic (white) keys C4–C5; sharps are soft grey
  var WHITE_COLORS = {
    60: '#FF6B6B', 62: '#FF9F43', 64: '#F4C430', 65: '#52C41A',
    67: '#3B82F6', 69: '#7C5CFC', 71: '#B05CF0', 72: '#FF7AC6'
  };
  var SHARP_COLOR = '#94A3B8';

  function noteInfo(midi) {
    var octave = Math.floor(midi / 12) - 1;
    var pc = midi % 12;
    var isSharp = LETTERS[pc].length > 1;
    var letter = LETTERS[pc];
    var sol = SOLFEGE[pc] || '';
    if (midi === 72) { sol = "do'"; }
    return {
      midi: midi,
      letter: letter,
      octave: octave,
      name: letter + octave,
      solfege: sol,
      isSharp: isSharp,
      color: isSharp ? SHARP_COLOR : (WHITE_COLORS[midi] || '#94A3B8'),
      hz: Math.round(freq(midi) * 100) / 100
    };
  }
  // C4–C5 (13 chromatic notes)
  var NOTES = [];
  for (var m = 60; m <= 72; m++) NOTES.push(noteInfo(m));
  var NOTE_BY_NAME = {};
  NOTES.forEach(function (n) { NOTE_BY_NAME[n.name] = n; });

  var AGE_BANDS = [
    { id: 'baby', label: 'BABY', ages: '2–3', icon: '🧸' },
    { id: 'kids', label: 'KIDS', ages: '4–5', icon: '🐣' },
    { id: 'junior', label: 'JUNIOR', ages: '6–7', icon: '🦊' },
    { id: 'explorer', label: 'EXPLORER', ages: '8–11', icon: '🚀' }
  ];

  /* ---------------- Web Audio engine ---------------- */
  var AC = global.AudioContext || global.webkitAudioContext;
  var ctx = null, master = null, comp = null, noiseBuf = null;
  var perfNow = (global.performance && global.performance.now) ? function () { return global.performance.now(); } : function () { return Date.now(); };

  var audio = {
    supported: !!AC,
    unlocked: false,
    unlockCount: 0,
    unlockAt: null,
    ctxState: AC ? 'uninitialized' : 'unsupported',
    scheduledCount: 0,
    lastInputAt: null,
    lastLatencyMs: null,
    latencies: []
  };

  function ensureCtx() {
    if (!AC) return null;
    if (ctx) return ctx;
    try {
      ctx = new AC({ latencyHint: 'interactive' });
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 20; comp.ratio.value = 10;
      comp.attack.value = 0.003; comp.release.value = 0.2;
      master = ctx.createGain();
      master.gain.value = targetGain();
      master.connect(comp); comp.connect(ctx.destination);
      // 1 second of white noise for drums / breath / mallets
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      audio.ctxState = ctx.state;
      ctx.addEventListener('statechange', function () {
        audio.ctxState = ctx.state;
        if (ctx.state === 'running' && !audio.unlocked) {
          audio.unlocked = true;
          audio.unlockCount++;
          audio.unlockAt = perfNow();
        }
        notify();
      });
      if (ctx.state === 'running' && !audio.unlocked) {
        audio.unlocked = true; audio.unlockCount++; audio.unlockAt = perfNow();
      }
    } catch (e) { ctx = null; audio.ctxState = 'error'; }
    return ctx;
  }

  function targetGain() { return settings.muted ? 0 : settings.volume * 0.62; }
  function applyGain() {
    if (master && ctx) {
      try { master.gain.setTargetAtTime(targetGain(), ctx.currentTime, 0.015); }
      catch (e) { master.gain.value = targetGain(); }
    }
  }

  function notify() {
    try { global.dispatchEvent(new CustomEvent('eg-audio-change')); } catch (e) {}
  }

  function unlock() {
    var c = ensureCtx();
    if (!c) return false;
    if (c.state === 'suspended') {
      try { c.resume(); } catch (e) {}
    }
    if (c.state === 'running' && !audio.unlocked) {
      audio.unlocked = true; audio.unlockCount++; audio.unlockAt = perfNow();
    }
    notify();
    // resume() is asynchronous on most browsers — re-check shortly after
    setTimeout(function () { if (ctx) { audio.ctxState = ctx.state; notify(); } }, 150);
    return c.state === 'running';
  }

  // Called from the global pointerdown/keydown capture listener
  function markInput() { audio.lastInputAt = perfNow(); }
  // Called right after a sound was scheduled in response to the last input
  function recordOutput() {
    if (audio.lastInputAt == null) return;
    var dt = perfNow() - audio.lastInputAt;
    if (dt >= 0 && dt < 400) {
      audio.lastLatencyMs = Math.round(dt * 100) / 100;
      audio.latencies.push(audio.lastLatencyMs);
      if (audio.latencies.length > 30) audio.latencies.shift();
      audio.scheduledCount++;
    }
  }

  function metrics() {
    var l = audio.latencies;
    var avg = null, max = null;
    if (l.length) {
      var s = 0; max = 0;
      for (var i = 0; i < l.length; i++) { s += l[i]; if (l[i] > max) max = l[i]; }
      avg = Math.round((s / l.length) * 100) / 100;
    }
    return {
      supported: audio.supported,
      ctxState: ctx ? ctx.state : audio.ctxState,
      unlocked: audio.unlocked,
      unlockCount: audio.unlockCount,
      sampleRate: ctx ? ctx.sampleRate : null,
      baseLatencyMs: ctx ? Math.round(ctx.baseLatency * 10000) / 10 : null,
      outputLatencyMs: (ctx && ctx.outputLatency != null) ? Math.round(ctx.outputLatency * 10000) / 10 : null,
      inputSamples: l.length,
      lastInputToScheduleMs: audio.lastLatencyMs,
      avgInputToScheduleMs: avg,
      maxInputToScheduleMs: max,
      scheduledCount: audio.scheduledCount,
      audible: !settings.muted && settings.volume > 0
    };
  }

  function now() { return ctx ? ctx.currentTime : 0; }
  function isRunning() { return !!ctx && ctx.state === 'running'; }

  /* ---------------- synthesis primitives ---------------- */
  // o: { f, f1, type, t, dur, peak, attack, curve }
  function tone(o) {
    if (!ctx) return;
    var when = (o.t == null) ? ctx.currentTime : o.t;
    var dur = o.dur || 0.15;
    var peak = Math.max(o.peak == null ? 0.15 : o.peak, 0.0002);
    var attack = o.attack == null ? 0.008 : o.attack;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(o.f, 1), when);
    if (o.f1 && o.f1 !== o.f) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(o.f1, 1), when + dur * (o.glide || 0.9));
    }
    if (o.detune) osc.detune.setValueAtTime(o.detune, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(peak, when + attack);
    if (o.hold) g.gain.setValueAtTime(peak, when + attack + o.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(master);
    osc.start(when); osc.stop(when + dur + 0.04);
  }

  // o: { t, dur, peak, type:'highpass'|'bandpass'|'lowpass', freq, q, attack, rate }
  function noise(o) {
    if (!ctx || !noiseBuf) return;
    var when = (o.t == null) ? ctx.currentTime : o.t;
    var dur = o.dur || 0.08;
    var peak = Math.max(o.peak == null ? 0.15 : o.peak, 0.0002);
    var attack = o.attack == null ? 0.002 : o.attack;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    if (o.rate) src.playbackRate.setValueAtTime(o.rate, when);
    var flt = ctx.createBiquadFilter();
    flt.type = o.type || 'highpass';
    flt.frequency.setValueAtTime(o.freq || 4000, when);
    flt.Q.setValueAtTime(o.q == null ? 0.8 : o.q, when);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(peak, when + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(when, Math.random() * 0.5); src.stop(when + dur + 0.04);
  }

  /* ---------------- drums (6 pads + metronome) ---------------- */
  var DRUM_IDS = ['kick', 'snare', 'hihat', 'clap', 'tom', 'tamb'];
  var DRUMS = {
    kick: function (t, g) {
      t = t == null ? ctx.currentTime : t; g = g == null ? 1 : g;
      tone({ t: t, f: 150, f1: 46, type: 'sine', dur: 0.34, peak: 0.95 * g, attack: 0.003 });
      tone({ t: t, f: 90, f1: 42, type: 'triangle', dur: 0.2, peak: 0.4 * g, attack: 0.002 });
      noise({ t: t, dur: 0.018, peak: 0.22 * g, type: 'lowpass', freq: 1400 });
    },
    snare: function (t, g) {
      t = t == null ? ctx.currentTime : t; g = g == null ? 1 : g;
      noise({ t: t, dur: 0.2, peak: 0.5 * g, type: 'bandpass', freq: 1900, q: 0.7 });
      noise({ t: t, dur: 0.07, peak: 0.3 * g, type: 'highpass', freq: 4200 });
      tone({ t: t, f: 185, f1: 150, type: 'triangle', dur: 0.11, peak: 0.4 * g, attack: 0.002 });
    },
    hihat: function (t, g) {
      t = t == null ? ctx.currentTime : t; g = g == null ? 1 : g;
      noise({ t: t, dur: 0.055, peak: 0.32 * g, type: 'highpass', freq: 7600 });
      noise({ t: t, dur: 0.02, peak: 0.16 * g, type: 'bandpass', freq: 9800, q: 2 });
    },
    clap: function (t, g) {
      t = t == null ? ctx.currentTime : t; g = g == null ? 1 : g;
      for (var i = 0; i < 3; i++) {
        noise({ t: t + i * 0.011, dur: 0.03, peak: 0.34 * g, type: 'bandpass', freq: 1350, q: 1.1 });
      }
      noise({ t: t + 0.034, dur: 0.17, peak: 0.36 * g, type: 'bandpass', freq: 1500, q: 0.9 });
    },
    tom: function (t, g) {
      t = t == null ? ctx.currentTime : t; g = g == null ? 1 : g;
      tone({ t: t, f: 230, f1: 110, type: 'sine', dur: 0.32, peak: 0.8 * g, attack: 0.004 });
      tone({ t: t, f: 340, f1: 190, type: 'triangle', dur: 0.12, peak: 0.18 * g, attack: 0.003 });
    },
    tamb: function (t, g) {
      t = t == null ? ctx.currentTime : t; g = g == null ? 1 : g;
      noise({ t: t, dur: 0.16, peak: 0.34 * g, type: 'highpass', freq: 5800 });
      noise({ t: t + 0.028, dur: 0.1, peak: 0.18 * g, type: 'highpass', freq: 7200 });
      tone({ t: t, f: 5200, type: 'sine', dur: 0.12, peak: 0.05 * g, attack: 0.002 });
      tone({ t: t, f: 6800, type: 'sine', dur: 0.1, peak: 0.04 * g, attack: 0.002 });
    }
  };
  function drum(id, t, g) {
    if (!ctx) return;
    var fn = DRUMS[id]; if (!fn) return;
    try { fn(t == null ? ctx.currentTime : t, g == null ? 1 : g); } catch (e) {}
  }

  /* ---------------- melodic instruments ---------------- */
  var ksCache = {};
  function ksBuffer(midi) {
    if (ksCache[midi]) return ksCache[midi];
    var sr = ctx.sampleRate, f = freq(midi), dur = 1.5;
    var N = Math.max(2, Math.round(sr / f));
    var len = Math.floor(sr * dur);
    var buf = ctx.createBuffer(1, len, sr);
    var d = buf.getChannelData(0);
    var ring = new Float32Array(N);
    for (var i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1;
    var idx = 0, prev = 0;
    for (var n = 0; n < len; n++) {
      var cur = ring[idx];
      var nxt = 0.5 * (cur + prev) * 0.9965;
      prev = cur; ring[idx] = nxt; idx = (idx + 1) % N;
      d[n] = cur * 0.6;
    }
    ksCache[midi] = buf;
    return buf;
  }

  var INST = {
    piano: function (midi, t, g) {
      var f = freq(midi); g = g == null ? 1 : g;
      var parts = [[1, 1, 1.35], [2, 0.42, 0.9], [3, 0.2, 0.55], [4, 0.1, 0.4], [5, 0.05, 0.3]];
      for (var i = 0; i < parts.length; i++) {
        tone({ t: t, f: f * parts[i][0], type: i === 0 ? 'triangle' : 'sine', dur: parts[i][2], peak: 0.3 * parts[i][1] * g, attack: 0.006 });
      }
      noise({ t: t, dur: 0.016, peak: 0.05 * g, type: 'highpass', freq: 2600 });
    },
    guitar: function (midi, t, g) {
      if (!ctx) return;
      g = g == null ? 1 : g;
      var src = ctx.createBufferSource();
      src.buffer = ksBuffer(midi);
      var gg = ctx.createGain();
      gg.gain.setValueAtTime(0.0001, t);
      gg.gain.exponentialRampToValueAtTime(0.42 * g, t + 0.004);
      gg.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
      var flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 3200;
      src.connect(flt); flt.connect(gg); gg.connect(master);
      src.start(t); src.stop(t + 1.4);
    },
    xylophone: function (midi, t, g) {
      var f = freq(midi); g = g == null ? 1 : g;
      tone({ t: t, f: f, type: 'sine', dur: 0.4, peak: 0.32 * g, attack: 0.002 });
      tone({ t: t, f: f * 3, type: 'sine', dur: 0.14, peak: 0.1 * g, attack: 0.002 });
      tone({ t: t, f: f * 6.3, type: 'sine', dur: 0.06, peak: 0.05 * g, attack: 0.002 });
      noise({ t: t, dur: 0.012, peak: 0.09 * g, type: 'highpass', freq: 3600 });
    },
    bell: function (midi, t, g) {
      var f = freq(midi); g = g == null ? 1 : g;
      var parts = [[1, 1, 2.2], [2.0, 0.5, 1.5], [2.76, 0.32, 1.0], [3.0, 0.25, 0.8], [5.4, 0.14, 0.45]];
      for (var i = 0; i < parts.length; i++) {
        tone({ t: t, f: f * parts[i][0], type: 'sine', dur: parts[i][2], peak: 0.2 * parts[i][1] * g, attack: 0.003 });
      }
    },
    triangle: function (midi, t, g) {
      var f = freq(midi); g = g == null ? 1 : g;
      var parts = [[1, 1, 2.4], [2.71, 0.5, 1.6], [5.15, 0.28, 0.9], [8.2, 0.12, 0.5]];
      for (var i = 0; i < parts.length; i++) {
        tone({ t: t, f: f * parts[i][0], type: 'sine', dur: parts[i][2], peak: 0.13 * parts[i][1] * g, attack: 0.002, detune: 4 });
        tone({ t: t, f: f * parts[i][0], type: 'sine', dur: parts[i][2], peak: 0.09 * parts[i][1] * g, attack: 0.002, detune: -5 });
      }
      noise({ t: t, dur: 0.02, peak: 0.06 * g, type: 'highpass', freq: 6000 });
    },
    flute: function (midi, t, g) {
      var f = freq(midi); g = g == null ? 1 : g;
      tone({ t: t, f: f, type: 'sine', dur: 0.95, peak: 0.3 * g, attack: 0.06, hold: 0.35 });
      tone({ t: t, f: f * 2, type: 'sine', dur: 0.95, peak: 0.09 * g, attack: 0.07, hold: 0.3 });
      tone({ t: t, f: f * 3, type: 'sine', dur: 0.7, peak: 0.035 * g, attack: 0.08 });
      noise({ t: t, dur: 0.5, peak: 0.03 * g, type: 'bandpass', freq: f * 2, q: 2.2, attack: 0.05 });
    },
    drum: function (midi, t, g) {
      g = g == null ? 1 : g;
      DRUMS.kick(t, 0.75 * g);
    },
    tambourine: function (midi, t, g) {
      DRUMS.tamb(t, g == null ? 1 : g);
    }
  };

  var INSTRUMENTS = [
    { id: 'piano', name: 'Piano', icon: 'piano', family: 'Keyboard · struck strings', how: 'You press black and white keys.', look: 'I have lots of keys in a long row.', emoji: '🎹' },
    { id: 'drum', name: 'Drum', icon: 'drum', family: 'Percussion · hit', how: 'You hit my skin with sticks or hands.', look: 'I am round and I go BOOM-BOOM.', emoji: '🥁' },
    { id: 'xylophone', name: 'Xylophone', icon: 'xylophone', family: 'Percussion · struck bars', how: 'You tap my rainbow bars with little mallets.', look: 'My bars go from long to short like stairs.', emoji: '🌈' },
    { id: 'bell', name: 'Bell', icon: 'bell', family: 'Metal · struck', how: 'You ring me and I go ding-dong.', look: 'I am shiny and I have a little clapper.', emoji: '🔔' },
    { id: 'triangle', name: 'Triangle', icon: 'triangle', family: 'Metal · struck', how: 'You tap my side with a metal beater.', look: 'I am a metal triangle that rings for a long time.', emoji: '📐' },
    { id: 'guitar', name: 'Guitar', icon: 'guitar', family: 'Strings · plucked', how: 'You pluck my strings with your fingers.', look: 'I have a long neck and six strings.', emoji: '🎸' },
    { id: 'flute', name: 'Flute', icon: 'flute', family: 'Woodwind · blown', how: 'You blow air across my hole.', look: 'I am a long silver tube with round holes.', emoji: '🪈' },
    { id: 'tambourine', name: 'Tambourine', icon: 'tambourine', family: 'Percussion · shaken', how: 'You shake me and my little metal jingles ring.', look: 'I am a ring with lots of small shiny discs.', emoji: '🪇' }
  ];
  var INST_BY_ID = {};
  INSTRUMENTS.forEach(function (i) { INST_BY_ID[i.id] = i; });

  function playNote(instId, midi, t, g) {
    if (!ctx) return;
    var fn = INST[instId] || INST.piano;
    try { fn(midi, t == null ? ctx.currentTime : t, g == null ? 1 : g); } catch (e) {}
  }

  // The same 4-note motif (C4 E4 G4 C5) is played on every instrument so the
  // listener compares TIMBRE, not melody.
  var MOTIF = [60, 64, 67, 72];
  function motifTimes(t) {
    var step = 0.34;
    return MOTIF.map(function (m, i) { return { midi: m, t: t + i * step }; });
  }
  function playMotif(instId, t) {
    if (!ctx) return [];
    var when = t == null ? ctx.currentTime + 0.02 : t;
    var out = [];
    if (instId === 'drum') {
      // same rhythm, drum kit timbre: kick · snare · kick · tom
      var seq = ['kick', 'snare', 'kick', 'tom'];
      for (var i = 0; i < seq.length; i++) {
        DRUMS[seq[i]](when + i * 0.34, 0.9);
        out.push({ midi: MOTIF[i], t: when + i * 0.34 });
      }
      return out;
    }
    if (instId === 'tambourine') {
      for (var j = 0; j < 4; j++) DRUMS.tamb(when + j * 0.34, j === 3 ? 1.1 : 0.85);
      return motifTimes(when);
    }
    var mt = motifTimes(when);
    for (var k = 0; k < mt.length; k++) playNote(instId, mt[k].midi, mt[k].t, 0.95);
    return mt;
  }

  /* ---------------- misc UI sounds (not musical games) ---------------- */
  var UI_SOUNDS = {
    click: function () { tone({ f: 640, f1: 760, dur: 0.06, type: 'sine', peak: 0.08 }); },
    pop: function () { tone({ f: 700, f1: 980, dur: 0.09, type: 'sine', peak: 0.1 }); },
    retry: function () { tone({ f: 320, f1: 270, dur: 0.16, type: 'sine', peak: 0.07 }); },
    oops: function () { tone({ f: 262, f1: 220, dur: 0.2, type: 'sine', peak: 0.09 }); },
    correct: function () {
      var t0 = ctx.currentTime + 0.002;
      [523.25, 659.25, 783.99].forEach(function (f, i) { tone({ f: f, dur: 0.19, type: 'sine', peak: 0.14, t: t0 + i * 0.075 }); });
      tone({ f: 1046.5, dur: 0.22, type: 'triangle', peak: 0.07, t: t0 + 0.23 });
    },
    chime: function () {
      tone({ f: 783.99, dur: 0.25, type: 'sine', peak: 0.14 });
      tone({ f: 1046.5, dur: 0.3, type: 'sine', peak: 0.12, detune: 3 });
      tone({ f: 1318.5, dur: 0.22, type: 'sine', peak: 0.07 });
    },
    star: function () { tone({ f: 1318.5, dur: 0.1, type: 'sine', peak: 0.1 }); },
    badge: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      for (var i = 0; i < notes.length; i++) tone({ f: notes[i], dur: 0.22, type: 'triangle', peak: 0.14, t: (ctx ? ctx.currentTime : 0) + i * 0.1 });
    }
  };
  function sfx(name) {
    if (!ctx) return;
    var fn = UI_SOUNDS[name] || UI_SOUNDS.click;
    try { fn(); } catch (e) {}
  }

  /* ---------------- speech (TTS only — no microphone) ---------------- */
  var speech = { count: 0, last: '' };
  function say(text) {
    speech.count++; speech.last = String(text || '');
    if (settings.muted) return;
    try {
      if (!global.speechSynthesis || !global.SpeechSynthesisUtterance) return;
      var u = new global.SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US'; u.rate = 0.95; u.pitch = 1.15;
      global.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* ---------------- storage helpers ---------------- */
  function getBadges() { return readJson(KEY.badges, {}); }
  function getBadge(gameId) {
    var b = getBadges()[gameId];
    return b && b.earned ? b : null;
  }
  function earnBadge(gameId, extra) {
    var all = getBadges();
    var cur = all[gameId] || { earned: false, plays: 0 };
    cur.earned = true;
    cur.plays = (cur.plays || 0) + 1;
    cur.at = new Date().toISOString().slice(0, 10);
    if (extra) cur.extra = extra;
    all[gameId] = cur;
    writeJson(KEY.badges, all);
    return cur;
  }
  function getLast(gameId) { return readJson(KEY.last, {})[gameId] || {}; }
  function setLast(gameId, patch) {
    var l = readJson(KEY.last, {});
    var cur = l[gameId] || {};
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) cur[k] = patch[k];
    l[gameId] = cur;
    writeJson(KEY.last, l);
  }

  /* ---------------- settings ---------------- */
  function setVolume(v) {
    settings.volume = Math.max(0, Math.min(1, v));
    if (settings.volume > 0 && settings.muted) settings.muted = false;
    writeJson(KEY.settings, settings);
    applyGain(); notify();
  }
  function setMuted(m) {
    settings.muted = !!m;
    writeJson(KEY.settings, settings);
    applyGain(); notify();
  }
  function toggleMute() { setMuted(!settings.muted); }

  /* ---------------- parents corner: live audio status panel ---------------- */
  function fillAudioPanels() {
    var m = metrics();
    var map = {
      ctxState: m.ctxState,
      unlocked: m.unlocked ? 'yes' : 'no',
      unlockCount: String(m.unlockCount),
      sampleRate: m.sampleRate == null ? '—' : m.sampleRate + ' Hz',
      baseLatencyMs: m.baseLatencyMs == null ? '—' : String(m.baseLatencyMs),
      outputLatencyMs: m.outputLatencyMs == null ? '—' : String(m.outputLatencyMs),
      avgInputToScheduleMs: m.avgInputToScheduleMs == null ? '—' : String(m.avgInputToScheduleMs),
      maxInputToScheduleMs: m.maxInputToScheduleMs == null ? '—' : String(m.maxInputToScheduleMs),
      inputSamples: String(m.inputSamples),
      scheduledCount: String(m.scheduledCount)
    };
    var nodes = document.querySelectorAll('.pc-audio [data-m]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-m');
      if (Object.prototype.hasOwnProperty.call(map, k)) nodes[i].textContent = map[k];
    }
  }

  /* ---------------- shared chrome (topbar + unlock banner) ---------------- */
  function initChrome() {
    var muteBtn = document.getElementById('muteBtn');
    var slider = document.getElementById('volumeSlider');
    var pct = document.getElementById('volPct');
    var banner = document.getElementById('unlockBanner');
    var chip = document.getElementById('soundChip');

    function refresh() {
      if (muteBtn) {
        muteBtn.textContent = settings.muted ? '🔇' : '🔊';
        muteBtn.setAttribute('aria-pressed', settings.muted ? 'true' : 'false');
        muteBtn.setAttribute('aria-label', settings.muted ? 'Sound is muted. Tap to turn sound on.' : 'Sound is on. Tap to mute.');
        muteBtn.classList.toggle('is-muted', settings.muted);
      }
      if (slider && document.activeElement !== slider) slider.value = Math.round(settings.volume * 100);
      if (pct) pct.textContent = Math.round(settings.volume * 100) + '%';
      if (banner) banner.hidden = isRunning();
      if (chip) {
        var small = (global.innerWidth || 1024) <= 520;
        chip.textContent = isRunning() ? (small ? '🔊' : '🔊 Sound on') : (small ? '🔈' : '🔈 Tap for sound');
        chip.setAttribute('aria-label', isRunning() ? 'Sound is on' : 'Tap to turn on sound');
        chip.classList.toggle('is-on', isRunning());
        chip.setAttribute('aria-pressed', isRunning() ? 'true' : 'false');
      }
      fillAudioPanels();
    }

    if (muteBtn) muteBtn.addEventListener('click', function () { toggleMute(); sfx('click'); });
    if (slider) slider.addEventListener('input', function () { setVolume(Number(slider.value) / 100); if (pct) pct.textContent = slider.value + '%'; });
    if (banner) banner.addEventListener('click', function () { unlock(); });
    if (chip) chip.addEventListener('click', function () { unlock(); refresh(); });

    // First gesture anywhere unlocks audio (iOS/Android/Chrome autoplay policy)
    document.addEventListener('pointerdown', function (e) {
      markInput();
      if (!isRunning()) unlock();
    }, true);
    document.addEventListener('keydown', function () {
      markInput();
      if (!isRunning()) unlock();
    }, true);

    global.addEventListener('eg-audio-change', refresh);
    global.addEventListener('resize', refresh);
    refresh();
    (function tick() { setTimeout(function () { fillAudioPanels(); tick(); }, 1000); })();
    return { refresh: refresh };
  }

  /* ---------------- screens / confetti / tiny dom ---------------- */
  function showScreen(id) {
    var list = document.querySelectorAll('.screen');
    for (var i = 0; i < list.length; i++) list[i].hidden = (list[i].id !== id);
    try { global.scrollTo(0, 0); } catch (e) {}
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function confetti(host, n) {
    if (!host) return 0;
    n = n || 36;
    var colors = ['#FF6B6B', '#FF9F43', '#F4C430', '#52C41A', '#3B82F6', '#7C5CFC', '#FF7AC6', '#22D3EE'];
    for (var i = 0; i < n; i++) {
      var s = document.createElement('span');
      s.className = 'confetti-piece';
      s.setAttribute('aria-hidden', 'true');
      s.style.left = (Math.random() * 100).toFixed(1) + '%';
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--dx', (Math.random() * 140 - 70).toFixed(0) + 'px');
      s.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      s.style.animationDelay = (Math.random() * 0.18).toFixed(2) + 's';
      s.style.width = (7 + Math.random() * 9).toFixed(0) + 'px';
      s.style.height = (9 + Math.random() * 10).toFixed(0) + 'px';
      host.appendChild(s);
      (function (node) { setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 2000); })(s);
    }
    return n;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  /* ---------------- SVG instrument icons ---------------- */
  var ICON_SVG = {
    piano: '<rect x="5" y="13" width="54" height="38" rx="7" fill="#8B5E3C"/><rect x="9" y="17" width="46" height="30" rx="3" fill="#FFF8E7"/><g stroke="#8B5E3C" stroke-width="1.4"><line x1="15.6" y1="17" x2="15.6" y2="47"/><line x1="22.1" y1="17" x2="22.1" y2="47"/><line x1="28.7" y1="17" x2="28.7" y2="47"/><line x1="35.3" y1="17" x2="35.3" y2="47"/><line x1="41.9" y1="17" x2="41.9" y2="47"/><line x1="48.4" y1="17" x2="48.4" y2="47"/></g><g fill="#1E293B"><rect x="13.8" y="17" width="3.8" height="17" rx="1"/><rect x="20.3" y="17" width="3.8" height="17" rx="1"/><rect x="33.4" y="17" width="3.8" height="17" rx="1"/><rect x="40" y="17" width="3.8" height="17" rx="1"/><rect x="46.5" y="17" width="3.8" height="17" rx="1"/></g>',
    drum: '<ellipse cx="32" cy="21" rx="22" ry="8" fill="#FFF3C4" stroke="#7C2D12" stroke-width="3"/><path d="M10 21 V41 C10 48 19 52 32 52 C45 52 54 48 54 41 V21" fill="#EF4444" stroke="#7C2D12" stroke-width="3"/><ellipse cx="32" cy="21" rx="22" ry="8" fill="none" stroke="#7C2D12" stroke-width="3"/><path d="M20 46 L36 30 M44 46 L28 30" stroke="#FDE68A" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="48" r="2.6" fill="#FDE68A"/><circle cx="46" cy="48" r="2.6" fill="#FDE68A"/>',
    xylophone: '<rect x="8" y="40" width="48" height="6" rx="3" fill="#92400E"/><rect x="8" y="22" width="11" height="20" rx="3" fill="#EF4444"/><rect x="19" y="24" width="11" height="18" rx="3" fill="#F59E0B"/><rect x="30" y="26" width="11" height="16" rx="3" fill="#FACC15"/><rect x="41" y="28" width="11" height="14" rx="3" fill="#22C55E"/><rect x="52" y="30" width="6" height="12" rx="3" fill="#3B82F6"/><circle cx="16" cy="16" r="5" fill="#FDE68A" stroke="#92400E" stroke-width="2"/><line x1="16" y1="16" x2="33" y2="24" stroke="#92400E" stroke-width="3" stroke-linecap="round"/>',
    bell: '<path d="M32 8 C31 8 29 10 29 13 C21 16 16 24 16 35 L12 46 L52 46 L48 35 C48 24 43 16 35 13 C35 10 33 8 32 8Z" fill="#FBBF24" stroke="#B45309" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="51" r="4.5" fill="#B45309"/><path d="M22 26 C24 21 27 19 30 18" fill="none" stroke="#FFF7D6" stroke-width="3" stroke-linecap="round"/>',
    triangle: '<polygon points="32,9 13,49 51,49" fill="none" stroke="#94A3B8" stroke-width="5" stroke-linejoin="round"/><line x1="41" y1="12" x2="52" y2="28" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/><polygon points="32,9 13,49 51,49" fill="none" stroke="#E2E8F0" stroke-width="1.4" stroke-linejoin="round"/>',
    guitar: '<g transform="rotate(38 32 32)"><rect x="28" y="2" width="8" height="30" rx="3" fill="#78350F"/><rect x="26" y="0" width="12" height="7" rx="2.5" fill="#451A03"/><ellipse cx="32" cy="40" rx="17" ry="14" fill="#F59E0B" stroke="#B45309" stroke-width="3"/><ellipse cx="32" cy="27" rx="10" ry="8" fill="#F59E0B" stroke="#B45309" stroke-width="3"/><circle cx="32" cy="36" r="5" fill="#78350F"/><line x1="29" y1="10" x2="29" y2="46" stroke="#FFF7D6" stroke-width="1"/><line x1="32" y1="10" x2="32" y2="46" stroke="#FFF7D6" stroke-width="1"/><line x1="35" y1="10" x2="35" y2="46" stroke="#FFF7D6" stroke-width="1"/><rect x="22" y="46" width="10" height="4" rx="2" fill="#451A03"/></g>',
    flute: '<rect x="5" y="26" width="54" height="11" rx="5.5" fill="#E2E8F0" stroke="#64748B" stroke-width="3"/><rect x="5" y="26" width="12" height="11" rx="5" fill="#94A3B8" stroke="#64748B" stroke-width="2"/><circle cx="25" cy="31.5" r="2.6" fill="#475569"/><circle cx="33" cy="31.5" r="2.6" fill="#475569"/><circle cx="41" cy="31.5" r="2.6" fill="#475569"/><circle cx="49" cy="31.5" r="2.6" fill="#475569"/><path d="M20 20 C24 16 28 16 31 19" fill="none" stroke="#93C5FD" stroke-width="3" stroke-linecap="round"/>',
    tambourine: '<circle cx="32" cy="32" r="22" fill="#FDE68A" stroke="#B45309" stroke-width="4"/><circle cx="32" cy="32" r="9" fill="#FFF7E6" stroke="#B45309" stroke-width="3"/><g fill="#F59E0B" stroke="#B45309" stroke-width="1.6"><circle cx="32" cy="17" r="3.6"/><circle cx="44" cy="24" r="3.6"/><circle cx="46" cy="38" r="3.6"/><circle cx="36" cy="46" r="3.6"/><circle cx="24" cy="44" r="3.6"/><circle cx="19" cy="31" r="3.6"/><circle cx="25" cy="19" r="3.6"/></g>',
    notes: '<path d="M24 44 V16 L48 10 V38" fill="none" stroke="#F472B6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="19" cy="45" rx="8" ry="6" fill="#F472B6"/><ellipse cx="43" cy="39" rx="8" ry="6" fill="#F472B6"/>'
  };
  function icon(name, size) {
    var body = ICON_SVG[name] || ICON_SVG.notes;
    var s = size || 64;
    return '<svg class="eg-icon eg-icon-' + name + '" width="' + s + '" height="' + s + '" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  /* ---------------- export ---------------- */
  global.EG = {
    BANNER_TEXT: BANNER_TEXT,
    STORE_KEYS: KEY,
    AGE_BANDS: AGE_BANDS,
    NOTES: NOTES,
    NOTE_BY_NAME: NOTE_BY_NAME,
    freq: freq,
    noteInfo: noteInfo,
    DRUM_IDS: DRUM_IDS,
    INSTRUMENTS: INSTRUMENTS,
    INST_BY_ID: INST_BY_ID,
    MOTIF: MOTIF,
    audio: {
      unlock: unlock,
      now: now,
      isRunning: isRunning,
      state: function () { return ctx ? ctx.state : audio.ctxState; },
      metrics: metrics,
      markInput: markInput,
      recordOutput: recordOutput,
      get settings() { return { muted: settings.muted, volume: settings.volume }; }
    },
    tone: tone,
    noise: noise,
    drum: drum,
    playNote: playNote,
    playMotif: playMotif,
    sfx: sfx,
    say: say,
    speech: speech,
    storage: {
      getBadges: getBadges, getBadge: getBadge, earnBadge: earnBadge,
      getLast: getLast, setLast: setLast
    },
    settings: { get: function () { return settings; }, setVolume: setVolume, setMuted: setMuted, toggleMute: toggleMute },
    initChrome: initChrome,
    updateAudioPanels: fillAudioPanels,
    showScreen: showScreen,
    confetti: confetti,
    icon: icon,
    $: $, $all: $all,
    escapeHtml: escapeHtml
  };
})(window);
