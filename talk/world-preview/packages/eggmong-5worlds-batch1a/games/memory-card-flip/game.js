/* EGGMONG 5 Worlds Batch 1A · 01 Brain World — Memory Card Flip
   Mechanic: flip two cards to find matching pairs (picture-picture, explorer: picture-word). */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var SETS = {
    baby: [
      ['🐶', '🐱', '🐰', '🐼'],
      ['🍎', '🍌', '🍓', '🍇'],
      ['🚗', '🚌', '🚲', '🚀'],
      ['⚽', '🏀', '🎾', '⚾'],
      ['🐟', '🐙', '🐢', '🦀'],
      ['🌸', '🌞', '🌈', '⭐']
    ],
    kids: [
      ['🐶', '🐱', '🐰', '🐼', '🦊', '🐸'],
      ['🍎', '🍌', '🍓', '🍇', '🍊', '🍉'],
      ['🚗', '🚌', '🚲', '🚀', '🚂', '✈️'],
      ['✏️', '📚', '🎒', '🖍️', '📐', '🧮'],
      ['🍕', '🍔', '🍟', '🍣', '🍜', '🍩'],
      ['🌞', '🌙', '⭐', '🌈', '☁️', '❄️']
    ],
    junior: [
      ['🐶', '🐱', '🐰', '🐼', '🦊', '🐸', '🦁', '🐨'],
      ['🍎', '🍌', '🍓', '🍇', '🍊', '🍉', '🍑', '🥝'],
      ['🚗', '🚌', '🚲', '🚀', '🚂', '✈️', '🚤', '🛸'],
      ['🪐', '🌞', '🌙', '⭐', '☄️', '🌈', '☁️', '❄️'],
      ['⚽', '🏀', '🎾', '⚾', '🏈', '🎱', '🏓', '🥊'],
      ['🦋', '🐝', '🐞', '🐌', '🐜', '🕷️', '🪲', '🐛']
    ],
    explorer: [
      [['🌞', 'SUN'], ['🌙', 'MOON'], ['⭐', 'STAR'], ['🌳', 'TREE'], ['🐟', 'FISH'], ['🐦', 'BIRD'], ['📖', 'BOOK'], ['✋', 'HAND']],
      [['🔥', 'FIRE'], ['💧', 'WATER'], ['🌍', 'EARTH'], ['☁️', 'CLOUD'], ['🌸', 'FLOWER'], ['🍎', 'APPLE'], ['🚗', 'CAR'], ['🏠', 'HOUSE']],
      [['🐶', 'DOG'], ['🐱', 'CAT'], ['🦁', 'LION'], ['🐘', 'ELEPHANT'], ['🐢', 'TURTLE'], ['🐝', 'BEE'], ['🦋', 'BUTTERFLY'], ['🐬', 'DOLPHIN']],
      [['👁️', 'EYE'], ['👂', 'EAR'], ['👃', 'NOSE'], ['👄', 'MOUTH'], ['🖐️', 'HAND'], ['🦶', 'FOOT'], ['🧠', 'BRAIN'], ['🦷', 'TOOTH']],
      [['🎨', 'COLOR'], ['🎵', 'MUSIC'], ['📚', 'BOOK'], ['🖌️', 'BRUSH'], ['🏫', 'SCHOOL'], ['🧲', 'MAGNET'], ['🔦', 'LIGHT'], ['🕰️', 'CLOCK']],
      [['2', 'TWO'], ['3', 'THREE'], ['5', 'FIVE'], ['7', 'SEVEN'], ['9', 'NINE'], ['10', 'TEN'], ['11', 'ELEVEN'], ['12', 'TWELVE']]
    ]
  };

  function buildTasks(band) {
    var list = SETS[band] || SETS.kids;
    return list.map(function (set, idx) {
      var pairs = set.map(function (item, i) {
        if (band === 'explorer') {
          return { id: 'p' + i, a: { emoji: item[0], text: '' }, b: { emoji: '', text: item[1] }, word: true };
        }
        return { id: 'p' + i, a: { emoji: item, text: '' }, b: { emoji: item, text: '' }, word: false };
      });
      var isWord = band === 'explorer';
      return {
        id: 'memory-' + band + '-' + idx,
        instruction: isWord ? '그림과 알맞은 낱말 카드를 짝지어요!' : '같은 그림 두 장을 찾아 짝을 맞춰요!',
        hint: isWord ? '그림을 보고 그 낱말을 떠올려 봐요.' : '카드를 두 장 뒤집어 같은 짝을 찾아봐요.',
        speak: isWord ? '그림과 알맞은 낱말 카드를 짝지어요.' : '같은 그림 두 장을 찾아 짝을 맞춰요.',
        word: isWord,
        pairs: pairs
      };
    });
  }

  function renderTask(task, env) {
    var cardIndex = 0;
    var cards = [];
    task.pairs.forEach(function (p) {
      cards.push({ pair: p.id, face: p.a, word: p.word });
      cards.push({ pair: p.id, face: p.b, word: p.word });
    });
    var deck = EGG.shuffle(cards);

    var html = '<div class="mem-board" id="memBoard">';
    deck.forEach(function (c, i) {
      var faceHtml = c.face.text
        ? '<span class="mem-face">' + esc(c.face.text) + '</span>'
        : '<span class="mem-face">' + esc(c.face.emoji) + '</span>';
      html += '<button class="mem-card' + (c.word ? ' is-word' : '') + '" type="button" data-card="' + i + '" data-pair="' + esc(c.pair) + '" aria-label="카드 ' + (i + 1) + '">' +
        '<span class="mem-back"><img src="../../assets/chars/char-eggmong.jpg" alt=""></span>' + faceHtml + '</button>';
    });
    html += '</div><p class="mem-powered" id="memCount">짝 0 / ' + task.pairs.length + '</p>';
    env.stage.innerHTML = html;

    var board = document.getElementById('memBoard');
    var countEl = document.getElementById('memCount');
    var open = [];
    var matched = 0;
    var busy = false;

    function clearGlow() {
      Array.prototype.forEach.call(board.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }
    env.onGlow(function () {
      clearGlow();
      var first = board.querySelector('.mem-card:not(.is-matched)');
      if (!first) return;
      var pair = first.getAttribute('data-pair');
      Array.prototype.forEach.call(board.querySelectorAll('.mem-card[data-pair="' + pair + '"]:not(.is-matched)'), function (el) {
        el.classList.add('is-glow');
      });
      window.setTimeout(clearGlow, 2200);
    });

    board.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.mem-card') : null;
      if (!btn || busy) return;
      if (btn.classList.contains('is-matched') || btn.classList.contains('is-flipped')) return;
      clearGlow();
      btn.classList.add('is-flipped');
      EGG.SFX.flip();
      open.push(btn);
      if (open.length < 2) return;

      var a = open[0], b = open[1];
      open = [];
      if (a.getAttribute('data-pair') === b.getAttribute('data-pair')) {
        a.classList.remove('is-flipped'); b.classList.remove('is-flipped');
        a.classList.add('is-matched'); b.classList.add('is-matched');
        matched += 1;
        countEl.textContent = '짝 ' + matched + ' / ' + task.pairs.length;
        EGG.SFX.pop();
        if (matched === task.pairs.length) env.solve('모든 짝을 찾았어요! 기억력 최고!');
      } else {
        busy = true;
        window.setTimeout(function () {
          a.classList.remove('is-flipped'); b.classList.remove('is-flipped');
          busy = false;
        }, 650);
        env.miss('다른 짝이에요. 기억을 살펴보고 다시 찾아봐요.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'memory-card-flip', no: '01', world: 'brain', worldLabel: 'Brain World',
    title: 'Memory Card Flip', subtitle: '기억력 짝 맞추기 · 카드를 뒤집어 같은 짝을 찾아요',
    kicker: 'BRAIN WORLD · 01 · MEMORY',
    mascot: { img: '../../assets/chars/char-eggmong.jpg', name: '에그몽', line: '카드를 뒤집어 기억 속에서 같은 친구를 찾아봐요!' },
    howTo: [
      '카드를 한 장 누르면 그림이 보여요.',
      '두 번째 카드를 눌러 같은 짝이면 짝 완성!',
      '다르면 카드가 다시 뒤집혀요. 벌점은 없어요. 다시 기억해 보세요.'
    ],
    bandNotes: {
      baby: '그림 4쌍 (8장)',
      kids: '그림 6쌍 (12장)',
      junior: '그림 8쌍 (16장)',
      explorer: '그림 ↔ 영어 낱말 8쌍'
    },
    learning: [
      '시각 기억과 주의 집중력을 키워요.',
      '그림과 영어 낱말을 연결해 기억해요 (EXPLORER).',
      '짝이 다를 때 다시 시도하며 기억 전략을 배워요.'
    ],
    sources: [
      { label: '연령별 놀이 설계', text: '4연령 배타 단계(BABY 2–4 / KIDS 4–6 / JUNIOR 6–8 / EXPLORER 8–12) 안에서 카드 수와 자극을 조절한 자체 설계. 외부 문항·이미지 복제 없음.' }
    ],
    about: '같은 그림(EXPLORER는 그림과 영어 낱말) 카드 두 장을 뒤집어 짝을 맞히는 기억력 놀이입니다. 카드를 외우고 짝을 찾는 동안 시각 기억과 집중력을 연습해요.',
    badge: { emoji: '🧠', title: '기억 탐험가', line: '카드를 모두 짝지었어요! 다음엔 더 많은 카드에 도전해요.', speech: '와, 모든 짝을 찾았어요! 기억 탐험가 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
