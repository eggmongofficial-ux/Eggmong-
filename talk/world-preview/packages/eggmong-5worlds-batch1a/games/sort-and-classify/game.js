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
      { bins: [{ id: 'fruit', emoji: '🍎', label: 'Fruit' }, { id: 'veh', emoji: '🚗', label: 'Vehicles' }],
        items: [it('apple', 'fruit', 'Apple'), it('banana', 'fruit', 'Banana'), it('car', 'veh', 'Car'), it('bus', 'veh', 'Bus')] },
      { bins: [{ id: 'ani', emoji: '🐾', label: 'Animals' }, { id: 'food', emoji: '🍽️', label: 'Food' }],
        items: [it('dog', 'ani', 'Dog'), it('cat', 'ani', 'Cat'), it('pizza', 'food', 'Pizza'), it('bread', 'food', 'Bread')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: 'Fruit' }, { id: 'ani', emoji: '🐾', label: 'Animals' }],
        items: [it('strawberry', 'fruit', 'Strawberry'), it('grape', 'fruit', 'Grapes'), it('rabbit', 'ani', 'Rabbit'), it('panda', 'ani', 'Panda')] },
      { bins: [{ id: 'veh', emoji: '🚗', label: 'Vehicles' }, { id: 'food', emoji: '🍽️', label: 'Food' }],
        items: [it('bike', 'veh', 'Bicycle'), it('plane', 'veh', 'Airplane'), it('donut', 'food', 'Donut'), it('noodles', 'food', 'Noodles')] },
      { bins: [{ id: 'ani', emoji: '🐾', label: 'Animals' }, { id: 'veh', emoji: '🚗', label: 'Vehicles' }],
        items: [it('fish', 'ani', 'Fish'), it('bird', 'ani', 'Bird'), it('rocket', 'veh', 'Rocket'), it('train', 'veh', 'Train')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: 'Fruit' }, { id: 'ani', emoji: '🐾', label: 'Animals' }],
        items: [it('orange', 'fruit', 'Orange'), it('watermelon', 'fruit', 'Watermelon'), it('lion', 'ani', 'Lion'), it('frog', 'ani', 'Frog')] }
    ],
    kids: [
      { bins: [{ id: 'fly', emoji: '🕊️', label: 'Can fly' }, { id: 'noFly', emoji: '🐾', label: 'Cannot fly' }],
        items: [it('butterfly', 'fly', 'Butterfly'), it('bird', 'fly', 'Bird'), it('bee', 'fly', 'Bee'), it('dog', 'noFly', 'Dog'), it('turtle', 'noFly', 'Turtle'), it('elephant', 'noFly', 'Elephant')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: 'Fruit' }, { id: 'veg', emoji: '🥕', label: 'Vegetables' }],
        items: [it('apple', 'fruit', 'Apple'), it('banana', 'fruit', 'Banana'), it('grape', 'fruit', 'Grapes'), it('carrot', 'veg', 'Carrot'), it('broccoli', 'veg', 'Broccoli'), it('corn', 'veg', 'Corn')] },
      { bins: [{ id: 'veh', emoji: '🚗', label: 'Vehicles' }, { id: 'ani', emoji: '🐾', label: 'Animals' }],
        items: [it('car', 'veh', 'Car'), it('train', 'veh', 'Train'), it('ship', 'veh', 'Pear'), it('cat', 'ani', 'Cat'), it('rabbit', 'ani', 'Rabbit'), it('panda', 'ani', 'Panda')] },
      { bins: [{ id: 'round', emoji: '⚪', label: 'Round things' }, { id: 'boxy', emoji: '📦', label: 'Square things' }],
        items: [it('circle', 'round', 'Ball'), it('sun', 'round', 'Sun'), it('clock', 'round', 'Clock'), it('book', 'boxy', 'Book'), it('bread', 'boxy', 'Sliced bread'), it('chair', 'boxy', 'Chair')] },
      { bins: [{ id: 'water', emoji: '🌊', label: 'Lives in water' }, { id: 'land', emoji: '🌳', label: 'Lives on land' }],
        items: [it('fish', 'water', 'Fish'), it('whale', 'water', 'Whale'), it('octopus', 'water', 'Octopus'), it('lion', 'land', 'Lion'), it('giraffe', 'land', 'Giraffe'), it('elephant', 'land', 'Elephant')] },
      { bins: [{ id: 'veh', emoji: '🚗', label: 'Vehicles' }, { id: 'food', emoji: '🍽️', label: 'Food' }],
        items: [it('plane', 'veh', 'Airplane'), it('bus', 'veh', 'Bus'), it('bike', 'veh', 'Bicycle'), it('pizza', 'food', 'Pizza'), it('sandwich', 'food', 'Sandwich'), it('noodles', 'food', 'Noodles')] }
    ],
    junior: [
      { bins: [{ id: 'c', emoji: '⚪', label: 'Circle' }, { id: 't', emoji: '🔺', label: 'Triangle' }, { id: 's', emoji: '🟦', label: 'Square' }],
        items: [it('circle', 'c', 'Circle'), it('triangle', 't', 'Triangle'), it('square', 's', 'Square'), it('circle2', 'c', 'Circle'), it('triangle2', 't', 'Triangle'), it('square2', 's', 'Square')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: 'Fruit' }, { id: 'veg', emoji: '🥕', label: 'Vegetables' }, { id: 'veh', emoji: '🚗', label: 'Vehicles' }],
        items: [it('apple', 'fruit', 'Apple'), it('grape', 'fruit', 'Grapes'), it('carrot', 'veg', 'Carrot'), it('broccoli', 'veg', 'Broccoli'), it('train', 'veh', 'Train'), it('plane', 'veh', 'Airplane')] },
      { bins: [{ id: 'ani', emoji: '🐾', label: 'Animals' }, { id: 'plant', emoji: '🌳', label: 'Plants' }, { id: 'thing', emoji: '📦', label: 'Objects' }],
        items: [it('lion', 'ani', 'Lion'), it('whale', 'ani', 'Whale'), it('pine', 'plant', 'Pine tree'), it('sunflower', 'plant', 'Sunflower'), it('chair', 'thing', 'Chair'), it('pencil', 'thing', 'Pencil')] },
      { bins: [{ id: 'sea', emoji: '🌊', label: 'Sea' }, { id: 'forest', emoji: '🌲', label: 'Forest' }, { id: 'farm', emoji: '🚜', label: 'Farm' }],
        items: [it('whale', 'sea', 'Whale'), it('octopus', 'sea', 'Octopus'), it('fox', 'forest', 'Fox'), it('bear', 'forest', 'Bear'), it('cow', 'farm', 'Cow'), it('chicken', 'farm', 'Chicken')] },
      { bins: [{ id: 'spring', emoji: '🌸', label: 'Spring' }, { id: 'summer', emoji: '🌞', label: 'Summer' }, { id: 'winter', emoji: '❄️', label: 'Winter' }],
        items: [it('flower', 'spring', 'Cherry blossom'), it('sprout', 'spring', 'Sprout'), it('watermelon', 'summer', 'Watermelon'), it('icecream', 'summer', 'Ice cream'), it('snowman', 'winter', 'Snowman'), it('glove', 'winter', 'Gloves')] },
      { bins: [{ id: 'fruit', emoji: '🍎', label: 'Fruit' }, { id: 'veg', emoji: '🥕', label: 'Vegetables' }, { id: 'ani', emoji: '🐾', label: 'Animals' }],
        items: [it('strawberry', 'fruit', 'Strawberry'), it('orange', 'fruit', 'Orange'), it('cucumber', 'veg', 'Cucumber'), it('cabbage', 'veg', 'Cabbage'), it('rabbit', 'ani', 'Rabbit'), it('hamster', 'ani', 'Hamster')] }
    ],
    explorer: [
      { bins: [{ id: 'fly', emoji: '🕊️', label: 'Flies' }, { id: 'swim', emoji: '🌊', label: 'Swims' }, { id: 'walk', emoji: '🐾', label: 'Walks' }],
        items: [it('eagle', 'fly', 'Eagle'), it('butterfly', 'fly', 'Butterfly'), it('bee', 'fly', 'Bee'), it('fish', 'swim', 'Fish'), it('dolphin', 'swim', 'Dolphin'), it('octopus', 'swim', 'Octopus'), it('dog', 'walk', 'Dog'), it('elephant', 'walk', 'Elephant'), it('turtle', 'walk', 'Turtle')] },
      { bins: [{ id: 'two', emoji: '🐦', label: 'Two legs' }, { id: 'four', emoji: '🐘', label: 'Four legs' }, { id: 'none', emoji: '🐍', label: 'No legs' }],
        items: [it('bird', 'two', 'Bird'), it('chicken', 'two', 'Chicken'), it('dog', 'four', 'Dog'), it('cat', 'four', 'Cat'), it('cow', 'four', 'Cow'), it('snake', 'none', 'Snake'), it('worm', 'none', 'Worm'), it('snail', 'none', 'Snail')] },
      { bins: [{ id: 'alive', emoji: '🌱', label: 'Living' }, { id: 'notalive', emoji: '🪨', label: 'Not living' }],
        items: [it('tree', 'alive', 'Tree'), it('flower', 'alive', 'Flower'), it('cat', 'alive', 'Cat'), it('bird', 'alive', 'Bird'), it('rock', 'notalive', 'Rock'), it('pencil', 'notalive', 'Pencil'), it('cup', 'notalive', 'Cup'), it('book', 'notalive', 'Book')] },
      { bins: [{ id: 'c', emoji: '⚪', label: 'Round' }, { id: 't', emoji: '🔺', label: 'Pointy' }, { id: 's', emoji: '🟦', label: 'Square' }],
        items: [it('circle', 'c', 'Circle'), it('circle2', 'c', 'Circle'), it('circle3', 'c', 'Circle'), it('triangle', 't', 'Triangle'), it('triangle2', 't', 'Triangle'), it('square', 's', 'Square'), it('square2', 's', 'Square'), it('square3', 's', 'Square')] },
      { bins: [{ id: 'ani', emoji: '🐾', label: 'Animals' }, { id: 'plant', emoji: '🌳', label: 'Plants' }, { id: 'veh', emoji: '🚗', label: 'Vehicles' }],
        items: [it('giraffe', 'ani', 'Giraffe'), it('whale', 'ani', 'Whale'), it('cactus', 'plant', 'Cactus'), it('pine', 'plant', 'Oak tree'), it('heli', 'veh', 'Helicopter'), it('tractor', 'veh', 'Tractor'), it('scooter', 'veh', 'Scooter')] },
      { bins: [{ id: 'day', emoji: '☀️', label: 'Seen by day' }, { id: 'night', emoji: '🌙', label: 'Seen at night' }],
        items: [it('sun', 'day', 'Sun'), it('rainbow', 'day', 'Rainbow'), it('cloud', 'day', 'Cloud'), it('bird', 'day', 'Bird'), it('moon', 'night', 'Moon'), it('star', 'night', 'Star'), it('owl', 'night', 'Owl'), it('firefly', 'night', 'Firefly')] }
    ]
  };

  function buildTasks(band) {
    var sets = SETS[band] || SETS.kids;
    return sets.map(function (s, idx) {
      return {
        id: 'sort-' + band + '-' + idx,
        bins: s.bins,
        items: s.items,
        instruction: 'Pick an item and put it in the box with the right rule!',
        hint: 'Think about what the item is, and look at the names of the boxes.',
        speak: 'Pick an item and put it in the box with the right rule.'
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
        '<span class="bin-count" data-bin-count="' + b.id + '">0 items</span>' +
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
      env.setHint('Now tap the right box.', 'good');
    });

    binsEl.addEventListener('click', function (ev) {
      var bin = ev.target.closest ? ev.target.closest('.sort-bin') : null;
      if (!bin) return;
      if (!selected) { env.miss('First pick one item from below.'); return; }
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
        if (cnt) cnt.textContent = n + (n === 1 ? ' item' : ' items');
        selected = null;
        placed += 1;
        EGG.SFX.pop();
        if (placed === task.items.length) {
          env.solve('You put everything in the right boxes! Sorting Master!');
        } else {
          env.setHint('Great! Pick the next item.', 'good');
        }
      } else {
        bin.classList.add('is-shake');
        window.setTimeout(function () { bin.classList.remove('is-shake'); }, 420);
        env.miss('That is not the right box. Think about which rule this box has.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'sort-and-classify', no: '05', world: 'brain', worldLabel: 'Brain World',
    title: 'Sort & Classify', subtitle: 'Sort by rule · Put each item in the right box',
    kicker: 'BRAIN WORLD · 05 · CLASSIFY',
    mascot: { img: '../../assets/chars/char-jjamong.jpg', name: 'Jjamong', line: 'Let us think together about which box each item goes in!' },
    howTo: [
      'Tap one item below to choose it.',
      'Tap the box with the matching rule and the item drops right in.',
      'If the box is wrong, you get a gentle message. No penalty.'
    ],
    bandNotes: {
      baby: '2 boxes · 4 items',
      kids: '2 boxes · 6 items (can fly / fruit·vegetables, etc.)',
      junior: '3 boxes · 6 items (shape·season·habitat)',
      explorer: '3 boxes · 8–9 items (how it moves·number of legs·living or not)'
    },
    learning: [
      'Builds sorting skills: finding what is the same and different, and grouping by a rule.',
      'Organizes ideas about the world around us: animals, plants, objects, shapes and seasons.',
      'EXPLORER reasons with several rules (how it moves, number of legs, living or not).'
    ],
    sources: [
      { label: 'Sorting rules', text: 'Original organization of basic early-childhood concept categories (fruit/vegetables, vehicles, how animals move and how many legs they have, living/non-living). No outside questions copied.' }
    ],
    about: 'A sorting game where you pick an item card and put it in the box that matches the rule (the box name). As the band goes up, the number of boxes and rules becomes finer.',
    badge: { emoji: '🗂️', title: 'Sorting Master', line: 'You put every item in its place! You found the rules well.', speech: 'Wow, you sorted every item correctly! You earned the Sorting Master badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
