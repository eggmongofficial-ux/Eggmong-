/* EGGMONG 5 Worlds Batch 1A · 11 Life World — Eggmong Shop Cashier
   Mechanic: fill the basket to match the customer's order, then pay back exact change with coins. */
(function () {
  'use strict';
  var EGG = window.EGG5W;
  var esc = EGG.esc;

  var GOODS = {
    apple: { emoji: '🍎', ko: '사과', price: 1 },
    banana: { emoji: '🍌', ko: '바나나', price: 1 },
    bread: { emoji: '🍞', ko: '식빵', price: 2 },
    milk: { emoji: '🥛', ko: '우유', price: 2 },
    egg: { emoji: '🥚', ko: '달걀', price: 1 },
    carrot: { emoji: '🥕', ko: '당근', price: 1 },
    grape: { emoji: '🍇', ko: '포도', price: 2 },
    cookie: { emoji: '🍪', ko: '쿠키', price: 2 },
    juice: { emoji: '🧃', ko: '주스', price: 2 },
    cheese: { emoji: '🧀', ko: '치즈', price: 3 },
    book: { emoji: '📕', ko: '공책', price: 2 },
    soap: { emoji: '🧼', ko: '비누', price: 2 },
    pencil: { emoji: '✏️', ko: '연필', price: 1 },
    ball: { emoji: '⚽', ko: '공', price: 4 },
    cereal: { emoji: '🥣', ko: '시리얼', price: 3 }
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
        instruction: '손님 주문대로 장바구니에 담고, 거스름돈을 동전으로 줘요!',
        hint: '주문 수만큼 물건을 담은 뒤, 낸 돈에서 합계를 뺀 만큼 동전을 세어 줘요.',
        speak: '손님 주문대로 장바구니에 담고, 거스름돈을 동전으로 줘요.'
      };
    });
  }

  function renderTask(task, env) {
    var inBasket = {};
    task.order.forEach(function (o) { inBasket[o.id] = 0; });
    var step = 1;
    var paidSum = 0;

    function orderText() {
      return task.order.map(function (o) { return GOODS[o.id].ko + ' ' + o.qty + '개'; }).join(' · ');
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
        '<div class="shop-order"><span class="order-title">🧾 손님 주문</span><div class="order-lines" id="orderLines">' + esc(orderText()) + '</div></div>' +
        '<div class="shop-grid" id="shopGrid">' + itemsHtml + '</div>' +
        '<div class="shop-cart">장바구니 <b id="cartCount">0</b>개 · 합계 <b id="cartTotal">$0</b></div>' +
        '<button class="btn-gold" type="button" id="toPay">💳 계산대로 →</button>' +
        '</div>';
      refreshShop();

      document.getElementById('shopGrid').addEventListener('click', function (ev) {
        var btn = ev.target.closest ? ev.target.closest('.shop-item') : null;
        if (!btn) return;
        var id = btn.getAttribute('data-id');
        if (inBasket[id] === undefined) { env.miss('손님 주문에 없는 물건이에요. 주문을 다시 봐요.'); return; }
        var need = 0;
        task.order.forEach(function (o) { if (o.id === id) need = o.qty; });
        if (inBasket[id] >= need) { env.miss('주문한 수보다 많아요. 장바구니를 살펴봐요.'); return; }
        inBasket[id] += 1;
        EGG.SFX.tap();
        refreshShop();
        if (orderComplete()) env.setHint('주문대로 다 담았어요! 계산대로 가요.', 'good');
      });

      document.getElementById('toPay').addEventListener('click', function () {
        if (!orderComplete()) { env.miss('아직 주문을 다 담지 않았어요. 주문 수만큼 담아요.'); return; }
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
        return '<button class="coin-btn" type="button" data-value="' + v + '" aria-label="' + v + '달러 동전">🪙 $' + v + '</button>';
      }).join('');
      env.stage.innerHTML = '<div class="shop-pay" id="shopPay">' +
        '<div class="pay-bill">' +
          '<span>합계 <b id="payTotal">$' + task.total + '</b></span>' +
          '<span>손님이 낸 돈 <b id="payWith">$' + task.payWith + '</b></span>' +
          '<span>거스름돈 <b id="payNeed">$' + task.change + '</b></span>' +
        '</div>' +
        '<p class="shop-cart">동전을 눌러 거스름돈을 세요 · 지금 준 돈 <b id="paidSum">$0</b></p>' +
        '<div class="pay-tray" id="payTray">' + coinsHtml + '</div>' +
        '<div class="pay-actions">' +
          '<button class="btn-soft" type="button" id="clearCoins">↩ 지우기</button>' +
          '<button class="btn-gold" type="button" id="giveChange">🪙 거스름돈 주기</button>' +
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
          env.solve('거스름돈을 정확히 줬어요! 계산대 달인!');
        } else if (paidSum < task.change) {
          env.miss('거스름돈이 ' + (task.change - paidSum) + '달러 더 필요해요.');
        } else {
          env.miss('거스름돈이 ' + (paidSum - task.change) + '달러 많아요. 지우고 다시 세어 봐요.');
        }
      });
      env.setHint('낸 돈에서 합계를 뺀 거스름돈을 동전으로 세어 줘요.', 'good');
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
    title: 'Eggmong Shop Cashier', subtitle: '에그몽 가게 계산대 · 주문 담기 · 합계 · 거스름돈 주기',
    kicker: 'LIFE WORLD · 11 · SHOP',
    mascot: { img: '../../assets/chars/char-tamong.jpg', name: '타몽', line: '손님 주문대로 담고 거스름돈을 정확히 줘 봐요!' },
    howTo: [
      '손님 주문(예: 사과 2개, 우유 1개)을 읽고 물건을 그 수만큼 눌러 담아요.',
      '합계를 확인하고 계산대로 가면, 손님이 낸 돈과 거스름돈이 나와요.',
      '동전을 눌러 거스름돈을 맞춘 뒤 "거스름돈 주기"를 눌러요.'
    ],
    bandNotes: {
      baby: '1가지 주문 · $1 동전 (거스름돈 0–2달러)',
      kids: '2가지 주문 · $5 동전 · 거스름돈 1–2달러',
      junior: '2–3가지 주문 · $10 동전 · $1/$5 동전',
      explorer: '3가지 주문 · $20 동전 · $1/$5/$10 동전'
    },
    learning: [
      '가게에서 주문을 읽고 수만큼 물건을 담는 생활 속 역할을 해요.',
      '물건 값을 더해 합계를 계산해요.',
      '낸 돈 − 합계 = 거스름돈을 동전으로 세어 주며 돈 계산을 익혀요.'
    ],
    sources: [
      { label: '화폐 단위', text: '미국 달러($)의 기본 동전 단위($1/$5/$10)를 사용한 놀이용 계산. 가게 이름·상품·가격은 모두 놀이를 위해 만든 가상의 값입니다.' },
      { label: '안내', text: '실제 결제·결제 정보 수집은 전혀 없습니다.' }
    ],
    about: '손님 주문 카드를 읽고 물건을 장바구니에 담은 뒤, 합계와 거스름돈을 동전으로 계산하는 가게 계산대 역할 놀이입니다. 실제 돈·결제는 사용하지 않아요.',
    badge: { emoji: '🧾', title: '계산대 달인', line: '주문 담기와 거스름돈을 모두 해냈어요! 계산대 달인 칭호를 받았어요.', speech: '와, 거스름돈을 정확히 줬어요! 계산대 달인 칭호를 받았어요.' },
    buildTasks: buildTasks,
    renderTask: renderTask
  };

  window.EGGEngine.boot(window.EGG_GAME_CONFIG);
})();
