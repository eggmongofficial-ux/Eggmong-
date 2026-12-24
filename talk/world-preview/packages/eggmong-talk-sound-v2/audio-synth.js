/* ============================================================
   EGGMONG TALK & SOUND — audio-synth.js
   100% synthesized sound effects with the Web Audio API.
   No audio files, no downloads, no external copyright assets.
   Every sound passes through a DynamicsCompressor limiter and a
   master gain controlled by the Mute button and volume slider.
   ============================================================ */
(function (global) {
  'use strict';

  var AC = global.AudioContext || global.webkitAudioContext;
  var SUPPORTED = !!AC;
  var MASTER_SCALE = 0.55;          // headroom before the limiter
  var COMP_THRESHOLD = -16;         // dB — limiting threshold
  var COMP_RATIO = 12;              // strong limiting above threshold

  var ctx = null;
  var master = null;
  var comp = null;
  var noiseBuffer = null;
  var sources = [];
  var volume = 0.7;
  var muted = false;
  var lastPlayed = null;
  var lastAttempt = null;
  var playCount = 0;

  /* ---------- helpers ---------- */

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  function makeNoiseBuffer(context) {
    var len = Math.floor(context.sampleRate * 1.5);
    var buf = context.createBuffer(1, len, context.sampleRate);
    var data = buf.getChannelData(0);
    var seed = 1234567;
    for (var i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = (seed / 2147483647) * 2 - 1;
    }
    return buf;
  }

  function ensure() {
    if (!SUPPORTED) return null;
    if (ctx) {
      if (ctx.state === 'suspended') {
        try { ctx.resume(); } catch (e) {}
      }
      return ctx;
    }
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = COMP_THRESHOLD;
    comp.knee.value = 18;
    comp.ratio.value = COMP_RATIO;
    comp.attack.value = 0.003;
    comp.release.value = 0.2;

    master = ctx.createGain();
    master.gain.value = muted ? 0 : volume * MASTER_SCALE;
    master.connect(comp);
    comp.connect(ctx.destination);
    noiseBuffer = makeNoiseBuffer(ctx);
    return ctx;
  }

  function track(src) {
    sources.push(src);
    src.onended = function () {
      var i = sources.indexOf(src);
      if (i >= 0) sources.splice(i, 1);
    };
  }

  function stopAll() {
    var list = sources.slice();
    sources.length = 0;
    for (var i = 0; i < list.length; i++) {
      try { list[i].stop(0); } catch (e) {}
      try { list[i].disconnect(); } catch (e) {}
    }
  }
  // keep source list tidy: ended sources are removed by onended

  /* ---------- node builders ---------- */

  // o: { out, t, dur, f0, f1, freqDur, type, peak, attack, release, lp }
  function tone(o) {
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.type || 'sine';

    var t = o.t;
    var dur = o.dur;
    var attack = o.attack == null ? 0.008 : o.attack;
    var release = o.release == null ? Math.min(0.09, dur * 0.5) : o.release;
    var peak = Math.max(o.peak == null ? 0.2 : o.peak, 0.0003);

    osc.frequency.setValueAtTime(o.f0, t);
    if (o.f1 != null && o.f1 !== o.f0) {
      var fd = Math.min(dur, o.freqDur == null ? dur : o.freqDur);
      osc.frequency.exponentialRampToValueAtTime(Math.max(o.f1, 1), t + fd);
    }

    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    var relStart = Math.max(t + attack, t + dur - release);
    if (relStart > t + attack) g.gain.setValueAtTime(peak, relStart);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    var head = osc;
    if (o.lp) {
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(o.lp, t);
      f.Q.value = 0.7;
      head.connect(f);
      head = f;
    }
    head.connect(g);
    g.connect(o.out);

    osc.start(t);
    osc.stop(t + dur + 0.04);
    track(osc);
    return osc;
  }

  // o: { out, t, dur, f0, f1, type(noise filter), q, peak, attack, release, offset }
  function noise(o) {
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    var f = ctx.createBiquadFilter();
    f.type = o.filter || 'bandpass';
    f.frequency.setValueAtTime(Math.max(o.f0 || 1000, 20), o.t);
    if (o.f1 != null && o.f1 !== o.f0) {
      f.frequency.exponentialRampToValueAtTime(Math.max(o.f1, 20), o.t + o.dur);
    }
    f.Q.value = o.q == null ? 1 : o.q;

    var g = ctx.createGain();
    var t = o.t;
    var dur = o.dur;
    var attack = o.attack == null ? 0.005 : o.attack;
    var release = o.release == null ? Math.min(0.1, dur * 0.6) : o.release;
    var peak = Math.max(o.peak == null ? 0.2 : o.peak, 0.0003);

    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    var relStart = Math.max(t + attack, t + dur - release);
    if (relStart > t + attack) g.gain.setValueAtTime(peak, relStart);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(f);
    f.connect(g);
    g.connect(o.out);

    src.start(t, o.offset == null ? (t * 17) % 1.2 : o.offset);
    src.stop(t + dur + 0.04);
    track(src);
    return src;
  }

  function bell(out, t, freq, dur, peak) {
    tone({ out: out, t: t, dur: dur, f0: freq, type: 'sine', peak: peak, attack: 0.004, release: dur * 0.85 });
    tone({ out: out, t: t, dur: dur * 0.7, f0: freq * 2.01, type: 'sine', peak: peak * 0.35, attack: 0.004, release: dur * 0.6 });
  }

  /* ---------- sound definitions ---------- */
  /* Each: function(out, t0) using absolute times from t0. */


  var NUMBER_SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.5];
  function numberChime(out, t, n) {
    for (var i = 0; i < n; i++) {
      var f = NUMBER_SCALE[i % 10];
      var last = i === n - 1;
      tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.12, dur: last ? 0.46 : 0.18, peak: 0.2, attack: 0.004, release: last ? 0.34 : 0.1 });
      tone({ out: out, type: 'sine', f0: f * 2, t: t + i * 0.12, dur: last ? 0.36 : 0.14, peak: 0.05, attack: 0.004, release: last ? 0.26 : 0.08 });
    }
  }
  var LETTER_STEP = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21];
  function letterChime(out, t, idx) {
    var semi = LETTER_STEP[idx % LETTER_STEP.length];
    var octave = idx >= LETTER_STEP.length ? 2 : 1;
    var f = 261.63 * Math.pow(2, semi / 12) * octave;
    tone({ out: out, type: 'triangle', f0: f, t: t, dur: 0.24, peak: 0.2, attack: 0.004, release: 0.14 });
    tone({ out: out, type: 'sine', f0: f * 1.5, t: t + 0.09, dur: 0.34, peak: 0.16, attack: 0.004, release: 0.22 });
    tone({ out: out, type: 'sine', f0: f * 2, t: t, dur: 0.18, peak: 0.05, attack: 0.004, release: 0.12 });
  }

  var SOUNDS = {
    /* ===== FRUITS ===== */
    apple: function (out, t) {
      // three crunchy bites + low thump + crumb crackle
      [0, 0.11, 0.22].forEach(function (d, i) {
        noise({ out: out, t: t + d, dur: 0.09, peak: i === 0 ? 0.5 : 0.36, filter: 'bandpass', f0: 2500 + i * 350, f1: 900, q: 1.1, attack: 0.004, release: 0.06 });
      });
      tone({ out: out, type: 'sine', f0: 180, f1: 70, t: t + 0.19, dur: 0.17, peak: 0.34, release: 0.1 });
      noise({ out: out, t: t + 0.35, dur: 0.13, peak: 0.2, filter: 'highpass', f0: 2800, f1: 5200, q: 0.7 });
    },

    banana: function (out, t) {
      // peely slip "boing" + pop
      noise({ out: out, t: t, dur: 0.05, peak: 0.18, filter: 'bandpass', f0: 1500, f1: 800, q: 1 });
      tone({ out: out, type: 'sine', f0: 540, f1: 170, t: t, dur: 0.34, peak: 0.3, release: 0.12 });
      tone({ out: out, type: 'triangle', f0: 1080, f1: 340, t: t, dur: 0.3, peak: 0.07, release: 0.1 });
      tone({ out: out, type: 'sine', f0: 380, f1: 150, t: t + 0.36, dur: 0.27, peak: 0.22, release: 0.1 });
      tone({ out: out, type: 'sine', f0: 480, f1: 920, t: t + 0.62, dur: 0.09, peak: 0.18, release: 0.05 });
    },

    strawberry: function (out, t) {
      // bright 4-note fanfare + sparkle
      var notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        var last = i === notes.length - 1;
        tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.11, dur: last ? 0.48 : 0.2, peak: 0.26, attack: 0.006, release: last ? 0.3 : 0.12 });
        tone({ out: out, type: 'sine', f0: f * 2, t: t + i * 0.11, dur: last ? 0.4 : 0.16, peak: 0.08, attack: 0.006, release: 0.2 });
      });
      [2093, 2637, 3136].forEach(function (f, i) {
        tone({ out: out, type: 'sine', f0: f, t: t + 0.55 + i * 0.07, dur: 0.2, peak: 0.09, attack: 0.004, release: 0.16 });
      });
    },

    orange: function (out, t) {
      // juicy squish + bubbly pops
      noise({ out: out, t: t, dur: 0.28, peak: 0.32, filter: 'lowpass', f0: 1900, f1: 480, q: 0.8, attack: 0.01, release: 0.16 });
      noise({ out: out, t: t, dur: 0.12, peak: 0.16, filter: 'bandpass', f0: 2600, f1: 1200, q: 1.2 });
      tone({ out: out, type: 'sine', f0: 280, f1: 620, t: t + 0.13, dur: 0.09, peak: 0.22, release: 0.05 });
      tone({ out: out, type: 'sine', f0: 340, f1: 700, t: t + 0.26, dur: 0.09, peak: 0.2, release: 0.05 });
      tone({ out: out, type: 'sine', f0: 420, f1: 840, t: t + 0.39, dur: 0.1, peak: 0.18, release: 0.06 });
    },

    watermelon: function (out, t) {
      // big crunch + splash + drip
      [0, 0.09, 0.18].forEach(function (d, i) {
        noise({ out: out, t: t + d, dur: 0.1, peak: i === 0 ? 0.42 : 0.32, filter: 'bandpass', f0: 1900 - i * 200, f1: 650, q: 1.1, attack: 0.004, release: 0.07 });
      });
      tone({ out: out, type: 'sine', f0: 125, f1: 52, t: t + 0.17, dur: 0.2, peak: 0.38, release: 0.12 });
      noise({ out: out, t: t + 0.31, dur: 0.38, peak: 0.28, filter: 'bandpass', f0: 600, f1: 1900, q: 0.9, attack: 0.03, release: 0.22 });
      tone({ out: out, type: 'sine', f0: 1150, f1: 480, t: t + 0.73, dur: 0.13, peak: 0.15, release: 0.07 });
    },

    grape: function (out, t) {
      // five bubbly bloops
      var pairs = [[260, 430], [330, 520], [300, 470], [380, 600], [420, 690]];
      pairs.forEach(function (p, i) {
        tone({ out: out, type: 'sine', f0: p[0], f1: p[1], t: t + i * 0.11, dur: i === 4 ? 0.15 : 0.09, peak: i === 4 ? 0.26 : 0.22, attack: 0.006, release: 0.06 });
      });
      noise({ out: out, t: t, dur: 0.05, peak: 0.08, filter: 'highpass', f0: 3000, f1: 5000 });
    },

    mango: function (out, t) {
      // tropical marimba
      var notes = [440, 523.25, 659.25, 880];
      notes.forEach(function (f, i) {
        var last = i === notes.length - 1;
        tone({ out: out, type: 'sine', f0: f, t: t + i * 0.12, dur: last ? 0.42 : 0.24, peak: 0.28, attack: 0.004, release: last ? 0.32 : 0.18 });
        tone({ out: out, type: 'triangle', f0: f * 2, t: t + i * 0.12, dur: last ? 0.32 : 0.18, peak: 0.09, attack: 0.004, release: 0.16 });
      });
      noise({ out: out, t: t + 0.04, dur: 0.06, peak: 0.07, filter: 'highpass', f0: 5500, f1: 7000, q: 0.6 });
    },

    peach: function (out, t) {
      // soft twinkle bells
      [1318.5, 1568, 1975.5, 2637].forEach(function (f, i) {
        tone({ out: out, type: 'sine', f0: f, t: t + i * 0.12, dur: 0.55, peak: 0.15, attack: 0.004, release: 0.42 });
        tone({ out: out, type: 'sine', f0: f * 1.5, t: t + i * 0.12, dur: 0.4, peak: 0.045, attack: 0.004, release: 0.32 });
      });
      noise({ out: out, t: t + 0.05, dur: 0.5, peak: 0.045, filter: 'highpass', f0: 6000, f1: 8000, q: 0.5, attack: 0.08, release: 0.3 });
    },

    /* ===== VEHICLES ===== */
    'police-car': function (out, t) {
      // classic two-tone wee-oo wee-oo (7 alternating tones ~1.9s)
      var hi = 930, lo = 700, seg = 0.27, count = 7, prev = lo;
      for (var i = 0; i < count; i++) {
        var f = (i % 2 === 0) ? hi : lo;
        tone({ out: out, type: 'triangle', f0: prev, f1: f, freqDur: 0.07, t: t + i * seg, dur: seg + 0.02, peak: 0.24, attack: 0.02, release: 0.05 });
        tone({ out: out, type: 'square', f0: prev, f1: f, freqDur: 0.07, t: t + i * seg, dur: seg + 0.02, peak: 0.05, attack: 0.02, release: 0.05, lp: 1700 });
        prev = f;
      }
      // soft low pulse under the siren
      tone({ out: out, type: 'sine', f0: 140, f1: 140, t: t, dur: seg * count, peak: 0.06, attack: 0.1, release: 0.2 });
    },

    'fire-truck': function (out, t) {
      // big fire bell ding-ding-ding-ding + short low siren sweep
      for (var i = 0; i < 4; i++) {
        var bt = t + i * 0.36;
        tone({ out: out, type: 'sine', f0: 880, t: bt, dur: 0.5, peak: 0.2, attack: 0.003, release: 0.42 });
        tone({ out: out, type: 'sine', f0: 1320, t: bt, dur: 0.4, peak: 0.11, attack: 0.003, release: 0.34 });
        tone({ out: out, type: 'sine', f0: 2640, t: bt, dur: 0.25, peak: 0.045, attack: 0.003, release: 0.2 });
        noise({ out: out, t: bt, dur: 0.03, peak: 0.1, filter: 'highpass', f0: 4200, f1: 6000 });
      }
      // low siren sweep (two ups and downs)
      [0, 0.45, 0.9, 1.35].forEach(function (d, idx) {
        var up = idx % 2 === 0;
        tone({ out: out, type: 'triangle', f0: up ? 400 : 520, f1: up ? 520 : 400, t: t + d, dur: 0.46, peak: 0.1, attack: 0.05, release: 0.08, lp: 1400 });
      });
    },

    ambulance: function (out, t) {
      // fast nee-naw nee-naw (10 quick alternating segments ~1.5s)
      var hi = 940, lo = 680, seg = 0.15, count = 10, prev = lo;
      for (var i = 0; i < count; i++) {
        var f = (i % 2 === 0) ? hi : lo;
        tone({ out: out, type: 'triangle', f0: prev, f1: f, freqDur: 0.035, t: t + i * seg, dur: seg + 0.01, peak: 0.22, attack: 0.012, release: 0.035 });
        tone({ out: out, type: 'square', f0: prev, f1: f, freqDur: 0.035, t: t + i * seg, dur: seg + 0.01, peak: 0.04, attack: 0.012, release: 0.035, lp: 1900 });
        prev = f;
      }
    },

    'school-bus': function (out, t) {
      // friendly two-note horn: honk honk!
      [0, 0.36].forEach(function (d, i) {
        var dur = i === 0 ? 0.28 : 0.36;
        tone({ out: out, type: 'square', f0: 330, t: t + d, dur: dur, peak: 0.12, attack: 0.015, release: 0.05, lp: 1100 });
        tone({ out: out, type: 'square', f0: 415.3, t: t + d, dur: dur, peak: 0.1, attack: 0.015, release: 0.05, lp: 1200 });
        tone({ out: out, type: 'triangle', f0: 165, t: t + d, dur: dur, peak: 0.14, attack: 0.015, release: 0.05 });
      });
    },

    train: function (out, t) {
      // choo-choo whistle + chugging puffs
      tone({ out: out, type: 'triangle', f0: 740, f1: 620, t: t, dur: 0.85, peak: 0.2, attack: 0.07, release: 0.25 });
      tone({ out: out, type: 'triangle', f0: 988, f1: 830, t: t, dur: 0.85, peak: 0.14, attack: 0.07, release: 0.25 });
      noise({ out: out, t: t, dur: 0.85, peak: 0.06, filter: 'bandpass', f0: 1300, f1: 900, q: 0.8, attack: 0.08, release: 0.3 });
      [1.0, 1.2, 1.4, 1.6].forEach(function (d) {
        noise({ out: out, t: t + d, dur: 0.09, peak: 0.2, filter: 'bandpass', f0: 520, f1: 380, q: 1, attack: 0.008, release: 0.06 });
        tone({ out: out, type: 'sine', f0: 95, f1: 70, t: t + d, dur: 0.1, peak: 0.18, release: 0.06 });
      });
    },

    airplane: function (out, t) {
      // jet whoosh rising then fading
      noise({ out: out, t: t, dur: 1.35, peak: 0.3, filter: 'bandpass', f0: 340, f1: 2200, q: 0.8, attack: 0.28, release: 0.55 });
      noise({ out: out, t: t, dur: 1.15, peak: 0.09, filter: 'highpass', f0: 1500, f1: 2600, q: 0.6, attack: 0.3, release: 0.5 });
      tone({ out: out, type: 'sawtooth', f0: 80, f1: 135, t: t, dur: 1.2, peak: 0.1, attack: 0.25, release: 0.4, lp: 480 });
    },

    boat: function (out, t) {
      // deep friendly ship horn: hooonk!
      tone({ out: out, type: 'sawtooth', f0: 110, t: t, dur: 1.0, peak: 0.17, attack: 0.12, release: 0.35, lp: 560 });
      tone({ out: out, type: 'sawtooth', f0: 164.8, t: t, dur: 1.0, peak: 0.13, attack: 0.12, release: 0.35, lp: 640 });
      tone({ out: out, type: 'sine', f0: 220, t: t, dur: 1.0, peak: 0.1, attack: 0.12, release: 0.35 });
      tone({ out: out, type: 'triangle', f0: 55, t: t, dur: 1.0, peak: 0.2, attack: 0.12, release: 0.35 });
    },

    rocket: function (out, t) {
      // rumble + rising blast-off
      noise({ out: out, t: t, dur: 1.3, peak: 0.42, filter: 'lowpass', f0: 120, f1: 950, q: 0.8, attack: 0.15, release: 0.3 });
      tone({ out: out, type: 'sawtooth', f0: 70, f1: 430, t: t, dur: 1.05, peak: 0.15, attack: 0.12, release: 0.25, lp: 900 });
      tone({ out: out, type: 'triangle', f0: 58, f1: 165, t: t, dur: 1.1, peak: 0.24, attack: 0.1, release: 0.25 });
      noise({ out: out, t: t, dur: 0.12, peak: 0.24, filter: 'highpass', f0: 900, f1: 220, q: 0.7 });
      tone({ out: out, type: 'sine', f0: 600, f1: 1300, t: t + 0.95, dur: 0.16, peak: 0.13, release: 0.08 });
    },

    /* ===== UI / REWARDS ===== */
    tap: function (out, t) {
      tone({ out: out, type: 'sine', f0: 620, f1: 420, t: t, dur: 0.07, peak: 0.14, release: 0.05 });
    },

    correct: function (out, t) {
      bell(out, t, 1318.5, 0.4, 0.18);
      bell(out, t + 0.1, 1975.5, 0.5, 0.17);
      noise({ out: out, t: t, dur: 0.18, peak: 0.05, filter: 'highpass', f0: 5000, f1: 7000, q: 0.5 });
    },

    wrong: function (out, t) {
      tone({ out: out, type: 'triangle', f0: 300, f1: 220, t: t, dur: 0.18, peak: 0.15, release: 0.09 });
      tone({ out: out, type: 'triangle', f0: 260, f1: 185, t: t + 0.15, dur: 0.2, peak: 0.13, release: 0.1 });
    },

    star: function (out, t) {
      tone({ out: out, type: 'sine', f0: 1568, f1: 2093, t: t, dur: 0.14, peak: 0.12, release: 0.07 });
    },

    complete: function (out, t) {
      // celebration fanfare
      var seq = [523.25, 659.25, 783.99, 1046.5];
      seq.forEach(function (f, i) {
        tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.12, dur: 0.22, peak: 0.24, attack: 0.006, release: 0.12 });
        tone({ out: out, type: 'sine', f0: f * 2, t: t + i * 0.12, dur: 0.18, peak: 0.08, attack: 0.006, release: 0.1 });
      });
      [1046.5, 1318.5, 1568].forEach(function (f) {
        tone({ out: out, type: 'triangle', f0: f, t: t + 0.52, dur: 0.65, peak: 0.16, attack: 0.01, release: 0.45 });
      });
      [2093, 2637, 3136, 3520].forEach(function (f, i) {
        tone({ out: out, type: 'sine', f0: f, t: t + 0.6 + i * 0.07, dur: 0.3, peak: 0.07, attack: 0.004, release: 0.22 });
      });
    },

    whoosh: function (out, t) {
      noise({ out: out, t: t, dur: 0.35, peak: 0.16, filter: 'bandpass', f0: 400, f1: 1900, q: 0.9, attack: 0.05, release: 0.2 });
    },

    /* ============================================================
       v2 EXPANSION — Animals (10) · Instruments (8) · Numbers (10)
       Alphabet (26) · Daily English (10) · Badge (1)
       All locally synthesized with the same tone/noise/bell helpers.
       ============================================================ */

    /* ===== ANIMALS ===== */
    'animal-dog': function (out, t) {
      [0, 0.24].forEach(function (d) {
        tone({ out: out, type: 'sawtooth', f0: 250, f1: 110, freqDur: 0.12, t: t + d, dur: 0.17, peak: 0.26, attack: 0.01, release: 0.08, lp: 900 });
        tone({ out: out, type: 'triangle', f0: 180, f1: 95, freqDur: 0.12, t: t + d, dur: 0.17, peak: 0.2, attack: 0.01, release: 0.08 });
        noise({ out: out, t: t + d, dur: 0.07, peak: 0.12, filter: 'bandpass', f0: 760, f1: 420, q: 1.1, attack: 0.004, release: 0.05 });
      });
    },

    'animal-cat': function (out, t) {
      tone({ out: out, type: 'triangle', f0: 520, f1: 880, freqDur: 0.2, t: t, dur: 0.32, peak: 0.24, attack: 0.04, release: 0.1, lp: 2200 });
      tone({ out: out, type: 'sine', f0: 880, f1: 560, freqDur: 0.3, t: t + 0.26, dur: 0.42, peak: 0.22, attack: 0.03, release: 0.2 });
      tone({ out: out, type: 'triangle', f0: 1040, f1: 1200, freqDur: 0.15, t: t, dur: 0.25, peak: 0.06, attack: 0.04, release: 0.1 });
    },

    'animal-lion': function (out, t) {
      tone({ out: out, type: 'sawtooth', f0: 122, f1: 68, freqDur: 0.75, t: t, dur: 0.95, peak: 0.32, attack: 0.06, release: 0.3, lp: 480 });
      tone({ out: out, type: 'sawtooth', f0: 95, f1: 55, freqDur: 0.8, t: t + 0.04, dur: 0.9, peak: 0.22, attack: 0.06, release: 0.3, lp: 360 });
      noise({ out: out, t: t, dur: 0.9, peak: 0.2, filter: 'lowpass', f0: 320, f1: 120, q: 0.7, attack: 0.08, release: 0.35 });
      [0.12, 0.44].forEach(function (d) {
        tone({ out: out, type: 'triangle', f0: 78, f1: 58, t: t + d, dur: 0.24, peak: 0.16, attack: 0.03, release: 0.12 });
      });
    },

    'animal-elephant': function (out, t) {
      tone({ out: out, type: 'sawtooth', f0: 300, f1: 540, freqDur: 0.28, t: t, dur: 0.34, peak: 0.24, attack: 0.04, release: 0.06, lp: 1800 });
      tone({ out: out, type: 'sawtooth', f0: 540, f1: 420, freqDur: 0.3, t: t + 0.3, dur: 0.42, peak: 0.22, attack: 0.02, release: 0.16, lp: 1700 });
      tone({ out: out, type: 'triangle', f0: 600, f1: 900, freqDur: 0.25, t: t, dur: 0.3, peak: 0.07, attack: 0.04, release: 0.08 });
      noise({ out: out, t: t, dur: 0.62, peak: 0.04, filter: 'bandpass', f0: 1200, f1: 800, q: 0.9, attack: 0.05, release: 0.2 });
    },

    'animal-duck': function (out, t) {
      [0, 0.15, 0.3].forEach(function (d, i) {
        tone({ out: out, type: 'square', f0: 390 + i * 12, f1: 220, freqDur: 0.08, t: t + d, dur: 0.1, peak: 0.18, attack: 0.006, release: 0.05, lp: 1200 });
        tone({ out: out, type: 'triangle', f0: 300, f1: 210, t: t + d, dur: 0.09, peak: 0.12, attack: 0.006, release: 0.05 });
      });
    },

    'animal-cow': function (out, t) {
      tone({ out: out, type: 'sine', f0: 196, f1: 128, freqDur: 0.5, t: t, dur: 0.55, peak: 0.28, attack: 0.08, release: 0.14 });
      tone({ out: out, type: 'triangle', f0: 392, f1: 256, freqDur: 0.5, t: t, dur: 0.5, peak: 0.08, attack: 0.08, release: 0.12, lp: 900 });
      tone({ out: out, type: 'sine', f0: 128, f1: 104, freqDur: 0.4, t: t + 0.46, dur: 0.46, peak: 0.22, attack: 0.03, release: 0.2 });
    },

    'animal-frog': function (out, t) {
      [0, 0.34].forEach(function (start) {
        [0, 0.055, 0.11, 0.165].forEach(function (d, i) {
          tone({ out: out, type: 'triangle', f0: 140 + i * 14, f1: 210 + i * 12, freqDur: 0.045, t: t + start + d, dur: 0.055, peak: 0.2, attack: 0.004, release: 0.03, lp: 1400 });
        });
      });
    },

    'animal-bird': function (out, t) {
      [0, 0.14, 0.3].forEach(function (d, i) {
        tone({ out: out, type: 'sine', f0: 2300 + i * 180, f1: 3200 + i * 200, freqDur: 0.07, t: t + d, dur: 0.09, peak: 0.16, attack: 0.004, release: 0.04 });
        tone({ out: out, type: 'sine', f0: 1500, f1: 2100, freqDur: 0.07, t: t + d + 0.09, dur: 0.07, peak: 0.08, attack: 0.004, release: 0.035 });
      });
    },

    'animal-rabbit': function (out, t) {
      [0, 0.26].forEach(function (d) {
        tone({ out: out, type: 'sine', f0: 300, f1: 720, freqDur: 0.1, t: t + d, dur: 0.12, peak: 0.2, attack: 0.006, release: 0.05 });
        tone({ out: out, type: 'sine', f0: 720, f1: 380, freqDur: 0.14, t: t + d + 0.1, dur: 0.16, peak: 0.16, attack: 0.006, release: 0.08 });
        tone({ out: out, type: 'sine', f0: 95, f1: 60, t: t + d, dur: 0.1, peak: 0.16, release: 0.06 });
      });
    },

    'animal-monkey': function (out, t) {
      [0, 0.12, 0.3, 0.4].forEach(function (d, i) {
        var hi = i >= 2;
        tone({ out: out, type: 'sine', f0: hi ? 700 : 520, f1: hi ? 980 : 760, freqDur: 0.09, t: t + d, dur: hi ? 0.13 : 0.1, peak: 0.2, attack: 0.006, release: 0.05 });
        tone({ out: out, type: 'triangle', f0: hi ? 1050 : 780, f1: hi ? 1470 : 1140, freqDur: 0.09, t: t + d, dur: 0.09, peak: 0.07, attack: 0.006, release: 0.04 });
      });
    },

    /* ===== INSTRUMENTS ===== */
    'instrument-piano': function (out, t) {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        var last = i === notes.length - 1;
        tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.13, dur: last ? 0.6 : 0.26, peak: 0.24, attack: 0.004, release: last ? 0.45 : 0.18 });
        tone({ out: out, type: 'sine', f0: f * 2, t: t + i * 0.13, dur: last ? 0.45 : 0.2, peak: 0.07, attack: 0.004, release: 0.3 });
      });
    },

    'instrument-drum': function (out, t) {
      [0, 0.24].forEach(function (d) {
        tone({ out: out, type: 'sine', f0: 130, f1: 48, freqDur: 0.12, t: t + d, dur: 0.2, peak: 0.34, attack: 0.004, release: 0.1 });
        noise({ out: out, t: t + d + 0.11, dur: 0.11, peak: 0.22, filter: 'bandpass', f0: 1900, f1: 900, q: 0.8, attack: 0.004, release: 0.07 });
      });
      [0.06, 0.17, 0.29, 0.4].forEach(function (d) {
        noise({ out: out, t: t + d, dur: 0.04, peak: 0.1, filter: 'highpass', f0: 5200, f1: 7000, q: 0.6 });
      });
    },

    'instrument-guitar': function (out, t) {
      var notes = [392, 523.25, 659.25, 783.99];
      notes.forEach(function (f, i) {
        tone({ out: out, type: 'sawtooth', f0: f, t: t + i * 0.13, dur: i === 3 ? 0.55 : 0.3, peak: 0.16, attack: 0.005, release: 0.22, lp: 2100 });
        tone({ out: out, type: 'triangle', f0: f * 2, t: t + i * 0.13, dur: 0.22, peak: 0.07, attack: 0.005, release: 0.16 });
      });
      noise({ out: out, t: t, dur: 0.04, peak: 0.08, filter: 'highpass', f0: 3000, f1: 5000 });
    },

    'instrument-flute': function (out, t) {
      var notes = [659.25, 783.99, 880, 783.99];
      notes.forEach(function (f, i) {
        tone({ out: out, type: 'sine', f0: f, t: t + i * 0.2, dur: 0.26, peak: 0.2, attack: 0.03, release: 0.08 });
        tone({ out: out, type: 'triangle', f0: f * 2, t: t + i * 0.2, dur: 0.22, peak: 0.04, attack: 0.03, release: 0.08 });
        noise({ out: out, t: t + i * 0.2, dur: 0.22, peak: 0.035, filter: 'bandpass', f0: f * 1.6, q: 1.2, attack: 0.04, release: 0.08 });
      });
    },

    'instrument-xylophone': function (out, t) {
      var notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      notes.forEach(function (f, i) {
        tone({ out: out, type: 'sine', f0: f, t: t + i * 0.11, dur: 0.2, peak: 0.22, attack: 0.003, release: 0.15 });
        tone({ out: out, type: 'triangle', f0: f * 3, t: t + i * 0.11, dur: 0.12, peak: 0.07, attack: 0.003, release: 0.09 });
      });
      noise({ out: out, t: t + 0.05, dur: 0.04, peak: 0.06, filter: 'highpass', f0: 6000, f1: 8000 });
    },

    'instrument-bell': function (out, t) {
      bell(out, t, 880, 0.7, 0.22);
      bell(out, t + 0.34, 1174.66, 0.8, 0.2);
      tone({ out: out, type: 'sine', f0: 2637, t: t, dur: 0.35, peak: 0.05, attack: 0.003, release: 0.25 });
      tone({ out: out, type: 'sine', f0: 3520, t: t + 0.34, dur: 0.4, peak: 0.04, attack: 0.003, release: 0.3 });
      noise({ out: out, t: t, dur: 0.05, peak: 0.05, filter: 'highpass', f0: 5000, f1: 7000 });
    },

    'instrument-trumpet': function (out, t) {
      var seq = [[392, 0], [523.25, 0.17], [659.25, 0.34], [783.99, 0.51]];
      seq.forEach(function (p, i) {
        var f = p[0], d = p[1], last = i === seq.length - 1;
        tone({ out: out, type: 'sawtooth', f0: f, t: t + d, dur: last ? 0.5 : 0.18, peak: 0.18, attack: 0.02, release: last ? 0.24 : 0.07, lp: 1650 });
        tone({ out: out, type: 'square', f0: f, t: t + d, dur: last ? 0.46 : 0.16, peak: 0.05, attack: 0.02, release: last ? 0.2 : 0.06, lp: 1100 });
      });
    },

    'instrument-tambourine': function (out, t) {
      [0, 0.13, 0.26, 0.39].forEach(function (d, i) {
        noise({ out: out, t: t + d, dur: 0.09, peak: 0.16, filter: 'highpass', f0: 4800 + i * 300, f1: 7200, q: 0.7, attack: 0.004, release: 0.06 });
        bell(out, t + d, 2093 + i * 220, 0.16, 0.05);
      });
    },

    /* ===== NUMBERS 1–10 (counting chimes: n ascending notes) ===== */
    'number-1': function (out, t) { numberChime(out, t, 1); },
    'number-2': function (out, t) { numberChime(out, t, 2); },
    'number-3': function (out, t) { numberChime(out, t, 3); },
    'number-4': function (out, t) { numberChime(out, t, 4); },
    'number-5': function (out, t) { numberChime(out, t, 5); },
    'number-6': function (out, t) { numberChime(out, t, 6); },
    'number-7': function (out, t) { numberChime(out, t, 7); },
    'number-8': function (out, t) { numberChime(out, t, 8); },
    'number-9': function (out, t) { numberChime(out, t, 9); },
    'number-10': function (out, t) { numberChime(out, t, 10); },

    /* ===== ALPHABET A–Z (each letter gets its own two-note chime) ===== */
    'letter-a': function (out, t) { letterChime(out, t, 0); },
    'letter-b': function (out, t) { letterChime(out, t, 1); },
    'letter-c': function (out, t) { letterChime(out, t, 2); },
    'letter-d': function (out, t) { letterChime(out, t, 3); },
    'letter-e': function (out, t) { letterChime(out, t, 4); },
    'letter-f': function (out, t) { letterChime(out, t, 5); },
    'letter-g': function (out, t) { letterChime(out, t, 6); },
    'letter-h': function (out, t) { letterChime(out, t, 7); },
    'letter-i': function (out, t) { letterChime(out, t, 8); },
    'letter-j': function (out, t) { letterChime(out, t, 9); },
    'letter-k': function (out, t) { letterChime(out, t, 10); },
    'letter-l': function (out, t) { letterChime(out, t, 11); },
    'letter-m': function (out, t) { letterChime(out, t, 12); },
    'letter-n': function (out, t) { letterChime(out, t, 13); },
    'letter-o': function (out, t) { letterChime(out, t, 14); },
    'letter-p': function (out, t) { letterChime(out, t, 15); },
    'letter-q': function (out, t) { letterChime(out, t, 16); },
    'letter-r': function (out, t) { letterChime(out, t, 17); },
    'letter-s': function (out, t) { letterChime(out, t, 18); },
    'letter-t': function (out, t) { letterChime(out, t, 19); },
    'letter-u': function (out, t) { letterChime(out, t, 20); },
    'letter-v': function (out, t) { letterChime(out, t, 21); },
    'letter-w': function (out, t) { letterChime(out, t, 22); },
    'letter-x': function (out, t) { letterChime(out, t, 23); },
    'letter-y': function (out, t) { letterChime(out, t, 24); },
    'letter-z': function (out, t) { letterChime(out, t, 25); },

    /* ===== DAILY ENGLISH (10 gentle phrase jingles) ===== */
    'daily-hello': function (out, t) {
      tone({ out: out, type: 'triangle', f0: 523.25, t: t, dur: 0.2, peak: 0.22, attack: 0.005, release: 0.12 });
      tone({ out: out, type: 'triangle', f0: 659.25, t: t + 0.14, dur: 0.34, peak: 0.22, attack: 0.005, release: 0.22 });
      tone({ out: out, type: 'sine', f0: 1318.5, t: t + 0.14, dur: 0.3, peak: 0.06, attack: 0.005, release: 0.2 });
    },

    'daily-thank-you': function (out, t) {
      bell(out, t, 659.25, 0.5, 0.18);
      bell(out, t + 0.15, 880, 0.6, 0.18);
      bell(out, t + 0.3, 1318.5, 0.6, 0.12);
    },

    'daily-please': function (out, t) {
      tone({ out: out, type: 'sine', f0: 659.25, f1: 783.99, freqDur: 0.12, t: t, dur: 0.18, peak: 0.2, attack: 0.006, release: 0.08 });
      tone({ out: out, type: 'sine', f0: 783.99, f1: 659.25, freqDur: 0.16, t: t + 0.18, dur: 0.3, peak: 0.18, attack: 0.006, release: 0.16 });
    },

    'daily-good-morning': function (out, t) {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.12, dur: i === 3 ? 0.45 : 0.2, peak: 0.2, attack: 0.005, release: i === 3 ? 0.3 : 0.1 });
      });
      noise({ out: out, t: t, dur: 0.5, peak: 0.04, filter: 'highpass', f0: 5500, f1: 7500, q: 0.5, attack: 0.1, release: 0.3 });
    },

    'daily-sorry': function (out, t) {
      tone({ out: out, type: 'sine', f0: 659.25, f1: 587.33, freqDur: 0.16, t: t, dur: 0.24, peak: 0.16, attack: 0.02, release: 0.12 });
      tone({ out: out, type: 'sine', f0: 587.33, f1: 493.88, freqDur: 0.2, t: t + 0.2, dur: 0.38, peak: 0.15, attack: 0.02, release: 0.2 });
    },

    'daily-excuse-me': function (out, t) {
      [0, 0.11].forEach(function (d) {
        tone({ out: out, type: 'sine', f0: 783.99, t: t + d, dur: 0.07, peak: 0.16, attack: 0.004, release: 0.04 });
      });
      tone({ out: out, type: 'triangle', f0: 880, t: t + 0.24, dur: 0.3, peak: 0.18, attack: 0.006, release: 0.18 });
    },

    'daily-lets-play': function (out, t) {
      [783.99, 783.99, 880, 1046.5].forEach(function (f, i) {
        tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.11, dur: i === 3 ? 0.4 : 0.15, peak: 0.2, attack: 0.005, release: i === 3 ? 0.26 : 0.07 });
        tone({ out: out, type: 'sine', f0: f * 2, t: t + i * 0.11, dur: 0.12, peak: 0.05, attack: 0.005, release: 0.08 });
      });
    },

    'daily-bye-bye': function (out, t) {
      [783.99, 659.25, 523.25].forEach(function (f, i) {
        tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.15, dur: i === 2 ? 0.4 : 0.17, peak: 0.2, attack: 0.005, release: i === 2 ? 0.26 : 0.1 });
      });
    },

    'daily-good-night': function (out, t) {
      [523.25, 392, 329.63].forEach(function (f, i) {
        tone({ out: out, type: 'sine', f0: f, t: t + i * 0.24, dur: i === 2 ? 0.55 : 0.28, peak: 0.15, attack: 0.04, release: i === 2 ? 0.4 : 0.18 });
        tone({ out: out, type: 'sine', f0: f * 2, t: t + i * 0.24, dur: 0.22, peak: 0.035, attack: 0.04, release: 0.14 });
      });
    },

    'daily-how-are-you': function (out, t) {
      [659.25, 783.99, 659.25, 880].forEach(function (f, i) {
        tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.13, dur: i === 3 ? 0.38 : 0.16, peak: 0.19, attack: 0.006, release: i === 3 ? 0.24 : 0.08 });
      });
    },

    /* ===== BADGE / REWARD (v2) ===== */
    badge: function (out, t) {
      [1046.5, 1318.5, 1568, 2093].forEach(function (f, i) {
        tone({ out: out, type: 'triangle', f0: f, t: t + i * 0.08, dur: i === 3 ? 0.5 : 0.18, peak: 0.18, attack: 0.005, release: i === 3 ? 0.35 : 0.1 });
        tone({ out: out, type: 'sine', f0: f * 2, t: t + i * 0.08, dur: 0.18, peak: 0.05, attack: 0.005, release: 0.12 });
      });
      noise({ out: out, t: t, dur: 0.3, peak: 0.04, filter: 'highpass', f0: 6000, f1: 8000, q: 0.5 });
    }

  };

  var DURATION_MS = {
    apple: 650, banana: 850, strawberry: 1150, orange: 750, watermelon: 1000, grape: 750, mango: 1000, peach: 900,
    'police-car': 1950, 'fire-truck': 2250, ambulance: 1750, 'school-bus': 950, train: 1900, airplane: 1600, boat: 1400, rocket: 1700,
    tap: 90, correct: 700, wrong: 420, star: 200, complete: 1600, whoosh: 400,
    'animal-dog': 850, 'animal-cat': 800, 'animal-lion': 1000, 'animal-elephant': 750, 'animal-duck': 650,
    'animal-cow': 950, 'animal-frog': 600, 'animal-bird': 550, 'animal-rabbit': 650, 'animal-monkey': 600,
    'instrument-piano': 1100, 'instrument-drum': 800, 'instrument-guitar': 1000, 'instrument-flute': 1050,
    'instrument-xylophone': 850, 'instrument-bell': 1250, 'instrument-trumpet': 1050, 'instrument-tambourine': 700,
    'number-1': 550, 'number-2': 670, 'number-3': 790, 'number-4': 910, 'number-5': 1030,
    'number-6': 1150, 'number-7': 1270, 'number-8': 1390, 'number-9': 1510, 'number-10': 1630,
    'letter-a': 650, 'letter-b': 650, 'letter-c': 650, 'letter-d': 650, 'letter-e': 650, 'letter-f': 650,
    'letter-g': 650, 'letter-h': 650, 'letter-i': 650, 'letter-j': 650, 'letter-k': 650, 'letter-l': 650,
    'letter-m': 650, 'letter-n': 650, 'letter-o': 650, 'letter-p': 650, 'letter-q': 650, 'letter-r': 650,
    'letter-s': 650, 'letter-t': 650, 'letter-u': 650, 'letter-v': 650, 'letter-w': 650, 'letter-x': 650,
    'letter-y': 650, 'letter-z': 650,
    'daily-hello': 550, 'daily-thank-you': 950, 'daily-please': 600, 'daily-good-morning': 950,
    'daily-sorry': 650, 'daily-excuse-me': 600, 'daily-lets-play': 700, 'daily-bye-bye': 700,
    'daily-good-night': 1050, 'daily-how-are-you': 700,
    badge: 650
  };

  /* ---------- public API ---------- */

  function play(name) {
    lastAttempt = name;
    var c = ensure();
    if (!c || muted) return 0;
    var fn = SOUNDS[name];
    if (!fn) return 0;
    stopAll();
    try {
      if (c.state === 'suspended') c.resume();
      var out = c.createGain();
      out.gain.value = 1;
      out.connect(master);
      fn(out, c.currentTime + 0.015);
      lastPlayed = name;
      playCount++;
      return DURATION_MS[name] || 800;
    } catch (e) {
      return 0;
    }
  }

  function setVolume(v) {
    volume = clamp(Number(v), 0, 1);
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : volume * MASTER_SCALE, ctx.currentTime, 0.02);
    }
  }

  function setMuted(m) {
    muted = !!m;
    if (master && ctx) {
      master.gain.setTargetAtTime(muted ? 0 : volume * MASTER_SCALE, ctx.currentTime, 0.02);
    }
    if (muted) stopAll();
  }

  global.EggmongAudio = {
    supported: SUPPORTED,
    init: ensure,
    play: play,
    stopAll: stopAll,
    setVolume: setVolume,
    getVolume: function () { return volume; },
    setMuted: setMuted,
    isMuted: function () { return muted; },
    listSounds: function () { return Object.keys(SOUNDS); },
    debug: function () {
      return {
        supported: SUPPORTED,
        contextState: ctx ? ctx.state : 'uninitialized',
        volume: volume,
        muted: muted,
        lastAttempt: lastAttempt,
        lastPlayed: lastPlayed,
        playCount: playCount,
        limiter: { thresholdDb: COMP_THRESHOLD, ratio: COMP_RATIO, masterScale: MASTER_SCALE }
      };
    }
  };
})(window);
