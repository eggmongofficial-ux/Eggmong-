/* EGGMONG 5 Worlds Batch 1A · 07 Science World — Plant Grow Lab
   Mechanic: adjust water / sunlight / soil with +/- steppers until the target range is met; plant blooms. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var PLANTS = {
    flower: { ko: '튤립', stages: ['🌰', '🌱', '🌿', '🪴', '🌷'] },
    sunflower: { ko: '해바라기', stages: ['🌰', '🌱', '🌿', '🪴', '🌻'] },
    tomato: { ko: '토마토', stages: ['🌰', '🌱', '🌿', '🪴', '🍅'] },
    cactus: { ko: '선인장', stages: ['🌰', '🌱', '🌵', '🌵', '🌵'] },
    fern: { ko: '고사리', stages: ['🌰', '🌱', '🌿', '🪴', '🌿'] },
    bean: { ko: '콩나물', stages: ['🌰', '🌱', '🌿', '🪴', '🫛'] }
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
        instruction: '물·햇빛·흙을 알맞게 맞춰 ' + p.ko + ' 꽃피우기!',
        hint: '목표 숫자(물·햇빛·흙)에 각각 얼마나 맞춰야 하는지 살펴봐요.',
        speak: '물과 햇빛과 흙을 알맞게 맞춰서 ' + p.ko + ' 키워요.'
      };
    });
  }

  var FACTORS = [
    { id: 'water', ico: '💧', ko: '물' },
    { id: 'sun', ico: '☀️', ko: '햇빛' },
    { id: 'soil', ico: '🟫', ko: '흙' }
  ];

  function renderTask(task, env) {
    var values = { water: 0, sun: 0, soil: 0 };
    var targetHtml = FACTORS.map(function (f) {
      return '<span>' + f.ico + ' ' + f.ko + ' ' + rangeText(task.ranges[f.id]) + '칸</span>';
    }).join('');

    var rows = FACTORS.map(function (f) {
      var pips = '';
      for (var i = 1; i <= task.max; i++) pips += '<i data-pip="' + i + '"></i>';
      return '<div class="pg-row" data-factor="' + f.id + '">' +
        '<span class="pg-ico" aria-hidden="true">' + f.ico + '</span>' +
        '<span class="pg-name">' + f.ko + '</span>' +
        '<button class="pg-step" type="button" data-factor="' + f.id + '" data-op="minus" aria-label="' + f.ko + ' 줄이기">−</button>' +
        '<span class="pg-val" data-factor="' + f.id + '" aria-live="polite">0</span>' +
        '<button class="pg-step" type="button" data-factor="' + f.id + '" data-op="plus" aria-label="' + f.ko + ' 늘리기">+</button>' +
        '<span class="pg-pips" aria-hidden="true">' + pips + '</span>' +
        '</div>';
    }).join('');

    env.stage.innerHTML = '<div class="pg-wrap">' +
      '<div class="pg-target" id="pgTarget">' + targetHtml + '</div>' +
      '<div class="pg-plant" id="pgPlant" data-stage="0">' +
        '<div class="pg-plant-emoji" id="pgPlantEmoji">' + task.stages[0] + '</div>' +
        '<p class="pg-status" id="pgStatus">씨앗을 심었어요. 물·햇빛·흙을 맞춰 봐요.</p>' +
      '</div>' +
      '<div class="pg-controls">' + rows + '</div>' +
      '<button class="btn-gold" id="checkPlant" type="button">🌱 잘 자랐나 확인하기</button>' +
      '</div>';

    var checkBtn = document.getElementById('checkPlant');
    var plant = document.getElementById('pgPlant');
    var plantEmoji = document.getElementById('pgPlantEmoji');
    var statusEl = document.getElementById('pgStatus');

    function factorStatus(fid, v) {
      var r = task.ranges[fid];
      var f = FACTORS.filter(function (x) { return x.id === fid; })[0];
      if (v < r[0]) return { ok: false, dir: 'plus', msg: f.ko + '이(가) 부족해요' };
      if (v > r[1]) return { ok: false, dir: 'minus', msg: f.ko + '이(가) 너무 많아요' };
      return { ok: true, dir: null, msg: f.ko + '은(는) 딱 좋아요' };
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
      if (okCount === 3) statusEl.textContent = '🌸 모든 조건이 딱 좋아요! 확인을 눌러요.';
      else {
        var msgs = FACTORS.map(function (f) { return factorStatus(f.id, values[f.id]).msg; });
        statusEl.textContent = msgs.filter(function (m) { return m.indexOf('딱 좋아요') === -1; }).join(' · ') + ' (' + okCount + '/3 좋아요)';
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
        env.solve('식물이 활짝 폈어요! ' + task.plantKo + ' 멋져요!');
      } else {
        var bad = FACTORS.filter(function (f) { return !factorStatus(f.id, values[f.id]).ok; })[0];
        var st = factorStatus(bad.id, values[bad.id]);
        env.miss(st.msg + '. 반짝이는 버튼으로 맞춰 봐요.');
      }
    });

    refresh();
  }

  window.EGG_GAME_CONFIG = {
    id: 'plant-grow-lab', no: '07', world: 'science', worldLabel: 'Science World',
    title: 'Plant Grow Lab', subtitle: '식물 성장 실험실 · 물·햇빛·흙을 맞춰 꽃을 피워요',
    kicker: 'SCIENCE WORLD · 07 · PLANTS',
    mascot: { img: '../../assets/chars/char-raramong.jpg', name: '라라몽', line: '식물이 자라려면 물, 햇빛, 흙이 얼마나 필요할까요?' },
    howTo: [
      '맨 위 목표(물·햇빛·흙 칸 수)를 확인해요.',
      '− 와 + 버튼으로 세 가지를 목표에 맞춰요.',
      '모두 맞으면 식물이 활짝 펴요. 확인 버튼을 눌러요.'
    ],
    bandNotes: {
      baby: '0–3칸 · 정확히 한 값 맞추기',
      kids: '0–4칸 · 정확히 맞추기',
      junior: '0–5칸 · 범위(2–3칸) 안에 맞추기',
      explorer: '0–5칸 · 식물마다 필요한 조건 범위가 달라요'
    },
    learning: [
      '식물이 자라는 데 물·햇빛·흙이 필요함을 실험으로 배워요.',
      '목표 숫자(범위)와 내 조절값을 비교하며 수 감각을 키워요.',
      '너무 많아도 부족해도 안 된다는 것을 자연스럽게 익혀요.'
    ],
    sources: [
      { label: '식물의 기본 필요 조건', text: '식물은 물, 빛, 공기, 흙(영양분)이 자라는 데 필요하다는 초등 과학 교육과정의 기본 내용을 자체 요약. 선인장은 물이 적고 빛이 많은 곳, 고사리는 그늘과 물을 좋아한다는 일반적 설명은 RHS·키즈가드닝 등 공개 원예 자료의 통념 수준으로 어린이 눈높이에 맞춘 것입니다(2026-12-23 확인).' },
      { label: '단순화 안내', text: '이 놀이는 성장 조건을 0–5칸으로 단순화한 놀이 모델이며 실제 식물 재배 지침이 아닙니다.' }
    ],
    about: '물·햇빛·흙의 양을 − / + 버튼으로 조절해 목표 조건에 맞추면 식물이 씨앗→새싹→잎→꽃으로 자라는 시뮬레이션입니다.',
    badge: { emoji: '🌱', title: '식물 박사', line: '식물을 모두 활짝 꽃피웠어요! 식물 박사 칭호를 받았어요.', speech: '와, 식물을 모두 꽃피웠어요! 식물 박사 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
