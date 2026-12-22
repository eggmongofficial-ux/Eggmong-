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
    }
  };

  var DURATION_MS = {
    apple: 650, banana: 850, strawberry: 1150, orange: 750, watermelon: 1000, grape: 750, mango: 1000, peach: 900,
    'police-car': 1950, 'fire-truck': 2250, ambulance: 1750, 'school-bus': 950, train: 1900, airplane: 1600, boat: 1400, rocket: 1700,
    tap: 90, correct: 700, wrong: 420, star: 200, complete: 1600, whoosh: 400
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
