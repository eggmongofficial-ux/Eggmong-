/* EGGMONG 5 Worlds Batch 1A · 07 Science World — Plant Grow Lab
   Mechanic: adjust water / sunlight / soil with +/- steppers until the target range is met; plant blooms. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var PLANTS = {
    flower: { ko: 'Tulip', stages: ['🌰', '🌱', '🌿', '🪴', '🌷'] },
    sunflower: { ko: 'Sunflower', stages: ['🌰', '🌱', '🌿', '🪴', '🌻'] },
    tomato: { ko: 'Tomato', stages: ['🌰', '🌱', '🌿', '🪴', '🍅'] },
    cactus: { ko: 'Cactus', stages: ['🌰', '🌱', '🌵', '🌵', '🌵'] },
    fern: { ko: 'Fern', stages: ['🌰', '🌱', '🌿', '🪴', '🌿'] },
    bean: { ko: 'Bean sprout', stages: ['🌰', '🌱', '🌿', '🪴', '🫛'] }
  };

  function t(id, plant, max, ranges) {
    return { id: id, plant: plant, max: max, ranges: ranges };
  }

  var SETS = {
    baby: [
      t('b1', 'flower', 3, { water: [2, 2], sun: [3, 3], soil: [1, 1] }),
      t('b2', 'sunflower', 3, { water: [1, 1], sun: [3, 3], soil: [2, 2] }),
      t('b3', 'tomato', 3, { water: [2, 2], sun: [2, 2], soil: [2, 2] }),
      t('b4', 'flower', 3, { water: [3, 3], sun: [2, 2], soil: [1, 1] }),
      t('b5', 'sunflower', 3, { water: [2, 2], sun: [2, 2], soil: [3, 3] }),
      t('b6', 'flower', 3, { water: [1, 1], sun: [1, 1], soil: [3, 3] })
    ],
    kids: [
      t('k1', 'flower', 4, { water: [2, 2], sun: [4, 4], soil: [2, 2] }),
      t('k2', 'sunflower', 4, { water: [3, 3], sun: [4, 4], soil: [1, 1] }),
      t('k3', 'tomato', 4, { water: [3, 3], sun: [3, 3], soil: [2, 2] }),
      t('k4', 'sunflower', 4, { water: [2, 2], sun: [3, 3], soil: [4, 4] }),
      t('k5', 'flower', 4, { water: [4, 4], sun: [2, 2], soil: [2, 2] }),
      t('k6', 'bean', 4, { water: [2, 2], sun: [2, 2], soil: [3, 3] })
    ],
    junior: [
      t('j1', 'flower', 5, { water: [2, 3], sun: [3, 4], soil: [2, 3] }),
      t('j2', 'sunflower', 5, { water: [2, 3], sun: [4, 5], soil: [2, 3] }),
      t('j3', 'tomato', 5, { water: [3, 4], sun: [3, 4], soil: [2, 3] }),
      t('j4', 'bean', 5, { water: [2, 3], sun: [3, 4], soil: [1, 2] }),
      t('j5', 'fern', 5, { water: [3, 4], sun: [1, 2], soil: [2, 3] }),
      t('j6', 'flower', 5, { water: [1, 2], sun: [4, 5], soil: [3, 4] })
    ],
    explorer: [
      t('e1', 'cactus', 5, { water: [1, 2], sun: [4, 5], soil: [2, 3] }),
      t('e2', 'fern', 5, { water: [3, 4], sun: [1, 2], soil: [2, 3] }),
      t('e3', 'sunflower', 5, { water: [2, 3], sun: [4, 5], soil: [2, 3] }),
      t('e4', 'tomato', 5, { water: [3, 4], sun: [3, 4], soil: [3, 4] }),
      t('e5', 'bean', 5, { water: [2, 3], sun: [3, 4], soil: [1, 2] }),
      t('e6', 'flower', 5, { water: [2, 3], sun: [3, 5], soil: [2, 3] })
    ]
  };

  function rangeText(r) { return r[0] === r[1] ? String(r[0]) : (r[0] + '–' + r[1]); }

  function buildTasks(band) {
    var list = SETS[band] || SETS.kids;
    return list.map(function (x, idx) {
      var p = PLANTS[x.plant];
      return {
        id: 'plant-' + band + '-' + idx,
        plant: x.plant,
        plantKo: p.ko,
        stages: p.stages,
        max: x.max,
        ranges: x.ranges,
        instruction: 'Adjust water, sunlight and soil to make the ' + p.ko + ' bloom!',
        hint: 'Look at the target numbers for water, sunlight and soil.',
        speak: 'Adjust water, sunlight and soil to help the ' + p.ko + ' grow.'
      };
    });
  }

  var FACTORS = [
    { id: 'water', ico: '💧', ko: 'Water' },
    { id: 'sun', ico: '☀️', ko: 'Sunlight' },
    { id: 'soil', ico: '🟫', ko: 'Soil' }
  ];

  function renderTask(task, env) {
    var values = { water: 0, sun: 0, soil: 0 };
    var targetHtml = FACTORS.map(function (f) {
      return '<span>' + f.ico + ' ' + f.ko + ' ' + rangeText(task.ranges[f.id]) + ' steps</span>';
    }).join('');

    var rows = FACTORS.map(function (f) {
      var pips = '';
      for (var i = 1; i <= task.max; i++) pips += '<i data-pip="' + i + '"></i>';
      return '<div class="pg-row" data-factor="' + f.id + '">' +
        '<span class="pg-ico" aria-hidden="true">' + f.ico + '</span>' +
        '<span class="pg-name">' + f.ko + '</span>' +
        '<button class="pg-step" type="button" data-factor="' + f.id + '" data-op="minus" aria-label="Decrease ' + f.ko + '">−</button>' +
        '<span class="pg-val" data-factor="' + f.id + '" aria-live="polite">0</span>' +
        '<button class="pg-step" type="button" data-factor="' + f.id + '" data-op="plus" aria-label="Increase ' + f.ko + '">+</button>' +
        '<span class="pg-pips" aria-hidden="true">' + pips + '</span>' +
        '</div>';
    }).join('');

    env.stage.innerHTML = '<div class="pg-wrap">' +
      '<div class="pg-target" id="pgTarget">' + targetHtml + '</div>' +
      '<div class="pg-plant" id="pgPlant" data-stage="0">' +
        '<div class="pg-plant-emoji" id="pgPlantEmoji">' + task.stages[0] + '</div>' +
        '<p class="pg-status" id="pgStatus">We planted a seed. Let us get water, sunlight and soil right.</p>' +
      '</div>' +
      '<div class="pg-controls">' + rows + '</div>' +
      '<button class="btn-gold" id="checkPlant" type="button">🌱 Check how it is growing</button>' +
      '</div>';

    var checkBtn = document.getElementById('checkPlant');
    var plant = document.getElementById('pgPlant');
    var plantEmoji = document.getElementById('pgPlantEmoji');
    var statusEl = document.getElementById('pgStatus');

    function factorStatus(fid, v) {
      var r = task.ranges[fid];
      var f = FACTORS.filter(function (x) { return x.id === fid; })[0];
      if (v < r[0]) return { ok: false, dir: 'plus', msg: f.ko + ' is too low' };
      if (v > r[1]) return { ok: false, dir: 'minus', msg: f.ko + ' is too high' };
      return { ok: true, dir: null, msg: f.ko + ' is just right' };
    }

    function refresh() {
      var okCount = 0;
      FACTORS.forEach(function (f) {
        var v = values[f.id];
        var valEl = env.stage.querySelector('.pg-val[data-factor="' + f.id + '"]');
        if (valEl) valEl.textContent = String(v);
        Array.prototype.forEach.call(env.stage.querySelectorAll('.pg-row[data-factor="' + f.id + '"] .pg-pips i'), function (pip) {
          pip.classList.toggle('on', Number(pip.getAttribute('data-pip')) <= v);
        });
        if (factorStatus(f.id, v).ok) okCount += 1;
      });
      var stage = okCount === 3 ? 4 : Math.min(okCount, 3);
      plant.setAttribute('data-stage', String(stage));
      plantEmoji.textContent = task.stages[stage] || task.stages[0];
      if (okCount === 3) statusEl.textContent = '🌸 All the conditions are just right! Tap Check.';
      else {
        var msgs = FACTORS.map(function (f) { return factorStatus(f.id, values[f.id]).msg; });
        statusEl.textContent = msgs.filter(function (m) { return m.indexOf('just right') === -1; }).join(' · ') + ' (' + okCount + '/3 just right)';
      }
    }

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      FACTORS.forEach(function (f) {
        var st = factorStatus(f.id, values[f.id]);
        if (!st.ok && st.dir) {
          var btn = env.stage.querySelector('.pg-step[data-factor="' + f.id + '"][data-op="' + st.dir + '"]');
          if (btn) btn.classList.add('is-glow');
        }
      });
      window.setTimeout(clearGlow, 2600);
    });

    env.stage.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.pg-step') : null;
      if (!btn) return;
      var fid = btn.getAttribute('data-factor');
      var op = btn.getAttribute('data-op');
      var v = values[fid] + (op === 'plus' ? 1 : -1);
      if (v < 0) v = 0;
      if (v > task.max) v = task.max;
      values[fid] = v;
      EGG.SFX.tap();
      clearGlow();
      refresh();
    });

    checkBtn.addEventListener('click', function () {
      var good = FACTORS.every(function (f) { return factorStatus(f.id, values[f.id]).ok; });
      if (good) {
        plant.setAttribute('data-stage', '4');
        plantEmoji.textContent = task.stages[4];
        env.solve('The plant bloomed! Great job with the ' + task.plantKo + '!');
      } else {
        var bad = FACTORS.filter(function (f) { return !factorStatus(f.id, values[f.id]).ok; })[0];
        var st = factorStatus(bad.id, values[bad.id]);
        env.miss(st.msg + '. Try the glowing button.');
      }
    });

    refresh();
  }

  window.EGG_GAME_CONFIG = {
    id: 'plant-grow-lab', no: '07', world: 'science', worldLabel: 'Science World',
    title: 'Plant Grow Lab', subtitle: 'Plant growth lab · Get water, sunlight and soil right to make it bloom',
    kicker: 'SCIENCE WORLD · 07 · PLANTS',
    mascot: { img: '../../assets/chars/char-raramong.jpg', name: 'Raramong', line: 'How much water, sunlight and soil does a plant need to grow?' },
    howTo: [
      'Check the targets at the top (water, sunlight and soil steps).',
      'Use the − and + buttons to match all three targets.',
      'When all are right, the plant blooms. Tap the Check button.'
    ],
    bandNotes: {
      baby: '0–3 steps · match one exact value',
      kids: '0–4 steps · match exactly',
      junior: '0–5 steps · match within a range (2–3 steps)',
      explorer: '0–5 steps · each plant needs a different range'
    },
    learning: [
      'Learns by experimenting that plants need water, sunlight and soil to grow.',
      'Compares the target number (range) with the value set, building number sense.',
      'Naturally learns that too much or too little is not good.'
    ],
    sources: [
      { label: 'Basic needs of plants', text: 'Original summary of the basic elementary science curriculum content that plants need water, light, air and soil (nutrients) to grow. The general descriptions that cacti like dry, sunny places and ferns like shade and water are child-friendly versions of common public gardening guidance (RHS and kids\' gardening sources; checked 2026-12-23).' },
      { label: 'Simplification note', text: 'This game is a play model that simplifies growing conditions to 0–5 steps and is not real plant-care guidance.' }
    ],
    about: 'A simulation where you adjust water, sunlight and soil with the − / + buttons to meet the target conditions, and the plant grows from seed → sprout → leaves → flower.',
    badge: { emoji: '🌱', title: 'Plant Doctor', line: 'You made every plant bloom! You earned the Plant Doctor badge.', speech: 'Wow, you made every plant bloom! You earned the Plant Doctor badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
