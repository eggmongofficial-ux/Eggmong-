/* EGGMONG 5 Worlds Batch 4A · 17 Life World — Tidy Bedroom Sorter
   Mechanic: clean up a messy bedroom by tapping a floor item, then tapping its home:
   books → bookshelf, toys → toy bin, clothes → clothes hamper, trash → wastebasket.
   Wrong zones only wiggle and hint — no penalty. */
(function () {
  'use strict';

  var ZONES = [
    { id: 'shelf', name: 'Bookshelf', emoji: '📚', hint: 'books and reading go on the shelf' },
    { id: 'toys', name: 'Toy bin', emoji: '🧸', hint: 'toys go in the toy bin' },
    { id: 'clothes', name: 'Clothes hamper', emoji: '🧺', hint: 'clothes go in the hamper' },
    { id: 'trash', name: 'Wastebasket', emoji: '🗑️', hint: 'trash goes in the wastebasket' }
  ];
  var POOLS = {
    shelf: [
      { id: 'book', name: 'Picture book', emoji: '📖' }, { id: 'story', name: 'Story books', emoji: '📚' },
      { id: 'comic', name: 'Comic book', emoji: '📕' }, { id: 'notebook', name: 'Notebook', emoji: '📓' },
      { id: 'magazine', name: 'Magazine', emoji: '📰' }
    ],
    toys: [
      { id: 'teddy', name: 'Teddy bear', emoji: '🧸' }, { id: 'ball', name: 'Ball', emoji: '⚽' },
      { id: 'puzzle', name: 'Puzzle', emoji: '🧩' }, { id: 'blocks', name: 'Blocks', emoji: '🧱' },
      { id: 'car', name: 'Toy car', emoji: '🚗' }, { id: 'dino', name: 'Toy dino', emoji: '🦖' }
    ],
    clothes: [
      { id: 'shirt', name: 'Shirt', emoji: '👕' }, { id: 'sock', name: 'Socks', emoji: '🧦' },
      { id: 'pants', name: 'Pants', emoji: '👖' }, { id: 'hat', name: 'Hat', emoji: '🧢' },
      { id: 'scarf', name: 'Scarf', emoji: '🧣' }, { id: 'jacket', name: 'Jacket', emoji: '🧥' }
    ],
    trash: [
      { id: 'tissue', name: 'Used tissue', emoji: '🧻' }, { id: 'banana', name: 'Banana peel', emoji: '🍌' },
      { id: 'core', name: 'Apple core', emoji: '🍎' }, { id: 'paper', name: 'Torn paper', emoji: '📄' },
      { id: 'juicebox', name: 'Empty juice box', emoji: '🧃' }, { id: 'wrapper', name: 'Candy wrapper', emoji: '🍬' }
    ]
  };
  var COUNTS = {
    baby: { shelf: 1, toys: 1, clothes: 1, trash: 1 },
    kids: { shelf: 2, toys: 1, clothes: 1, trash: 2 },
    junior: { shelf: 2, toys: 2, clothes: 2, trash: 2 },
    explorer: { shelf: 3, toys: 2, clothes: 2, trash: 3 }
  };
  var CAT_ORDER = ['shelf', 'toys', 'clothes', 'trash'];

  function buildRounds(band) {
    var counts = COUNTS[band] || COUNTS.kids;
    var out = [];
    for (var i = 0; i < 5; i++) {
      var items = [];
      CAT_ORDER.forEach(function (cat, ci) {
        var pool = POOLS[cat];
        var n = counts[cat];
        for (var j = 0; j < n; j++) {
          var it = pool[(i * 2 + j + ci) % pool.length];
          items.push({ id: cat + '-' + j, cat: cat, name: it.name, emoji: it.emoji });
        }
      });
      out.push({
        qaId: 'tb-' + band + '-0' + (i + 1),
        items: items, total: items.length,
        prompt: 'Tidy the bedroom! Tap an item on the floor, then tap the zone where it belongs.',
        speech: 'Tidy the bedroom. Tap an item on the floor, then tap where it belongs: bookshelf, toy bin, clothes hamper, or wastebasket.'
      });
    }
    return out;
  }

  function zoneById(id) {
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id === id) return ZONES[i];
    return ZONES[0];
  }

  function roomSvg() {
    return '<svg viewBox="0 0 300 70" aria-hidden="true">' +
      '<rect x="0" y="0" width="300" height="70" rx="16" fill="#EAF4FF"/>' +
      '<rect x="0" y="50" width="300" height="20" rx="0" fill="#F3E2CB"/>' +
      '<rect x="18" y="12" width="44" height="34" rx="6" fill="#BFE6FF" stroke="#FFFFFF" stroke-width="3"/>' +
      '<path d="M40 12V46M18 29H62" stroke="#FFFFFF" stroke-width="3"/>' +
      '<rect x="88" y="30" width="94" height="22" rx="8" fill="#FFFFFF"/>' +
      '<rect x="94" y="24" width="30" height="12" rx="6" fill="#FFB7C9"/>' +
      '<rect x="196" y="14" width="78" height="6" rx="3" fill="#C8A97E"/>' +
      '<rect x="204" y="20" width="34" height="30" rx="4" fill="#FFD54F"/>' +
      '<rect x="242" y="26" width="24" height="24" rx="4" fill="#8FE0C4"/>' +
      '<text x="154" y="18" font-size="13" text-anchor="middle">🏠</text>' +
      '</svg>';
  }

  function render(ctx) {
    var r = ctx.round;
    var items = r.items.map(function (x) { return { id: x.id, cat: x.cat, name: x.name, emoji: x.emoji, zone: null }; });
    var selected = null;
    var sorted = 0;

    function remainingItems() { return items.filter(function (x) { return !x.zone; }); }
    function zoneItems(cat) { return items.filter(function (x) { return x.zone === cat; }); }

    function floorHtml() {
      var rem = remainingItems();
      if (!rem.length) return '<div class="tb-floor tb-floor--clear"><p class="tb-clear">✨ The floor is clean! Great tidying!</p></div>';
      return '<div class="tb-floor" role="group" aria-label="Messy floor items">' +
        rem.map(function (it) {
          return '<button class="tb-item' + (selected === it.id ? ' is-sel' : '') + '" type="button" data-item="' + it.id + '" aria-pressed="' + (selected === it.id) + '">' +
            '<span class="tb-item-emoji" aria-hidden="true">' + it.emoji + '</span><span class="tb-item-name">' + ctx.esc(it.name) + '</span></button>';
        }).join('') +
      '</div>';
    }

    function zonesHtml() {
      return '<div class="tb-zones" role="group" aria-label="Tidy zones">' +
        ZONES.map(function (z) {
          var zi = zoneItems(z.id);
          return '<button class="tb-zone tb-zone--' + z.id + (selected && (ctx.band === 'baby' || ctx.band === 'kids') && selectedCat() === z.id ? ' is-glow' : '') + '" type="button" data-zone="' + z.id + '" aria-label="' + ctx.esc(z.name) + ' — ' + zi.length + ' items tidied">' +
            '<span class="tb-zone-emoji" aria-hidden="true">' + z.emoji + '</span>' +
            '<span class="tb-zone-name">' + ctx.esc(z.name) + '</span>' +
            '<span class="tb-zone-count">' + zi.length + '</span>' +
            '<span class="tb-zone-mini" aria-hidden="true">' + zi.map(function (x) { return x.emoji; }).join('') + '</span>' +
            '</button>';
        }).join('') +
      '</div>';
    }

    function selectedCat() {
      for (var i = 0; i < items.length; i++) if (items[i].id === selected) return items[i].cat;
      return null;
    }

    function statusText() {
      if (!remainingItems().length) return 'Everything is tidied!';
      if (!selected) return remainingItems().length + ' items still on the floor. Tap one to pick it up.';
      return 'Picked up: ' + (items.filter(function (x) { return x.id === selected; })[0] || {}).name + '. Tap where it belongs.';
    }

    function paint() {
      var w = document.getElementById('tbMain');
      if (w) w.innerHTML = zonesHtml() + floorHtml();
      var s = document.getElementById('tbStatus'); if (s) s.textContent = statusText();
      var c = document.getElementById('tbCount'); if (c) c.textContent = sorted + ' / ' + r.total;
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-item]'), function (b) {
        b.addEventListener('click', function () {
          if (ctx.isDone()) return;
          selected = b.getAttribute('data-item');
          ctx.sfx('tap');
          paint();
        });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-zone]'), function (b) {
        b.addEventListener('click', function () { drop(b.getAttribute('data-zone')); });
      });
    }

    function drop(cat) {
      if (ctx.isDone()) return;
      if (!selected) { ctx.note('Pick an item on the floor first, then tap its zone.'); ctx.sfx('oops'); return; }
      var it = items.filter(function (x) { return x.id === selected; })[0];
      if (!it) return;
      if (it.cat === cat) {
        it.zone = cat;
        sorted += 1;
        selected = null;
        ctx.sfx('pop');
        paint();
        if (sorted === r.total) {
          ctx.complete({ praise: 'Room tidied! Everything is in its home. 🧹', delay: 950 });
        } else {
          ctx.speak('Good! ' + it.name + ' goes in the ' + zoneById(cat).name + '.');
        }
      } else {
        ctx.oops('Not there! ' + it.name + ' is not a ' + zoneById(cat).name.replace(/s$/, '').toLowerCase() + ' item. Hint: ' + zoneById(it.cat).hint + '.');
        var el = ctx.stage.querySelector('[data-zone="' + cat + '"]');
        if (el) { el.classList.add('is-shake'); window.setTimeout(function () { el.classList.remove('is-shake'); }, 400); }
      }
    }

    ctx.stage.innerHTML =
      '<div class="tb-wrap">' +
        '<div class="tb-scene" aria-hidden="true">' + roomSvg() + '</div>' +
        '<div class="tb-head"><span class="tb-chip">Tidied: <b id="tbCount">0 / ' + r.total + '</b></span><span class="tb-chip">🧹 Tidy the bedroom</span></div>' +
        '<div id="tbMain"></div>' +
        '<p class="tb-status" id="tbStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
        '<p class="tb-note">Tidying tip: everything has a home. Real bedrooms have one home for books, toys, clothes and trash!</p>' +
      '</div>';
    paint();

    window.W54A_QA = {
      solution: function () {
        var rem = remainingItems();
        var wrong = null;
        if (rem.length) {
          for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id !== rem[0].cat) { wrong = ZONES[i].id; break; }
        }
        return {
          total: r.total, sorted: sorted, selected: selected,
          remaining: rem.map(function (x) { return { id: x.id, cat: x.cat }; }),
          zones: ZONES.map(function (z) { return z.id; }), wrongZone: wrong
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'tidy-bedroom-sorter', no: '17', world: 'life',
    title: 'Tidy Bedroom Sorter',
    kicker: 'LIFE WORLD · 17 · SORT & TIDY',
    sub: 'Sort messy bedroom items into their homes: books → bookshelf, toys → toy bin, clothes → hamper, trash → wastebasket.',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    mascotLine: 'A tidy room makes play time better! Every item has a home.',
    howTo: [
      'Tap an item on the floor to pick it up.',
      'Tap its home: the bookshelf, the toy bin, the clothes hamper or the wastebasket.',
      'A wrong zone only wiggles and gives a hint — pick the item up again and try another zone.'
    ],
    bandNotes: {
      baby: '4 items · 1 per zone',
      kids: '6 items · 2 zones have 2',
      junior: '8 items · 2 per zone',
      explorer: '10 items · 3 books and 3 trash'
    },
    factNote: 'Sorting by category helps us find things fast and keep a room safe to walk through.',
    badge: 'Tidy Helper',
    completeFact: function () { return 'Books, toys, clothes and trash all have their own home — you sorted a whole room!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
