/* EGGMONG MUSIC & RHYTHM WORLD 1–4 — launcher script
   Badge shelf + audio status come from localStorage / the live Web Audio engine only. */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initChrome();

  var GAMES = {
    'rhythm-challenge': { emoji: '🎵', name: 'Rhythm Star' },
    'magic-piano': { emoji: '🎹', name: 'Melody Maker' },
    'drum-party': { emoji: '🥁', name: 'Drum Groove Hero' },
    'sound-detective': { emoji: '🕵️', name: 'Sound Detective' }
  };

  function refreshBadges() {
    var badges = EG.storage.getBadges();
    var earned = 0;
    EG.$all('.gc-badge[data-badge-game]').forEach(function (el) {
      var id = el.getAttribute('data-badge-game');
      var info = GAMES[id] || { emoji: '🏅', name: 'Badge' };
      var b = badges[id];
      if (b && b.earned) {
        earned++;
        el.classList.add('is-earned');
        el.textContent = info.emoji + ' ' + info.name + ' · earned ×' + (b.plays || 1);
      } else {
        el.classList.remove('is-earned');
        el.textContent = info.emoji + ' Badge: ' + info.name + ' — not yet';
      }
    });
    var counter = document.getElementById('badgeCount');
    if (counter) counter.textContent = earned + ' / 4 badges earned on this device';
    return earned;
  }

  function refreshAudio() {
    var m = EG.audio.metrics();
    var set = function (id, text) { var el = document.getElementById(id); if (el) el.textContent = text; };
    set('stCtx', m.ctxState);
    set('stRate', m.sampleRate ? m.sampleRate + ' Hz' : '—');
    set('stBase', m.baseLatencyMs != null ? m.baseLatencyMs + ' ms' : '—');
    set('stOut', m.outputLatencyMs != null ? m.outputLatencyMs + ' ms' : '—');
    set('stLat', m.avgInputToScheduleMs != null ? m.avgInputToScheduleMs + ' ms (avg of ' + m.inputSamples + ' taps)' : 'tap a game to measure');
    var el = document.getElementById('audioStateLine');
    if (el) el.textContent = m.unlocked ? '🔊 Sound unlocked on this device — AudioContext is ' + m.ctxState + '.' : '🔈 Sound is locked until your first tap (browser autoplay rule).';
  }

  window.addEventListener('eg-audio-change', function () { refreshAudio(); refreshBadges(); });
  document.addEventListener('pointerdown', function () { setTimeout(refreshAudio, 350); }, true);

  refreshBadges();
  refreshAudio();

  window.EG_LAUNCHER = {
    badgeCount: function () { return refreshBadges(); },
    refreshAudio: refreshAudio
  };
})();
