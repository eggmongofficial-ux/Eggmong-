/* EGGMONG 5 Worlds Batch 1A · 08 Science World — Magnet Lab
   Mechanic: test each object on the magnet; magnetic ones stick, others fall to the "not magnetic" tray. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var LIB = {
    clip: { emoji: '🖇️', label: '종이클립', magnetic: true, note: '철로 만든 종이클립은 자석에 붙어요.' },
    nail: { emoji: '🔩', label: '철 못', magnetic: true, note: '철 못은 자석에 붙어요.' },
    key: { emoji: '🔑', label: '철 열쇠', magnetic: true, note: '철로 만든 열쇠는 자석에 붙어요.' },
    scissors: { emoji: '✂️', label: '가위', magnetic: true, note: '강철 날이 있는 가위는 자석에 붙어요.' },
    spoon: { emoji: '🥄', label: '스테인리스 숟가락', magnetic: true, note: '스테인리스(철이 든 금속) 숟가락은 자석에 붙어요.' },
    screwdriver: { emoji: '🪛', label: '드라이버', magnetic: true, note: '철로 만든 드라이버는 자석에 붙어요.' },
    paper: { emoji: '📄', label: '종이', magnetic: false, note: '종이는 자석에 붙지 않아요.' },
    crayon: { emoji: '🖍️', label: '크레용', magnetic: false, note: '크레용은 자석에 붙지 않아요.' },
    wood: { emoji: '🪵', label: '나무 토막', magnetic: false, note: '나무는 자석에 붙지 않아요.' },
    button: { emoji: '🔘', label: '플라스틱 단추', magnetic: false, note: '플라스틱은 자석에 붙지 않아요.' },
    duck: { emoji: '🦆', label: '고무 오리', magnetic: false, note: '고무는 자석에 붙지 않아요.' },
    can: { emoji: '🥫', label: '알루미늄 캔', magnetic: false, note: '알루미늄은 금속이지만 자석에 붙지 않아요.' },
    coin: { emoji: '🪙', label: '구리 동전', magnetic: false, note: '구리는 자석에 붙지 않아요.' },
    glass: { emoji: '🔮', label: '유리 구슬', magnetic: false, note: '유리는 자석에 붙지 않아요.' },
    bottle: { emoji: '🧴', label: '플라스틱 병', magnetic: false, note: '플라스틱은 자석에 붙지 않아요.' }
  };

  var SETS = {
    baby: [
      ['clip', 'nail', 'paper', 'crayon'],
      ['key', 'spoon', 'wood', 'duck'],
      ['clip', 'spoon', 'paper', 'button'],
      ['nail', 'key', 'crayon', 'bottle'],
      ['scissors', 'clip', 'duck', 'wood'],
      ['spoon', 'nail', 'paper', 'glass']
    ],
    kids: [
      ['clip', 'key', 'spoon', 'paper', 'wood'],
      ['nail', 'scissors', 'screwdriver', 'crayon', 'duck'],
      ['clip', 'spoon', 'button', 'bottle', 'paper'],
      ['key', 'nail', 'spoon', 'wood', 'glass'],
      ['scissors', 'screwdriver', 'crayon', 'duck', 'button'],
      ['clip', 'key', 'scissors', 'paper', 'bottle']
    ],
    junior: [
      ['clip', 'nail', 'scissors', 'spoon', 'duck', 'button'],
      ['key', 'screwdriver', 'spoon', 'wood', 'glass', 'paper'],
      ['clip', 'key', 'nail', 'crayon', 'duck', 'bottle'],
      ['scissors', 'spoon', 'screwdriver', 'button', 'paper', 'wood'],
      ['clip', 'nail', 'key', 'glass', 'crayon', 'duck'],
      ['spoon', 'scissors', 'key', 'bottle', 'wood', 'button']
    ],
    explorer: [
      ['clip', 'nail', 'spoon', 'scissors', 'can', 'coin', 'glass', 'wood'],
      ['key', 'screwdriver', 'spoon', 'nail', 'can', 'coin', 'button', 'paper'],
      ['clip', 'scissors', 'key', 'nail', 'coin', 'can', 'duck', 'glass'],
      ['spoon', 'screwdriver', 'clip', 'scissors', 'wood', 'bottle', 'coin', 'paper'],
      ['nail', 'key', 'spoon', 'clip', 'can', 'glass', 'crayon', 'button'],
      ['scissors', 'nail', 'screwdriver', 'key', 'coin', 'wood', 'duck', 'bottle']
    ]
  };

  function buildTasks(band) {
    var sets = SETS[band] || SETS.kids;
    return sets.map(function (ids, idx) {
      var items = ids.map(function (id) {
        var it = LIB[id];
        return { id: id, emoji: it.emoji, label: it.label, magnetic: it.magnetic, note: it.note };
      });
      return {
        id: 'magnet-' + band + '-' + idx,
        items: items,
        instruction: '물체를 하나씩 자석 가까이에 대서 붙는지 시험해요!',
        hint: '철로 만든 물체는 자석에 붙고, 나무·플라스틱·유리·알루미늄·구리는 붙지 않아요.',
        speak: '물체를 하나씩 자석 가까이에 대서 붙는지 시험해요.'
      };
    });
  }

  function renderTask(task, env) {
    var tested = 0;
    var prevCount = { stick: 0, drop: 0 };
    var trayHtml = task.items.map(function (it) {
      return '<button class="mag-item" type="button" data-id="' + it.id + '">' +
        '<span class="mag-emoji" aria-hidden="true">' + it.emoji + '</span>' +
        '<span class="mag-label">' + esc(it.label) + '</span></button>';
    }).join('');

    env.stage.innerHTML = '<div class="mag-wrap">' +
      '<div class="mag-zones">' +
        '<div class="mag-zone mag-stick" id="magStickZone"><span class="mag-zone-title">🧲 자석에 붙어요</span><div class="mag-zone-items" id="magStickItems"></div><span class="mag-zone-count" id="magStickCount">0개</span></div>' +
        '<div class="mag-zone mag-drop" id="magDropZone"><span class="mag-zone-title">⭕ 안 붙어요</span><div class="mag-zone-items" id="magDropItems"></div><span class="mag-zone-count" id="magDropCount">0개</span></div>' +
      '</div>' +
      '<div class="mag-tray" id="magTray">' + trayHtml + '</div>' +
      '<p class="mag-note" id="magNote">물체를 눌러 자석에 붙는지 시험해 봐요.</p>' +
      '</div>';

    var tray = document.getElementById('magTray');
    var noteEl = document.getElementById('magNote');

    env.onGlow(function () {
      var first = tray.querySelector('.mag-item:not(.is-done)');
      if (!first) return;
      first.classList.add('is-glow');
      window.setTimeout(function () { first.classList.remove('is-glow'); }, 2200);
    });

    tray.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.mag-item') : null;
      if (!btn || btn.classList.contains('is-done')) return;
      var id = btn.getAttribute('data-id');
      var it = null;
      for (var i = 0; i < task.items.length; i++) if (task.items[i].id === id) it = task.items[i];
      if (!it) return;

      btn.classList.add('is-done');
      btn.classList.add(it.magnetic ? 'is-stuck' : 'is-fall');
      var zone = document.getElementById(it.magnetic ? 'magStickItems' : 'magDropItems');
      if (zone) zone.appendChild(btn);
      prevCount[it.magnetic ? 'stick' : 'drop'] += 1;
      var sc = document.getElementById('magStickCount');
      var dc = document.getElementById('magDropCount');
      if (sc) sc.textContent = prevCount.stick + '개';
      if (dc) dc.textContent = prevCount.drop + '개';
      if (noteEl) noteEl.textContent = (it.magnetic ? '🧲 붙었어요! ' : '⭕ 안 붙어요! ') + it.note;
      if (it.magnetic) EGG.SFX.pop(); else EGG.SFX.tap();
      tested += 1;
      if (tested === task.items.length) {
        env.solve('모든 물체를 시험했어요! 자석 박사!');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'magnet-lab', no: '08', world: 'science', worldLabel: 'Science World',
    title: 'Magnet Lab', subtitle: '자석 실험실 · 자석에 붙는 물체와 안 붙는 물체를 시험해요',
    kicker: 'SCIENCE WORLD · 08 · MAGNET',
    mascot: { img: '../../assets/chars/char-shumong.jpg', name: '슈몽', line: '어떤 물체가 자석에 붙을까요? 하나씩 시험해 봐요!' },
    howTo: [
      '아래 물체를 하나 눌러 자석 가까이에 대요.',
      '붙으면 왼쪽 상자, 안 붙으면 오른쪽 상자로 갈라져요.',
      '모든 물체를 시험하면 끝! 틀리는 것은 없어요. 결과를 관찰해요.'
    ],
    bandNotes: {
      baby: '물체 4개 (붙는 것 2 · 안 붙는 것 2)',
      kids: '물체 5개 (금속 도구 포함)',
      junior: '물체 6개 (고무·플라스틱·유리 포함)',
      explorer: '물체 8개 (알루미늄 캔·구리 동전 같은 헷갈리는 금속 포함)'
    },
    learning: [
      '물체를 직접 시험해 "붙는다 / 안 붙는다"를 관찰하고 분류해요.',
      '철(강철)은 자석에 붙지만 알루미늄·구리·나무·플라스틱·유리는 붙지 않음을 배워요.',
      'EXPLORER는 "금속이면 다 붙는다"는 오해를 실험으로 바로잡아요.'
    ],
    sources: [
      { label: '자석의 성질', text: '자석은 철, 니켈, 코발트 같은 금속에 붙고 알루미늄·구리·나무·플라스틱·유리에는 붙지 않는다는 초등 과학 기본 개념(영국 BBC Bitesize "Magnets" 및 과학 교과 공개 자료의 공통 설명을 2026-12-23 확인). 스테인리스 강철은 종류에 따라 자성이 다를 수 있으나 대표적인 주방용 스테인리스는 자석에 붙는 경우가 많아 "철이 든 금속"으로 안내.' },
      { label: '단순화 안내', text: '실제 자석의 세기·합금 성분에 따라 결과가 달라질 수 있는 물질(스테인리스)은 놀이 이해를 위해 단순화했습니다.' }
    ],
    about: '물체 카드를 눌러 자석에 붙는지 시험하고, 붙는 물체와 안 붙는 물체를 두 상자로 가르는 실험 놀이입니다.',
    badge: { emoji: '🧲', title: '자석 박사', line: '모든 물체를 시험했어요! 자석 박사 칭호를 받았어요.', speech: '와, 모든 물체를 시험했어요! 자석 박사 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
