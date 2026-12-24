/* ============================================================
   EGGMONG 5 Worlds Batch 3A — shared core (Design System 1.0)
   - Web Audio synthesized sound effects (no audio files, no network)
   - speechSynthesis voice guide with a separate Voice toggle
   - single localStorage key eggmong_5w3a_v1 (device only, no personal data)
   - tiny event bus for the Smart Learning Time bridge (w3a:event)
   No network calls, no cookies, no microphone, no child data, no forced timer.
   ============================================================ */
(function () {
  'use strict';

  var STORE_KEY = 'eggmong_5w3a_v1';

  function freshStore() {
    return { schemaVersion: '1.0', prefs: { muted: false, voice: true, volume: 0.7 }, band: 'kids', games: {} };
  }
  function loadStore() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      if (!raw) return freshStore();
      var v = JSON.parse(raw);
      if (!v || typeof v !== 'object') return freshStore();
      if (!v.prefs || typeof v.prefs !== 'object') v.prefs = { muted: false, voice: true, volume: 0.7 };
      if (typeof v.prefs.muted !== 'boolean') v.prefs.muted = false;
      if (typeof v.prefs.voice !== 'boolean') v.prefs.voice = true;
      if (typeof v.prefs.volume !== 'number') v.prefs.volume = 0.7;
      if (!v.games || typeof v.games !== 'object') v.games = {};
      if (!v.band) v.band = 'kids';
      if (!v.schemaVersion) v.schemaVersion = '1.0';
      return v;
    } catch (e) { return freshStore(); }
  }
  function saveStore(obj) {
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch (e) {}
  }

  var BANDS = [
    { id: 'baby', label: 'BABY 2–3', range: '[2,4)', short: 'BABY' },
    { id: 'kids', label: 'KIDS 4–5', range: '[4,6)', short: 'KIDS' },
    { id: 'junior', label: 'JUNIOR 6–7', range: '[6,8)', short: 'JUNIOR' },
    { id: 'explorer', label: 'EXPLORER 8–11', range: '[8,12)', short: 'EXPLORER' }
  ];
  function bandObj(id) {
    for (var i = 0; i < BANDS.length; i++) if (BANDS[i].id === id) return BANDS[i];
    return BANDS[1];
  }
  function getBand() {
    var b = loadStore().band;
    for (var i = 0; i < BANDS.length; i++) if (BANDS[i].id === b) return b;
    return 'kids';
  }
  function setBand(id) {
    var ok = false;
    for (var i = 0; i < BANDS.length; i++) if (BANDS[i].id === id) ok = true;
    if (!ok) return getBand();
    var s = loadStore(); s.band = id; saveStore(s);
    return id;
  }

  function getGameRec(id) {
    var g = loadStore().games || {};
    return g[id] || null;
  }
  function updateGame(id, patch) {
    var s = loadStore();
    if (!s.games) s.games = {};
    var cur = s.games[id] || { rounds: 0, stars: 0, badges: [], bandsPlayed: [], bestFirstTry: 0, lastPlayedAt: null };
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) cur[k] = patch[k];
    s.games[id] = cur;
    saveStore(s);
    return cur;
  }

  /* ---------- audio (Web Audio synthesis only) ---------- */
  var ctx = null;
  var gestureSeen = false;
  function markGesture() { gestureSeen = true; }
  if (window.addEventListener) {
    window.addEventListener('pointerdown', markGesture, { capture: true, passive: true });
    window.addEventListener('keydown', markGesture, { capture: true, passive: true });
  }
  function audio() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { ctx = null; }
    return ctx;
  }
  function prefsNow() { return loadStore().prefs; }
  function tone(freq, start, dur, type, peak) {
    if (!gestureSeen) return;              // wait for the first tap/click (no autoplay sound before a gesture)
    var p = prefsNow();
    if (p.muted || p.volume <= 0) return;
    var c = audio();
    if (!c) return;
    try {
      if (c.state === 'suspended' && c.resume) c.resume();
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, c.currentTime + start);
      var v = (peak == null ? 0.18 : peak) * p.volume;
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
    pop: function () { tone(720, 0, 0.09, 'triangle', 0.18); tone(420, 0.04, 0.1, 'sine', 0.1); },
    step: function () { tone(400, 0, 0.05, 'sine', 0.1); },
    slide: function () { tone(480, 0, 0.06, 'sine', 0.1); tone(560, 0.05, 0.07, 'sine', 0.1); },
    flip: function () { tone(600, 0, 0.06, 'triangle', 0.12); tone(820, 0.05, 0.08, 'sine', 0.1); },
    turn: function () { tone(440, 0, 0.06, 'triangle', 0.12); tone(520, 0.06, 0.08, 'sine', 0.1); },
    splash: function () { tone(240, 0, 0.12, 'sine', 0.14); tone(180, 0.08, 0.16, 'sine', 0.1); },
    scrub: function () { tone(340, 0, 0.05, 'triangle', 0.1); tone(460, 0.05, 0.06, 'sine', 0.08); },
    zap: function () { tone(880, 0, 0.05, 'square', 0.04); tone(1320, 0.06, 0.1, 'sine', 0.08); },
    coin: function () { tone(980, 0, 0.06, 'square', 0.05); tone(1320, 0.05, 0.1, 'sine', 0.1); },
    correct: function () {
      tone(660, 0, 0.12, 'sine', 0.16);
      tone(880, 0.1, 0.16, 'sine', 0.16);
      tone(1175, 0.22, 0.22, 'sine', 0.14);
    },
    oops: function () { tone(300, 0, 0.14, 'triangle', 0.09); tone(250, 0.12, 0.16, 'triangle', 0.07); },
    win: function () {
      var notes = [523, 659, 784, 1047, 1319];
      for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.12, 0.28, 'sine', 0.15);
      tone(1568, notes.length * 0.12, 0.5, 'sine', 0.12);
    }
  };

  /* ---------- speechSynthesis (voice guide) ---------- */
  var speakCount = 0;
  function canSpeak() {
    return typeof window.speechSynthesis !== 'undefined' &&
      typeof window.SpeechSynthesisUtterance !== 'undefined';
  }
  function speak(text, opts) {
    var p = prefsNow();
    if (!text || p.muted || !p.voice) return false;
    if (!canSpeak()) return false;
    try {
      window.speechSynthesis.cancel();
      var u = new window.SpeechSynthesisUtterance(String(text));
      u.lang = (opts && opts.lang) || 'en-US';
      u.rate = (opts && opts.rate) || 0.92;
      u.pitch = (opts && opts.pitch) || 1.05;
      u.volume = Math.max(0, Math.min(1, p.volume));
      window.speechSynthesis.speak(u);
      speakCount += 1;
      return true;
    } catch (e) { return false; }
  }
  function stopSpeak() { try { if (canSpeak()) window.speechSynthesis.cancel(); } catch (e) {} }
  function isMuted() { return !!prefsNow().muted; }
  function setMuted(m) {
    var s = loadStore(); s.prefs.muted = !!m; saveStore(s);
    if (s.prefs.muted) stopSpeak();
    return s.prefs.muted;
  }
  function isVoiceOn() { return !!prefsNow().voice; }
  function setVoice(v) {
    var s = loadStore(); s.prefs.voice = !!v; saveStore(s);
    if (!s.prefs.voice) stopSpeak();
    return s.prefs.voice;
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function seededShuffle(arr, seed) {
    var a = arr.slice();
    var s = (seed >>> 0) || 1;
    function rnd() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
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
    window.setTimeout(function () { root.innerHTML = ''; }, 2300);
  }

  /* ---------- event bus (Smart Learning Time bridge) ---------- */
  var events = [];
  function emit(type, detail) {
    var ev = { schemaVersion: '1.0', type: type, game_id: detail && detail.game_id, at: new Date().toISOString() };
    if (detail) for (var k in detail) if (Object.prototype.hasOwnProperty.call(detail, k)) ev[k] = detail[k];
    events.push(ev);
    if (events.length > 500) events.shift();
    try { document.dispatchEvent(new window.CustomEvent('w3a:event', { detail: ev })); } catch (e) {}
    return ev;
  }

  window.W53A = {
    STORE_KEY: STORE_KEY,
    BANDS: BANDS, bandObj: bandObj,
    getBand: getBand, setBand: setBand,
    getGameRec: getGameRec, updateGame: updateGame,
    SFX: SFX, tone: tone, prefs: prefsNow,
    speak: speak, stopSpeak: stopSpeak, canSpeak: canSpeak,
    speakCount: function () { return speakCount; },
    isMuted: isMuted, setMuted: setMuted, isVoiceOn: isVoiceOn, setVoice: setVoice,
    esc: esc, shuffle: shuffle, seededShuffle: seededShuffle, rng: rng, confetti: confetti,
    emit: emit, getEvents: function () { return events.slice(); }
  };
})();
