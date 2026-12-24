/* EGGMONG 5 Worlds Batch 2A · 10 Science World — Seasons & Earth Tilt
   Mechanic: move the tilted Earth around the Sun's orbit (tap a position button).
   The axis always leans the same way — so the hemisphere tilted toward the Sun has summer. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  // pos: 0 = left, 1 = bottom, 2 = right, 3 = top
  var POS_PCT = [
    { left: 12, top: 50 },
    { left: 50, top: 88 },
    { left: 88, top: 50 },
    { left: 50, top: 12 }
  ];
  var NORTH = {
    0: { ko: 'Summer', emoji: '☀️' },
    1: { ko: 'Autumn', emoji: '🍂' },
    2: { ko: 'Winter', emoji: '❄️' },
    3: { ko: 'Spring', emoji: '🌸' }
  };
  var SOUTH = {
    0: { ko: 'Winter', emoji: '❄️' },
    1: { ko: 'Spring', emoji: '🌸' },
    2: { ko: 'Summer', emoji: '☀️' },
    3: { ko: 'Autumn', emoji: '🍂' }
  };

  var TASK_DEFS = {
    baby: [
      { pos: [0, 2], target: 0, hemi: 'north', inst: 'Move Earth to the place where the Northern Hemisphere has summer!' },
      { pos: [0, 2], target: 2, hemi: 'north', inst: 'Move Earth to the place where the Northern Hemisphere has winter!' },
      { pos: [0, 2], target: 0, hemi: 'north', inst: 'Find the place where the North Pole tilts toward the Sun and it is summer!' },
      { pos: [0, 2], target: 2, hemi: 'north', inst: 'Find the place where the North Pole tilts away from the Sun and it is winter!' },
      { pos: [0, 2], target: 0, hemi: 'north', inst: 'Move Earth to where the Northern Hemisphere has summer!' },
      { pos: [0, 2], target: 2, hemi: 'north', inst: 'Move Earth to where the Northern Hemisphere has winter!' }
    ],
    kids: [
      { pos: [0, 1, 2, 3], target: 0, hemi: 'north', inst: 'Move Earth to the place where the Northern Hemisphere has summer!' },
      { pos: [0, 1, 2, 3], target: 2, hemi: 'north', inst: 'Move Earth to the place where the Northern Hemisphere has winter!' },
      { pos: [0, 1, 2, 3], target: 3, hemi: 'north', inst: 'Move Earth to where the Northern Hemisphere has spring!' },
      { pos: [0, 1, 2, 3], target: 1, hemi: 'north', inst: 'Move Earth to where the Northern Hemisphere has autumn!' },
      { pos: [0, 1, 2, 3], target: 0, hemi: 'north', inst: 'Find the place where the Northern Hemisphere has summer, its longest days!' },
      { pos: [0, 1, 2, 3], target: 2, hemi: 'north', inst: 'Find the place where the Northern Hemisphere has winter, its longest nights!' }
    ],
    junior: [
      { pos: [0, 1, 2, 3], target: 0, hemi: 'north', inst: 'Move Earth to where the Northern Hemisphere has summer!' },
      { pos: [0, 1, 2, 3], target: 2, hemi: 'north', inst: 'Move Earth to where the Northern Hemisphere has winter!' },
      { pos: [0, 1, 2, 3], target: 2, hemi: 'south', inst: 'Move Earth to where the Southern Hemisphere has summer! (The Northern Hemisphere has winter then.)' },
      { pos: [0, 1, 2, 3], target: 1, hemi: 'north', inst: 'Move Earth to where the Northern Hemisphere has autumn!' },
      { pos: [0, 1, 2, 3], target: 0, hemi: 'south', inst: 'Move Earth to where the Southern Hemisphere has winter! (The Northern Hemisphere has summer then.)' },
      { pos: [0, 1, 2, 3], target: 3, hemi: 'north', inst: 'Move Earth to where the Northern Hemisphere has spring!' }
    ],
    explorer: [
      { pos: [0, 1, 2, 3], target: 0, hemi: 'north', inst: 'Find the place where the Northern Hemisphere has summer, its longest days!' },
      { pos: [0, 1, 2, 3], target: 2, hemi: 'south', inst: 'Find the place where the Southern Hemisphere has summer (Northern Hemisphere: winter)!' },
      { pos: [0, 1, 2, 3], target: 1, hemi: 'north', inst: 'Find the autumn position where both hemispheres get the same amount of sunlight!' },
      { pos: [0, 1, 2, 3], target: 2, hemi: 'north', inst: 'Find the place where the North Pole tilts away from the Sun and the Northern Hemisphere has winter!' },
      { pos: [0, 1, 2, 3], target: 0, hemi: 'south', inst: 'Find the place where the Southern Hemisphere has winter (Northern Hemisphere: summer)!' },
      { pos: [0, 1, 2, 3], target: 3, hemi: 'north', inst: 'Find the position where the Northern Hemisphere has spring!' }
    ]
  };

  function seasonOf(pos, hemi) {
    return (hemi === 'south' ? SOUTH : NORTH)[pos];
  }

  function buildTasks(band) {
    var defs = TASK_DEFS[band] || TASK_DEFS.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var d = defs[i % defs.length];
      var targetSeason = seasonOf(d.target, d.hemi);
      var startPos = d.pos.filter(function (p) { return p !== d.target; })[0];
      list.push({
        id: 'seasons-' + band + '-' + i,
        positions: d.pos.slice(),
        targetPos: d.target,
        hemi: d.hemi,
        targetLabel: targetSeason.emoji + ' ' + targetSeason.ko,
        startPos: startPos,
        instruction: d.inst,
        hint: 'Earth\'s axis always tilts to the upper right. When the North Pole tilts toward the Sun, the Northern Hemisphere has summer; when the South Pole tilts toward the Sun, the Southern Hemisphere has summer.',
        speak: d.inst
      });
    }
    return list;
  }

  function earthSvg() {
    return '<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false">' +
      '<line x1="15" y1="57" x2="45" y2="3" stroke="#34445C" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="30" cy="30" r="19" fill="#64B5F6"/>' +
      '<path d="M21 19 q6 4 11 1 q4 4 3 9 q-6 1 -9 5 q-6 -2 -8 -7 q-2 -5 3 -8z" fill="#75DCC1"/>' +
      '<path d="M33 38 q5 1 5 6 q-4 3 -8 1 q0 -5 3 -7z" fill="#75DCC1"/>' +
      '</svg>';
  }

  function renderTask(task, env) {
    var positions = task.positions;
    var hemi = task.hemi;
    var curPos = task.startPos;

    var posHtml = '';
    positions.forEach(function (p) {
      var pc = POS_PCT[p];
      posHtml += '<button class="se-pos" type="button" data-pos="' + p + '" style="left:' + pc.left + '%;top:' + pc.top + '%" aria-label="Earth position ' + (p + 1) + '">' +
        '<span class="se-pos-q">?</span><span class="se-pos-tag"></span></button>';
    });

    env.stage.innerHTML =
      '<div class="se-wrap">' +
        '<div class="se-orbit" id="seOrbit">' +
          '<div class="se-ring" aria-hidden="true"></div>' +
          '<div class="se-sun" aria-hidden="true">☀️</div>' +
          posHtml +
          '<div class="se-earth" id="seEarth">' + earthSvg() + '</div>' +
        '</div>' +
        '<p class="se-readout" id="seReadout">Move the Earth to try.</p>' +
        '<p class="se-legend">Earth\'s axis always tilts about 23.5° in the same direction (upper right). On this screen, think of the orbit going left → down → right → up.</p>' +
      '</div>';

    var orbit = document.getElementById('seOrbit');
    var earth = document.getElementById('seEarth');
    var readout = document.getElementById('seReadout');

    function placeEarth(p) {
      var pc = POS_PCT[p];
      var offset = 0; // earth sits at the same spot as the position button
      earth.style.left = pc.left + '%';
      earth.style.top = pc.top + '%';
      // hide the position button's '?' under the earth by marking it selected
      Array.prototype.forEach.call(orbit.querySelectorAll('.se-pos'), function (b) {
        b.classList.toggle('is-selected', Number(b.getAttribute('data-pos')) === p);
      });
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      var b = orbit.querySelector('.se-pos[data-pos="' + task.targetPos + '"]');
      if (b) b.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    orbit.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.se-pos') : null;
      if (!btn || window.EGG2A_GAME.state.locked) return;
      clearGlow();
      var p = Number(btn.getAttribute('data-pos'));
      curPos = p;
      placeEarth(p);
      var s = seasonOf(p, hemi);
      var tag = btn.querySelector('.se-pos-tag');
      if (tag) tag.textContent = s.emoji + ' ' + s.ko;
      btn.querySelector('.se-pos-q').textContent = s.emoji;
      readout.textContent = 'Now at: ' + (hemi === 'south' ? 'Southern Hemisphere ' : 'Northern Hemisphere ') + s.emoji + ' ' + s.ko;
      if (p === task.targetPos) {
        EGG.SFX.pop();
        env.solve('You found the secret of the seasons! Earth Explorer!');
      } else {
        EGG.SFX.wrong();
        if (hemi === 'south') {
          env.miss('Here the Southern Hemisphere has ' + s.ko + '. For the Southern Hemisphere to have ' + seasonOf(task.targetPos, 'south').ko + ', the South Pole must point toward the Sun (or away from it).');
        } else {
          env.miss('Here the Northern Hemisphere has ' + s.ko + '. When the North Pole tilts toward the Sun it is summer; away from the Sun it is winter.');
        }
      }
    });

    placeEarth(curPos);
  }

  window.EGG_GAME_CONFIG = {
    id: 'seasons-earth-tilt', no: '10', world: 'science', worldLabel: 'Science World',
    title: 'Seasons & Earth Tilt', subtitle: 'Earth\'s Tilt & Seasons · Summer, Autumn, Winter, Spring',
    kicker: 'SCIENCE WORLD · 10 · EARTH & SPACE',
    mascot: { img: '../../assets/chars/char-byeolsarang.jpg', name: 'Byeolsarang', line: 'Earth circles the Sun tilted at an angle. Let us find out why the seasons happen!' },
    howTo: [
      'Earth\'s axis (the black line) always tilts in the same direction.',
      'Tap the position that gives the season the question asks for, to move Earth there.',
      'If you miss, it tells you the season at that position. No penalty — move Earth again.'
    ],
    bandNotes: {
      baby: '2 positions · summer and winter only',
      kids: '4 positions · Northern Hemisphere four seasons',
      junior: '4 positions · Northern and Southern Hemisphere questions',
      explorer: '4 positions · advanced, including Southern Hemisphere and equinoxes'
    },
    learning: [
      'Seasons happen not because Earth is closer to the Sun, but because Earth orbits with its axis tilted 23.5° and pointing in the same direction all year.',
      'When the North Pole tilts toward the Sun, the Northern Hemisphere has summer; when the South Pole tilts toward the Sun, the Southern Hemisphere has summer.',
      'The seasons in the Northern and Southern Hemispheres are always opposite.'
    ],
    sources: [
      { label: 'NASA Space Place — What Causes the Seasons?', text: 'spaceplace.nasa.gov/seasons/en/ (page read 2026-12-23). Earth\'s tilted axis causes the seasons. When the North Pole tilts toward the Sun, the Northern Hemisphere has summer; when the South Pole tilts, the Northern Hemisphere has winter. The axis points the same way all year. The distance between Earth and the Sun has little effect on the seasons (in northern summer Earth is actually farther from the Sun).' },
      { label: 'NASA — All About That Tilt (PDF)', text: 'NASA Earth Observatory "All About that Tilt: Sun and Seasons" — axis tilt 23.5°, June solstice, December solstice, and March/September equinoxes explained.' },
      { label: 'Simplification', text: 'The orbit and Earth sizes are drawings, not to scale. The position order on screen (left summer → down autumn → right winter → up spring) is a game convention following a counterclockwise orbit seen from above.' }
    ],
    about: 'A science game where you move a tilted Earth to four positions on its orbit around the Sun and observe how the seasons change depending on which hemisphere tilts toward the Sun.',
    badge: { emoji: '🌍', title: 'Earth Explorer', line: 'You discovered that the seasons are caused by Earth\'s tilt!', speech: 'Wow, you found the secret of the seasons! You earned the Earth Explorer badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
