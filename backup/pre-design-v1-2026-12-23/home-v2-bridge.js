/* EGGMONG WORLD · home-v2 · music-bridge.js
   Zero-dependency, zero-network local bridge for the future Music & Rhythm World games
   (Hana's 8 planned music games: Rhythm Challenge, Magic Piano, Drum Party, Sound Detective,
   Melody Memory, Music Math, My First Composer, AI Music Studio).

   Contract — window.EggmongWorldBridge (version 1.0.0)
   ----------------------------------------------------
   audio.getPrefs()              -> { sound: boolean, volume: 0..1, visualBeat: boolean }
   audio.setSoundEnabled(bool)   -> prefs   (sound on/off)
   audio.setVolume(0..1)         -> prefs   (clamped to 0..1)
   audio.setVisualBeatFallback(b)-> prefs   (visual beat pulse when sound is muted / unavailable)
   audio.subscribe(fn)           -> unsubscribe()
   rewards.addStar(gameId, n=1)  -> { gameId, stars }        (local stars, integer >= 0)
   rewards.addBadge(gameId, id)  -> { gameId, badges }       (unique badge ids)
   rewards.get(gameId)           -> { stars, badges }
   rewards.summary()             -> { totalStars, totalBadges, games: [gameId...] }
   rewards.reset()               -> clears stars + badges (prefs untouched)

   Storage: localStorage key "eggmong.homev2.prefs" ONLY (no cookies, no network, no PII).
   If localStorage is blocked (private mode), everything stays in memory for the session.
   gameId / badgeId must match /^[a-z0-9][a-z0-9_-]{0,39}$/i — they are game identifiers only,
   never a child's name or any personal data.

   This file makes no network requests: no XHR, no websocket, no beacon, no external URLs.
*/
(function (global) {
  'use strict';

  var VERSION = '1.0.0';
  var STORAGE_KEY = 'eggmong.homev2.prefs';
  var ID_RE = /^[a-z0-9][a-z0-9_-]{0,39}$/i;
  var DEFAULTS = { sound: true, volume: 0.7, visualBeat: false, stars: {}, badges: {} };

  var memory = null;
  var listeners = [];

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function clampVolume(v) {
    var n = Number(v);
    if (!isFinite(n)) return DEFAULTS.volume;
    if (n < 0) n = 0;
    if (n > 1) n = 1;
    return Math.round(n * 100) / 100;
  }

  function validId(v) { return typeof v === 'string' && ID_RE.test(v); }

  function sanitizeMap(src, valueFn) {
    var out = {};
    if (!src || typeof src !== 'object') return out;
    Object.keys(src).forEach(function (k) {
      if (!validId(k)) return;
      var v = valueFn(src[k]);
      if (v !== null) out[k] = v;
    });
    return out;
  }

  function sanitize(raw) {
    var r = raw && typeof raw === 'object' ? raw : {};
    return {
      sound: typeof r.sound === 'boolean' ? r.sound : DEFAULTS.sound,
      volume: clampVolume(r.volume === undefined ? DEFAULTS.volume : r.volume),
      visualBeat: typeof r.visualBeat === 'boolean' ? r.visualBeat : DEFAULTS.visualBeat,
      stars: sanitizeMap(r.stars, function (v) {
        var n = Math.floor(Number(v));
        return isFinite(n) && n > 0 ? n : null;
      }),
      badges: sanitizeMap(r.badges, function (v) {
        if (!Array.isArray(v)) return null;
        var list = [];
        v.forEach(function (b) { if (validId(b) && list.indexOf(b) === -1) list.push(b); });
        return list;
      })
    };
  }

  function read() {
    if (memory) return memory;
    memory = clone(DEFAULTS);
    try {
      var stored = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (stored) memory = sanitize(JSON.parse(stored));
    } catch (e) { /* storage blocked or bad JSON: keep in-memory defaults */ }
    return memory;
  }

  function notify() {
    var snap = clone(memory);
    listeners.slice().forEach(function (fn) {
      try { fn(snap); } catch (e) { /* listener errors must not break the bridge */ }
    });
  }

  function write(next) {
    memory = sanitize(next);
    try {
      if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
    } catch (e) { /* storage blocked: memory only */ }
    notify();
    return clone(memory);
  }

  var audio = {
    getPrefs: function () {
      var p = clone(read());
      return { sound: p.sound, volume: p.volume, visualBeat: p.visualBeat };
    },
    isSoundEnabled: function () { return read().sound; },
    getVolume: function () { return read().volume; },
    isVisualBeatFallback: function () { return read().visualBeat; },
    setSoundEnabled: function (on) {
      var p = read(); p.sound = !!on; write(p);
      return audio.getPrefs();
    },
    setVolume: function (v) {
      var p = read(); p.volume = clampVolume(v); write(p);
      return audio.getPrefs();
    },
    setVisualBeatFallback: function (on) {
      var p = read(); p.visualBeat = !!on; write(p);
      return audio.getPrefs();
    },
    subscribe: function (fn) {
      if (typeof fn !== 'function') return function () {};
      listeners.push(fn);
      return function () {
        var i = listeners.indexOf(fn);
        if (i !== -1) listeners.splice(i, 1);
      };
    }
  };

  var rewards = {
    addStar: function (gameId, amount) {
      if (!validId(gameId)) return null;
      var p = read();
      var add = Math.floor(Number(amount === undefined ? 1 : amount));
      if (!isFinite(add) || add < 1) add = 1;
      p.stars[gameId] = (p.stars[gameId] || 0) + add;
      write(p);
      return { gameId: gameId, stars: memory.stars[gameId] };
    },
    addBadge: function (gameId, badgeId) {
      if (!validId(gameId) || !validId(badgeId)) return null;
      var p = read();
      var list = p.badges[gameId] || [];
      if (list.indexOf(badgeId) === -1) list.push(badgeId);
      p.badges[gameId] = list;
      write(p);
      return { gameId: gameId, badges: (memory.badges[gameId] || []).slice() };
    },
    get: function (gameId) {
      if (!validId(gameId)) return { stars: 0, badges: [] };
      var p = read();
      return { stars: p.stars[gameId] || 0, badges: (p.badges[gameId] || []).slice() };
    },
    summary: function () {
      var p = read();
      var games = {};
      Object.keys(p.stars).forEach(function (k) { games[k] = true; });
      Object.keys(p.badges).forEach(function (k) { games[k] = true; });
      var totalStars = 0, totalBadges = 0;
      Object.keys(p.stars).forEach(function (k) { totalStars += p.stars[k]; });
      Object.keys(p.badges).forEach(function (k) { totalBadges += p.badges[k].length; });
      return {
        totalStars: totalStars,
        totalBadges: totalBadges,
        games: Object.keys(games)
      };
    },
    reset: function () {
      var p = read();
      p.stars = {};
      p.badges = {};
      write(p);
      return rewards.summary();
    }
  };

  global.EggmongWorldBridge = {
    version: VERSION,
    storageKey: STORAGE_KEY,
    audio: audio,
    rewards: rewards
  };
})(window);
