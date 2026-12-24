/* EGGMONG 5 Worlds Batch 2A · 08 Science World — Food Chain Connector
   Mechanic: pick a living-thing card and place it into the next slot of the food chain.
   Energy flows from the sun → producer → consumer → predator. */
(function () {
  'use strict';
  var EGG = window.EGG5W2A;
  var esc = EGG.esc;

  var ORG = {
    grass: { ko: 'Grass', emoji: '🌿', role: 'producer' },
    leaf: { ko: 'Leaf', emoji: '🍃', role: 'producer' },
    corn: { ko: 'Corn', emoji: '🌽', role: 'producer' },
    sunflower: { ko: 'Sunflower', emoji: '🌻', role: 'producer' },
    waterplant: { ko: 'Water plant', emoji: '🍀', role: 'producer' },
    rabbit: { ko: 'Rabbit', emoji: '🐰', role: 'herbivore' },
    cow: { ko: 'Cow', emoji: '🐄', role: 'herbivore' },
    grasshopper: { ko: 'Grasshopper', emoji: '🦗', role: 'herbivore' },
    caterpillar: { ko: 'Caterpillar', emoji: '🐛', role: 'herbivore' },
    worm: { ko: 'Earthworm', emoji: '🪱', role: 'herbivore' },
    mouse: { ko: 'Mouse', emoji: '🐭', role: 'herbivore' },
    deer: { ko: 'Deer', emoji: '🦌', role: 'herbivore' },
    smallfish: { ko: 'Small fish', emoji: '🐟', role: 'herbivore' },
    fox: { ko: 'Fox', emoji: '🦊', role: 'carnivore' },
    frog: { ko: 'Frog', emoji: '🐸', role: 'carnivore' },
    bird: { ko: 'Bird', emoji: '🐦', role: 'carnivore' },
    snake: { ko: 'Snake', emoji: '🐍', role: 'carnivore' },
    hawk: { ko: 'Hawk', emoji: '🦅', role: 'carnivore' },
    wolf: { ko: 'Wolf', emoji: '🐺', role: 'carnivore' },
    owl: { ko: 'Owl', emoji: '🦉', role: 'carnivore' },
    bigfish: { ko: 'Big fish', emoji: '🐠', role: 'carnivore' },
    shark: { ko: 'Shark', emoji: '🦈', role: 'carnivore' }
  };

  var CHAINS = {
    baby: [
      { chain: ['grass', 'rabbit', 'fox'], distractors: [] },
      { chain: ['grass', 'grasshopper', 'frog'], distractors: [] },
      { chain: ['leaf', 'caterpillar', 'bird'], distractors: [] },
      { chain: ['grass', 'deer', 'wolf'], distractors: [] },
      { chain: ['corn', 'mouse', 'snake'], distractors: [] },
      { chain: ['leaf', 'worm', 'bird'], distractors: [] }
    ],
    kids: [
      { chain: ['grass', 'grasshopper', 'frog', 'hawk'], distractors: [] },
      { chain: ['leaf', 'caterpillar', 'bird', 'snake'], distractors: [] },
      { chain: ['grass', 'mouse', 'snake', 'hawk'], distractors: [] },
      { chain: ['waterplant', 'smallfish', 'bigfish', 'shark'], distractors: [] },
      { chain: ['sunflower', 'grasshopper', 'bird', 'hawk'], distractors: [] },
      { chain: ['leaf', 'worm', 'bird', 'hawk'], distractors: [] }
    ],
    junior: [
      { chain: ['grass', 'grasshopper', 'frog', 'hawk'], distractors: ['cow', 'fox'] },
      { chain: ['leaf', 'caterpillar', 'bird', 'snake'], distractors: ['rabbit', 'frog'] },
      { chain: ['waterplant', 'smallfish', 'bigfish', 'shark'], distractors: ['mouse', 'frog'] },
      { chain: ['grass', 'mouse', 'snake', 'hawk'], distractors: ['caterpillar', 'wolf'] },
      { chain: ['leaf', 'worm', 'bird', 'hawk'], distractors: ['mouse', 'deer'] },
      { chain: ['corn', 'grasshopper', 'frog', 'snake'], distractors: ['bird', 'cow'] }
    ],
    explorer: [
      { chain: ['grass', 'rabbit', 'fox'], distractors: ['hawk', 'owl', 'deer'] },
      { chain: ['leaf', 'caterpillar', 'bird', 'snake'], distractors: ['frog', 'mouse', 'worm'] },
      { chain: ['waterplant', 'smallfish', 'bigfish', 'shark'], distractors: ['cow', 'leaf', 'frog'] },
      { chain: ['grass', 'grasshopper', 'frog', 'hawk'], distractors: ['snake', 'rabbit', 'corn'] },
      { chain: ['sunflower', 'mouse', 'owl', 'fox'], distractors: ['grasshopper', 'bigfish', 'cow'] },
      { chain: ['corn', 'grasshopper', 'bird', 'snake'], distractors: ['rabbit', 'hawk', 'leaf'] }
    ]
  };

  function josa(word, a, b) {
    var ch = word.charCodeAt(word.length - 1);
    return ((ch - 0xAC00) % 28 !== 0) ? a : b;
  }

  function buildTasks(band) {
    var src = CHAINS[band] || CHAINS.kids;
    var list = [];
    for (var i = 0; i < 6; i++) {
      var t = src[i % src.length];
      var chain = t.chain.slice();
      var distractors = t.distractors.filter(function (d) { return ORG[d]; });
      var allIds = chain.concat(distractors);
      var cards = allIds.map(function (id) { return { id: id, ko: ORG[id].ko, emoji: ORG[id].emoji, role: ORG[id].role }; });
      var first = ORG[chain[0]];
      list.push({
        id: 'food-' + band + '-' + i,
        chain: chain,
        distractors: distractors,
        cards: cards,
        tray: EGG.shuffle(allIds),
        instruction: 'Start from the Sun and build the food chain in order! Pick a card and place it in the empty slot.',
        hint: 'Slot 1 is the "' + first.ko + '" that makes its own food from sunlight (producer).',
        speak: 'Start from the Sun and build the food chain in order. Pick a card and place it in the empty slot.'
      });
    }
    return list;
  }

  function renderTask(task, env) {
    var chain = task.chain;
    var n = chain.length;
    var cardsById = {};
    task.cards.forEach(function (c) { cardsById[c.id] = c; });
    var selected = null;
    var placed = 0;

    var boardHtml = '<span class="fc-sun" aria-hidden="true">☀️</span><span class="fc-arrow" aria-hidden="true">➜</span>';
    for (var i = 0; i < n; i++) {
      boardHtml += '<button class="fc-slot" type="button" data-slot="' + i + '" aria-label="' + (i + 1) + ' slot"><span class="fc-slot-num">' + (i + 1) + '</span></button>';
      if (i < n - 1) boardHtml += '<span class="fc-arrow" aria-hidden="true">➜</span>';
    }
    var trayHtml = task.tray.map(function (id) {
      var c = cardsById[id];
      return '<button class="fc-card" type="button" data-id="' + id + '"><span class="fc-card-emoji" aria-hidden="true">' + c.emoji + '</span><span>' + esc(c.ko) + '</span></button>';
    }).join('');

    env.stage.innerHTML =
      '<div class="fc-wrap">' +
        '<div class="fc-board" id="fcBoard">' + boardHtml + '</div>' +
        '<p class="fc-role" id="fcRole">The arrow means "gets eaten → energy moves on".</p>' +
        '<div class="fc-tray" id="fcTray">' + trayHtml + '</div>' +
        '<p class="fc-fact" id="fcFact">Fill slot 1 first, then go in order.</p>' +
      '</div>';

    var board = document.getElementById('fcBoard');
    var tray = document.getElementById('fcTray');
    var factEl = document.getElementById('fcFact');
    var roleEl = document.getElementById('fcRole');

    function clearGlow() {
      Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
    }

    env.onGlow(function () {
      clearGlow();
      var next = -1;
      for (var k = 0; k < n; k++) if (!board.querySelector('.fc-slot[data-slot="' + k + '"]').classList.contains('is-filled')) { next = k; break; }
      if (next === -1) return;
      var need = chain[next];
      var c = tray.querySelector('.fc-card[data-id="' + need + '"]');
      var s = board.querySelector('.fc-slot[data-slot="' + next + '"]');
      if (c) c.classList.add('is-glow');
      if (s) s.classList.add('is-glow');
      window.setTimeout(clearGlow, 2800);
    });

    tray.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('.fc-card') : null;
      if (!btn || btn.classList.contains('is-used')) return;
      clearGlow();
      var id = btn.getAttribute('data-id');
      if (selected === id) { selected = null; btn.classList.remove('is-selected'); return; }
      Array.prototype.forEach.call(tray.querySelectorAll('.fc-card'), function (el) { el.classList.remove('is-selected'); });
      selected = id;
      btn.classList.add('is-selected');
      EGG.SFX.tap();
      env.setHint('Now tap the empty slot for this living thing.', 'good');
    });

    board.addEventListener('click', function (ev) {
      var slot = ev.target.closest ? ev.target.closest('.fc-slot') : null;
      if (!slot || slot.classList.contains('is-filled')) return;
      if (!selected) { env.miss('First, pick a living-thing card below.'); return; }
      var idx = Number(slot.getAttribute('data-slot'));
      if (chain[idx] === selected) {
        clearGlow();
        var c = cardsById[selected];
        slot.classList.add('is-filled');
        slot.innerHTML = '<span class="fc-slot-emoji" aria-hidden="true">' + c.emoji + '</span><span class="fc-slot-label">' + esc(c.ko) + '</span>';
        slot.setAttribute('data-filled', c.id);
        var card = tray.querySelector('.fc-card[data-id="' + selected + '"]');
        if (card) { card.classList.remove('is-selected'); card.classList.add('is-used'); }
        placed += 1;
        var prev = idx > 0 ? cardsById[chain[idx - 1]] : null;
        var say;
        if (c.role === 'producer') say = c.ko + ' makes its own food using sunlight (producer).';
        else if (c.role === 'herbivore') say = c.ko + ' eats ' + (prev ? prev.ko : 'Plants') + ' (herbivore consumer).';
        else say = c.ko + ' eats ' + (prev ? prev.ko : 'Other animals') + ' (carnivore consumer).';
        if (factEl) factEl.textContent = say;
        if (roleEl) roleEl.textContent = say;
        selected = null;
        EGG.SFX.pop();
        if (placed === n) {
          env.solve('You built the food chain! Ecology Explorer!');
        } else {
          env.setHint('Good! Place the next living thing.', 'good');
        }
      } else {
        slot.classList.add('is-shake');
        window.setTimeout(function () { slot.classList.remove('is-shake'); }, 420);
        env.miss('Not this spot. Think about which living thing eats the one before it.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'food-chain-connector', no: '08', world: 'science', worldLabel: 'Science World',
    title: 'Food Chain Connector', subtitle: 'Food Chain Connector · Producer → Consumer → Predator',
    kicker: 'SCIENCE WORLD · 08 · ECOSYSTEM',
    mascot: { img: '../../assets/chars/char-tamong.jpg', name: 'Tamong', line: 'How does energy from the Sun move from animal to animal? Let us build a chain!' },
    howTo: [
      'Tap one living-thing card below to pick it.',
      'Tap the bright empty slot (starting from 1) to place it in the food chain. There are distractor cards mixed in!',
      'The arrow means "gets eaten → energy moves on". No penalty for wrong tries.'
    ],
    bandNotes: {
      baby: '3 stages · Producer → Herbivore → Carnivore (no distractors)',
      kids: '4 stages · no distractors',
      junior: '4 stages · 2 distractor cards',
      explorer: '3–4 stages · 3 distractor cards'
    },
    learning: [
      'Energy for every food chain starts at the Sun and enters producers (plants).',
      'Learn the food chain: producer → herbivore consumer → carnivore consumer (predator).',
      'Learn that the arrow means "energy moves on", not "eats".'
    ],
    sources: [
      { label: 'BBC Bitesize — Food Chains', text: 'bbc.co.uk/bitesize/articles/zkwgvwx · bbc.co.uk/bitesize/articles/zwxwkty (search result checked 2026-12-23). A food chain starts at the Sun: producer (green plants that make their own food) → consumer → predator. The arrow shows the direction energy moves. Examples: grass → grasshopper → frog → hawk, leaf → worm → bird.' },
      { label: 'Simplification & limits', text: 'A classroom model that shows only a single chain. A real ecosystem is a food web of many interwoven chains, and decomposers (mushrooms, fungi) break down dead living things and return nutrients to the soil.' }
    ],
    about: 'A science game where you pick food chain cards running from producer to consumer to predator, place them in the empty slots and connect the flow of energy.',
    badge: { emoji: '🔗', title: 'Ecology Explorer', line: 'You built the whole food chain! You saw how the ecosystem connects.', speech: 'Wow, you completed the food chain! You earned the Ecology Explorer badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGG2AEngine.boot(window.EGG_GAME_CONFIG);
})();
