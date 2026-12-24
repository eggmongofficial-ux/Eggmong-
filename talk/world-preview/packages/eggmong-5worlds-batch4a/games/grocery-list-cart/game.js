/* EGGMONG 5 Worlds Batch 4A · 16 Life World — Grocery List Cart
   Mechanic: read an illustrated picture grocery list, tap the shelves to add items to the
   basket without passing the item slot limit, then check out. Tap basket items to take them out.
   No timer, no penalty, pretend prices only (no money is spent). */
(function () {
  'use strict';

  var ITEMS = {
    apple: { name: 'Apples', emoji: '🍎' }, milk: { name: 'Milk', emoji: '🥛' }, bread: { name: 'Bread', emoji: '🍞' },
    eggs: { name: 'Eggs', emoji: '🥚' }, banana: { name: 'Bananas', emoji: '🍌' }, cheese: { name: 'Cheese', emoji: '🧀' },
    carrots: { name: 'Carrots', emoji: '🥕' }, cookies: { name: 'Cookies', emoji: '🍪' }, juice: { name: 'Juice', emoji: '🧃' },
    rice: { name: 'Rice', emoji: '🍚' }, tomato: { name: 'Tomatoes', emoji: '🍅' }, grapes: { name: 'Grapes', emoji: '🍇' }
  };

  var ROUNDS = {
    baby: [
      { list: [['apple', 1], ['milk', 1]], slots: 3, shelves: ['apple', 'milk', 'bread', 'banana'] },
      { list: [['bread', 1], ['eggs', 1]], slots: 3, shelves: ['bread', 'eggs', 'cheese', 'apple'] },
      { list: [['banana', 1], ['carrots', 1]], slots: 3, shelves: ['banana', 'carrots', 'cookies', 'milk'] },
      { list: [['milk', 1], ['bread', 1]], slots: 3, shelves: ['milk', 'bread', 'apple', 'juice'] },
      { list: [['apple', 1], ['cheese', 1]], slots: 3, shelves: ['apple', 'cheese', 'carrots', 'eggs'] }
    ],
    kids: [
      { list: [['apple', 2], ['milk', 1]], slots: 4, shelves: ['apple', 'milk', 'bread', 'banana', 'cheese', 'eggs'] },
      { list: [['bread', 2], ['eggs', 1]], slots: 4, shelves: ['bread', 'eggs', 'apple', 'juice', 'cheese', 'cookies'] },
      { list: [['banana', 1], ['carrots', 2]], slots: 4, shelves: ['banana', 'carrots', 'milk', 'bread', 'grapes', 'rice'] },
      { list: [['juice', 1], ['cheese', 1], ['apple', 1]], slots: 4, shelves: ['juice', 'cheese', 'apple', 'milk', 'cookies', 'tomato'] },
      { list: [['grapes', 2], ['milk', 1]], slots: 4, shelves: ['grapes', 'milk', 'bread', 'banana', 'rice', 'eggs'] }
    ],
    junior: [
      { list: [['apple', 2], ['milk', 1], ['bread', 1]], slots: 5, shelves: ['apple', 'milk', 'bread', 'banana', 'cheese', 'eggs', 'juice', 'tomato'] },
      { list: [['eggs', 2], ['cheese', 1], ['carrots', 1], ['juice', 1]], slots: 5, shelves: ['eggs', 'cheese', 'carrots', 'juice', 'apple', 'bread', 'rice', 'cookies'] },
      { list: [['banana', 2], ['rice', 1], ['tomato', 1], ['milk', 1]], slots: 5, shelves: ['banana', 'rice', 'tomato', 'milk', 'grapes', 'bread', 'eggs', 'cheese'] },
      { list: [['grapes', 2], ['cookies', 1], ['bread', 1], ['cheese', 1]], slots: 5, shelves: ['grapes', 'cookies', 'bread', 'cheese', 'apple', 'milk', 'carrots', 'juice', 'rice'] },
      { list: [['carrots', 2], ['apple', 1], ['eggs', 1], ['juice', 1]], slots: 5, shelves: ['carrots', 'apple', 'eggs', 'juice', 'banana', 'milk', 'grapes', 'tomato', 'cookies'] }
    ],
    explorer: [
      { list: [['apple', 2], ['milk', 2], ['bread', 1], ['cheese', 1]], slots: 6, shelves: ['apple', 'milk', 'bread', 'cheese', 'banana', 'eggs', 'juice', 'tomato', 'cookies'] },
      { list: [['eggs', 2], ['banana', 2], ['rice', 1], ['juice', 1]], slots: 6, shelves: ['eggs', 'banana', 'rice', 'juice', 'apple', 'bread', 'cheese', 'carrots', 'grapes'] },
      { list: [['tomato', 2], ['carrots', 2], ['grapes', 1], ['cookies', 1]], slots: 6, shelves: ['tomato', 'carrots', 'grapes', 'cookies', 'apple', 'milk', 'bread', 'eggs', 'rice'] },
      { list: [['bread', 2], ['cheese', 2], ['apple', 1], ['milk', 1]], slots: 6, shelves: ['bread', 'cheese', 'apple', 'milk', 'banana', 'juice', 'eggs', 'grapes', 'rice', 'tomato'] },
      { list: [['rice', 2], ['juice', 2], ['eggs', 1], ['banana', 1]], slots: 6, shelves: ['rice', 'juice', 'eggs', 'banana', 'apple', 'milk', 'bread', 'cheese', 'cookies', 'carrots'] }
    ]
  };

  function buildRounds(band) {
    var list = ROUNDS[band] || ROUNDS.kids;
    return list.map(function (item, i) {
      var total = item.list.reduce(function (a, x) { return a + x[1]; }, 0);
      return {
        qaId: 'gl-' + band + '-0' + (i + 1),
        list: item.list.map(function (x) { return { item: x[0], qty: x[1] }; }),
        slots: item.slots, shelves: item.shelves.slice(), total: total,
        prompt: 'Read the picture grocery list and fill the basket with exactly those items. It must fit in ' + item.slots + ' basket slots.',
        speech: 'Read the picture grocery list. Tap the shelves to put the items in the basket, but stay inside ' + item.slots + ' slots. Then tap Check out.'
      };
    });
  }

  function render(ctx) {
    var r = ctx.round;
    var cart = {};
    var cartCount = 0;

    function basketSvg() {
      return '<svg class="gl-basket-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18l-2 10H5z" fill="#FFD54F" stroke="#E0A320" stroke-width="1.6"/><path d="M8 9l4-5 4 5" fill="none" stroke="#E0A320" stroke-width="1.8" stroke-linecap="round"/><path d="M9 12v4M12 12v4M15 12v4" stroke="#E0A320" stroke-width="1.6" stroke-linecap="round"/></svg>';
    }

    function totalCart() { return cartCount; }
    function neededOf(id) {
      for (var i = 0; i < r.list.length; i++) if (r.list[i].item === id) return r.list[i].qty;
      return 0;
    }
    function isMatched() {
      for (var i = 0; i < r.list.length; i++) if ((cart[r.list[i].item] || 0) !== r.list[i].qty) return false;
      for (var k in cart) if (cart[k] > 0 && neededOf(k) === 0) return false;
      return true;
    }

    function listHtml() {
      return '<div class="gl-list" aria-label="Picture grocery list">' +
        '<p class="gl-panel-title">📋 Shopping list</p>' +
        '<div class="gl-list-items">' +
          r.list.map(function (x) {
            var it = ITEMS[x.item];
            return '<div class="gl-list-item" data-need="' + x.item + '"><span class="gl-emoji" aria-hidden="true">' + it.emoji + '</span>' +
              '<span class="gl-item-name">' + ctx.esc(it.name) + '</span><span class="gl-qty">×' + x.qty + '</span></div>';
          }).join('') +
        '</div>' +
        '<p class="gl-slots-note">Basket slots: <b>' + r.slots + '</b></p>' +
      '</div>';
    }

    function basketHtml() {
      var chips = '';
      var remainingSlots = r.slots - cartCount;
      for (var k in cart) {
        if (cart[k] > 0) {
          for (var n = 0; n < cart[k]; n++) {
            chips += '<button class="gl-chip" type="button" data-remove="' + k + '" aria-label="Take out one ' + ITEMS[k].name + '">' + ITEMS[k].emoji + '</button>';
          }
        }
      }
      for (var s = 0; s < remainingSlots; s++) chips += '<span class="gl-slot" aria-hidden="true"></span>';
      return '<div class="gl-basket" aria-label="Basket">' +
        '<p class="gl-panel-title">' + basketSvg() + ' Basket <span class="gl-count" id="glCount">' + cartCount + ' / ' + r.slots + '</span></p>' +
        '<div class="gl-chips">' + (chips || '<span class="gl-slot" aria-hidden="true"></span>') + '</div>' +
      '</div>';
    }

    function shelvesHtml() {
      return '<div class="gl-shelves" role="group" aria-label="Grocery shelves">' +
        r.shelves.map(function (id) {
          var it = ITEMS[id];
          return '<button class="gl-shelf-item" type="button" data-shelf="' + id + '" aria-label="Add ' + ctx.esc(it.name) + '">' +
            '<span class="gl-emoji gl-emoji--big" aria-hidden="true">' + it.emoji + '</span><span class="gl-shelf-name">' + ctx.esc(it.name) + '</span></button>';
        }).join('') +
      '</div>';
    }

    function statusText() {
      if (isMatched()) return 'The basket matches the list! Tap 🛒 Check out.';
      return 'Basket ' + cartCount + ' of ' + r.slots + ' slots used. Tap a shelf item to add it; tap a basket item to take it out.';
    }

    function paint() {
      var w = document.getElementById('glMain');
      if (w) w.innerHTML = '<div class="gl-top">' + listHtml() + basketHtml() + '</div>' + shelvesHtml();
      var s = document.getElementById('glStatus'); if (s) s.textContent = statusText();
      wire();
    }

    function wire() {
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-shelf]'), function (b) {
        b.addEventListener('click', function () { addItem(b.getAttribute('data-shelf')); });
      });
      Array.prototype.forEach.call(ctx.stage.querySelectorAll('[data-remove]'), function (b) {
        b.addEventListener('click', function () { removeItem(b.getAttribute('data-remove')); });
      });
    }

    function addItem(id) {
      if (ctx.isDone()) return;
      if (cartCount >= r.slots) {
        ctx.oops('The basket is full — ' + r.slots + ' slots is the limit! Tap something in the basket to take it out first.');
        return;
      }
      cart[id] = (cart[id] || 0) + 1;
      cartCount += 1;
      ctx.sfx('pop');
      paint();
    }
    function removeItem(id) {
      if (ctx.isDone() || !cart[id]) return;
      cart[id] -= 1;
      cartCount -= 1;
      if (cart[id] === 0) delete cart[id];
      ctx.sfx('tap');
      paint();
    }

    function checkout() {
      if (ctx.isDone()) return;
      if (cartCount === 0) {
        ctx.oops('Your basket is empty. Read the picture list and add the items first.');
        return;
      }
      if (isMatched()) {
        ctx.sfx('coin');
        ctx.complete({ praise: 'Checkout complete! Your basket matches the list exactly. 🛒', delay: 950 });
        return;
      }
      var missing = [], extra = [];
      r.list.forEach(function (x) {
        var have = cart[x.item] || 0;
        if (have < x.qty) missing.push(ITEMS[x.item].name + ' ×' + (x.qty - have));
        if (have > x.qty) extra.push(ITEMS[x.item].name + ' (too many)');
      });
      for (var k in cart) if (neededOf(k) === 0) extra.push(ITEMS[k].name + ' (not on the list)');
      var msg = 'Not ready yet. ';
      if (missing.length) msg += 'Still needed: ' + missing.join(', ') + '. ';
      if (extra.length) msg += 'Take out: ' + extra.join(', ') + '.';
      ctx.oops(msg);
    }

    ctx.stage.innerHTML =
      '<div class="gl-wrap">' +
        '<div id="glMain"></div>' +
        '<div class="gl-actions">' +
          '<button class="ctrl-btn ctrl-btn--primary" type="button" id="glCheckoutBtn">🛒 Check out</button>' +
          '<button class="ctrl-btn" type="button" id="glClearBtn">↺ Empty basket</button>' +
        '</div>' +
        '<p class="gl-status" id="glStatus" role="status">' + ctx.esc(statusText()) + '</p>' +
        '<p class="gl-note">Pretend shopping only — no money is spent and nothing is ordered.</p>' +
      '</div>';
    document.getElementById('glCheckoutBtn').addEventListener('click', checkout);
    document.getElementById('glClearBtn').addEventListener('click', function () {
      if (ctx.isDone()) return;
      cart = {}; cartCount = 0; ctx.sfx('tap'); paint();
    });
    paint();

    window.W54A_QA = {
      solution: function () {
        var missing = [];
        r.list.forEach(function (x) {
          var have = cart[x.item] || 0;
          if (have < x.qty) missing.push({ item: x.item, left: x.qty - have });
        });
        var extra = [];
        for (var k in cart) if (cart[k] > 0 && neededOf(k) === 0) extra.push(k);
        return {
          list: r.list, shelves: r.shelves.slice(), slots: r.slots, total: r.total,
          cart: JSON.parse(JSON.stringify(cart)), cartCount: cartCount, matched: isMatched(),
          missing: missing, extra: extra, firstAdd: missing.length ? missing[0].item : null
        };
      }
    };
  }

  window.EGG_4A_CONFIG = {
    id: 'grocery-list-cart', no: '16', world: 'life',
    title: 'Grocery List Cart',
    kicker: 'LIFE WORLD · 16 · SHOPPING LIST',
    sub: 'Read a picture grocery list, tap the shelves to fill the basket without passing the slot limit, then check out.',
    mascot: 'char-rocco.jpg', mascotName: 'Rocco',
    mascotLine: 'Read the whole list first! Check the numbers — ×2 means two of that item.',
    howTo: [
      'Look at the picture shopping list: each picture shows what to buy and how many (×1, ×2).',
      'Tap shelf items to add them to the basket. The basket only holds a set number of slots!',
      'Tap a basket item to take it out. When the basket matches the list, tap 🛒 Check out. Wrong baskets only get a hint.'
    ],
    bandNotes: {
      baby: '2 items · 3 slots',
      kids: '3 items (some ×2) · 4 slots',
      junior: '4 items · 5 slots · 8–9 shelves',
      explorer: '4 items ×2 each · 6 slots · 9–10 shelves'
    },
    factNote: 'A shopping list helps you remember what to buy and how many. Counting items into a cart uses one-to-one counting.',
    badge: 'Smart Shopper',
    completeFact: function () { return 'You matched a shopping list to a basket exactly — reading lists and counting up to 6 items!'; },
    rounds: buildRounds,
    render: render
  };

  window.W54AGame.boot(window.EGG_4A_CONFIG);
})();
