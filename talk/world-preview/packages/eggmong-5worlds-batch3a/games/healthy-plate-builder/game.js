/* EGGMONG 5 Worlds Batch 3A · 15 Life World — Healthy Plate Builder
   Mechanic: tap an everyday food on the shelf, then tap the plate section where it
   belongs (Veggies · Fruit · Protein · Grains · Water glass) to build a balanced plate.
   Educational only — modelled on the USDA MyPlate idea of a colorful plate with all
   food groups. NO medical, diet or calorie advice. No timer, no penalty. */
(function () {
  'use strict';
  var W = window.W53A;

  var SECTIONS = {
    veggies: { label: 'Veggies', short: 'Veggies', emoji: '🥦', color: '#E2F7EC' },
    fruit: { label: 'Fruit', short: 'Fruit', emoji: '🍎', color: '#FFE7DC' },
    protein: { label: 'Protein', short: 'Protein', emoji: '🍗', color: '#FFF3C4' },
    grains: { label: 'Grains', short: 'Grains', emoji: '🍞', color: '#F1E6D6' },
    water: { label: 'Water', short: 'Water', emoji: '💧', color: '#E1F2FF' }
  };

  var FOODS = {
    broccoli: { name: 'Broccoli', emoji: '🥦', group: 'veggies' },
    carrots: { name: 'Carrots', emoji: '🥕', group: 'veggies' },
    pepper: { name: 'Bell pepper', emoji: '🫑', group: 'veggies' },
    corn: { name: 'Corn', emoji: '🌽', group: 'veggies' },
    cucumber: { name: 'Cucumber', emoji: '🥒', group: 'veggies' },
    tomato: { name: 'Tomato', emoji: '🍅', group: 'veggies' },
    apple: { name: 'Apple', emoji: '🍎', group: 'fruit' },
    banana: { name: 'Banana', emoji: '🍌', group: 'fruit' },
    grapes: { name: 'Grapes', emoji: '🍇', group: 'fruit' },
    strawberry: { name: 'Strawberry', emoji: '🍓', group: 'fruit' },
    orange: { name: 'Orange', emoji: '🍊', group: 'fruit' },
    blueberries: { name: 'Blueberries', emoji: '🫐', group: 'fruit' },
    egg: { name: 'Egg', emoji: '🥚', group: 'protein' },
    chicken: { name: 'Chicken', emoji: '🍗', group: 'protein' },
    fish: { name: 'Fish', emoji: '🐟', group: 'protein' },
    beans: { name: 'Beans', emoji: '🫘', group: 'protein' },
    nuts: { name: 'Nuts', emoji: '🥜', group: 'protein' },
    bread: { name: 'Bread', emoji: '🍞', group: 'grains' },
    rice: { name: 'Rice', emoji: '🍚', group: 'grains' },
    oats: { name: 'Oatmeal', emoji: '🥣', group: 'grains' },
    pasta: { name: 'Pasta', emoji: '🍝', group: 'grains' },
    tortilla: { name: 'Tortilla', emoji: '🫓', group: 'grains' },
    water: { name: 'Water', emoji: '💧', group: 'water' }
  };
  var TREATS = {
    cookie: { name: 'Cookie', emoji: '🍪' },
    candy: { name: 'Candy', emoji: '🍬' },
    soda: { name: 'Soda', emoji: '🥤' }
  };
  var GROUPS = {
    veggies: ['broccoli', 'carrots', 'pepper', 'corn', 'cucumber', 'tomato'],
    fruit: ['apple', 'banana', 'grapes', 'strawberry', 'orange', 'blueberries'],
    protein: ['egg', 'chicken', 'fish', 'beans', 'nuts'],
    grains: ['bread', 'rice', 'oats', 'pasta', 'tortilla'],
    water: ['water']
  };

  var BAND_CFG = {
    baby: { groups: ['veggies', 'fruit', 'grains', 'water'], extras: 1, treats: 0 },
    kids: { groups: ['veggies', 'fruit', 'protein', 'grains', 'water'], extras: 2, treats: 0 },
    junior: { groups: ['veggies', 'fruit', 'protein', 'grains', 'water'], extras: 3, treats: 1 },
    explorer: { groups: ['veggies', 'fruit', 'protein', 'grains', 'water'], extras: 4, treats: 2 }
  };
  var THEMES = ['Lunch plate', 'Family dinner', 'Picnic plate', 'Breakfast plate', 'Weekend plate'];

  function buildRounds(band) {
    var cfg = BAND_CFG[band] || BAND_CFG.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var needed = [];   // { food, section }
      cfg.groups.forEach(function (g, k) {
        if (g === 'water') { needed.push({ food: 'water', section: 'water' }); return; }
        var list = GROUPS[g];
        needed.push({ food: list[(i + k) % list.length], section: g });
      });
      var shelf = needed.map(function (n) { return n.food; });
      // extra everyday foods from the same groups (section will already be full)
      var extraFoods = [];
      var k2 = 0;
      while (extraFoods.length < cfg.extras && k2 < 30) {
        var g = cfg.groups.filter(function (x) { return x !== 'water'; })[(i + k2) % (cfg.groups.length - (cfg.groups.indexOf('water') !== -1 ? 1 : 0))];
        var list = GROUPS[g];
        var f = list[(i + k2 + 2) % list.length];
        if (shelf.indexOf(f) === -1 && extraFoods.indexOf(f) === -1) extraFoods.push(f);
        k2 += 1;
      }
      // treats
      var treatIds = [];
      var tkeys = Object.keys(TREATS);
      for (var t = 0; t < cfg.treats; t++) treatIds.push(tkeys[(i + t) % tkeys.length]);
      var all = shelf.concat(extraFoods, treatIds);
      all = W.seededShuffle(all, 8700 + i * 73 + band.length * 13);
      var names = needed.map(function (n) { return FOODS[n.food].name; }).join(', ');
      out.push({
        qaId: 'hpb-' + band + '-0' + (i + 1),
        theme: THEMES[i],
        groups: cfg.groups.slice(),
        needed: needed,
        shelf: all,
        prompt: 'Tap a food, then tap the plate section where it belongs. Fill every section!',
        speech: 'Let us build a colorful plate. Tap a food from the shelf, then tap the plate section where it belongs. Fill every section: veggies, fruit, protein, grains, and water.'
      });
    }
    return out;
  }

  function render(ctx) {
    var r = ctx.round;
    var state = { filled: {}, sel: null, solved: false };

    function shelfItem(id) {
      if (TREATS[id]) return { id: id, name: TREATS[id].name, emoji: TREATS[id].emoji, treat: true };
      var f = FOODS[id];
      return { id: id, name: f.name, emoji: f.emoji, group: f.group, treat: false };
    }

    ctx.stage.innerHTML =
      '<div class="hpb-wrap">' +
        '<p class="hpb-theme">🍽️ ' + ctx.esc(r.theme) + ' · fill every section</p>' +
        '<div class="hpb-table">' +
          '<div class="hpb-plate" id="hpbPlate">' +
            '<svg class="hpb-plate-rim" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="#DCE8F3" stroke-width="2.4"/><circle cx="50" cy="50" r="41" fill="none" stroke="#EEF3F9" stroke-width="1.2"/></svg>' +
            '<div class="hpb-sections" id="hpbSections"></div>' +
          '</div>' +
          '<div class="hpb-drink" id="hpbDrink"></div>' +
        '</div>' +
        '<p class="hpb-status" id="hpbStatus" role="status">Tap a food on the shelf below to start.</p>' +
        '<div class="hpb-shelf" id="hpbShelf" role="group" aria-label="Food shelf"></div>' +
        '<p class="hpb-note">Everyday foods from every group make a colorful plate. Water is a great everyday drink.</p>' +
      '</div>';

    var sectionsEl = document.getElementById('hpbSections');
    var drinkEl = document.getElementById('hpbDrink');
    var shelfEl = document.getElementById('hpbShelf');
    var statusEl = document.getElementById('hpbStatus');

    function paintSections() {
      var plateHtml = '';
      var drinkHtml = '';
      r.groups.forEach(function (g) {
        var s = SECTIONS[g];
        var filled = state.filled[g];
        var inner = filled ? '<span class="hpb-food-emoji" aria-hidden="true">' + FOODS[filled].emoji + '</span><span class="hpb-food-name">' + ctx.esc(FOODS[filled].name) + '</span>' +
          '<span class="hpb-tick" aria-hidden="true">✓</span>'
          : '<span class="hpb-sec-emoji" aria-hidden="true">' + s.emoji + '</span><span class="hpb-sec-label">' + ctx.esc(s.label) + '</span>';
        var btn = '<button class="hpb-section' + (filled ? ' is-filled' : '') + '" type="button" data-section="' + g + '" style="--sec-bg:' + s.color + '" aria-label="' + ctx.esc(s.label + ' section' + (filled ? ' — ' + FOODS[filled].name : ' — empty')) + '">' + inner + '</button>';
        if (g === 'water') drinkHtml += '<div class="hpb-glass-wrap">' + btn + '<span class="hpb-glass-label">Cup</span></div>';
        else plateHtml += btn;
      });
      sectionsEl.innerHTML = plateHtml;
      sectionsEl.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
      drinkEl.innerHTML = drinkHtml;
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('.hpb-section'), function (b) {
        b.addEventListener('click', function () { place(b.getAttribute('data-section')); });
      });
      ctx.stage.setAttribute('data-filled', String(Object.keys(state.filled).length));
      ctx.stage.setAttribute('data-need', String(r.groups.length));
    }

    function paintShelf() {
      var html = '';
      r.shelf.forEach(function (id) {
        var it = shelfItem(id);
        var used = false;
        Object.keys(state.filled).forEach(function (g) { if (state.filled[g] === id) used = true; });
        html += '<button class="hpb-food' + (state.sel === id ? ' is-sel' : '') + (used ? ' is-used' : '') + (it.treat ? ' is-treat' : '') + '" type="button" data-food="' + id + '" aria-pressed="' + (state.sel === id ? 'true' : 'false') + '" aria-label="' + ctx.esc(it.name) + '">' +
          '<span class="hpb-shelf-emoji" aria-hidden="true">' + it.emoji + '</span>' +
          '<span class="hpb-shelf-name">' + ctx.esc(it.name) + '</span></button>';
      });
      shelfEl.innerHTML = html;
      Array.prototype.forEach.call(shelfEl.querySelectorAll('.hpb-food'), function (b) {
        b.addEventListener('click', function () {
          if (state.solved || ctx.isDone()) return;
          state.sel = b.getAttribute('data-food');
          ctx.sfx('tap');
          statusEl.textContent = shelfItem(state.sel).name + ' selected — tap its spot on the plate.';
          paintShelf();
        });
      });
    }

    function place(section) {
      if (state.solved || ctx.isDone()) return;
      if (!state.sel) {
        ctx.note('First tap a food on the shelf below, then tap its spot on the plate.');
        return;
      }
      var it = shelfItem(state.sel);
      var btn = ctx.stage.querySelector('.hpb-section[data-section="' + section + '"]');
      if (it.treat) {
        ctx.oops(it.name + ' is a sometimes treat — let us fill the plate with everyday foods first.', true);
        statusEl.textContent = it.name + ' is a sometimes treat. Choose an everyday food for the plate.';
        return;
      }
      if (state.filled[section]) {
        ctx.note(SECTIONS[section].label + ' already has ' + FOODS[state.filled[section]].name + '. One everyday food from each group is plenty!');
        state.sel = null;
        paintShelf();
        return;
      }
      if (it.group !== section) {
        if (btn) { btn.classList.add('is-wrong'); var el = btn; ctx.later(function () { el.classList.remove('is-wrong'); }, 420); }
        ctx.oops(it.name + ' belongs in the ' + SECTIONS[it.group].label + ' spot, not in ' + SECTIONS[section].label + '. Try again!', true);
        return;
      }
      state.filled[section] = state.sel;
      state.sel = null;
      ctx.sfx('pop');
      paintSections();
      paintShelf();
      statusEl.textContent = FOODS[state.filled[section]].name + ' goes in ' + SECTIONS[section].label + '!';
      if (Object.keys(state.filled).length >= r.groups.length) {
        state.solved = true;
        ctx.complete({ praise: 'Colorful, balanced plate! Every section is filled — and water too. 🍽️', delay: 900 });
      }
    }

    paintSections();
    paintShelf();

    window.W5_QA = {
      solution: function () {
        return {
          placements: r.needed.map(function (n) { return { food: n.food, section: n.section }; }),
          groups: r.groups.slice(),
          shelf: r.shelf.slice(),
          filled: Object.keys(state.filled).length
        };
      }
    };
  }

  window.EGG_3A_CONFIG = {
    id: 'healthy-plate-builder', no: '15', world: 'life',
    title: 'Healthy Plate Builder',
    kicker: 'LIFE WORLD · 15 · BALANCED PLATE',
    sub: 'Build a colorful plate: one everyday food from each group, plus a glass of water.',
    mascot: 'char-raramong.jpg', mascotName: 'Raramong',
    mascotLine: 'A colorful plate has something from every group! Let us fill the plate together.',
    howTo: [
      'Tap a food on the shelf below.',
      'Tap the plate section where it belongs: Veggies, Fruit, Protein, Grains, or the Water cup.',
      'Fill every section to finish. A wrong spot only shakes and explains. No timer, no penalty.'
    ],
    bandNotes: {
      baby: '3 groups (veggies, fruit, grains) + water · 1 extra food',
      kids: 'All 4 groups + water · 2 extra foods',
      junior: 'All 4 groups + water · 3 extras · 1 sometimes-treat appears',
      explorer: 'All 4 groups + water · 4 extras · 2 sometimes-treats'
    },
    factNote: 'This is a fun way to learn the USDA MyPlate idea of a colorful plate with all food groups. It is educational only — not medical, diet or calorie advice. Ask a grown-up or doctor for personal nutrition questions.',
    badge: 'Plate Builder',
    rounds: buildRounds,
    render: render
  };

  window.W53AGame.boot(window.EGG_3A_CONFIG);
})();
