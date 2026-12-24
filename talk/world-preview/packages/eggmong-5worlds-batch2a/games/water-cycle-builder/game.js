/* EGGMONG 5 Worlds Batch 2A · 06 Science World — Water Cycle Builder
   Mechanic: pick a stage card, tap its place on the water-cycle ring, and watch the water drop travel. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  function josa(word, withBatchim, without) {
    var ch = word.charCodeAt(word.length - 1);
    return ((ch - 0xAC00) % 28 !== 0) ? withBatchim : without;
  }

  var STAGE = {
    evaporation: { id: 'evaporation', ko: 'Evaporation', emoji: '💨', fact: 'Heat from sunlight turns water in oceans, lakes and rivers into vapor that rises into the sky.' },
    transpiration: { id: 'transpiration', ko: 'Transpiration', emoji: '🌿', fact: 'Water also leaves the leaves of plants and trees as vapor.' },
    condensation: { id: 'condensation', ko: 'Condensation', emoji: '☁️', fact: 'The rising vapor cools high in the sky and gathers into tiny droplets to form clouds.' },
    precipitation: { id: 'precipitation', ko: 'Precipitation', emoji: '🌧️', fact: 'When the droplets in clouds get heavy, they fall to the ground as rain or snow.' },
    runoff: { id: 'runoff', ko: 'Surface runoff', emoji: '🏞️', fact: 'Rain that falls on the ground flows along rivers and streams.' },
    collection: { id: 'collection', ko: 'Collection', emoji: '🌊', fact: 'Water gathers again in oceans, lakes and underground. Then the cycle starts all over again!' }
  };

  var CYCLES = {
    baby: [['evaporation', 'condensation', 'precipitation']],
    kids: [['evaporation', 'condensation', 'precipitation', 'collection']],
    junior: [
      ['evaporation', 'transpiration', 'condensation', 'precipitation', 'collection'],
      ['evaporation', 'condensation', 'precipitation', 'runoff', 'collection']
    ],
    explorer: [
      ['evaporation', 'transpiration', 'condensation', 'precipitation', 'runoff', 'collection'],
      ['evaporation', 'transpiration', 'condensation', 'precipitation', 'collection']
    ]
  };

  function buildTasks(band) {
    var cycles = CYCLES[band] || CYCLES.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var ids = cycles[i % cycles.length];
      var stages = ids.map(function (id) {
        return { id: STAGE[id].id, ko: STAGE[id].ko, emoji: STAGE[id].emoji, fact: STAGE[id].fact };
      });
      var tray = EGG.shuffle(stages.map(function (s) { return s.id; }));
      list.push({
        id: 'water-' + band + '-' + i,
        stages: stages,
        tray: tray,
        instruction: 'Put the stage cards in the water cycle ring in order!',
        hint: 'Slot 1 is the ' + stages[0].ko + josa(stages[0].ko, '', '') + '. Start with the step that rises into the sky.',
        speak: 'Put the stage cards in the water cycle ring in order.'
      });
    }
    return list;
  }

  function slotPos(i, n) {
    var deg = -90 + i * (360 / n);
    var rad = deg * Math.PI / 180;
    var r = n <= 3 ? 30 : 33;
    return { left: 50 + r * Math.cos(rad), top: 50 + r * Math.sin(rad) };
  }

  function renderTask(task, env) {
    var stages = task.stages;
    var n = stages.length;
    var selected = null;
    var placed = 0;
    var filled = {};

    var slotsHtml = '';
    for (var i = 0; i < n; i++) {
      var pos = slotPos(i, n);
      slotsHtml += '<button class="wc-slot" type="button" data-slot="' + i + '" style="left:' + pos.left.toFixed(2) + '%;top:' + pos.top.toFixed(2) + '%" aria-label="' + (i + 1) + ' slot"><span class="wc-slot-num">' + (i + 1) + '</span></button>';
    }
    var trayHtml = task.tray.map(function (id) {
      var s = STAGE[id];
      return '<button class="wc-card" type="button" data-stage="' + id + '"><span class="wc-card-emoji" aria-hidden="true">' + s.emoji + '</span><span>' + esc(s.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML =
      '<div class="wc-wrap">' +
        '<div class="wc-ring" id="wcRing">' +
          '<div class="wc-spin" aria-hidden="true"><span>💧</span></div>' +
          '<div class="wc-center" aria-hidden="true"><b>💧</b>Water<br>journey</div>' +
          slotsHtml +
        '</div>' +
        '<div class="wc-tray" id="wcTray">' + trayHtml + '</div>' +
        '<p class="wc-fact" id="wcFact">Fill slot 1 first, then go in order.</p>' +
      '</div>';

    var ring = document.getElementById('wcRing');
    var tray = document.getElementById('wcTray');
    var factEl = document.getElementById('wcFact');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      var need = -1;
      for (var k = 0; k < n; k++) if (filled[k] === undefined) { need = k; break; }
      if (need === -1) return;
      var stageId = stages[need].id;
      var c = tray.querySelector('.wc-card[data-stage="' + stageId + '"]');
      var s = ring.querySelector('.wc-slot[data-slot="' + need + '"]');
      if (c) c.classList.add('is-glow');
      if (s) s.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    tray.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.wc-card') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      var id = btn.getAttribute('data-stage');
      if (selected === id) { selected = null; btn.classList.remove('is-selected'); return; }
      Array.prototype.forEach.call(tray.querySelectorAll('.wc-card'), function (el) { el.classList.remove('is-selected'); });
      selected = id;
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the ring slot for this stage.', 'good');
    });

    ring.addEventListener('click', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.wc-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('First, pick a stage card below.'); return; }
      var idx = Number(slot.getAttribute('data-slot'));
      if (stages[idx].id === selected) {
        clearGlow();
        var st = STAGE[selected];
        slot.classList.add('is-filled');
        slot.innerHTML = '<span class="wc-slot-emoji" aria-hidden="true">' + st.emoji + '</span><span class="wc-slot-label">' + esc(st.ko) + '</span>';
        slot.setAttribute('data-filled', st.id);
        var card = tray.querySelector('.wc-card[data-stage="' + selected + '"]');
        if (card) { card.classList.remove('is-selected'); card.classList.add('is-used'); }
        filled[idx] = true;
        placed += 1;
        selected = null;
        EGG.SFX.pop();
        if (factEl) factEl.textContent = st.ko + ' — ' + st.fact;
        if (placed === n) {
          ring.classList.add('is-flowing');
          env.solve('You completed the water cycle! Water Explorer!');
        } else {
          env.setHint('Good! Place the next stage.', 'good');
        }
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('Not this spot. Think about the order water moves in.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'water-cycle-builder', no: '06', world: 'science', worldLabel: 'Science World',
    title: 'Water Cycle Builder', subtitle: 'Build the Water Cycle Ring · Evaporation, Condensation, Precipitation, Collection',
    kicker: 'SCIENCE WORLD · 06 · EARTH',
    mascot: { img: '../../assets/chars/char-qumong.jpg', name: 'Qumong', line: 'Let us follow how one drop of water travels through sky and land!' },
    howTo: [
      'Tap one water cycle stage card below to pick it.',
      'Tap the slot on the ring where that stage goes (start from 1).',
      'When all are placed in order, a water drop travels around the ring! No penalty for wrong tries.'
    ],
    bandNotes: {
      baby: '3 stages · Evaporation → Condensation → Precipitation',
      kids: '4 stages · + Collection',
      junior: '5 stages · + Transpiration or Surface runoff',
      explorer: '5–6 stages · including Transpiration and Surface runoff'
    },
    learning: [
      'Learn the water cycle: water keeps moving around through evaporation, condensation, precipitation and collection.',
      'Learn the many paths water takes, including transpiration from plants and rainwater flowing over the land.',
      'Connect how the state of water (liquid or gas) changes at each stage.'
    ],
    sources: [
      { label: 'NASA Science — What Is the Water Cycle?', text: 'science.nasa.gov/kids/earth/what-is-the-water-cycle/ (page read 2026-12-23). Heat from sunlight causes evaporation, plants release water by transpiration, vapor cools into condensation and clouds, heavy clouds precipitate, and water on the ground collects and starts the cycle again. Summarized for children.' },
      { label: 'NASA GPM — Water Cycle', text: 'gpm.nasa.gov/education/articles/nasa-earth-science-water-cycle (search result checked 2026-12-23). Water cycle elements such as evaporation, vapor transport, precipitation, runoff and groundwater.' },
      { label: 'Simplification', text: 'This game is a classroom model reduced to 3–6 stages; Earth\'s real water cycle (groundwater, glaciers and more) is more complex.' }
    ],
    about: 'A game where you put the water cycle stage cards in the ring slots in order to complete the cycle. When all are placed, an animation shows a water drop traveling around the ring.',
    badge: { emoji: '💧', title: 'Water Explorer', line: 'You completed the water cycle ring! Next, explore changes in the state of water.', speech: 'Wow, you completed the water cycle! You earned the Water Explorer badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
