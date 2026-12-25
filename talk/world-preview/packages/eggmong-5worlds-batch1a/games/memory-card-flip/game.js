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
        instruction: isWord ? 'Match each picture with its word card!' : 'Find two matching pictures and make a pair!',
        hint: isWord ? 'Look at the picture and think of the word.' : 'Flip two cards to find a matching pair.',
        speak: isWord ? 'Match each picture with its word card.' : 'Find two matching pictures and make a pair.',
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
      html += '<button class="mem-card' + (c.word ? ' is-word' : '') + '" type="button" data-card="' + i + '" data-pair="' + esc(c.pair) + '" aria-label="Card ' + (i + 1) + '">' +
        '<span class="mem-back"><img src="../../assets/chars/char-eggmong.jpg" alt=""></span>' + faceHtml + '</button>';
    });
    html += '</div><p class="mem-powered" id="memCount">Pairs 0 / ' + task.pairs.length + '</p>';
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
        countEl.textContent = 'Pairs ' + matched + ' / ' + task.pairs.length;
        EGG.SFX.pop();
        if (matched === task.pairs.length) env.solve('You found every pair! Super memory!');
      } else {
        busy = true;
        window.setTimeout(function () {
          a.classList.remove('is-flipped'); b.classList.remove('is-flipped');
          busy = false;
        }, 650);
        env.miss('Those are not a pair. Think back and try again.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'memory-card-flip', no: '01', world: 'brain', worldLabel: 'Brain World',
    title: 'Memory Card Flip', subtitle: 'Memory pair match · Flip the cards to find matching pairs',
    kicker: 'BRAIN WORLD · 01 · MEMORY',
    mascot: { img: '../../assets/chars/char-eggmong.jpg', name: 'Eggmong', line: 'Flip the cards and find the matching friends from memory!' },
    howTo: [
      'Tap one card to see its picture.',
      'Tap a second card. If they match, you made a pair!',
      'If they do not match, the cards flip back. No penalty. Try to remember!'
    ],
    bandNotes: {
      baby: '4 picture pairs (8 cards)',
      kids: '6 picture pairs (12 cards)',
      junior: '8 picture pairs (16 cards)',
      explorer: '8 picture ↔ English word pairs'
    },
    learning: [
      'Builds visual memory and attention.',
      'Links pictures with English words from memory (EXPLORER).',
      'Learns memory strategies by trying again when a pair does not match.'
    ],
    sources: [
      { label: 'Age-band design', text: 'Original design that adjusts the number of cards and stimuli within 4 exclusive age bands (BABY 2–4 / KIDS 4–6 / JUNIOR 6–8 / EXPLORER 8–12). No outside questions or images copied.' }
    ],
    about: 'A memory game where you flip two cards to make a match of the same picture (EXPLORER: picture and English word). Practice visual memory and focus while you remember the cards and find pairs.',
    badge: { emoji: '🧠', title: 'Memory Explorer', line: 'You paired every card! Next time, try even more cards.', speech: 'Wow, you found every pair! You earned the Memory Explorer badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
