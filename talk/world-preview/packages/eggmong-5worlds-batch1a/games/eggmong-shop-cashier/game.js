/* EGGMONG 5 Worlds Batch 1A · 11 Life World — Eggmong Shop Cashier
   Mechanic: fill the basket to match the customer's order, then pay back exact change with coins. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var GOODS = {
    apple: { emoji: '🍎', ko: 'Apple', price: 1 },
    banana: { emoji: '🍌', ko: 'Banana', price: 1 },
    bread: { emoji: '🍞', ko: 'Sliced bread', price: 2 },
    milk: { emoji: '🥛', ko: 'Milk', price: 2 },
    egg: { emoji: '🥚', ko: 'Egg', price: 1 },
    carrot: { emoji: '🥕', ko: 'Carrot', price: 1 },
    grape: { emoji: '🍇', ko: 'Grapes', price: 2 },
    cookie: { emoji: '🍪', ko: 'Cookie', price: 2 },
    juice: { emoji: '🧃', ko: 'Juice', price: 2 },
    cheese: { emoji: '🧀', ko: 'Cheese', price: 3 },
    book: { emoji: '📕', ko: 'Notebook', price: 2 },
    soap: { emoji: '🧼', ko: 'Soap', price: 2 },
    pencil: { emoji: '✏️', ko: 'Pencil', price: 1 },
    ball: { emoji: '⚽', ko: 'Ball', price: 4 },
    cereal: { emoji: '🥣', ko: 'Cereal', price: 3 }
  };

  function row(shelf, order, payWith) {
    return {
      shelf: shelf.split(','),
      order: order.split(',').map(function (s) { var p = s.split(':'); return { id: p[0], qty: Number(p[1]) }; }),
      payWith: payWith
    };
  }

  var SETS = {
    baby: [
      row('apple,bread,milk,egg', 'apple:1', 2),
      row('apple,banana,carrot,milk', 'apple:2', 4),
      row('bread,egg,carrot,apple', 'bread:1', 3),
      row('milk,banana,egg,bread', 'egg:2', 4),
      row('carrot,apple,milk,bread', 'milk:1', 2),
      row('apple,banana,bread,carrot', 'carrot:2', 4)
    ],
    kids: [
      row('apple,banana,milk,bread,egg,carrot', 'apple:2,milk:1', 5),
      row('apple,banana,milk,bread,egg,carrot', 'bread:1,egg:1', 5),
      row('apple,banana,milk,bread,egg,carrot', 'banana:2,carrot:1', 5),
      row('milk,bread,cookie,apple,banana,carrot', 'milk:1,bread:1', 5),
      row('milk,bread,cookie,apple,banana,carrot', 'cookie:1,apple:1', 5),
      row('milk,bread,cookie,apple,banana,carrot', 'apple:2,bread:1', 5)
    ],
    junior: [
      row('apple,bread,milk,cheese,grape,soap,pencil,cookie', 'cheese:1,apple:2', 10),
      row('apple,bread,milk,cheese,grape,soap,pencil,cookie', 'grape:1,milk:1,pencil:1', 10),
      row('apple,bread,milk,cheese,grape,soap,pencil,cookie', 'bread:2,soap:1', 10),
      row('apple,bread,milk,cheese,grape,soap,pencil,cookie', 'cheese:1,cookie:1,apple:1', 10),
      row('apple,bread,milk,cheese,grape,soap,pencil,cookie', 'milk:2,grape:1', 10),
      row('apple,bread,milk,cheese,grape,soap,pencil,cookie', 'bread:1,cheese:2', 10)
    ],
    explorer: [
      row('apple,banana,bread,milk,egg,carrot,cheese,soap,ball,cereal,book,juice', 'cereal:1,milk:2,apple:1', 20),
      row('apple,banana,bread,milk,egg,carrot,cheese,soap,ball,cereal,book,juice', 'ball:1,bread:1,egg:2', 20),
      row('apple,banana,bread,milk,egg,carrot,cheese,soap,ball,cereal,book,juice', 'cheese:3,carrot:1', 20),
      row('apple,banana,bread,milk,egg,carrot,cheese,soap,ball,cereal,book,juice', 'soap:2,cereal:2,juice:1', 20),
      row('apple,banana,bread,milk,egg,carrot,cheese,soap,ball,cereal,book,juice', 'ball:2,book:1', 20),
      row('apple,banana,bread,milk,egg,carrot,cheese,soap,ball,cereal,book,juice', 'bread:3,grape:1,pencil:1', 20)
    ]
  };
  /* explorer e6 uses grape/pencil that are not on its shelf: fix shelf list there */
  SETS.explorer[5].shelf = 'apple,banana,bread,milk,egg,carrot,cheese,soap,ball,cereal,book,juice,grape,pencil';

  function coinsFor(band) {
    if (band === 'baby' || band === 'kids') return [1];
    if (band === 'junior') return [1, 5];
    return [1, 5, 10];
  }

  function buildTasks(band) {
    var sets = SETS[band] || SETS.kids;
    return sets.map(function (s, idx) {
      var total = 0;
      s.order.forEach(function (o) { total += GOODS[o.id].price * o.qty; });
      var change = s.payWith - total;
      return {
        id: 'shop-' + band + '-' + idx,
        shelf: s.shelf,
        order: s.order,
        payWith: s.payWith,
        total: total,
        change: change,
        coins: coinsFor(band),
        instruction: 'Fill the basket to match the customer\'s order, then give the change in coins!',
        hint: 'Put in the number of items ordered, then count coins for the amount paid minus the total.',
        speak: 'Fill the basket to match the customer\'s order, then give the change in coins.'
      };
    });
  }

  function renderTask(task, env) {
    var inBasket = {};
    task.order.forEach(function (o) { inBasket[o.id] = 0; });
    var step = 1;
    var paidSum = 0;

    function orderText() {
      return task.order.map(function (o) { return GOODS[o.id].ko + ' ×' + o.qty; }).join(' · ');
    }
    function basketCount() {
      var n = 0;
      for (var k in inBasket) n += inBasket[k];
      return n;
    }
    function basketTotal() {
      var t = 0;
      for (var k in inBasket) t += GOODS[k].price * inBasket[k];
      return t;
    }
    function orderComplete() {
      return task.order.every(function (o) { return inBasket[o.id] === o.qty; });
    }

    function renderShop() {
      var itemsHtml = task.shelf.map(function (id) {
        var g = GOODS[id];
        var inOrder = inBasket[id] !== undefined;
        return '<button class="shop-item" type="button" data-id="' + id + '">' +
          '<span class="shop-badge" data-qty="' + (inOrder ? 0 : '') + '"' + (inOrder ? '' : ' hidden') + '>' + (inOrder ? '0' : '') + '</span>' +
          '<span class="shop-emoji" aria-hidden="true">' + g.emoji + '</span>' +
          '<span class="shop-name">' + esc(g.ko) + '</span>' +
          '<span class="shop-price">$' + g.price + '</span></button>';
      }).join('');
      env.stage.innerHTML = '<div class="shop-wrap">' +
        '<div class="shop-order"><span class="order-title">🧾 Customer order</span><div class="order-lines" id="orderLines">' + esc(orderText()) + '</div></div>' +
        '<div class="shop-grid" id="shopGrid">' + itemsHtml + '</div>' +
        '<div class="shop-cart">Basket <b id="cartCount">0</b> · Total <b id="cartTotal">$0</b></div>' +
        '<button class="btn-gold" type="button" id="toPay">💳 Go to the register →</button>' +
        '</div>';
      refreshShop();

      document.getElementById('shopGrid').addEventListener('click', function (ev) {
        var btn = ev.target.closest ? ev.target.closest('.shop-item') : null;
        if (!btn) return;
        var id = btn.getAttribute('data-id');
        if (inBasket[id] === undefined) { env.miss('That item is not in the customer\'s order. Look at the order again.'); return; }
        var need = 0;
        task.order.forEach(function (o) { if (o.id === id) need = o.qty; });
        if (inBasket[id] >= need) { env.miss('That is more than the amount ordered. Check the basket.'); return; }
        inBasket[id] += 1;
        EGG.SFX.tap();
        refreshShop();
        if (orderComplete()) env.setHint('You put in everything ordered! Go to the register.', 'good');
      });

      document.getElementById('toPay').addEventListener('click', function () {
        if (!orderComplete()) { env.miss('You have not finished the order yet. Put in the number ordered.'); return; }
        EGG.SFX.pop();
        step = 2;
        renderPay();
      });
    }

    function refreshShop() {
      var grid = document.getElementById('shopGrid');
      if (!grid) return;
      Array.prototype.forEach.call(grid.querySelectorAll('.shop-item'), function (btn) {
        var id = btn.getAttribute('data-id');
        var badge = btn.querySelector('.shop-badge');
        if (inBasket[id] !== undefined) {
          badge.textContent = String(inBasket[id]);
          badge.classList.toggle('has', inBasket[id] > 0);
        }
      });
      var cc = document.getElementById('cartCount');
      var ct = document.getElementById('cartTotal');
      if (cc) cc.textContent = String(basketCount());
      if (ct) ct.textContent = '$' + basketTotal();
    }

    function renderPay() {
      var coinsHtml = task.coins.slice().sort(function (a, b) { return b - a; }).map(function (v) {
        return '<button class="coin-btn" type="button" data-value="' + v + '" aria-label="' + v + ' dollar coin">🪙 $' + v + '</button>';
      }).join('');
      env.stage.innerHTML = '<div class="shop-pay" id="shopPay">' +
        '<div class="pay-bill">' +
          '<span>Total <b id="payTotal">$' + task.total + '</b></span>' +
          '<span>Customer paid <b id="payWith">$' + task.payWith + '</b></span>' +
          '<span>Change due <b id="payNeed">$' + task.change + '</b></span>' +
        '</div>' +
        '<p class="shop-cart">Tap coins to count the change · Given so far <b id="paidSum">$0</b></p>' +
        '<div class="pay-tray" id="payTray">' + coinsHtml + '</div>' +
        '<div class="pay-actions">' +
          '<button class="btn-soft" type="button" id="clearCoins">↩ Clear</button>' +
          '<button class="btn-gold" type="button" id="giveChange">🪙 Give the change</button>' +
        '</div>' +
        '</div>';

      var paidEl = document.getElementById('paidSum');
      document.getElementById('payTray').addEventListener('click', function (ev) {
        var btn = ev.target.closest ? ev.target.closest('.coin-btn') : null;
        if (!btn) return;
        paidSum += Number(btn.getAttribute('data-value'));
        EGG.SFX.tap();
        paidEl.textContent = '$' + paidSum;
        Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
      });
      document.getElementById('clearCoins').addEventListener('click', function () {
        paidSum = 0;
        paidEl.textContent = '$0';
        EGG.SFX.tap();
      });
      document.getElementById('giveChange').addEventListener('click', function () {
        if (paidSum === task.change) {
          env.solve('You gave the exact change! Register Master!');
        } else if (paidSum < task.change) {
          env.miss('Change is $' + (task.change - paidSum) + ' more.');
        } else {
          env.miss('Change is $' + (paidSum - task.change) + ' too much. Clear it and count again.');
        }
      });
      env.setHint('Count coins for the change: the amount paid minus the total.', 'good');
    }

    env.onGlow(function () {
      if (step === 1) {
        var missing = null;
        for (var i = 0; i < task.order.length; i++) if (inBasket[task.order[i].id] < task.order[i].qty) { missing = task.order[i].id; break; }
        if (missing) {
          var b = env.stage.querySelector('.shop-item[data-id="' + missing + '"]');
          if (b) b.classList.add('is-glow');
        } else {
          var tp = document.getElementById('toPay');
          if (tp) tp.classList.add('is-glow');
        }
      } else {
        var remain = task.change - paidSum;
        var pick = null;
        if (remain > 0) {
          var vals = task.coins.slice().sort(function (a, b) { return b - a; });
          for (var j = 0; j < vals.length; j++) if (vals[j] <= remain) { pick = vals[j]; break; }
        }
        var target = pick ? env.stage.querySelector('.coin-btn[data-value="' + pick + '"]') : document.getElementById('giveChange');
        if (target) target.classList.add('is-glow');
      }
      window.setTimeout(function () {
        Array.prototype.forEach.call(env.stage.querySelectorAll('.is-glow'), function (el) { el.classList.remove('is-glow'); });
      }, 2600);
    });

    renderShop();
  }

  window.EGG_GAME_CONFIG = {
    id: 'eggmong-shop-cashier', no: '11', world: 'life', worldLabel: 'Life World',
    title: 'Eggmong Shop Cashier', subtitle: 'Eggmong Shop cashier · Fill the order · total · give change',
    kicker: 'LIFE WORLD · 11 · SHOP',
    mascot: { img: '../../assets/chars/char-tamong.jpg', name: 'Tamong', line: 'Fill the order and give the exact change!' },
    howTo: [
      'Read the customer\'s order (for example, Apple ×2, Milk ×1) and tap each item that many times.',
      'Check the total and go to the register. It shows what the customer paid and the change due.',
      'Tap coins to match the change, then tap "Give the change."'
    ],
    bandNotes: {
      baby: '1 item order · $1 coins (change $0–2)',
      kids: '2 item orders · $5 coin · change $1–2',
      junior: '2–3 item orders · $10 coin · $1/$5 coins',
      explorer: '3 item orders · $20 coin · $1/$5/$10 coins'
    },
    learning: [
      'Plays the everyday role of reading an order and bagging that many items at a store.',
      'Adds item prices to find the total.',
      'Counts coins for paid − total = change, learning money math.'
    ],
    sources: [
      { label: 'Currency units', text: 'Play math using basic US dollar ($) coin units ($1/$5/$10). The shop name, goods and prices are all made up for this game.' },
      { label: 'Note', text: 'No real payment and no payment information is collected at all.' }
    ],
    about: 'A shop cashier role-play game: read the customer\'s order card, put the items in the basket, then work out the total and the change with coins. No real money or payment is used.',
    badge: { emoji: '🧾', title: 'Register Master', line: 'You did the order and the change! You earned the Register Master badge.', speech: 'Wow, you gave the exact change! You earned the Register Master badge.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
