/* EGGMONG 5 Worlds Batch 1A · 06 Science World — Solar System Orbit
   Mechanic: pick a planet card, then tap its orbit slot; place planets in order from the Sun. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var PLANETS = [
    { id: 'mercury', ko: '수성', en: 'Mercury', color: '#B0BEC5', fact: '수성은 태양에서 가장 가까운 작은 행성이에요.' },
    { id: 'venus', ko: '금성', en: 'Venus', color: '#FFD54F', fact: '금성은 두꺼운 구름 때문에 가장 뜨거운 행성이에요.' },
    { id: 'earth', ko: '지구', en: 'Earth', color: '#64B5F6', fact: '지구는 우리가 사는 행성이에요.' },
    { id: 'mars', ko: '화성', en: 'Mars', color: '#FF8A65', fact: '화성은 흙이 붉어서 붉은 행성이라고 해요.' },
    { id: 'jupiter', ko: '목성', en: 'Jupiter', color: '#FFB477', fact: '목성은 태양계에서 가장 큰 행성이에요.' },
    { id: 'saturn', ko: '토성', en: 'Saturn', color: '#E6C79C', fact: '토성은 멋진 고리(링)를 가진 행성이에요.' },
    { id: 'uranus', ko: '천왕성', en: 'Uranus', color: '#75DCC1', fact: '천왕성은 옆으로 누워 도는 얼음 행성이에요.' },
    { id: 'neptune', ko: '해왕성', en: 'Neptune', color: '#7986CB', fact: '해왕성은 태양에서 가장 멀고 바람이 아주 세요.' }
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
        instruction: '태양에서 가까운 순서대로 행성을 궤도에 놓아요!',
        hint: '수성 → 금성 → 지구 → 화성 순서로, 태양에서 가까워지는 거리를 떠올려 봐요.',
        speak: '태양에서 가까운 순서대로 행성을 궤도에 놓아요.'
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
      slots += '<button class="ss-slot" type="button" data-slot="' + i + '" data-r="' + pos.r + '" style="left:' + pos.left.toFixed(2) + '%;top:' + pos.top.toFixed(2) + '%" aria-label="궤도 ' + (i + 1) + '번">' + (i + 1) + '</button>';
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
      '<p class="ss-fact" id="ssFact">1번 궤도가 태양에서 가장 가까워요.</p>' +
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
      env.setHint('이제 이 행성이 들어갈 궤도를 눌러요.', 'good');
    });

    orbit.addEventListener('click', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.ss-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('먼저 아래에서 행성을 하나 골라요.'); return; }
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
          env.solve('태양계 궤도를 완성했어요! 천체 탐험가!');
        } else {
          env.setHint('좋아요! 다음 행성을 놓아요.', 'good');
        }
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('이 궤도가 아니에요. 태양에서 더 가까운 순서를 생각해 봐요.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'solar-system-orbit', no: '06', world: 'science', worldLabel: 'Science World',
    title: 'Solar System Orbit', subtitle: '행성 순서 배치 & 궤도 탐험 · 태양에서 가까운 순서대로 놓아요',
    kicker: 'SCIENCE WORLD · 06 · SPACE',
    mascot: { img: '../../assets/chars/char-byeolsarang.jpg', name: '별사랑', line: '태양에서 가까운 순서대로 행성을 궤도에 놓아 봐요!' },
    howTo: [
      '아래에서 행성 카드를 하나 눌러 고르세요.',
      '궤도의 번호(1번부터)를 눌러 행성을 놓아요.',
      '1번이 태양에서 가장 가까운 궤도예요. 틀리면 벌점 없이 다시 놓아요.'
    ],
    bandNotes: {
      baby: '4개 행성 (수성·금성·지구·화성)',
      kids: '6개 행성 (+목성·토성)',
      junior: '7개 행성 (+천왕성)',
      explorer: '8개 행성 전체 (+해왕성)'
    },
    learning: [
      '태양계 행성 8개의 이름과 태양에서 가까운 순서를 익혀요.',
      '각 행성의 대표 특징(가장 큰 행성, 고리, 붉은 흙 등)을 배워요.',
      '"순서"와 "거리" 개념을 시각적으로 이해해요.'
    ],
    sources: [
      { label: 'NASA Solar System Exploration', text: '행성 순서(수성·금성·지구·화성·목성·토성·천왕성·해왕성)와 대표 특징은 NASA Solar System Exploration(https://science.nasa.gov/solar-system/)의 공개 설명 기준. 2026-12-23 확인. 사실 문장은 어린이 눈높이로 요약.' },
      { label: '안내', text: '궤도 간격·크기는 실제 비율이 아닌 놀이용 단순화입니다. 명왕성은 왜소행성으로 이 놀이의 8행성에 포함하지 않았어요.' }
    ],
    about: '행성 카드를 골라 태양에서 가까운 순서대로 궤도에 놓는 놀이입니다. 놓을 때마다 그 행성의 대표 특징을 한 문장으로 알려줘요.',
    badge: { emoji: '🪐', title: '천체 탐험가', line: '태양계 8행성을 모두 궤도에 놓았어요! 다음엔 별자리 탐험에 도전해요.', speech: '와, 태양계 궤도를 완성했어요! 천체 탐험가 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
