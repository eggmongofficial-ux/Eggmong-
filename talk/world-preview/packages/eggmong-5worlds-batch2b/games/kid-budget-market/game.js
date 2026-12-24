/* ============================================================
   10 · Kid Budget Market — Future Lab
   Real mechanic: shop with a fixed budget of coins. Fill the shopping cart so
   all NEEDS are covered, WANTS stay inside the treat limit, and some coins
   are left for savings. Tap items to add / remove, watch coins and needs,
   then pay at the counter. No timer, no penalty.
   ============================================================ */
(function () {
  'use strict';

  var CAT = {
    breakfast: { label: 'Breakfast', color: '#FFE9C7' },
    drink: { label: 'Drink', color: '#DDF1FF' },
    fruit: { label: 'Fruit', color: '#E4F7EA' },
    school: { label: 'School', color: '#EDE7FF' },
    treat: { label: 'Treat (want)', color: '#FFE4EC' }
  };
  var ITEMS = {
    bread: { name: 'Bread', price: 2, cat: 'breakfast', svg: 'bread' },
    cereal: { name: 'Cereal', price: 3, cat: 'breakfast', svg: 'box' },
    egg: { name: 'Eggs', price: 1, cat: 'breakfast', svg: 'egg' },
    pancake: { name: 'Pancakes', price: 3, cat: 'breakfast', svg: 'stack' },
    water: { name: 'Water', price: 1, cat: 'drink', svg: 'bottle' },
    milk: { name: 'Milk', price: 2, cat: 'drink', svg: 'milk' },
    juice: { name: 'Juice', price: 2, cat: 'drink', svg: 'juice' },
    apple: { name: 'Apple', price: 1, cat: 'fruit', svg: 'apple' },
    banana: { name: 'Banana', price: 1, cat: 'fruit', svg: 'banana' },
    grapes: { name: 'Grapes', price: 2, cat: 'fruit', svg: 'grapes' },
    orange: { name: 'Orange', price: 1, cat: 'fruit', svg: 'orange' },
    pencil: { name: 'Pencil', price: 1, cat: 'school', svg: 'pencil' },
    notebook: { name: 'Notebook', price: 2, cat: 'school', svg: 'notebook' },
    crayons: { name: 'Crayons', price: 2, cat: 'school', svg: 'crayons' },
    ruler: { name: 'Ruler', price: 1, cat: 'school', svg: 'ruler' },
    candy: { name: 'Candy', price: 2, cat: 'treat', svg: 'candy' },
    cookie: { name: 'Cookie', price: 2, cat: 'treat', svg: 'cookie' },
    icecream: { name: 'Ice Cream', price: 3, cat: 'treat', svg: 'icecream' },
    sticker: { name: 'Stickers', price: 1, cat: 'treat', svg: 'sticker' },
    toy: { name: 'Toy Car', price: 4, cat: 'treat', svg: 'toy' }
  };

  function R(budget, save, need, maxTreat, items, sol) {
    return { budget: budget, save: save, need: need, maxTreat: maxTreat, items: items, sol: sol };
  }

  var ROUNDS = {
    baby: [
      R(6, 1, { breakfast: 1, drink: 1 }, 0, ['bread', 'cereal', 'egg', 'water', 'milk', 'juice'], ['bread', 'water']),
      R(6, 2, { breakfast: 1, drink: 1 }, 0, ['egg', 'bread', 'milk', 'juice', 'apple', 'banana'], ['egg', 'milk']),
      R(7, 2, { breakfast: 1, fruit: 1 }, 1, ['bread', 'cereal', 'apple', 'banana', 'grapes', 'candy', 'cookie'], ['bread', 'banana', 'candy']),
      R(8, 3, { breakfast: 1, drink: 1, fruit: 1 }, 0, ['water', 'milk', 'juice', 'apple', 'banana', 'orange', 'egg', 'bread'], ['egg', 'water', 'apple']),
      R(8, 2, { breakfast: 1, drink: 1 }, 1, ['bread', 'cereal', 'egg', 'water', 'milk', 'juice', 'candy', 'cookie'], ['egg', 'water', 'cookie'])
    ],
    kids: [
      R(10, 2, { breakfast: 1, drink: 1, school: 1 }, 1, ['bread', 'cereal', 'egg', 'water', 'milk', 'juice', 'pencil', 'notebook', 'crayons', 'candy', 'cookie'], ['bread', 'milk', 'pencil', 'cookie']),
      R(10, 2, { breakfast: 1, drink: 1, school: 1 }, 1, ['egg', 'bread', 'milk', 'juice', 'pencil', 'ruler', 'notebook', 'candy', 'icecream', 'sticker'], ['egg', 'juice', 'pencil', 'sticker']),
      R(12, 3, { breakfast: 1, drink: 1, fruit: 1, school: 1 }, 1, ['bread', 'cereal', 'egg', 'water', 'milk', 'apple', 'banana', 'grapes', 'pencil', 'notebook', 'candy', 'cookie'], ['egg', 'water', 'banana', 'pencil', 'cookie']),
      R(12, 3, { breakfast: 1, drink: 1, school: 1 }, 1, ['cereal', 'bread', 'egg', 'juice', 'milk', 'water', 'crayons', 'ruler', 'notebook', 'toy', 'candy', 'sticker'], ['cereal', 'juice', 'notebook', 'candy']),
      R(14, 4, { breakfast: 1, drink: 1, fruit: 1, school: 1 }, 1, ['bread', 'cereal', 'egg', 'milk', 'juice', 'apple', 'banana', 'grapes', 'pencil', 'notebook', 'crayons', 'candy', 'cookie', 'icecream'], ['bread', 'milk', 'banana', 'notebook', 'candy'])
    ],
    junior: [
      R(15, 4, { breakfast: 1, drink: 1, fruit: 1, school: 1 }, 1, ['bread', 'cereal', 'egg', 'milk', 'juice', 'water', 'apple', 'grapes', 'pencil', 'notebook', 'crayons', 'cookie', 'candy'], ['bread', 'milk', 'apple', 'notebook', 'cookie']),
      R(15, 3, { breakfast: 1, drink: 1, fruit: 2, school: 1 }, 1, ['bread', 'cereal', 'egg', 'juice', 'milk', 'apple', 'banana', 'orange', 'pencil', 'ruler', 'candy', 'cookie'], ['bread', 'juice', 'apple', 'banana', 'pencil', 'candy']),
      R(14, 2, { breakfast: 1, drink: 2, fruit: 1, school: 1 }, 0, ['egg', 'bread', 'milk', 'water', 'juice', 'orange', 'grapes', 'crayons', 'pencil', 'icecream', 'sticker'], ['egg', 'milk', 'water', 'orange', 'crayons']),
      R(14, 2, { breakfast: 1, drink: 1, fruit: 1, school: 2 }, 1, ['bread', 'cereal', 'juice', 'milk', 'banana', 'grapes', 'notebook', 'pencil', 'ruler', 'candy', 'cookie', 'toy'], ['bread', 'milk', 'banana', 'notebook', 'pencil', 'candy']),
      R(16, 4, { breakfast: 1, drink: 1, fruit: 1, school: 1 }, 1, ['cereal', 'bread', 'egg', 'juice', 'milk', 'grapes', 'orange', 'crayons', 'notebook', 'icecream', 'candy', 'toy'], ['cereal', 'juice', 'grapes', 'crayons', 'icecream'])
    ],
    explorer: [
      R(20, 4, { breakfast: 1, drink: 1, fruit: 1, school: 1 }, 1, ['cereal', 'bread', 'egg', 'milk', 'juice', 'water', 'grapes', 'apple', 'notebook', 'crayons', 'cookie', 'icecream', 'toy'], ['cereal', 'milk', 'grapes', 'notebook', 'cookie']),
      R(18, 4, { breakfast: 1, drink: 1, fruit: 2, school: 1 }, 1, ['bread', 'cereal', 'egg', 'juice', 'milk', 'apple', 'grapes', 'banana', 'notebook', 'ruler', 'icecream', 'candy'], ['bread', 'juice', 'apple', 'grapes', 'notebook', 'icecream']),
      R(18, 3, { breakfast: 1, drink: 2, fruit: 1, school: 2 }, 1, ['egg', 'cereal', 'milk', 'water', 'juice', 'banana', 'orange', 'notebook', 'pencil', 'crayons', 'candy', 'sticker'], ['egg', 'milk', 'water', 'banana', 'notebook', 'pencil', 'candy']),
      R(16, 3, { breakfast: 1, drink: 1, fruit: 1, school: 1 }, 2, ['cereal', 'bread', 'juice', 'milk', 'orange', 'apple', 'crayons', 'notebook', 'toy', 'candy', 'cookie', 'sticker'], ['cereal', 'juice', 'orange', 'crayons', 'cookie', 'candy']),
      R(20, 4, { breakfast: 1, drink: 1, fruit: 2, school: 2 }, 1, ['bread', 'cereal', 'egg', 'milk', 'water', 'juice', 'apple', 'banana', 'grapes', 'notebook', 'pencil', 'ruler', 'icecream', 'candy'], ['bread', 'milk', 'apple', 'banana', 'notebook', 'pencil', 'icecream'])
    ]
  };
  var MISSIONS = {
    baby: ['School morning', 'Picnic day', 'Snack time', 'After-school', 'Birthday treat'],
    kids: ['School week', 'Class trip', 'Family breakfast', 'Art day', 'Weekend picnic'],
    junior: ['Smart shopper', 'Two fruits!', 'Thirsty day', 'Double school items', 'Party budget'],
    explorer: ['Master shopper', 'Fruit feast', 'Big family shop', 'Two treats allowed', 'Champion budget']
  };

  function itemSvg(id) {
    var m = {
      bread: '<ellipse cx="32" cy="36" rx="22" ry="14" fill="#E8B06E"/><path d="M14 34c4-10 32-10 36 0" stroke="#C98B5A" stroke-width="3" fill="none"/>',
      box: '<rect x="14" y="16" width="36" height="38" rx="6" fill="#FFD54F"/><rect x="14" y="26" width="36" height="8" fill="#FF91B5"/><circle cx="24" cy="42" r="4" fill="#FFFFFF"/>',
      egg: '<ellipse cx="24" cy="36" rx="11" ry="14" fill="#FFE7B0"/><ellipse cx="42" cy="38" rx="11" ry="14" fill="#FFE7B0"/><circle cx="24" cy="38" r="4" fill="#FFB477"/><circle cx="42" cy="40" r="4" fill="#FFB477"/>',
      stack: '<ellipse cx="32" cy="44" rx="20" ry="7" fill="#E8B06E"/><ellipse cx="32" cy="36" rx="20" ry="7" fill="#F5C78E"/><ellipse cx="32" cy="28" rx="20" ry="7" fill="#E8B06E"/><rect x="28" y="22" width="8" height="6" rx="2" fill="#FFD54F"/>',
      bottle: '<rect x="26" y="10" width="12" height="8" rx="3" fill="#4AA3E8"/><rect x="20" y="18" width="24" height="38" rx="8" fill="#7FC8F8"/><rect x="20" y="30" width="24" height="6" fill="#FFFFFF" opacity=".6"/>',
      milk: '<path d="M22 16h20l4 10v30H18V26z" fill="#E8F6FF"/><rect x="18" y="34" width="28" height="8" fill="#64B5F6"/>',
      juice: '<rect x="20" y="14" width="24" height="40" rx="6" fill="#FFB477"/><circle cx="32" cy="26" r="7" fill="#FFD54F"/><rect x="29" y="8" width="6" height="10" rx="2" fill="#FF91B5"/>',
      apple: '<circle cx="32" cy="36" r="17" fill="#FF7A8A"/><rect x="30" y="14" width="4" height="10" rx="2" fill="#9B6A3F"/><path d="M34 18c6-4 10-2 12 0-4 4-9 3-12 0z" fill="#5BC98D"/>',
      banana: '<path d="M14 22c10 20 26 28 38 22-6 12-24 14-36-4-4-6-6-12-2-18z" fill="#FFD54F"/><rect x="12" y="18" width="8" height="6" rx="3" fill="#9B6A3F"/>',
      grapes: '<g fill="#B6A0F5"><circle cx="24" cy="26" r="7"/><circle cx="38" cy="28" r="7"/><circle cx="30" cy="38" r="7"/><circle cx="18" cy="38" r="6"/><circle cx="42" cy="40" r="6"/></g><rect x="30" y="12" width="4" height="10" rx="2" fill="#5BC98D"/>',
      orange: '<circle cx="30" cy="36" r="17" fill="#FFB477"/><circle cx="24" cy="30" r="4" fill="#FFD54F" opacity=".7"/><path d="M30 18c4-4 8-4 10-2-3 3-7 4-10 2z" fill="#5BC98D"/>',
      pencil: '<rect x="14" y="28" width="36" height="10" rx="3" fill="#FFD54F" transform="rotate(-35 32 32)"/><path d="M46 12l6 2-4 6z" fill="#FF91B5"/>',
      notebook: '<rect x="14" y="12" width="36" height="42" rx="6" fill="#B6A0F5"/><rect x="20" y="20" width="22" height="4" rx="2" fill="#FFFFFF"/><rect x="20" y="30" width="22" height="4" rx="2" fill="#FFFFFF"/><rect x="20" y="40" width="14" height="4" rx="2" fill="#FFFFFF"/>',
      crayons: '<g><rect x="12" y="22" width="10" height="30" rx="4" fill="#FF91B5"/><rect x="26" y="16" width="10" height="36" rx="4" fill="#64B5F6"/><rect x="40" y="22" width="10" height="30" rx="4" fill="#5BC98D"/></g>',
      ruler: '<rect x="8" y="26" width="48" height="14" rx="4" fill="#FFE082"/><g stroke="#C98B5A" stroke-width="2"><line x1="18" y1="26" x2="18" y2="34"/><line x1="28" y1="26" x2="28" y2="32"/><line x1="38" y1="26" x2="38" y2="34"/><line x1="48" y1="26" x2="48" y2="32"/></g>',
      candy: '<circle cx="32" cy="34" r="12" fill="#FF91B5"/><path d="M20 34l-10-8v16zM44 34l10-8v16z" fill="#FFD54F"/>',
      cookie: '<circle cx="32" cy="34" r="17" fill="#E8B06E"/><circle cx="26" cy="28" r="3" fill="#9B6A3F"/><circle cx="38" cy="34" r="3" fill="#9B6A3F"/><circle cx="28" cy="42" r="3" fill="#9B6A3F"/>',
      icecream: '<path d="M20 32h24l-12 24z" fill="#E8B06E"/><circle cx="26" cy="26" r="9" fill="#FF91B5"/><circle cx="38" cy="26" r="9" fill="#FFF3E0"/><circle cx="32" cy="18" r="9" fill="#B6A0F5"/>',
      sticker: '<rect x="14" y="14" width="36" height="36" rx="8" fill="#75DCC1"/><path d="M32 20l3.5 7 7.5 1-5.5 5.4 1.3 7.6L32 37.4 25.2 41l1.3-7.6L21 28l7.5-1z" fill="#FFFFFF"/>',
      toy: '<rect x="10" y="26" width="44" height="16" rx="8" fill="#FF7A8A"/><circle cx="20" cy="46" r="7" fill="#5A6C85"/><circle cx="44" cy="46" r="7" fill="#5A6C85"/><rect x="26" y="20" width="14" height="8" rx="4" fill="#64B5F6"/>'
    };
    return '<svg viewBox="0 0 64 64" class="bm-item-svg" aria-hidden="true">' + (m[id] || '') + '</svg>';
  }
  function coinSvg() {
    return '<svg viewBox="0 0 24 24" class="bm-coin-svg" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFD54F"/><circle cx="12" cy="12" r="7" fill="#FFE082"/><text x="12" y="16" text-anchor="middle" font-size="10" font-weight="700" fill="#8A6500">C</text></svg>';
  }

  window.W5BGame.boot({
    id: 'kid-budget-market', no: '10', world: 'future', title: 'Kid Budget Market',
    mascot: 'char-eggmong.jpg', mascotName: 'Eggmong',
    kicker: 'FUTURE LAB · MONEY · NEEDS vs WANTS · SAVINGS',
    sub: 'Shop at the market with your coins: cover every need, pick at most one treat, and keep some coins for savings.',
    mascotLine: '“Needs are things we must have, like breakfast and school supplies. Wants are fun extras, like candy. A smart shopper plans both — and saves a little!”',
    bandNotes: {
      baby: '6–8 coins · breakfast + drink · easy goals',
      kids: '10–14 coins · adds fruit + school · 1 treat',
      junior: '14–16 coins · more items needed · tighter budget',
      explorer: '16–20 coins · 2 fruits or 2 school items · 2 treats sometimes'
    },
    howTo: [
      'Read the mission: your coins, the things you need, how many treats are allowed and how much to save.',
      'Tap an item on the shelf to put it in the basket. Tap it again to take it out.',
      'Watch the coin counter and the need list. A ✓ means that need is covered.',
      'Press 💳 Pay at the counter when all needs are covered, treats fit and savings are safe.'
    ],
    factNote: 'Money fact: a budget is a plan for your coins — needs first, a small want if it fits, and savings for later.',
    badge: 'Smart Shopper',
    completeFact: function () { return 'Smart shopping = needs first, wants within limits, and always a little saving!'; },
    rounds: function (band) {
      return ROUNDS[band].map(function (r, i) {
        var needTxt = Object.keys(r.need).map(function (k) { return r.need[k] + ' ' + CAT[k].label; }).join(', ');
        return {
          qaId: 'kbm-' + band + '-0' + (i + 1),
          mission: MISSIONS[band][i], budget: r.budget, save: r.save, need: Object.assign({}, r.need),
          maxTreat: r.maxTreat, items: r.items.slice(), sol: r.sol.slice(),
          prompt: 'Mission "' + MISSIONS[band][i] + '": ' + r.budget + ' coins · needs: ' + needTxt + ' · up to ' + r.maxTreat + ' treat' + (r.maxTreat === 1 ? '' : 's') + ' · save at least ' + r.save + ' coin' + (r.save === 1 ? '' : 's') + '.',
          hint: 'Try: ' + r.sol.map(function (id) { return ITEMS[id].name + ' (' + ITEMS[id].price + ')'; }).join(' + ') + '. That leaves ' + (r.budget - r.sol.reduce(function (s, id) { return s + ITEMS[id].price; }, 0)) + ' coins for savings.'
        };
      });
    },
    render: function (ctx) {
      var round = ctx.round;
      var cart = {};
      var solved = false;

      ctx.stage.innerHTML =
        '<div class="bm-wrap">' +
          '<div class="bm-head">' +
            '<span class="bm-mission" id="bmMission">🛒 ' + ctx.esc(round.mission) + '</span>' +
            '<span class="bm-coins" id="bmCoins" aria-live="polite"></span>' +
          '</div>' +
          '<div class="bm-needs" id="bmNeeds"></div>' +
          '<div class="bm-shelf" id="bmShelf" role="group" aria-label="Market shelf"></div>' +
          '<div class="bm-cart-box">' +
            '<p class="bm-cart-title">Basket <span id="bmBasketCount" class="bm-basket-count">0 items</span></p>' +
            '<div class="bm-basket" id="bmBasket"></div>' +
          '</div>' +
          '<div class="bm-actions">' +
            '<button class="ctrl-btn" type="button" id="bmClearBtn">🧹 Empty basket</button>' +
            '<button class="ctrl-btn ctrl-btn--primary" type="button" id="bmPayBtn">💳 Pay at the counter</button>' +
          '</div>' +
          '<p class="bm-status" id="bmStatus" role="status"></p>' +
        '</div>';

      var shelfEl = document.getElementById('bmShelf');
      var basketEl = document.getElementById('bmBasket');
      var needsEl = document.getElementById('bmNeeds');
      var coinsEl = document.getElementById('bmCoins');
      var statusEl = document.getElementById('bmStatus');

      function totals() {
        var spent = 0, counts = {}, treats = 0, count = 0;
        Object.keys(cart).forEach(function (id) {
          var n = cart[id]; if (!n) return;
          spent += ITEMS[id].price * n; count += n;
          counts[ITEMS[id].cat] = (counts[ITEMS[id].cat] || 0) + n;
          if (ITEMS[id].cat === 'treat') treats += n;
        });
        return { spent: spent, left: round.budget - spent, counts: counts, treats: treats, count: count };
      }

      function renderCoins(t) {
        coinsEl.innerHTML = coinSvg() + '<b>' + t.left + '</b> / ' + round.budget + ' coins left · save ' + round.save;
      }

      function renderNeeds(t) {
        var html = '';
        Object.keys(round.need).forEach(function (cat) {
          var have = t.counts[cat] || 0, need = round.need[cat];
          html += '<span class="bm-need' + (have >= need ? ' is-ok' : '') + '" style="background:' + CAT[cat].color + '">' + (have >= need ? '✓' : '○') + ' ' + CAT[cat].label + ' ' + have + ' / ' + need + '</span>';
        });
        var treatOk = t.treats <= round.maxTreat;
        html += '<span class="bm-need' + (treatOk ? ' is-ok' : ' is-over') + '" style="background:#FFE4EC">' + (treatOk ? '✓' : '!') + ' Treats ' + t.treats + ' / ' + round.maxTreat + '</span>';
        var saveOk = t.left >= round.save;
        html += '<span class="bm-need' + (saveOk ? ' is-ok' : '') + '" style="background:#FFF9DF">' + (saveOk ? '✓' : '○') + ' Savings ' + Math.max(0, t.left) + ' / ' + round.save + '</span>';
        needsEl.innerHTML = html;
      }

      function renderShelf(t) {
        var html = '';
        round.items.forEach(function (id) {
          var it = ITEMS[id];
          var n = cart[id] || 0;
          html += '<button class="bm-item' + (n ? ' has-item' : '') + '" type="button" data-item="' + id + '" aria-pressed="' + (n ? 'true' : 'false') + '" aria-label="' + ctx.esc(it.name) + ', ' + it.price + ' coins, ' + CAT[it.cat].label + (n ? ', ' + n + ' in basket' : '') + '">' +
            '<span class="bm-item-art" aria-hidden="true">' + itemSvg(it.svg) + '</span>' +
            '<span class="bm-item-name">' + ctx.esc(it.name) + '</span>' +
            '<span class="bm-item-price">' + coinSvg() + it.price + '</span>' +
            '<span class="bm-item-cat" style="background:' + CAT[it.cat].color + '">' + CAT[it.cat].label + '</span>' +
            (n ? '<span class="bm-item-count">' + n + '</span>' : '') +
          '</button>';
        });
        shelfEl.innerHTML = html;
        Array.prototype.forEach.call(shelfEl.querySelectorAll('.bm-item'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var id = b.getAttribute('data-item');
            cart[id] = Math.min(2, (cart[id] || 0) + 1);
            ctx.sfx('coin');
            refresh();
          });
        });
      }

      function renderBasket(t) {
        var html = '';
        var any = false;
        round.items.forEach(function (id) {
          var n = cart[id] || 0;
          if (!n) return;
          any = true;
          html += '<button class="bm-basket-chip" type="button" data-remove="' + id + '" aria-label="Take one ' + ctx.esc(ITEMS[id].name) + ' out of the basket">' +
            '<span class="bm-chip-name">' + ctx.esc(ITEMS[id].name) + ' ×' + n + '</span><span class="bm-chip-minus" aria-hidden="true">−</span></button>';
        });
        if (!any) html = '<p class="bm-basket-empty">Your basket is empty. Tap items on the shelf to add them.</p>';
        basketEl.innerHTML = html;
        Array.prototype.forEach.call(basketEl.querySelectorAll('[data-remove]'), function (b) {
          b.addEventListener('click', function () {
            if (solved) return;
            var id = b.getAttribute('data-remove');
            cart[id] = Math.max(0, (cart[id] || 0) - 1);
            ctx.sfx('tap');
            refresh();
          });
        });
        document.getElementById('bmBasketCount').textContent = t.count + (t.count === 1 ? ' item' : ' items');
      }

      function refresh() {
        var t = totals();
        renderCoins(t); renderNeeds(t); renderShelf(t); renderBasket(t);
        if (t.left < 0) statusEl.textContent = 'That is more coins than you have! Take something out of the basket.';
        else if (statusEl.textContent && statusEl.textContent.indexOf('coins than you have') !== -1) statusEl.textContent = '';
      }

      document.getElementById('bmClearBtn').addEventListener('click', function () {
        if (solved) return;
        cart = {};
        ctx.sfx('tap');
        statusEl.textContent = 'Basket is empty. Shop again!';
        refresh();
      });
      document.getElementById('bmPayBtn').addEventListener('click', function () {
        if (solved) return;
        var t = totals();
        if (t.spent > round.budget) { ctx.oops('Too expensive! You spent ' + t.spent + ' coins but only have ' + round.budget + '. Take something out.'); return; }
        var missing = [];
        Object.keys(round.need).forEach(function (cat) {
          if ((t.counts[cat] || 0) < round.need[cat]) missing.push((round.need[cat] - (t.counts[cat] || 0)) + ' more ' + CAT[cat].label);
        });
        if (missing.length) { ctx.oops('Needs first! Your basket still needs: ' + missing.join(', ') + '.'); return; }
        if (t.treats > round.maxTreat) { ctx.oops('Too many treats! This mission allows ' + round.maxTreat + ' treat' + (round.maxTreat === 1 ? '' : 's') + ' — you have ' + t.treats + '.'); return; }
        if (t.left < round.save) { ctx.oops('Keep some savings! This mission says save at least ' + round.save + ' coins, but only ' + t.left + ' would be left.'); return; }
        solved = true;
        statusEl.textContent = '✅ Paid! ' + t.spent + ' coins spent, ' + t.left + ' coins saved.';
        ctx.stage.classList.add('is-done');
        ctx.sfx('correct');
        ctx.complete({ praise: 'Paid! Smart shopping! 🛒', delay: 1000 });
      });

      renderShelf(totals());
      renderBasket(totals());
      var t0 = totals();
      renderCoins(t0); renderNeeds(t0);

      window.W5_QA = {
        solution: function () { return round.sol.slice(); },
        totals: totals
      };
    }
  });
})();
