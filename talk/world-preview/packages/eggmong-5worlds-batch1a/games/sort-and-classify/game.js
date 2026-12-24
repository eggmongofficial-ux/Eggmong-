/* EGGMONG 5 Worlds Batch 1A · 05 Brain World — Sort & Classify
   Mechanic: select an item card, then tap the rule bin it belongs to. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var EMOJI = {
    apple: '🍎', banana: '🍌', grape: '🍇', strawberry: '🍓', orange: '🍊', watermelon: '🍉',
    car: '🚗', bus: '🚌', bike: '🚲', plane: '✈️', train: '🚂', rocket: '🚀', ship: '⛵', heli: '🚁', tractor: '🚜', scooter: '🛴',
    dog: '🐶', cat: '🐱', rabbit: '🐰', panda: '🐼', fish: '🐟', bird: '🐦', lion: '🦁', frog: '🐸', turtle: '🐢', elephant: '🐘',
    pizza: '🍕', bread: '🍞', donut: '🍩', noodles: '🍜', burger: '🍔', sandwich: '🥪',
    butterfly: '🦋', bee: '🐝', carrot: '🥕', broccoli: '🥦', corn: '🌽', cucumber: '🥒', cabbage: '🥬',
    whale: '🐳', octopus: '🐙', giraffe: '🦒', fox: '🦊', bear: '🐻', cow: '🐮', chicken: '🐔', eagle: '🦅', dolphin: '🐬', snake: '🐍', worm: '🪱', snail: '🐌', hamster: '🐹',
    tree: '🌳', sunflower: '🌻', pine: '🌲', cactus: '🌵', flower: '🌸', sprout: '🌱', mushroom: '🍄',
    chair: '🪑', pencil: '✏️', rock: '🪨', cup: '☕', book: '📖', clock: '🕰️',
    circle: '⚪', triangle: '🔺', square: '🟦', circle2: '🟡', triangle2: '🔻', square2: '🟩', circle3: '🔵', square3: '🟥',
    sun: '☀️', rainbow: '🌈', cloud: '☁️', moon: '🌙', star: '⭐', owl: '🦉', firefly: '✨', icecream: '🍦', snowman: '⛄', glove: '🧤', watermelon2: '🍉'
  };
  function it(id, bin, label) { return { id: id, emoji: EMOJI[id] || '❓', label: label || '', bin: bin }; }

  var SETS = {
    baby: [
      { bins: [{ id: 'fruit', emoji: '🍎', label: '과일' }, { id: 'veh', emoji: '🚗', label: '탈것' }],
        items: [it('apple', 'fruit', '사과'), it('banana', 'fruit', '바나나'), it('car', 'veh', '자동차'), it('bus', 'veh', '버스')] },
      { bins: [{ id: 'ani', emoji: '🐾', label: '동물' }, { id: 'food', emoji: '🍽️', label: '음식' }],
        items: [it('dog', 'ani', '강아지'), it('cat', 'ani', '고양이'), it('pizza', 'food', '피자'), it('bread', 'food', '빵')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: '과일' }, { id: 'ani', emoji: '🐾', label: '동물' }],
        items: [it('strawberry', 'fruit', '딸기'), it('grape', 'fruit', '포도'), it('rabbit', 'ani', '토끼'), it('panda', 'ani', '판다')] },
      { bins: [{ id: 'veh', emoji: '🚗', label: '탈것' }, { id: 'food', emoji: '🍽️', label: '음식' }],
        items: [it('bike', 'veh', '자전거'), it('plane', 'veh', '비행기'), it('donut', 'food', '도넛'), it('noodles', 'food', '국수')] },
      { bins: [{ id: 'ani', emoji: '🐾', label: '동물' }, { id: 'veh', emoji: '🚗', label: '탈것' }],
        items: [it('fish', 'ani', '물고기'), it('bird', 'ani', '새'), it('rocket', 'veh', '로켓'), it('train', 'veh', '기차')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: '과일' }, { id: 'ani', emoji: '🐾', label: '동물' }],
        items: [it('orange', 'fruit', '오렌지'), it('watermelon', 'fruit', '수박'), it('lion', 'ani', '사자'), it('frog', 'ani', '개구리')] }
    ],
    kids: [
      { bins: [{ id: 'fly', emoji: '🕊️', label: '날 수 있어요' }, { id: 'noFly', emoji: '🐾', label: '날 수 없어요' }],
        items: [it('butterfly', 'fly', '나비'), it('bird', 'fly', '새'), it('bee', 'fly', '꿀벌'), it('dog', 'noFly', '강아지'), it('turtle', 'noFly', '거북'), it('elephant', 'noFly', '코끼리')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: '과일' }, { id: 'veg', emoji: '🥕', label: '채소' }],
        items: [it('apple', 'fruit', '사과'), it('banana', 'fruit', '바나나'), it('grape', 'fruit', '포도'), it('carrot', 'veg', '당근'), it('broccoli', 'veg', '브로콜리'), it('corn', 'veg', '옥수수')] },
      { bins: [{ id: 'veh', emoji: '🚗', label: '탈것' }, { id: 'ani', emoji: '🐾', label: '동물' }],
        items: [it('car', 'veh', '자동차'), it('train', 'veh', '기차'), it('ship', 'veh', '배'), it('cat', 'ani', '고양이'), it('rabbit', 'ani', '토끼'), it('panda', 'ani', '판다')] },
      { bins: [{ id: 'round', emoji: '⚪', label: '동그란 것' }, { id: 'boxy', emoji: '📦', label: '네모난 것' }],
        items: [it('circle', 'round', '공'), it('sun', 'round', '해'), it('clock', 'round', '시계'), it('book', 'boxy', '책'), it('bread', 'boxy', '식빵'), it('chair', 'boxy', '의자')] },
      { bins: [{ id: 'water', emoji: '🌊', label: '물에 살아요' }, { id: 'land', emoji: '🌳', label: '땅에 살아요' }],
        items: [it('fish', 'water', '물고기'), it('whale', 'water', '고래'), it('octopus', 'water', '문어'), it('lion', 'land', '사자'), it('giraffe', 'land', '기린'), it('elephant', 'land', '코끼리')] },
      { bins: [{ id: 'veh', emoji: '🚗', label: '탈것' }, { id: 'food', emoji: '🍽️', label: '음식' }],
        items: [it('plane', 'veh', '비행기'), it('bus', 'veh', '버스'), it('bike', 'veh', '자전거'), it('pizza', 'food', '피자'), it('sandwich', 'food', '샌드위치'), it('noodles', 'food', '국수')] }
    ],
    junior: [
      { bins: [{ id: 'c', emoji: '⚪', label: '동그라미' }, { id: 't', emoji: '🔺', label: '세모' }, { id: 's', emoji: '🟦', label: '네모' }],
        items: [it('circle', 'c', '동그라미'), it('triangle', 't', '세모'), it('square', 's', '네모'), it('circle2', 'c', '동그라미'), it('triangle2', 't', '세모'), it('square2', 's', '네모')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: '과일' }, { id: 'veg', emoji: '🥕', label: '채소' }, { id: 'veh', emoji: '🚗', label: '탈것' }],
        items: [it('apple', 'fruit', '사과'), it('grape', 'fruit', '포도'), it('carrot', 'veg', '당근'), it('broccoli', 'veg', '브로콜리'), it('train', 'veh', '기차'), it('plane', 'veh', '비행기')] },
      { bins: [{ id: 'ani', emoji: '🐾', label: '동물' }, { id: 'plant', emoji: '🌳', label: '식물' }, { id: 'thing', emoji: '📦', label: '물건' }],
        items: [it('lion', 'ani', '사자'), it('whale', 'ani', '고래'), it('pine', 'plant', '소나무'), it('sunflower', 'plant', '해바라기'), it('chair', 'thing', '의자'), it('pencil', 'thing', '연필')] },
      { bins: [{ id: 'sea', emoji: '🌊', label: '바다' }, { id: 'forest', emoji: '🌲', label: '숲' }, { id: 'farm', emoji: '🚜', label: '농장' }],
        items: [it('whale', 'sea', '고래'), it('octopus', 'sea', '문어'), it('fox', 'forest', '여우'), it('bear', 'forest', '곰'), it('cow', 'farm', '소'), it('chicken', 'farm', '닭')] },
      { bins: [{ id: 'spring', emoji: '🌸', label: '봄' }, { id: 'summer', emoji: '🌞', label: '여름' }, { id: 'winter', emoji: '❄️', label: '겨울' }],
        items: [it('flower', 'spring', '벚꽃'), it('sprout', 'spring', '새싹'), it('watermelon', 'summer', '수박'), it('icecream', 'summer', '아이스크림'), it('snowman', 'winter', '눈사람'), it('glove', 'winter', '장갑')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: '과일' }, { id: 'veg', emoji: '🥕', label: '채소' }, { id: 'ani', emoji: '🐾', label: '동물' }],
        items: [it('strawberry', 'fruit', '딸기'), it('orange', 'fruit', '오렌지'), it('cucumber', 'veg', '오이'), it('cabbage', 'veg', '양배추'), it('rabbit', 'ani', '토끼'), it('hamster', 'ani', '햄스터')] }
    ],
    explorer: [
      { bins: [{ id: 'fly', emoji: '🕊️', label: '날아요' }, { id: 'swim', emoji: '🌊', label: '헤엄쳐요' }, { id: 'walk', emoji: '🐾', label: '걸어요' }],
        items: [it('eagle', 'fly', '독수리'), it('butterfly', 'fly', '나비'), it('bee', 'fly', '꿀벌'), it('fish', 'swim', '물고기'), it('dolphin', 'swim', '돌고래'), it('octopus', 'swim', '문어'), it('dog', 'walk', '강아지'), it('elephant', 'walk', '코끼리'), it('turtle', 'walk', '거북')] },
      { bins: [{ id: 'two', emoji: '🐦', label: '두 발' }, { id: 'four', emoji: '🐘', label: '네 발' }, { id: 'none', emoji: '🐍', label: '다리 없음' }],
        items: [it('bird', 'two', '새'), it('chicken', 'two', '닭'), it('dog', 'four', '강아지'), it('cat', 'four', '고양이'), it('cow', 'four', '소'), it('snake', 'none', '뱀'), it('worm', 'none', '지렁이'), it('snail', 'none', '달팽이')] },
      { bins: [{ id: 'alive', emoji: '🌱', label: '살아 있어요' }, { id: 'notalive', emoji: '🪨', label: '살아 있지 않아요' }],
        items: [it('tree', 'alive', '나무'), it('flower', 'alive', '꽃'), it('cat', 'alive', '고양이'), it('bird', 'alive', '새'), it('rock', 'notalive', '돌'), it('pencil', 'notalive', '연필'), it('cup', 'notalive', '컵'), it('book', 'notalive', '책')] },
      { bins: [{ id: 'c', emoji: '⚪', label: '둥글어요' }, { id: 't', emoji: '🔺', label: '뾰족해요' }, { id: 's', emoji: '🟦', label: '네모나요' }],
        items: [it('circle', 'c', '동그라미'), it('circle2', 'c', '동그라미'), it('circle3', 'c', '동그라미'), it('triangle', 't', '세모'), it('triangle2', 't', '세모'), it('square', 's', '네모'), it('square2', 's', '네모'), it('square3', 's', '네모')] },
      { bins: [{ id: 'ani', emoji: '🐾', label: '동물' }, { id: 'plant', emoji: '🌳', label: '식물' }, { id: 'veh', emoji: '🚗', label: '탈것' }],
        items: [it('giraffe', 'ani', '기린'), it('whale', 'ani', '고래'), it('cactus', 'plant', '선인장'), it('pine', 'plant', '참나무'), it('heli', 'veh', '헬리콥터'), it('tractor', 'veh', '트랙터'), it('scooter', 'veh', '킥보드')] },
      { bins: [{ id: 'day', emoji: '☀️', label: '낮에 봐요' }, { id: 'night', emoji: '🌙', label: '밤에 봐요' }],
        items: [it('sun', 'day', '해'), it('rainbow', 'day', '무지개'), it('cloud', 'day', '구름'), it('bird', 'day', '새'), it('moon', 'night', '달'), it('star', 'night', '별'), it('owl', 'night', '부엉이'), it('firefly', 'night', '반딧불이')] }
    ]
  };

  function buildTasks(band) {
    var sets = SETS[band] || SETS.kids;
    return sets.map(function (s, idx) {
      return {
        id: 'sort-' + band + '-' + idx,
        bins: s.bins,
        items: s.items,
        instruction: '물건을 골라 알맞은 규칙의 상자에 넣어요!',
        hint: '물건이 무엇인지 생각하고 상자의 이름을 살펴봐요.',
        speak: '물건을 골라 알맞은 규칙의 상자에 넣어요.'
      };
    });
  }

  function renderTask(task, env) {
    var selected = null;
    var placed = 0;
    var binsHtml = task.bins.map(function (b) {
      return '<button class="sort-bin" type="button" data-bin="' + b.id + '">' +
        '<span class="bin-emoji" aria-hidden="true">' + b.emoji + '</span>' +
        '<span class="bin-label">' + esc(b.label) + '</span>' +
        '<span class="bin-items" data-bin-items="' + b.id + '"></span>' +
        '<span class="bin-count" data-bin-count="' + b.id + '">0개</span>' +
        '</button>';
    }).join('');
    var itemsHtml = task.items.map(function (item) {
      return '<button class="sort-item" type="button" data-id="' + item.id + '">' +
        '<span class="sort-emoji" aria-hidden="true">' + item.emoji + '</span>' +
        '<span class="sort-item-label">' + esc(item.label) + '</span>' +
        '</button>';
    }).join('');
    env.stage.innerHTML = '<div class="sort-wrap">' +
      '<div class="sort-bins" data-count="' + task.bins.length + '" id="sortBins">' + binsHtml + '</div>' +
      '<div class="sort-tray" id="sortTray">' + itemsHtml + '</div>' +
      '</div>';

    var tray = document.getElementById('sortTray');
    var binsEl = document.getElementById('sortBins');

    function itemById(id) {
      for (var i = 0; i < task.items.length; i++) if (task.items[i].id === id) return task.items[i];
      return null;
    }
    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      if (!selected) {
        var first = tray.querySelector('.sort-item:not(.is-done)');
        if (first) { first.classList.add('is-glow'); selected = first.getAttribute('data-id'); first.classList.add('is-selected'); }
      }
      var it = itemById(selected);
      if (!it) return;
      var bin = binsEl.querySelector('.sort-bin[data-bin="' + it.bin + '"]');
      if (bin) bin.classList.add('is-glow');
      window.setTimeout(clearGlow, 2600);
    });

    tray.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.sort-item') : null;
      if (!btn || btn.classList.contains('is-done')) return;
      clearGlow();
      Array.prototype.forEach.call(tray.querySelectorAll('.sort-item'), function (el) { el.classList.remove('is-selected'); });
      if (selected === btn.getAttribute('data-id')) { selected = null; return; }
      selected = btn.getAttribute('data-id');
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('이제 알맞은 상자를 눌러요.', 'good');
    });

    binsEl.addEventListener('click', function (ev) {
      var bin = ev.target.closest ? ev.target.closest('.sort-bin') : null;
      if (!bin) return;
      if (!selected) { env.miss('먼저 아래에서 물건을 하나 골라요.'); return; }
      var it = itemById(selected);
      var btn = tray.querySelector('.sort-item[data-id="' + selected + '"]');
      if (it.bin === bin.getAttribute('data-bin')) {
        clearGlow();
        var slot = bin.querySelector('.bin-items');
        var mini = document.createElement('span');
        mini.textContent = it.emoji;
        slot.appendChild(mini);
        if (btn) { btn.classList.remove('is-selected'); btn.classList.add('is-done'); }
        var cnt = bin.querySelector('.bin-count');
        var n = slot.children.length;
        if (cnt) cnt.textContent = n + '개';
        selected = null;
        placed += 1;
        EGG.SFX.pop();
        if (placed === task.items.length) {
          env.solve('모두 알맞은 상자에 넣었어요! 분류 달인!');
        } else {
          env.setHint('좋아요! 다음 물건을 골라요.', 'good');
        }
      } else {
        bin.classList.add('is-shake');
        window.setTimeout(function () { bin.classList.remove('is-shake'); }, 420);
        env.miss('이 상자가 아니에요. 어떤 규칙의 상자인지 다시 생각해 봐요.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'sort-and-classify', no: '05', world: 'brain', worldLabel: 'Brain World',
    title: 'Sort & Classify', subtitle: '규칙별 분류함 넣기 · 물건을 알맞은 상자에 넣어요',
    kicker: 'BRAIN WORLD · 05 · CLASSIFY',
    mascot: { img: '../../assets/chars/char-jjamong.jpg', name: '짜몽', line: '물건들이 어느 상자에 들어갈지 같이 생각해 봐요!' },
    howTo: [
      '아래 물건 하나를 눌러 고르세요.',
      '규칙이 적힌 상자 중 알맞은 곳을 누르면 쏙 들어가요.',
      '상자가 다르면 부드럽게 알려줘요. 벌점은 없어요.'
    ],
    bandNotes: {
      baby: '2개 상자 · 물건 4개',
      kids: '2개 상자 · 물건 6개 (날다/과일·채소 등)',
      junior: '3개 상자 · 물건 6개 (모양·계절·사는 곳)',
      explorer: '3개 상자 · 물건 8–9개 (이동 방법·다리 수·살아 있음)'
    },
    learning: [
      '공통점과 차이를 찾아 기준에 따라 묶는 분류 능력을 키워요.',
      '동물·식물·사물·모양·계절 등 주변 세계의 개념을 정리해요.',
      'EXPLORER는 여러 기준(이동 방법, 다리 수, 살아 있음)으로 추론해요.'
    ],
    sources: [
      { label: '분류 기준', text: '유아·초등 기본 개념 범주(과일/채소, 탈것, 동물의 이동 방법과 다리 수, 생물/비생물)를 자체 정리한 것. 외부 문항 복제 없음.' }
    ],
    about: '물건 카드를 골라 규칙(상자 이름)에 맞는 상자에 넣는 분류 놀이입니다. 단계가 올라갈수록 상자 수와 기준이 세밀해져요.',
    badge: { emoji: '🗂️', title: '분류 달인', line: '모든 물건을 제자리에 넣었어요! 규칙을 잘 찾았어요.', speech: '와, 물건을 모두 알맞게 분류했어요! 분류 달인 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
