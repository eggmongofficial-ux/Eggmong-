/* ============================================================
   EGGMONG English World 20 — shared core (Design System 1.0)
   - Web Audio synthesized sounds (no audio files, no network)
   - speechSynthesis English voice (toggle, respects mute)
   - tiny localStorage store (device only), helpers, confetti
   No network calls, no cookies, no microphone.
   ============================================================ */
(function () {
  'use strict';

  var STORE_KEY = 'eggmong_ew20_v1';

  function loadStore() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return {};
      var v = JSON.parse(raw);
      return (v && typeof v === 'object') ? v : {};
    } catch (e) { return {}; }
  }
  function saveStore(obj) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function storeGet(k, d) {
    var s = loadStore();
    return Object.prototype.hasOwnProperty.call(s, k) ? s[k] : d;
  }
  function storeSet(k, v) {
    var s = loadStore();
    s[k] = v;
    saveStore(s);
  }

  /* ---------- audio ---------- */
  var ctx = null;
  var prefs = storeGet('prefs', { muted: false, volume: 0.7 }) || { muted: false, volume: 0.7 };
  if (typeof prefs.muted !== 'boolean') prefs.muted = false;
  if (typeof prefs.volume !== 'number') prefs.volume = 0.7;

  function audio() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(freq, start, dur, type, peak) {
    var c = audio();
    if (!c || prefs.muted || prefs.volume <= 0) return;
    try {
      if (c.state === 'suspended' && c.resume) c.resume();
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, c.currentTime + start);
      var v = (peak == null ? 0.18 : peak) * prefs.volume;
      g.gain.setValueAtTime(0.0001, c.currentTime + start);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), c.currentTime + start + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
      osc.connect(g); g.connect(c.destination);
      osc.start(c.currentTime + start);
      osc.stop(c.currentTime + start + dur + 0.03);
    } catch (e) {}
  }

  var SFX = {
    tap: function () { tone(520, 0, 0.07, 'sine', 0.12); },
    correct: function () {
      tone(660, 0, 0.12, 'sine', 0.16);
      tone(880, 0.1, 0.16, 'sine', 0.16);
      tone(1175, 0.22, 0.22, 'sine', 0.14);
    },
    wrong: function () { tone(300, 0, 0.16, 'triangle', 0.10); tone(240, 0.14, 0.18, 'triangle', 0.08); },
    win: function () {
      var notes = [523, 659, 784, 1047, 1319];
      for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.12, 0.28, 'sine', 0.15);
      tone(1568, notes.length * 0.12, 0.5, 'sine', 0.12);
    }
  };

  /* ---------- speechSynthesis ---------- */
  var speakCount = 0;
  function canSpeak() {
    return typeof window.speechSynthesis !== 'undefined' &&
      typeof window.SpeechSynthesisUtterance !== 'undefined';
  }
  function speak(text, opts) {
    if (!text || prefs.muted) return false;
    if (!canSpeak()) return false;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(String(text));
      u.lang = 'en-US';
      u.rate = (opts && opts.rate) || 0.9;
      u.pitch = (opts && opts.pitch) || 1.05;
      u.volume = Math.max(0, Math.min(1, prefs.volume));
      window.speechSynthesis.speak(u);
      speakCount += 1;
      return true;
    } catch (e) { return false; }
  }
  function stopSpeak() {
    try { if (canSpeak()) window.speechSynthesis.cancel(); } catch (e) {}
  }

  function setMuted(m) {
    prefs.muted = !!m;
    storeSet('prefs', prefs);
    if (prefs.muted) stopSpeak();
    return prefs.muted;
  }
  function setVolume(v) {
    prefs.volume = Math.max(0, Math.min(1, Number(v) || 0));
    storeSet('prefs', prefs);
    return prefs.volume;
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function confetti(root, n) {
    if (!root) return;
    var colors = ['#FFD54F', '#64B5F6', '#FF91B5', '#75DCC1', '#B6A0F5', '#FFB477'];
    var count = n || 26;
    for (var i = 0; i < count; i++) {
      var d = document.createElement('i');
      d.className = 'confetti-bit';
      d.style.left = (8 + Math.random() * 84) + '%';
      d.style.background = colors[i % colors.length];
      d.style.animationDelay = (Math.random() * 0.25) + 's';
      d.style.transform = 'rotate(' + Math.round(Math.random() * 180) + 'deg)';
      root.appendChild(d);
    }
    window.setTimeout(function () { root.innerHTML = ''; }, 2200);
  }

  window.EW = {
    SFX: SFX, speak: speak, stopSpeak: stopSpeak, canSpeak: canSpeak,
    speakCount: function () { return speakCount; },
    isMuted: function () { return prefs.muted; },
    setMuted: setMuted, setVolume: setVolume, getVolume: function () { return prefs.volume; },
    esc: esc, confetti: confetti, storeGet: storeGet, storeSet: storeSet,
    STORE_KEY: STORE_KEY
  };
})();
