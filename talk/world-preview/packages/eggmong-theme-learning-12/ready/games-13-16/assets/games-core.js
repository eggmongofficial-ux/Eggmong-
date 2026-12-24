/* ============================================================
   EGGMONG GAMES 13–16 — shared core (games-core.js)
   - Web Audio synthesized sound effects (no audio files)
   - English speech via the browser's speechSynthesis (TTS only;
     NO microphone, NO speech recognition, NO recording)
   - Local-only settings & badges (localStorage, no child data)
   - Small SVG shape library + confetti helper
   ============================================================ */
(function (global) {
  'use strict';

  var SETTINGS_KEY = 'eggmong_games_13_16_v1_settings';
  var BADGES_KEY = 'eggmong_games_13_16_v1_badges';
  var LAST_KEY = 'eggmong_games_13_16_v1_last';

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

  var settings = readJson(SETTINGS_KEY, { muted: false, volume: 0.7 });
  if (typeof settings.volume !== 'number' || isNaN(settings.volume)) settings.volume = 0.7;
  settings.volume = Math.max(0, Math.min(1, settings.volume));
  settings.muted = !!settings.muted;

  /* ---------------- Web Audio synth ---------------- */
  var AC = global.AudioContext || global.webkitAudioContext;
  var ctx = null, master = null, comp = null;
  var audioDebug = { supported: !!AC, playCount: 0, lastPlayed: null };

  function ensureCtx() {
    if (!AC) return null;
    if (ctx) {
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
      return ctx;
    }
    try {
      ctx = new AC();
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 12;
      comp.attack.value = 0.003; comp.release.value = 0.2;
      master = ctx.createGain();
      master.gain.value = settings.muted ? 0 : settings.volume * 0.5;
      master.connect(comp); comp.connect(ctx.destination);
    } catch (e) { ctx = null; }
    return ctx;
  }

  function applyGain() {
    if (master && ctx) {
      try { master.gain.setTargetAtTime(settings.muted ? 0 : settings.volume * 0.5, ctx.currentTime, 0.01); }
      catch (e) { master.gain.value = settings.muted ? 0 : settings.volume * 0.5; }
    }
  }

  // o: {f0, f1, dur, type, peak, delay, attack}
  function tone(o) {
    if (!ctx) return;
    var t = ctx.currentTime + (o.delay || 0);
    var dur = o.dur || 0.15;
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f0, t);
    if (o.f1 && o.f1 !== o.f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(o.f1, 1), t + dur * 0.85);
    }
    var peak = Math.max(o.peak == null ? 0.16 : o.peak, 0.0003);
    var attack = o.attack == null ? 0.008 : o.attack;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + dur + 0.03);
  }

  function seq(notes, step, type, peak, dur) {
    for (var i = 0; i < notes.length; i++) {
      tone({ f0: notes[i], dur: dur || 0.16, type: type || 'sine', peak: peak || 0.14, delay: i * step });
    }
  }

  var SOUNDS = {
    click: function () { tone({ f0: 520, f1: 620, dur: 0.06, type: 'sine', peak: 0.09 }); },
    pop: function () { tone({ f0: 620, f1: 900, dur: 0.09, type: 'sine', peak: 0.12 }); },
    flip: function () { tone({ f0: 420, f1: 640, dur: 0.08, type: 'triangle', peak: 0.1 }); },
    correct: function () {
      seq([523.25, 659.25, 783.99], 0.085, 'sine', 0.14, 0.17);
      tone({ f0: 1046.5, dur: 0.2, type: 'triangle', peak: 0.08, delay: 0.26 });
    },
    retry: function () {
      // gentle, never harsh: soft low two-note "hmm?"
      seq([392.0, 329.63], 0.13, 'sine', 0.09, 0.18);
    },
    match: function () {
      seq([659.25, 783.99, 987.77], 0.08, 'sine', 0.13, 0.16);
    },
    star: function () { tone({ f0: 1318.5, dur: 0.1, type: 'sine', peak: 0.1 }); },
    badge: function () {
      seq([523.25, 659.25, 783.99, 1046.5], 0.11, 'sine', 0.15, 0.22);
      tone({ f0: 394, dur: 0.55, type: 'triangle', peak: 0.08, delay: 0.44 });
      tone({ f0: 523.25, dur: 0.55, type: 'triangle', peak: 0.08, delay: 0.44 });
    }
  };

  function playSound(name) {
    var c = ensureCtx();
    if (!c || settings.muted) { audioDebug.lastPlayed = name + (settings.muted ? ' (muted)' : ''); audioDebug.playCount++; return; }
    var fn = SOUNDS[name] || SOUNDS.click;
    try { fn(); } catch (e) {}
    audioDebug.lastPlayed = name;
    audioDebug.playCount++;
  }

  /* ---------------- speechSynthesis (TTS only, no mic) ---------------- */
  var speechDebug = { supported: !!(global.speechSynthesis && global.SpeechSynthesisUtterance), speechCount: 0, lastSpoken: null };
  var cachedVoice = null;

  function pickVoice() {
    if (!global.speechSynthesis) return null;
    var voices = [];
    try { voices = global.speechSynthesis.getVoices() || []; } catch (e) {}
    if (!voices.length) return null;
    if (cachedVoice && voices.indexOf(cachedVoice) >= 0) return cachedVoice;
    var prefer = ['samantha', 'google us english', 'zira', 'aria', 'jenny', 'karen', 'moira', 'tessa', 'google uk english female'];
    var en = voices.filter(function (v) { return /^en([-_]|$)/i.test(v.lang || ''); });
    for (var i = 0; i < prefer.length; i++) {
      var hit = en.filter(function (v) { return (v.name || '').toLowerCase().indexOf(prefer[i]) >= 0; })[0];
      if (hit) { cachedVoice = hit; return hit; }
    }
    if (en.length) { cachedVoice = en[0]; return en[0]; }
    return null;
  }
  if (global.speechSynthesis && typeof global.speechSynthesis.addEventListener === 'function') {
    try { global.speechSynthesis.addEventListener('voiceschanged', function () { cachedVoice = null; pickVoice(); }); } catch (e) {}
  }

  function speak(text, opts) {
    opts = opts || {};
    speechDebug.lastSpoken = text;
    if (!text || settings.muted) return false;
    speechDebug.speechCount++;
    if (!speechDebug.supported) return false;
    try {
      var u = new global.SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = opts.rate || 0.86;
      u.pitch = opts.pitch || 1.06;
      u.volume = Math.max(0.05, settings.volume);
      var v = pickVoice();
      if (v) u.voice = v;
      global.speechSynthesis.cancel();
      global.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  function cancelSpeech() {
    try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (e) {}
  }

  /* ---------------- settings UI bindings ---------------- */
  function initAudioControls() {
    var muteBtn = document.getElementById('muteBtn');
    var slider = document.getElementById('volumeSlider');
    var pct = document.getElementById('volPct');
    if (!muteBtn) return;

    function render() {
      muteBtn.textContent = settings.muted ? '🔇' : '🔊';
      muteBtn.classList.toggle('is-muted', settings.muted);
      muteBtn.setAttribute('aria-pressed', settings.muted ? 'true' : 'false');
      muteBtn.setAttribute('aria-label', settings.muted ? 'Sound is off. Tap to turn sound on.' : 'Sound is on. Tap to mute.');
      if (slider) slider.value = String(Math.round(settings.volume * 100));
      if (pct) pct.textContent = Math.round(settings.volume * 100) + '%';
    }

    muteBtn.addEventListener('click', function () {
      settings.muted = !settings.muted;
      if (settings.muted) cancelSpeech();
      applyGain();
      writeJson(SETTINGS_KEY, settings);
      render();
      if (!settings.muted) playSound('click');
    });
    if (slider) {
      slider.addEventListener('input', function () {
        settings.volume = Math.max(0, Math.min(1, Number(slider.value) / 100));
        applyGain();
        writeJson(SETTINGS_KEY, settings);
        render();
      });
      slider.addEventListener('change', function () {
        if (!settings.muted) playSound('star');
      });
    }
    render();
  }

  /* ---------------- badges (local only) ---------------- */
  function getBadges() { return readJson(BADGES_KEY, {}); }
  function awardBadge(gameId, info) {
    var all = getBadges();
    var prev = all[gameId] || { earned: false, plays: 0, helpedTotal: 0 };
    var now = new Date().toISOString();
    all[gameId] = {
      earned: true,
      plays: (prev.plays || 0) + 1,
      helpedTotal: (prev.helpedTotal || 0) + ((info && info.helped) || 0),
      firstEarnedAt: prev.firstEarnedAt || now,
      lastPlayedAt: now
    };
    writeJson(BADGES_KEY, all);
    return all[gameId];
  }

  /* ---------------- last-played state (band + rotation cursor) ---------------- */
  function getLast(gameId) {
    var all = readJson(LAST_KEY, {});
    return all[gameId] || {};
  }
  function setLast(gameId, patch) {
    var all = readJson(LAST_KEY, {});
    all[gameId] = Object.assign({}, all[gameId] || {}, patch || {});
    writeJson(LAST_KEY, all);
    return all[gameId];
  }

  /* ---------------- SVG shapes (shapes + colours) ---------------- */
  var STAR_PTS = (function () {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var r = (i % 2 === 0) ? 42 : 18;
      var a = (-90 + i * 36) * Math.PI / 180;
      pts.push((50 + r * Math.cos(a)).toFixed(2) + ',' + (52 + r * Math.sin(a)).toFixed(2));
    }
    return pts.join(' ');
  })();

  var SHAPE_PATHS = {
    circle: function (fill, stroke) { return '<circle cx="50" cy="50" r="38" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/>'; },
    square: function (fill, stroke) { return '<rect x="14" y="14" width="72" height="72" rx="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/>'; },
    triangle: function (fill, stroke) { return '<polygon points="50,13 87,83 13,83" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/>'; },
    star: function (fill, stroke) { return '<polygon points="' + STAR_PTS + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/>'; },
    rectangle: function (fill, stroke) { return '<rect x="7" y="26" width="86" height="48" rx="9" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/>'; },
    heart: function (fill, stroke) { return '<path d="M50 88 C20 66 8 48 8 34 C8 20 20 11 32 11 C41 11 47 16 50 23 C53 16 59 11 68 11 C80 11 92 20 92 34 C92 48 80 66 50 88 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/>'; },
    diamond: function (fill, stroke) { return '<polygon points="50,7 89,50 50,93 11,50" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/>'; },
    oval: function (fill, stroke) { return '<ellipse cx="50" cy="50" rx="43" ry="30" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"/>'; },
    semicircle: function (fill, stroke) { return '<path d="M10 72 A40 40 0 0 1 90 72 Z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/>'; },
    pentagon: function (fill, stroke) { return '<polygon points="50,8 89,37 74,85 26,85 11,37" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/>'; },
    hexagon: function (fill, stroke) { return '<polygon points="26,12 74,12 94,50 74,88 26,88 6,50" fill="' + fill + '" stroke="' + stroke + '" stroke-width="3" stroke-linejoin="round"/>'; }
  };

  function shapeSvg(shape, hex, opts) {
    opts = opts || {};
    var fill = hex || '#60A5FA';
    var stroke = (fill.toUpperCase() === '#FFFFFF') ? '#94A3B8' : 'rgba(30,41,59,.32)';
    var isLight = ['#FACC15', '#FFFFFF'].indexOf(fill.toUpperCase()) >= 0;
    if (isLight) stroke = 'rgba(30,41,59,.55)';
    var fn = SHAPE_PATHS[shape] || SHAPE_PATHS.circle;
    var scale = opts.scale || 1;
    var body = fn(fill, stroke);
    var tr = (scale !== 1) ? ' transform="translate(50 50) scale(' + scale + ') translate(-50 -50)"' : '';
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g' + tr + '>' + body + '</g></svg>';
  }

  /* ---------------- confetti ---------------- */
  var CONFETTI_COLORS = ['#FF6B6B', '#FFC93C', '#4FD6C8', '#6C5CE7', '#5FC0F2', '#FF9C93', '#4ADE80', '#F472B6'];
  function confetti(count) {
    try {
      if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
    } catch (e) {}
    var layer = document.getElementById('confettiRoot');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'confettiRoot';
      layer.setAttribute('aria-hidden', 'true');
      document.body.appendChild(layer);
    }
    var n = count || 44;
    for (var i = 0; i < n; i++) {
      var p = document.createElement('span');
      p.className = 'confetti-piece';
      var left = Math.random() * 100;
      var delay = Math.random() * 0.35;
      var dur = 1.6 + Math.random() * 1.1;
      p.style.left = left + 'vw';
      p.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      p.style.animationDelay = delay.toFixed(2) + 's';
      p.style.animationDuration = dur.toFixed(2) + 's';
      p.style.setProperty('--dx', (Math.random() * 120 - 60).toFixed(0) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360).toFixed(0) + 'deg');
      if (i % 3 === 0) { p.style.borderRadius = '50%'; p.style.height = '10px'; }
      layer.appendChild(p);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, (delay + dur + 0.4) * 1000); })(p);
    }
    return n;
  }

  /* ---------------- misc helpers ---------------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  /* ---------------- modal ---------------- */
  var lastFocused = null;
  function openModal(id) {
    var m = document.getElementById(id);
    if (!m) return;
    lastFocused = document.activeElement;
    m.hidden = false;
    document.body.classList.add('modal-open');
    try { m.querySelector('.modal-close').focus(); } catch (e) {}
  }
  function closeModal(id) {
    var m = document.getElementById(id);
    if (!m) return;
    m.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') { try { lastFocused.focus(); } catch (e) {} }
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var open = document.querySelector('.modal:not([hidden])');
      if (open) closeModal(open.id);
    }
  });
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('modal')) closeModal(t.id);
  });

  global.EG = {
    SETTINGS_KEY: SETTINGS_KEY, BADGES_KEY: BADGES_KEY, LAST_KEY: LAST_KEY,
    settings: settings,
    initAudioControls: initAudioControls,
    play: playSound,
    speak: speak,
    cancelSpeech: cancelSpeech,
    audioDebug: function () {
      return {
        supported: audioDebug.supported,
        playCount: audioDebug.playCount,
        lastPlayed: audioDebug.lastPlayed,
        muted: settings.muted,
        volume: settings.volume
      };
    },
    speechDebug: function () {
      return {
        supported: speechDebug.supported,
        speechCount: speechDebug.speechCount,
        lastSpoken: speechDebug.lastSpoken,
        muted: settings.muted
      };
    },
    getBadges: getBadges,
    awardBadge: awardBadge,
    getLast: getLast,
    setLast: setLast,
    shapeSvg: shapeSvg,
    confetti: confetti,
    shuffle: shuffle,
    escapeHtml: escapeHtml,
    pick: pick,
    openModal: openModal,
    closeModal: closeModal
  };
})(window);
