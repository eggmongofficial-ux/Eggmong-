/* EGGMONG GAMES 13–16 — launcher script (badge shelf from localStorage only) */
(function () {
  'use strict';
  var EG = window.EG;
  EG.initAudioControls();

  var BADGE_TEXT = {
    'shape-color-match': { emoji: '🔍', name: 'Shape Detective' },
    'phonics-pop': { emoji: '🎉', name: 'Phonics Pop Star' },
    'shape-factory': { emoji: '🏭', name: 'Shape Factory Builder' },
    'my-happy-house': { emoji: '🏠', name: 'Happy House Helper' }
  };

  var badges = EG.getBadges();
  document.querySelectorAll('.gc-badge[data-badge-game]').forEach(function (el) {
    var id = el.getAttribute('data-badge-game');
    var info = BADGE_TEXT[id] || { emoji: '🏅', name: 'Badge' };
    var b = badges[id];
    if (b && b.earned) {
      el.classList.add('is-earned');
      el.textContent = info.emoji + ' ' + info.name + ' · earned ×' + (b.plays || 1);
    } else {
      el.textContent = info.emoji + ' Badge: ' + info.name;
    }
  });

  window.EG_LAUNCHER = {
    badgeCount: function () { return Object.keys(badges).filter(function (k) { return badges[k] && badges[k].earned; }).length; }
  };
})();
