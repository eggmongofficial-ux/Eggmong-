/* EGGMONG 5 Worlds Batch 1A · 14 Life World — Healthy Lunchbox Maker
   Mechanic: choose foods and place them in the matching lunchbox compartment (veg·fruit / grain / protein) to fill the balanced meal card. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var FOODS = {
    rice: { emoji: '🍚', ko: 'Rice', group: 'grain' },
    bread: { emoji: '🍞', ko: 'Sliced bread', group: 'grain' },
    noodles: { emoji: '🍜', ko: 'Noodles', group: 'grain' },
    cereal: { emoji: '🥣', ko: 'Cereal', group: 'grain' },
    potato: { emoji: '🥔', ko: 'Potato', group: 'grain' },
    riceball: { emoji: '🍙', ko: 'Rice ball', group: 'grain' },
    pasta: { emoji: '🍝', ko: 'Pasta', group: 'grain' },
    corn: { emoji: '🌽', ko: 'Corn', group: 'grain' },
    broccoli: { emoji: '🥦', ko: 'Broccoli', group: 'veg' },
    carrot: { emoji: '🥕', ko: 'Carrot', group: 'veg' },
    apple: { emoji: '🍎', ko: 'Apple', group: 'veg' },
    banana: { emoji: '🍌', ko: 'Banana', group: 'veg' },
    tomato: { emoji: '🍅', ko: 'Tomato', group: 'veg' },
    cucumber: { emoji: '🥒', ko: 'Cucumber', group: 'veg' },
    grape: { emoji: '🍇', ko: 'Grapes', group: 'veg' },
    strawberry: { emoji: '🍓', ko: 'Strawberry', group: 'veg' },
    cabbage: { emoji: '🥬', ko: 'Cabbage', group: 'veg' },
    orange: { emoji: '🍊', ko: 'Orange', group: 'veg' },
    watermelon: { emoji: '🍉', ko: 'Watermelon', group: 'veg' },
    egg: { emoji: '🥚', ko: 'Egg', group: 'protein' },
    chicken: { emoji: '🍗', ko: 'Chicken', group: 'protein' },
    fish: { emoji: '🐟', ko: 'Fish', group: 'protein' },
    beans: { emoji: '🫘', ko: 'Beans', group: 'protein' },
    cheese: { emoji: '🧀', ko: 'Cheese', group: 'protein' },
    steak: { emoji: '🥩', ko: 'Meat', group: 'protein' },
    shrimp: { emoji: '🍤', ko: 'Shrimp', group: 'protein' },
    nuts: { emoji: '🥜', ko: 'Nuts', group: 'protein' }
  };
  var GROUPS = [
    { id: 'veg', ko: 'Veggies · Fruit', emoji: '🥦' },
    { id: 'grain', ko: 'Grains', emoji: '🍚' },
    { id: 'protein', ko: 'Protein', emoji: '🍗' }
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
        instruction: 'Fill all three sections evenly to make a balanced lunchbox!',
        hint: 'Put veggies and fruit in the green section, grains in the yellow section, and protein foods in the pink section.',
        speak: 'Fill all three sections evenly to make a balanced lunchbox.'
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
      '<p class="pat-note">Pick a food, then tap the right section. (Veggies · Fruit 2 · Grains 1 · Protein 1)</p>' +
      '<div class="lb-tray" id="lbTray">' + trayHtml + '</div>' +
      '<button class="btn-gold" type="button" id="checkLunch">🍱 Lunchbox done!</button>' +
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
      env.setHint('Now tap the section where it goes.', 'good');
    });

    boxEl.addEventListener('click', function (ev) {
      var comp = ev.target.closest ? ev.target.closest('.lb-compartment') : null;
      if (!comp) return;
      if (!selected) { env.miss('First pick a food from below.'); return; }
      var grp = comp.getAttribute('data-group');
      var fd = null;
      for (var i = 0; i < task.foods.length; i++) if (task.foods[i].id === selected) fd = task.foods[i];
      if (!fd || fd.group !== grp) {
        comp.classList.add('is-shake');
        window.setTimeout(function () { comp.classList.remove('is-shake'); }, 420);
        env.miss('That is not the right section. Think again about which food group it belongs to.');
        return;
      }
      if (counts[grp] >= task.needs[grp]) {
        env.miss('This section is already full. Try another section.');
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
      if (!needsMore()) env.setHint('All three sections are filled evenly! Tap the Lunchbox done button.', 'good');
      else env.setHint('Great! Pick the next food.', 'good');
    });

    document.getElementById('checkLunch').addEventListener('click', function () {
      if (!needsMore()) {
        env.solve('Balanced lunchbox complete! That is a great meal with a little of everything!');
      } else {
        var gid = nextMissingGroup();
        var g = GROUPS.filter(function (x) { return x.id === gid; })[0];
        env.miss((g ? g.ko : '') + ' is still empty. Put a food that belongs there.');
      }
    });
  }

  window.EGG_GAME_CONFIG = {
    id: 'healthy-lunchbox-maker', no: '14', world: 'life', worldLabel: 'Life World',
    title: 'Healthy Lunchbox Maker', subtitle: 'Make a balanced lunchbox · Fill all three sections evenly',
    kicker: 'LIFE WORLD · 14 · HEALTHY EATING',
    mascot: { img: '../../assets/chars/char-raramong.jpg', name: 'Raramong', line: 'Eating a little of everything gives you energy! Let us make a balanced lunchbox.' },
    howTo: [
      'Tap one food below to choose it.',
      'Tap the section it belongs to (Veggies · Fruit / Grains / Protein) and it drops right in.',
      'When all three sections are filled, tap the 🍱 Lunchbox done! button.'
    ],
    bandNotes: {
      baby: '3 foods (Veggies · Fruit 1 · Grains 1 · Protein 1)',
      kids: '4 foods (Veggies · Fruit 2 · Grains 1 · Protein 1)',
      junior: '4 foods · more tricky foods',
      explorer: 'Fill only the missing section of a partly packed lunchbox'
    },
    learning: [
      'Sort foods into three groups: Veggies · Fruit, Grains and Protein.',
      'Builds the basic idea of a balanced meal: "eating a little of everything is good."',
      'EXPLORER finds the missing food group and fills it.'
    ],
    sources: [
      { label: 'USDA MyPlate', text: 'Simplified for children from the US Department of Agriculture (USDA) "MyPlate" visual guide (half the plate fruits and vegetables, the other half grains and protein) into a 3-section lunchbox (Veggies · Fruit / Grains / Protein) (https://www.myplate.gov/, checked 2026-12-23).' },
      { label: 'Note', text: 'This is not medical diagnosis, diet pressure or weight management. It is a simple food-group sorting game that does not judge personal situations such as allergies.' }
    ],
    about: 'A food game where you pick food cards and fill the right lunchbox sections (Veggies · Fruit / Grains / Protein). The USDA MyPlate balanced meal idea is simplified for young children.',
    badge: { emoji: '🍱', title: 'Lunchbox Chef', line: 'You made a wonderful lunchbox with a little of everything! You earned the Lunchbox Chef badge.', speech: 'Wow, you made a balanced lunchbox! You earned the Lunchbox Chef badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
