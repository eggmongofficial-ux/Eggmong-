/* EGGMONG 5 Worlds Batch 2A · 09 Science World — Sound Wave & Pitch Lab
   Mechanic: make the string longer / shorter, listen to the real Web Audio pitch,
   and match the target pitch. Longer string = lower pitch, shorter = higher pitch. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var BAND = {
    baby: { levels: 3 },
    kids: { levels: 5 },
    junior: { levels: 7 },
    explorer: { levels: 9 }
  };
  var TARGETS = {
    baby: [2, 0, 1, 2, 1, 0],
    kids: [3, 1, 4, 2, 4, 0],
    junior: [5, 2, 6, 1, 4, 0],
    explorer: [7, 3, 8, 2, 5, 0]
  };
  var LOW_HZ = 220;
  var HIGH_HZ = 880;

  function freqsFor(levels) {
    var out = [];
    for (var i = 0; i < levels; i++) {
      var ratio = levels === 1 ? 0 : i / (levels - 1);
      out.push(Math.round(LOW_HZ * Math.pow(HIGH_HZ / LOW_HZ, ratio)));
    }
    return out;
  }

  function buildTasks(band) {
    var cfg = BAND[band] || BAND.kids;
    var levels = cfg.levels;
    var freqs = freqsFor(levels);
    var targets = TARGETS[band];
    var list = [];
    for (var i = 0; i < 6; i++) {
      var target = targets[i] % levels;
      var start = (target + 2 + i) % levels;
      if (start === target) start = (target + 1) % levels;
      list.push({
        id: 'pitch-' + band + '-' + i,
        levels: levels,
        freqs: freqs,
        targetLevel: target,
        startLevel: start,
        targetHz: freqs[target],
        instruction: '🎯 Match the pitch of the target sound! A longer string makes a lower sound, and a shorter string makes a higher sound.',
        hint: 'If the target sound is higher than yours, tap "Shorter"; if it is lower, tap "Longer". A shorter string vibrates faster and sounds higher.',
        speak: 'Match the pitch of the target sound. A longer string sounds lower, and a shorter string sounds higher.'
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var N = task.levels;
    var freqs = task.freqs;
    var level = task.startLevel;

    env.stage.innerHTML =
      '<div class="sw-wrap" id="swWrap" data-level="' + level + '" data-target="' + task.targetLevel + '">' +
        '<div class="sw-visual">' +
          '<span class="sw-peg left" aria-hidden="true"></span>' +
          '<span class="sw-peg right" aria-hidden="true"></span>' +
          '<div class="sw-string" id="swString" aria-hidden="true"></div>' +
          '<span class="sw-note">Longer = lower · Shorter = higher</span>' +
        '</div>' +
        '<div class="sw-dots" id="swDots" aria-hidden="true"></div>' +
        '<p class="sw-readout" id="swReadout"></p>' +
        '<div class="sw-controls">' +
          '<button class="btn-soft" id="swLonger" type="button">➖ Longer (lower)</button>' +
          '<button class="btn-soft" id="swShorter" type="button">➕ Shorter (higher)</button>' +
        '</div>' +
        '<div class="sw-controls">' +
          '<button class="btn-blue" id="swPlayTarget" type="button">🎯 Hear target</button>' +
          '<button class="btn-soft" id="swPlayMine" type="button">🔊 Hear mine</button>' +
          '<button class="btn-gold" id="swCheck" type="button">✅ Check</button>' +
        '</div>' +
      '</div>';

    var wrap = document.getElementById('swWrap');
    var stringEl = document.getElementById('swString');
    var readout = document.getElementById('swReadout');
    var dotsEl = document.getElementById('swDots');
    var vibTimer = null;

    dotsEl.innerHTML = (function () {
      var s = '';
      for (var i = 0; i < N; i++) s += '<span class="sw-dot' + (i <= level ? ' is-on' : '') + '"></span>';
      return s;
    })();

    function paint() {
      wrap.setAttribute('data-level', String(level));
      var frac = N === 1 ? 0 : level / (N - 1);
      var widthPct = 80 - frac * 58;
      stringEl.style.width = widthPct.toFixed(1) + '%';
      readout.textContent = 'String length level ' + (level + 1) + ' / ' + N + ' · ' + freqs[level] + ' Hz' + (level === 0 ? ' (lowest)' : (level === N - 1 ? ' (highest)' : ''));
      Array.prototype.forEach.call(dotsEl.querySelectorAll('.sw-dot'), function (d, i) { d.classList.toggle('is-on', i <= level); });
    }

    function vibrate(ms) {
      stringEl.classList.add('is-vibrating');
      if (vibTimer) window.clearTimeout(vibTimer);
      vibTimer = window.setTimeout(function () { stringEl.classList.remove('is-vibrating'); }, ms || 700);
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      var btnId = level < task.targetLevel ? '#swShorter' : '#swLonger';
      var b = env.stage.querySelector(btnId);
      if (b) b.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    document.getElementById('swLonger').addEventListener('click', function () {
      if (window.EGG2A_GAME.state.locked) return;
      clearGlow();
      if (level > 0) level -= 1;
      paint();
      EGG.pitchTone(freqs[level], 0.35);
      vibrate(350);
      EGG.SFX.tap();
      env.setHint('The string got longer, so the sound went lower. Listen and compare with the target.', 'good');
    });
    document.getElementById('swShorter').addEventListener('click', function () {
      if (window.EGG2A_GAME.state.locked) return;
      clearGlow();
      if (level < N - 1) level += 1;
      paint();
      EGG.pitchTone(freqs[level], 0.35);
      vibrate(350);
      EGG.SFX.tap();
      env.setHint('The string got shorter, so the sound went higher. Listen and compare with the target.', 'good');
    });
    document.getElementById('swPlayTarget').addEventListener('click', function () {
      EGG.SFX.tap();
      EGG.pitchTone(freqs[task.targetLevel], 0.8);
      vibrate(800);
      env.setHint('🎯 That is the target sound. Remember this pitch.', 'good');
    });
    document.getElementById('swPlayMine').addEventListener('click', function () {
      EGG.SFX.tap();
      EGG.pitchTone(freqs[level], 0.8);
      vibrate(800);
    });
    document.getElementById('swCheck').addEventListener('click', function () {
      if (window.EGG2A_GAME.state.locked) return;
      if (level === task.targetLevel) {
        env.solve('You matched the pitch exactly! Sound Inventor!');
        return;
      }
      EGG.SFX.wrong();
      if (level < task.targetLevel) {
        env.miss('Your sound is lower than the target. Make the string shorter — tap "➕ Shorter".');
      } else {
        env.miss('Your sound is higher than the target. Make the string longer — tap "➖ Longer".');
      }
    });

    paint();
  }

  window.EGG_GAME_CONFIG = {
    id: 'sound-wave-pitch-lab', no: '09', world: 'science', worldLabel: 'Science World',
    title: 'Sound Wave & Pitch Lab', subtitle: 'String Length & Pitch Lab · Web Audio synthesized tones',
    kicker: 'SCIENCE WORLD · 09 · SOUND',
    mascot: { img: '../../assets/chars/char-eggmong.jpg', name: 'Eggmong', line: 'A longer string makes a lower sound, and a shorter string makes a higher sound. Listen with your ears!' },
    howTo: [
      'Use "🎯 Hear target" to listen to the target pitch.',
      'Tap "➖ Longer" or "➕ Shorter" to change the string length, and use "🔊 Hear mine" to listen.',
      'When you think they match, tap "✅ Check". There is no penalty for a wrong try.'
    ],
    bandNotes: {
      baby: '3 levels · very different pitches',
      kids: '5 levels · slightly different pitches',
      junior: '7 levels · fine pitch differences',
      explorer: '9 levels · very fine pitch differences'
    },
    learning: [
      'Experiment and see that a shorter string vibrates faster and sounds higher, while a longer string vibrates slower and sounds lower.',
      'Listen and compare the pitch (frequency, Hz) by ear.',
      'Switch between the target sound and your own sound and adjust little by little.'
    ],
    sources: [
      { label: 'BBC Bitesize — What is pitch?', text: 'bbc.co.uk/bitesize/articles/z8s62v4 (page read 2026-12-23). "A shorter string = a higher sound (more vibrations per second), a longer string = a lower sound", "a tighter string = a higher sound", "a thinner string = a higher sound". Pitch is measured in hertz (Hz).' },
      { label: 'BBC Bitesize — Vibrations', text: 'bbc.co.uk/bitesize/articles/z6vgkhv (search result checked 2026-12-23). Pressing a guitar string shorter makes it vibrate faster and sound higher.' },
      { label: 'Simplification', text: 'The string-length scale is a 3–9 level model for the game, and the synthesized tones are in the 220–880 Hz range. A real string changes sound with length, thickness and tightness.' }
    ],
    about: 'A sound lab game where you change the string length (longer or shorter) and match the pitch of a real synthesized tone (Web Audio) to a target sound. No audio files are used — sounds are synthesized on the spot.',
    badge: { emoji: '🎵', title: 'Sound Inventor', line: 'You matched the pitch by ear!', speech: 'Wow, you matched the target sound exactly! You earned the Sound Inventor badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
