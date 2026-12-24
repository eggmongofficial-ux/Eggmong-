/* EGGMONG 5 Worlds Batch 1A · 14 Life World — Healthy Lunchbox Maker
   Mechanic: choose foods and place them in the matching lunchbox compartment (veg·fruit / grain / protein) to fill the balanced meal card. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var FOODS = {
    rice: { emoji: '🍚', ko: '밥', group: 'grain' },
    bread: { emoji: '🍞', ko: '식빵', group: 'grain' },
    noodles: { emoji: '🍜', ko: '국수', group: 'grain' },
    cereal: { emoji: '🥣', ko: '시리얼', group: 'grain' },
    potato: { emoji: '🥔', ko: '감자', group: 'grain' },
    riceball: { emoji: '🍙', ko: '주먹밥', group: 'grain' },
    pasta: { emoji: '🍝', ko: '파스타', group: 'grain' },
    corn: { emoji: '🌽', ko: '옥수수', group: 'grain' },
    broccoli: { emoji: '🥦', ko: '브로콜리', group: 'veg' },
    carrot: { emoji: '🥕', ko: '당근', group: 'veg' },
    apple: { emoji: '🍎', ko: '사과', group: 'veg' },
    banana: { emoji: '🍌', ko: '바나나', group: 'veg' },
    tomato: { emoji: '🍅', ko: '토마토', group: 'veg' },
    cucumber: { emoji: '🥒', ko: '오이', group: 'veg' },
    grape: { emoji: '🍇', ko: '포도', group: 'veg' },
    strawberry: { emoji: '🍓', ko: '딸기', group: 'veg' },
    cabbage: { emoji: '🥬', ko: '양배추', group: 'veg' },
    orange: { emoji: '🍊', ko: '오렌지', group: 'veg' },
    watermelon: { emoji: '🍉', ko: '수박', group: 'veg' },
    egg: { emoji: '🥚', ko: '달걀', group: 'protein' },
    chicken: { emoji: '🍗', ko: '닭고기', group: 'protein' },
    fish: { emoji: '🐟', ko: '생선', group: 'protein' },
    beans: { emoji: '🫘', ko: '콩', group: 'protein' },
    cheese: { emoji: '🧀', ko: '치즈', group: 'protein' },
    steak: { emoji: '🥩', ko: '고기', group: 'protein' },
    shrimp: { emoji: '🍤', ko: '새우', group: 'protein' },
    nuts: { emoji: '🥜', ko: '견과', group: 'protein' }
  };
  var GROUPS = [
    { id: 'veg', ko: '채소·과일', emoji: '🥦' },
    { id: 'grain', ko: '곡물', emoji: '🍚' },
    { id: 'protein', ko: '단백질', emoji: '🍗' }
  ];

  function f(id) { return { id: id, group: FOODS[id].group, emoji: FOODS[id].emoji, ko: FOODS[id].ko }; }

  var SETS = {
    baby: [
      { needs: { veg: 1, grain: 1, protein: 1 }, shelf: ['rice', 'bread', 'broccoli', 'apple', 'egg', 'chicken'], pre: {} },
      { needs: { veg: 1, grain: 1, protein: 1 }, shelf: ['noodles', 'potato', 'carrot', 'banana', 'fish', 'cheese'], pre: {} },
      { needs: { veg: 1, grain: 1, protein: 1 }, shelf: ['riceball', 'bread', 'tomato', 'grape', 'beans', 'egg'], pre: {} },
      { needs: { veg: 1, grain: 1, protein: 1 }, shelf: ['cereal', 'rice', 'cucumber', 'strawberry', 'chicken', 'fish'], pre: {} },
      { needs: { veg: 1, grain: 1, protein: 1 }, shelf: ['pasta', 'bread', 'cabbage', 'orange', 'shrimp', 'beans'], pre: {} },
      { needs: { veg: 1, grain: 1, protein: 1 }, shelf: ['rice', 'noodles', 'carrot', 'watermelon', 'egg', 'cheese'], pre: {} }
    ],
    kids: [
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['rice', 'bread', 'broccoli', 'carrot', 'apple', 'egg', 'chicken', 'cheese'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['noodles', 'riceball', 'tomato', 'cucumber', 'banana', 'fish', 'beans', 'potato'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['cereal', 'bread', 'cabbage', 'grape', 'strawberry', 'egg', 'shrimp', 'corn'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['rice', 'pasta', 'carrot', 'broccoli', 'orange', 'chicken', 'cheese', 'beans'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['riceball', 'noodles', 'tomato', 'cabbage', 'watermelon', 'fish', 'egg', 'bread'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['bread', 'corn', 'apple', 'carrot', 'cucumber', 'beans', 'chicken', 'cheese'], pre: {} }
    ],
    junior: [
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['rice', 'bread', 'noodles', 'broccoli', 'carrot', 'apple', 'grape', 'egg', 'chicken', 'cheese'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['pasta', 'potato', 'cereal', 'tomato', 'cucumber', 'banana', 'orange', 'fish', 'beans', 'shrimp'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['riceball', 'corn', 'bread', 'cabbage', 'strawberry', 'watermelon', 'egg', 'steak', 'nuts', 'cheese'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['rice', 'noodles', 'cereal', 'carrot', 'broccoli', 'grape', 'banana', 'chicken', 'fish', 'egg'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['bread', 'pasta', 'potato', 'tomato', 'cabbage', 'apple', 'orange', 'beans', 'shrimp', 'steak'], pre: {} },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['rice', 'corn', 'riceball', 'cucumber', 'carrot', 'watermelon', 'grape', 'egg', 'cheese', 'nuts'], pre: {} }
    ],
    explorer: [
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['rice', 'broccoli', 'carrot', 'apple', 'egg', 'chicken'], pre: { grain: ['rice'], protein: ['egg'] } },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['bread', 'tomato', 'cucumber', 'banana', 'fish', 'cheese'], pre: { grain: ['bread'], protein: ['fish'] } },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['noodles', 'cabbage', 'grape', 'orange', 'beans', 'shrimp'], pre: { grain: ['noodles'], protein: ['beans'] } },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['cereal', 'carrot', 'strawberry', 'watermelon', 'steak', 'egg'], pre: { grain: ['cereal'], protein: ['steak'] } },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['rice', 'broccoli', 'tomato', 'grape', 'chicken', 'nuts'], pre: { grain: ['rice'], protein: ['chicken'] } },
      { needs: { veg: 2, grain: 1, protein: 1 }, shelf: ['pasta', 'cucumber', 'cabbage', 'apple', 'fish', 'cheese'], pre: { grain: ['pasta'], protein: ['fish'] } }
    ]
  };

  function buildTasks(band) {
    var sets = SETS[band] || SETS.kids;
    return sets.map(function (s, idx) {
      var foods = s.shelf.map(function (id) { return { id: id, group: FOODS[id].group }; });
      var pre = {};
      GROUPS.forEach(function (g) { pre[g.id] = (s.pre && s.pre[g.id]) ? s.pre[g.id].slice() : []; });
      return {
        id: 'lunch-' + band + '-' + idx,
        needs: s.needs,
        prefilled: pre,
        foods: foods,
        instruction: '균형 도시락이 되도록 세 칸을 골고루 채워요!',
        hint: '초록 칸에는 채소·과일, 노란 칸에는 곡물, 분홍 칸에는 단백질 음식을 넣어요.',
        speak: '균형 도시락이 되도록 세 칸을 골고루 채워요.'
      };
    });
  }

  function renderTask(task, env) {
    var counts = {};
    GROUPS.forEach(function (g) { counts[g.id] = (task.prefilled[g.id] || []).length; });
    var selected = null;

    function compHtml(g) {
      var need = task.needs[g.id];
      var pre = (task.prefilled[g.id] || []).map(function (id) {
        return '<span class="is-pre" data-pre="' + id + '">' + FOODS[id].emoji + '</span>';
      }).join('');
      return '<button class="lb-compartment" type="button" data-group="' + g.id + '">' +
        '<span class="lb-comp-title">' + g.emoji + ' ' + g.ko + ' <b class="lb-count" data-count="' + g.id + '">' + counts[g.id] + '/' + need + '</b></span>' +
        '<span class="lb-items" data-items="' + g.id + '">' + pre + '</span>' +
        '</button>';
    }
    var trayHtml = task.foods.map(function (fd) {
      var x = FOODS[fd.id];
      return '<button class="lb-food" type="button" data-id="' + fd.id + '" data-group="' + fd.group + '">' +
        '<span aria-hidden="true">' + x.emoji + '</span><span class="lb-food-name">' + esc(x.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML = '<div class="lb-wrap">' +
      '<div class="lb-box" id="lbBox">' + GROUPS.map(compHtml).join('') + '</div>' +
      '<p class="pat-note">음식을 골라 알맞은 칸을 눌러요. (채소·과일 2칸 · 곡물 1칸 · 단백질 1칸)</p>' +
      '<div class="lb-tray" id="lbTray">' + trayHtml + '</div>' +
      '<button class="btn-gold" type="button" id="checkLunch">🍱 도시락 완성!</button>' +
      '</div>';

    var trayEl = document.getElementById('lbTray');
    var boxEl = document.getElementById('lbBox');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    function needsMore() {
      return GROUPS.some(function (g) { return counts[g.id] < task.needs[g.id]; });
    }
    function nextMissingGroup() {
      for (var i = 0; i < GROUPS.length; i++) if (counts[GROUPS[i].id] < task.needs[GROUPS[i].id]) return GROUPS[i].id;
      return null;
    }
    env.onGlow(function () {
      clearGlow();
      if (!selected) {
        var first = trayEl.querySelector('.lb-food:not(.is-used)');
        if (first) { selected = first.getAttribute('data-id'); first.classList.add('is-selected'); }
      }
      if (!selected) return;
      var grp = null;
      for (var i = 0; i < task.foods.length; i++) if (task.foods[i].id === selected) grp = task.foods[i].group;
      var comp = boxEl.querySelector('.lb-compartment[data-group="' + grp + '"]');
      if (comp) comp.classList.add('is-glow');
      var card = trayEl.querySelector('.lb-food[data-id="' + selected + '"]');
      if (card) card.classList.add('is-glow');
      window.setTimeout(clearGlow, 2600);
    });

    trayEl.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.lb-food') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      Array.prototype.forEach.call(trayEl.querySelectorAll('.lb-food'), function (el) { el.classList.remove('is-selected'); });
      if (selected === btn.getAttribute('data-id')) { selected = null; return; }
      selected = btn.getAttribute('data-id');
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('이제 어느 칸에 넣을지 칸을 눌러요.', 'good');
    });

    boxEl.addEventListener('click', function (ev) {
      var comp = ev.target.closest ? ev.target.closest('.lb-compartment') : null;
      if (!comp) return;
      if (!selected) { env.miss('먼저 아래에서 음식을 하나 골라요.'); return; }
      var grp = comp.getAttribute('data-group');
      var fd = null;
      for (var i = 0; i < task.foods.length; i++) if (task.foods[i].id === selected) fd = task.foods[i];
      if (!fd || fd.group !== grp) {
        comp.classList.add('is-shake');
        window.setTimeout(function () { comp.classList.remove('is-shake'); }, 420);
        env.miss('이 칸이 아니에요. 음식이 어느 영양소인지 다시 생각해 봐요.');
        return;
      }
      if (counts[grp] >= task.needs[grp]) {
        env.miss('이 칸은 이미 가득 찼어요. 다른 칸에 넣어 봐요.');
        return;
      }
      clearGlow();
      var items = boxEl.querySelector('.lb-items[data-items="' + grp + '"]');
      var sp = document.createElement('span');
      sp.textContent = FOODS[fd.id].emoji;
      items.appendChild(sp);
      counts[grp] += 1;
      var cnt = boxEl.querySelector('.lb-count[data-count="' + grp + '"]');
      cnt.textContent = counts[grp] + '/' + task.needs[grp];
      var card = trayEl.querySelector('.lb-food[data-id="' + selected + '"]');
      if (card) { card.classList.remove('is-selected'); card.classList.add('is-used'); }
      selected = null;
      EGG.SFX.pop();
      if (!needsMore()) env.setHint('세 칸을 골고루 채웠어요! 도시락 완성 버튼을 눌러요.', 'good');
      else env.setHint('좋아요! 다음 음식을 골라요.', 'good');
    });

    document.getElementById('checkLunch').addEventListener('click', function () {
      if (!needsMore()) {
        env.solve('균형 도시락 완성! 골고루 먹는 멋진 식사예요!');
      } else {
        var gid = nextMissingGroup();
        var g = GROUPS.filter(function (x) { return x.id === gid; })[0];
        env.miss((g ? g.ko : '') + ' 칸이 아직 비었어요. 거기에 맞는 음식을 넣어요.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'healthy-lunchbox-maker', no: '14', world: 'life', worldLabel: 'Life World',
    title: 'Healthy Lunchbox Maker', subtitle: '균형 도시락 만들기 · 골고루 세 칸을 채워요',
    kicker: 'LIFE WORLD · 14 · HEALTHY EATING',
    mascot: { img: '../../assets/chars/char-raramong.jpg', name: '라라몽', line: '골고루 먹으면 기운이 쑥쑥! 균형 도시락을 만들어 봐요.' },
    howTo: [
      '아래 음식 하나를 눌러 고르세요.',
      '음식이 속한 칸(채소·과일 / 곡물 / 단백질)을 누르면 쏙 들어가요.',
      '세 칸이 모두 채워지면 🍱 도시락 완성! 버튼을 눌러요.'
    ],
    bandNotes: {
      baby: '음식 3개 (채소·과일 1 · 곡물 1 · 단백질 1)',
      kids: '음식 4개 (채소·과일 2 · 곡물 1 · 단백질 1)',
      junior: '음식 4개 · 헷갈리는 음식 많이',
      explorer: '이미 일부가 담긴 도시락에서 빠진 칸만 채우기'
    },
    learning: [
      '음식을 채소·과일 / 곡물 / 단백질 세 가지로 나눠 봐요.',
      '"골고루 먹으면 좋다"는 균형 식사의 기본 감각을 익혀요.',
      'EXPLORER는 빠진 영양소를 찾아 채워요.'
    ],
    sources: [
      { label: 'USDA MyPlate', text: '미국 농무부 USDA "MyPlate" 시각 가이드(접시의 절반은 과일·채소, 나머지 절반은 곡물과 단백질)를 어린이 3칸 도시락(채소·과일 / 곡물 / 단백질)으로 단순화 (https://www.myplate.gov/, 2026-12-23 확인).' },
      { label: '안내', text: '의학적 진단·다이어트 강요·체중 관리를 위한 내용이 아닙니다. 알레르기 등 개인 사정을 판단하지 않는 단순 영양소 분류 놀이입니다.' }
    ],
    about: '음식 카드를 골라 도시락의 알맞은 칸(채소·과일 / 곡물 / 단백질)에 채우는 식생활 놀이입니다. USDA MyPlate의 균형 식사 개념을 어린이 눈높이로 단순화했어요.',
    badge: { emoji: '🍱', title: '도시락 셰프', line: '골고루 담은 멋진 도시락을 완성했어요! 도시락 셰프 칭호를 받았어요.', speech: '와, 균형 도시락을 완성했어요! 도시락 셰프 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
