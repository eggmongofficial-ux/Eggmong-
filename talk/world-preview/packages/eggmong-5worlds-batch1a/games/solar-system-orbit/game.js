/* EGGMONG 5 Worlds Batch 1A · 06 Science World — Solar System Orbit
   Mechanic: pick a planet card, then tap its orbit slot; place planets in order from the Sun. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var PLANETS = [
    { id: 'mercury', ko: 'Mercury', en: 'Mercury', color: '#B0BEC5', fact: 'Mercury is the smallest planet and the closest to the Sun.' },
    { id: 'venus', ko: 'Venus', en: 'Venus', color: '#FFD54F', fact: 'Venus is the hottest planet because of its thick clouds.' },
    { id: 'earth', ko: 'Earth', en: 'Earth', color: '#64B5F6', fact: 'Earth is the planet where we live.' },
    { id: 'mars', ko: 'Mars', en: 'Mars', color: '#FF8A65', fact: 'Mars is called the Red Planet because its soil is red.' },
    { id: 'jupiter', ko: 'Jupiter', en: 'Jupiter', color: '#FFB477', fact: 'Jupiter is the largest planet in our solar system.' },
    { id: 'saturn', ko: 'Saturn', en: 'Saturn', color: '#E6C79C', fact: 'Saturn is the planet with beautiful rings.' },
    { id: 'uranus', ko: 'Uranus', en: 'Uranus', color: '#75DCC1', fact: 'Uranus is an icy planet that spins lying on its side.' },
    { id: 'neptune', ko: 'Neptune', en: 'Neptune', color: '#7986CB', fact: 'Neptune is farthest from the Sun and has very strong winds.' }
  ];
  var COUNT = { baby: 4, kids: 6, junior: 7, explorer: 8 };
  var TASKS_PER_BAND = 6;

  function buildTasks(band) {
    var n = COUNT[band] || 6;
    var list = [];
    for (var i = 0; i < TASKS_PER_BAND; i++) {
      var order = PLANETS.slice(0, n).map(function (p) { return p.id; });
      list.push({
        id: 'solar-' + band + '-' + i,
        order: order,
        planets: order.slice(),
        startAngle: (i % 2) * 1,
        instruction: 'Place the planets on the orbits in order from the Sun!',
        hint: 'Think of the order Mercury → Venus → Earth → Mars, from closest to the Sun.',
        speak: 'Place the planets on the orbits in order from the Sun.'
      });
    }
    return list;
  }

  function planetById(id) {
    for (var i = 0; i < PLANETS.length; i++) if (PLANETS[i].id === id) return PLANETS[i];
    return PLANETS[0];
  }

  function slotPos(i, N, off) {
    var r = 15 + ((i + 0.5) * 25 / N);
    var angles = [-90, 0, 90, 180, -45, 45, 135, -135];
    var deg = angles[(i + off) % 8];
    var rad = deg * Math.PI / 180;
    return { r: r, left: 50 + r * Math.cos(rad), top: 50 + r * Math.sin(rad) };
  }

  function renderTask(task, env) {
    var N = task.order.length;
    var off = task.startAngle || 0;
    var selected = null;
    var placed = 0;
    var rings = '';
    var slots = '';
    for (var i = 0; i < N; i++) {
      var pos = slotPos(i, N, off);
      var d = (pos.r * 2).toFixed(2);
      rings += '<div class="ss-ring" style="width:' + d + '%;height:' + d + '%;left:' + (50 - pos.r).toFixed(2) + '%;top:' + (50 - pos.r).toFixed(2) + '%"></div>';
      slots += '<button class="ss-slot" type="button" data-slot="' + i + '" data-r="' + pos.r + '" style="left:' + pos.left.toFixed(2) + '%;top:' + pos.top.toFixed(2) + '%" aria-label="Orbit ' + (i + 1) + '">' + (i + 1) + '</button>';
    }
    var tray = EGG.shuffle(task.planets.slice());
    var trayHtml = tray.map(function (id) {
      var p = planetById(id);
      return '<button class="ss-planet" type="button" data-planet="' + p.id + '">' +
        '<span class="ss-dot" style="background:' + p.color + '"></span><span>' + esc(p.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML = '<div class="ss-wrap">' +
      '<div class="ss-orbit" id="ssOrbit">' + rings +
        '<div class="ss-sun" aria-hidden="true">☀️</div>' + slots +
      '</div>' +
      '<p class="ss-fact" id="ssFact">Orbit 1 is closest to the Sun.</p>' +
      '<div class="ss-tray" id="ssTray">' + trayHtml + '</div>' +
      '</div>';

    var orbit = document.getElementById('ssOrbit');
    var trayEl = document.getElementById('ssTray');
    var factEl = document.getElementById('ssFact');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      var nextIdx = -1;
      for (var i = 0; i < N; i++) if (!orbit.querySelector('.ss-slot[data-slot="' + i + '"]').classList.contains('is-filled')) { nextIdx = i; break; }
      if (nextIdx === -1) return;
      var need = task.order[nextIdx];
      var pb = trayEl.querySelector('.ss-planet[data-planet="' + need + '"]');
      var sl = orbit.querySelector('.ss-slot[data-slot="' + nextIdx + '"]');
      if (pb) pb.classList.add('is-glow');
      if (sl) sl.classList.add('is-glow');
      window.setTimeout(clearGlow, 2600);
    });

    trayEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.ss-planet') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      Array.prototype.forEach.call(trayEl.querySelectorAll('.ss-planet'), function (el) { el.classList.remove('is-selected'); });
      if (selected === btn.getAttribute('data-planet')) { selected = null; return; }
      selected = btn.getAttribute('data-planet');
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the orbit where this planet goes.', 'good');
    });

    orbit.addEventListener('click', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.ss-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('First pick a planet from below.'); return; }
      var idx = Number(slot.getAttribute('data-slot'));
      if (task.order[idx] === selected) {
        var p = planetById(selected);
        clearGlow();
        slot.classList.add('is-filled');
        slot.style.background = p.color;
        slot.style.borderColor = p.color;
        slot.textContent = p.ko;
        slot.setAttribute('data-filled', p.id);
        var pb = trayEl.querySelector('.ss-planet[data-planet="' + selected + '"]');
        if (pb) { pb.classList.remove('is-selected'); pb.classList.add('is-used'); }
        selected = null;
        placed += 1;
        EGG.SFX.pop();
        if (factEl) factEl.textContent = p.ko + ' — ' + p.fact;
        if (placed === N) {
          orbit.classList.add('ss-orbiting');
          env.solve('You completed the solar system orbits! Space Explorer!');
        } else {
          env.setHint('Great! Place the next planet.', 'good');
        }
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('That orbit is not right. Think about which planet comes next from the Sun.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'solar-system-orbit', no: '06', world: 'science', worldLabel: 'Science World',
    title: 'Solar System Orbit', subtitle: 'Planet order & orbit explorer · Place planets in order from the Sun',
    kicker: 'SCIENCE WORLD · 06 · SPACE',
    mascot: { img: '../../assets/chars/char-byeolsarang.jpg', name: 'Byeolsarang', line: 'Let us place the planets on the orbits in order from the Sun!' },
    howTo: [
      'Tap one planet card below to choose it.',
      'Tap an orbit number (starting at 1) to place the planet.',
      'Orbit 1 is closest to the Sun. If it is wrong, place it again with no penalty.'
    ],
    bandNotes: {
      baby: '4 planets (Mercury·Venus·Earth·Mars)',
      kids: '6 planets (+Jupiter·Saturn)',
      junior: '7 planets (+Uranus)',
      explorer: 'All 8 planets (+Neptune)'
    },
    learning: [
      'Learns the names of the 8 planets and their order from the Sun.',
      'Learns a key feature of each planet (largest planet, rings, red soil, and more).',
      'Understands "order" and "distance" visually.'
    ],
    sources: [
      { label: 'NASA Solar System Exploration', text: 'Planet order (Mercury·Venus·Earth·Mars·Jupiter·Saturn·Uranus·Neptune) and key features follow the public descriptions of NASA Solar System Exploration (https://science.nasa.gov/solar-system/). Checked 2026-12-23. Fact sentences are summarized for young children.' },
      { label: 'Note', text: 'Orbit spacing and sizes are simplified for play and are not to real scale. Pluto is a dwarf planet, so it is not included in the 8 planets of this game.' }
    ],
    about: 'A game where you pick planet cards and place them on orbits in order from the Sun. Each time you place one, it tells you a key feature of that planet in one sentence.',
    badge: { emoji: '🪐', title: 'Space Explorer', line: 'You placed all 8 planets on their orbits! Next time, try exploring the constellations.', speech: 'Wow, you completed the solar system orbits! You earned the Space Explorer badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
